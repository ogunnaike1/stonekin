import { expect, test } from "@playwright/test";

test("the logo stands in the header and the footer, uncut and whole", async ({ page }) => {
  await page.goto("/treatments");
  const top = page.getByRole("link", { name: "STONELABSKIN, home" }).locator("svg");
  await expect(top).toBeVisible();
  const size = (await top.boundingBox())!;
  expect(size.height).toBeGreaterThanOrEqual(28);
  expect(size.width / size.height).toBeCloseTo(3.32, 1);
  const foot = page.locator("footer .logo");
  await foot.scrollIntoViewIfNeeded();
  const [logo, print] = [
    (await foot.boundingBox())!,
    (await page.locator(".sign__small").boundingBox())!,
  ];
  expect(logo.x).toBeGreaterThanOrEqual(0);
  expect(logo.x + logo.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  // The small print may sit in the open corner under ELAB, never on the letters.
  const clearOfN = print.x > logo.x + logo.width * 0.6 && print.y > logo.y + logo.height * 0.5;
  expect(clearOfN || print.y >= logo.y + logo.height).toBe(true);
});

test("the icons answer", async ({ page, request }) => {
  await page.goto("/");
  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((all) => all.map((link) => link.getAttribute("href")!));
  expect(icons).toHaveLength(3);
  for (const icon of icons) expect((await request.get(icon)).status()).toBe(200);
});
