import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/"));

test("shows the headline in Belleza on pearl", async ({ page }) => {
  const headline = page.getByRole("heading", { level: 1, name: "Give your skin an hour" });
  await expect(headline).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(246, 247, 242)");
  await expect(headline).toHaveCSS("color", "rgb(14, 42, 35)");

  // The name in the style is not enough: the file itself has to have arrived.
  const loaded = await headline.evaluate(async (element) => {
    await document.fonts.ready;
    const first = getComputedStyle(element).fontFamily.split(",")[0]!.replaceAll(/["']/g, "");
    return [...document.fonts]
      .filter((font) => font.family.replaceAll(/["']/g, "") === first)
      .map((font) => `${font.family} ${font.status}`);
  });
  expect(loaded).toEqual([expect.stringMatching(/belleza.* loaded$/i)]);
});

test("preloads three fonts and leaves the italic alone", async ({ page }) => {
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(3);
  const files = await page.evaluate(async () => {
    await document.fonts.ready;
    return performance
      .getEntriesByType("resource")
      .map((entry) => entry.name)
      .filter((name) => name.includes(".woff2"));
  });
  expect(new Set(files).size).toBe(3);
  expect(files.join()).not.toContain("italic");
});

test("is never wider than the screen, down to 320 px", async ({ page }) => {
  const spill = () =>
    page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      const text = document.createRange();
      text.selectNodeContents(document.querySelector("h1")!);
      return Math.max(scrollWidth, text.getBoundingClientRect().right) - clientWidth;
    });
  expect(await spill()).toBeLessThanOrEqual(0);
  await page.setViewportSize({ width: 320, height: 640 });
  expect(await spill()).toBeLessThanOrEqual(0);
});

test("axe finds nothing", async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});
