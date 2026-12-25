import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { failOnComplaints } from "./clean";

failOnComplaints();

/** Every page built so far: what is true of all of them. */
const PAGES = [
  "/treatments",
  "/treatments/advanced-facials",
  "/treatments/laser-and-aesthetics",
  "/spa",
  "/results",
  "/about",
  "/gallery",
  "/shop",
  "/shop/serum",
  "/shop/cleanser",
  "/shop/full-set",
  "/bag",
  "/wishlist",
  "/contact",
];

for (const path of PAGES)
  test(`${path} is sound`, async ({ page, request }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.evaluate(async () => {
      for (const im of document.images) im.loading = "eager";
      await Promise.all([...document.images].map((im) => im.decode()));
    });
    await expect(page.locator("h1")).toBeVisible(); // one, and the loading state is over

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => [v.id, v.nodes.slice(0, 4).map((n) => n.html)])).toEqual([]);

    // no two blocks one after the other hang the same picture
    const repeats = await page.locator("main").evaluate((main) => {
      const blocks = [...main.querySelectorAll("section, article, .mcat, .tile, .masonry figure")]
        .filter((b) => !b.querySelector("section, article, .mcat, .tile, figure"))
        .map((b) => [...b.querySelectorAll("img")].map((im) => im.getAttribute("src")!));
      return blocks.flatMap((b, i) => b.filter((src) => blocks[i + 1]?.includes(src)));
    });
    expect(repeats).toEqual([]);

    // every link goes somewhere
    const hrefs = await page
      .locator("a[href]")
      .evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")!))]);
    await Promise.all(
      hrefs.map(async (href) => {
        const [to, id] = href.split("#");
        if (to) expect((await request.get(to)).status(), href).toBe(200);
        else await expect(page.locator(`[id="${id}"]`), href).toHaveCount(1);
      }),
    );

    const spill = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    expect(await spill()).toBeLessThanOrEqual(0);
    await page.setViewportSize({ width: 320, height: 640 });
    // the first frame after a resize still has the old layout
    await expect.poll(spill).toBeLessThanOrEqual(0);
  });
