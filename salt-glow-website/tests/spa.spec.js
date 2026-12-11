import { test, expect } from "@playwright/test";

test("spa home loads local photography, navigation, and all editorial sections", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page).toHaveTitle("Salt Glow — Spa & Wellness");
  await expect(
    page.getByRole("heading", { name: "Elevate your everyday." }),
  ).toBeVisible();
  await expect(page.locator(".hero-image")).toHaveJSProperty("complete", true);
  expect(
    await page.locator(".hero-image").evaluate((image) => image.naturalWidth),
  ).toBeGreaterThan(0);
  await page
    .getByRole("navigation", { name: "Main navigation", exact: true })
    .getByRole("link", { name: "Services" })
    .click();
  await expect(page).toHaveURL(/#services$/);
  await expect(
    page.getByRole("heading", { name: "Find your ritual." }),
  ).toBeVisible();
  await expect(page.locator(".service-card")).toHaveCount(3);
  expect(await page.locator('.service-image').first().evaluate(async element => {
    const image = new Image();
    image.src = getComputedStyle(element).backgroundImage.slice(5, -2);
    await image.decode();
    return image.naturalWidth;
  })).toBeGreaterThan(0);
  for (const id of ["about", "philosophy", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  const social = page.getByRole("region", { name: "Connect with us" });
  const instagram = social.getByRole("link", { name: /Instagram @saltglow661/ });
  await expect(instagram).toBeVisible();
  await expect(instagram.locator("svg")).toBeVisible();
  await expect(instagram).toHaveAttribute(
    "href",
    "https://www.instagram.com/saltglow661/",
  );
  await expect(instagram).toHaveAttribute("target", "_blank");
  expect(errors).toEqual([]);
});

test("ritual details lead to a validated, confirmed appointment", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore Salt Cave Therapy Session", exact: true })
    .click();
  const details = page.getByRole("dialog", { name: "Salt Cave Therapy Session" });
  await expect(details).toBeVisible();
  await details.getByRole("button", { name: "Book an appointment" }).click();
  const planner = page.getByRole("dialog", { name: "Plan your pause." });
  await expect(planner).toBeVisible();
  await expect(planner.getByRole("combobox", {name:"Service", exact:true})).toHaveValue(
    "Salt Cave Therapy Session",
  );
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(planner).toBeVisible();
  expect(
    await page
      .locator("#appointment-form")
      .evaluate((form) => form.checkValidity()),
  ).toBe(false);
  await page.getByLabel("First name", {exact:true}).fill("Avery <Test>");
  await page.getByLabel("Last name", {exact:true}).fill("Morgan");
  await page.getByLabel("Phone number", {exact:true}).fill("555-123-4567");
  await page.getByLabel("Email", {exact:true}).fill("avery@example.com");
  const date = new Date();
  date.setDate(date.getDate() + 7);
  const future = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  await page.getByLabel("Appointment date").fill(future);
  await page.getByLabel("Appointment time").fill("14:30");
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(
    page.getByRole("heading", { name: "Your appointment is booked!" }),
  ).toBeVisible();
  const receipt = page.getByRole("dialog");
  await expect(receipt).toContainText("Salt Cave Therapy Session");
  await expect(receipt).toContainText(/2:30|14:30/);
  await expect(receipt).toContainText("our manager will contact you directly");
  await expect(receipt.getByText("Booking reference")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("mobile navigation, dialog controls, and layouts work at narrow widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: /^(Open|Close) navigation$/ });
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Contact" })
    .click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page).toHaveURL(/#contact$/);
  await page.locator("#contact [data-book]").click();
  await expect(
    page.getByRole("dialog", { name: "Plan your pause." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close appointment planner" }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

async function fillAppointment(page, service = 'Private Shopping Experience') {
  await page.goto('/');
  await page.locator('.header-book').click();
  const dialog = page.getByRole('dialog', { name: 'Plan your pause.' });
  await dialog.getByLabel('First name', { exact:true }).fill('Taylor');
  await dialog.getByLabel('Last name', { exact:true }).fill('Morgan');
  await dialog.getByLabel('Phone number', { exact:true }).fill('+1 (661) 555-0123');
  await dialog.getByLabel('Email', { exact:true }).fill('taylor@example.com');
  await dialog.getByRole('combobox', { name:'Service', exact:true }).selectOption(service);
  const date = new Date(); date.setDate(date.getDate()+7);
  await dialog.getByLabel('Appointment date').fill(`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`);
  await dialog.getByLabel('Appointment time').fill('11:15');
  return dialog;
}

test('shopping notes and a standing schedule are included with customer contact details', async ({page, request}) => {
  await page.setViewportSize({width:390,height:844});
  const dialog=await fillAppointment(page);
  const notes=dialog.getByLabel('Occasion or style you’re shopping for');
  await expect(notes).toBeVisible();
  await dialog.getByRole('button',{name:'Confirm booking'}).click();
  await expect(notes).toBeFocused();
  await notes.fill('Wedding guest outfit; neutral colors and relaxed tailoring.');
  await dialog.getByLabel('Appointment preferences (optional)').fill('A quiet visit with time to browse');
  await dialog.getByLabel('How did you hear about us? (optional)').selectOption('Instagram');
  await dialog.getByRole('checkbox',{name:'Make this a standing appointment'}).check();
  await dialog.getByRole('combobox', { name:'How often?', exact:true }).selectOption('fortnightly');
  expect(await dialog.evaluate(el=>el.scrollWidth <= el.clientWidth)).toBe(true);
  await dialog.getByRole('button',{name:'Confirm booking'}).click();
  await expect(page.getByRole("heading", { name: "Your appointment is booked!" })).toBeVisible();
  await expect(page.locator("[data-confirmed-schedule]")).toHaveText("Every two weeks");
  const reference = await page.locator("[data-confirmed-reference]").textContent();
  expect((await request.get("/manager/bookings")).status()).toBe(401);
  const bookings = await managerBookings(request);
  const row = bookings.split("</tr>").find(row => row.includes(reference));
  for (const value of ["Taylor Morgan", "+1 (661) 555-0123", "taylor@example.com", "Private Shopping Experience", "11:15", "Every two weeks", "Wedding guest outfit", "A quiet visit with time to browse", "Instagram"]) {
    expect(row).toContain(value);
  }

});

test('switching services removes shopping notes, and turning off standing visits excludes recurrence', async ({page, request}) => {
  const dialog=await fillAppointment(page);
  await dialog.getByLabel('Occasion or style you’re shopping for').fill('Private style preference');
  await dialog.getByRole('checkbox',{name:'Make this a standing appointment'}).check();
  await dialog.getByRole('combobox', { name:'How often?', exact:true }).selectOption('monthly');
  await dialog.getByRole('checkbox',{name:'Make this a standing appointment'}).uncheck();
  await expect(dialog.getByRole('combobox', { name:'How often?', exact:true })).toBeHidden();
  await dialog.getByRole('combobox', { name:'Service', exact:true }).selectOption('LightStim Red Light Therapy Session');
  await expect(dialog.getByLabel('Occasion or style you’re shopping for')).toBeHidden();
  await dialog.getByLabel('Phone number', { exact:true }).fill('not a phone');
  await dialog.getByRole('button',{name:'Confirm booking'}).click();
  await expect(dialog.getByLabel('Phone number', { exact:true })).toBeFocused();
  await dialog.getByLabel('Phone number', { exact:true }).fill('6615550123');
  await dialog.getByRole('button',{name:'Confirm booking'}).click();
  await expect(page.locator("[data-confirmed-schedule]")).toHaveText("One-time appointment");
  const reference = await page.locator("[data-confirmed-reference]").textContent();
  const row = (await managerBookings(request)).split("</tr>").find(row => row.includes(reference));
  expect(row).toContain("LightStim Red Light Therapy Session");
  expect(row).not.toMatch(/Private style preference|Every month/);
});

async function managerBookings(request) {
  const authorization = "Basic " + Buffer.from("manager:test-manager-password").toString("base64");
  const response = await request.get("/manager/bookings", { headers: { authorization } });
  expect(response.ok()).toBe(true);
  return response.text();
}

test("a lost confirmation can be retried without booking twice", async ({ page, request }) => {
  const dialog = await fillAppointment(page, "Salt Cave Therapy Session");
  const email = "retry@example.com";
  await dialog.getByLabel("Email", { exact: true }).fill(email);
  await page.route("**/api/bookings", async route => {
    expect((await route.fetch()).ok()).toBe(true);
    await route.abort();
  }, { times: 1 });

  await dialog.getByRole("button", { name: "Confirm booking" }).click();
  await expect(dialog.getByRole("alert")).toContainText("We couldn’t confirm your booking.");
  await expect(dialog.getByLabel("Email", { exact: true })).toHaveValue(email);
  await dialog.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "Your appointment is booked!" })).toBeVisible();
  const bookings = await managerBookings(request);
  expect(bookings.split(email)).toHaveLength(2);
});
