import { test, expect } from '@playwright/test';

const documentWidth = page => page.evaluate(() => document.documentElement.scrollWidth);

for (const width of [320, 375, 390, 430]) {
  test(`Customers contains horizontal scrolling and opens details at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    await page.getByRole('button', { name: 'Customers', exact: true }).click();
    expect(await documentWidth(page)).toBe(width);

    const wrapper = page.locator('#customer-results .table-wrap');
    const table = wrapper.locator('table');
    const before = await wrapper.evaluate(element => ({
      visible: element.clientWidth, content: element.scrollWidth,
      tableLeft: element.querySelector('table').getBoundingClientRect().left,
    }));
    expect(before.content).toBeGreaterThan(before.visible);
    await expect(table.getByRole('columnheader', { name: 'Actions', exact: true })).toHaveCount(1);
    await wrapper.evaluate(element => { element.scrollLeft = element.scrollWidth; });
    expect(await wrapper.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
    expect((await table.boundingBox()).x).toBeLessThan(before.tableLeft);
    expect(await documentWidth(page)).toBe(width);

    await page.getByRole('button', { name: 'Edit Olivia Bennett', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Customer details', exact: true });
    await expect(dialog.getByLabel('Full name')).toHaveValue('Olivia Bennett');
    const bounds = await dialog.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    expect(await documentWidth(page)).toBe(width);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    expect(await documentWidth(page)).toBe(width);
    expect(errors).toEqual([]);
  });
}

test('Customers retains the existing desktop geometry at 1440px', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Customers', exact: true }).click();
  // Measurements recorded from the unchanged desktop layout before this fix.
  const geometry = await page.evaluate(() => Object.fromEntries([
    '.sidebar', '.main-wrap', '#customer-results .table-wrap', '#customer-results table',
  ].map(selector => {
    const bounds = document.querySelector(selector).getBoundingClientRect();
    return [selector, { left: bounds.left, right: bounds.right, width: bounds.width }];
  })));
  expect(geometry).toEqual({
    '.sidebar': { left: 0, right: 242, width: 242 },
    '.main-wrap': { left: 242, right: 1440, width: 1198 },
    '#customer-results .table-wrap': { left: 306, right: 1376, width: 1070 },
    '#customer-results table': { left: 306, right: 1376, width: 1070 },
  });
  expect(await documentWidth(page)).toBe(1440);
  const wrapper = page.locator('#customer-results .table-wrap');
  expect(await wrapper.evaluate(element => element.scrollWidth)).toBe(await wrapper.evaluate(element => element.clientWidth));
  await page.getByRole('button', { name: 'Edit Olivia Bennett', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Customer details', exact: true }).getByLabel('Full name')).toHaveValue('Olivia Bennett');
});
