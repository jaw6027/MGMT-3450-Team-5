import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { test, expect } from "@playwright/test";
import { createBookingHandler } from "../server/bookings.js";
import { createInquiryEmailSender } from "../server/inquiries.js";

test("visitors can submit an email inquiry and retry after a connection issue", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("link", { name: "send us an email inquiry" }).click();
  const form = page.getByRole("form", { name: "Send an email inquiry" });
  await form.getByLabel("Name", { exact: true }).fill("Taylor Guest");
  await form.getByLabel("Email address", { exact: true }).fill("taylor@example.com");
  await form.getByLabel("Message", { exact: true }).fill("Are private shopping visits available for two?");
  await page.route("**/api/inquiries", route => route.abort(), { times: 1 });
  await form.getByRole("button", { name: "Send inquiry" }).click();
  await expect(form.getByRole("status")).toContainText("Your message is still here.");
  await expect(form.getByLabel("Message", { exact: true })).toHaveValue("Are private shopping visits available for two?");

  await form.getByRole("button", { name: "Send inquiry" }).click();
  await expect(form.getByRole("status")).toContainText("We received your inquiry");
  await expect(form.getByLabel("Message", { exact: true })).toHaveValue("");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the server saves inquiries, forwards once, and keeps messages private", async () => {
  const emailRequests = [];
  const sendInquiryEmail = createInquiryEmailSender({
    apiKey: "test-key", from: "website@example.com", to: "owner@example.com",
  }, async (url, options) => {
    emailRequests.push({ url, ...options, body: JSON.parse(options.body) });
    return Response.json({ id: "test-message-id" });
  });
  const password = "test-manager-password";
  const handler = createBookingHandler({ managerPassword: password, serveStudio() {}, sendInquiryEmail });
  const server = createServer((request, response) => {
    handler(request, response, () => response.writeHead(404).end());
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}`;
    const inquiry = { id: randomUUID(), name: "Taylor Guest", email: "guest+salt@example.com", message: "Question about salt cave visits." };
    const post = (body) => fetch(url + "/api/inquiries", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });

    expect((await post({ ...inquiry, message: " " })).status).toBe(400);
    for (const result of await Promise.all([post(inquiry), post(inquiry)])) {
      expect(await result.json()).toEqual({ reference: inquiry.id });
    }
    expect((await post({ ...inquiry, message: "A different question" })).status).toBe(409);
    expect(emailRequests).toHaveLength(1);
    expect(emailRequests[0]).toMatchObject({
      url: "https://api.resend.com/emails",
      headers: { "Idempotency-Key": `website-inquiry/${inquiry.id}` },
      body: { from: "website@example.com", to: ["owner@example.com"], reply_to: inquiry.email },
    });
    expect(emailRequests[0].body.text).toContain(inquiry.message);

    const feed = url + "/manager/studio/api/bookings";
    expect((await fetch(feed)).status).toBe(401);
    const authorization = "Basic " + Buffer.from("manager:" + password).toString("base64");
    const response = await fetch(feed, { headers: { authorization } });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toMatchObject({
      bookings: [],
      inquiries: [{ reference: inquiry.id, email: inquiry.email, message: inquiry.message }],
    });
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});
