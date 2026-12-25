import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

type Camera = { cur: number; want: number; no: Record<string, number> };
declare global {
  interface Window {
    SLS?: { journey: Record<string, unknown> };
  }
}

/** Anything the browser complains about fails the test that caused it. */
let complaints: string[];
test.beforeEach(({ page }) => {
  complaints = [];
  page.on("pageerror", (e) => complaints.push(String(e)));
  page.on("console", (m) => m.type() === "error" && complaints.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && complaints.push(`${r.status()} ${r.url()}`));
});
test.afterEach(() => expect(complaints).toEqual([]));

const live = (page: Page) => expect(page.locator("body")).toHaveClass(/is-live/);
/** Which picture the camera stands at, by the name of its stop. */
const pictureOf = (page: Page, stop: string) =>
  page.evaluate((stop) => (window.SLS!.journey as Camera).no[stop]!, stop);
/** Waits until the camera has arrived within `near` of a picture and stands still. */
const arrives = (page: Page, picture: number, near: number, what: string) =>
  expect
    .poll(
      () =>
        page.evaluate(
          ({ picture, near }) => {
            const { cur, want } = window.SLS!.journey as Camera;
            const there = Math.abs(cur - picture) <= near && Math.abs(cur - want) < 0.001;
            return there ? "there" : `at ${cur}, going to ${want}`;
          },
          { picture, near },
        ),
      { message: what, timeout: 15_000 },
    )
    .toBe("there");

/** How light the canvas alone is, 0 to 255: a black frame is close to 0. */
async function light(page: Page) {
  const shot = await page.locator(".jour__cv").screenshot({ type: "jpeg", quality: 60 });
  return page.evaluate(
    async (data) => {
      const im = await createImageBitmap(await (await fetch(data)).blob());
      const c = new OffscreenCanvas(32, 32).getContext("2d")!;
      c.drawImage(im, 0, 0, 32, 32);
      const px = c.getImageData(0, 0, 32, 32).data;
      return px.reduce((sum, v, i) => (i % 4 === 3 ? sum : sum + v), 0) / (32 * 32 * 3);
    },
    `data:image/jpeg;base64,${shot.toString("base64")}`,
  );
}

test("shows the headline in Belleza, over the room", async ({ page }) => {
  await page.goto("/");
  const headline = page.getByRole("heading", { level: 1, name: "Give your skin an hour" });
  await expect(headline).toBeVisible();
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
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(3);
  const picture = page.locator(".slide--room img");
  expect(await picture.evaluate((im: HTMLImageElement) => im.decode().then(() => 1))).toBe(1);
});

test("the camera walks to the booking and back, without a black frame", async ({ page }) => {
  test.slow();
  await page.goto("/");
  await live(page);
  const visit = (id: string) =>
    page.evaluate((id) => document.getElementById(id)!.scrollIntoView(), id);
  const stops = { treatments: "trays-1", look: "lamp", results: "room-night", book: "street" };
  const upright = await page.evaluate(() => innerWidth <= innerHeight);
  const down = Object.entries(stops);
  for (const [id, stop] of [...down, ...down.toReversed()]) {
    await visit(id);
    const picture = await pictureOf(page, upright && stop === "trays-1" ? "tray-1" : stop);
    // a section reached by its address stops under the header, a little before its mark
    await arrives(page, picture, 0.6, `${id} should stand at ${stop}`);
    expect(await light(page), `${id} is dark`).toBeGreaterThan(7);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await arrives(page, 0, 0.001, "back at the first picture");
});

test("leaving takes the camera away, coming back starts it again", async ({ page }) => {
  await page.goto("/");
  await live(page);
  await page.locator(".slide--room").getByRole("link", { name: "Book appointment" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Book an appointment" })).toBeVisible();
  await expect(page.getByText("This page is not built yet.")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveClass(/is-live/);
  await page.getByRole("link", { name: "STONELABSKIN, home" }).click();
  await live(page);
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("with reduced motion every section shows its still picture", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("canvas")).toHaveCount(0);
  const heights = await page
    .locator(".stop:not(.stop--walk) .stop__pic")
    .evaluateAll((all) => all.map((e) => (e as HTMLElement).offsetHeight));
  expect(heights).toHaveLength(13);
  expect(Math.min(...heights)).toBeGreaterThan(400);
});

test("overlays open, keep the focus and give it back", async ({ page }) => {
  await page.goto("/");
  await live(page);
  for (const name of ["search", "bag", "menu"]) {
    const opener = page.locator(`[data-open="${name}"]:visible`).first();
    if ((await opener.count()) === 0) continue; // not at this size
    await opener.click();
    const overlay = page.locator(".overlay");
    await expect(overlay.locator("> :last-child")).toBeVisible();
    for (let i = 0; i < 25; i++) await page.keyboard.press("Tab");
    expect(await overlay.evaluate((o) => o.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(overlay).toHaveCount(0);
    await expect(opener).toBeFocused();
  }
});

test("the bag starts empty, counts, changes and remembers", async ({ page }) => {
  await page.goto("/");
  await live(page);
  await expect(page.locator(".count b")).toHaveCount(0);
  const bag = page.getByRole("dialog", { name: "Your bag" });
  for (const id of ["essence", "serum"]) {
    await page.locator(`[data-add="${id}"]`).dispatchEvent("click");
    await expect(bag).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(bag).toHaveCount(0);
  }
  await page.locator('[data-add="essence"]').dispatchEvent("click");
  await expect(bag.getByRole("listitem")).toHaveCount(2);
  await bag.getByRole("button", { name: "One more, Essence" }).click();
  await bag.getByRole("button", { name: "Remove Serum" }).click();
  await expect(bag.getByRole("listitem")).toHaveCount(1);
  await page.reload();
  await page.locator('[data-add="essence"]').dispatchEvent("click");
  await expect(bag.getByRole("listitem")).toContainText("4");
});

test("no link leads nowhere", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("a[href]")
    .evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")!))]);
  expect(hrefs.length).toBeGreaterThan(30);
  for (const href of hrefs) {
    const [path, id] = href.split("#");
    if (path) expect((await request.get(path)).status(), href).toBe(200);
    else await expect(page.locator(`[id="${id}"]`), href).toHaveCount(1);
  }
});

test("is never wider than the screen, down to 320 px", async ({ page }) => {
  await page.goto("/");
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

for (const [name, reducedMotion] of [
  ["moving", "no-preference"],
  ["still", "reduce"],
] as const)
  test(`axe finds nothing, ${name}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    if (name === "moving") await live(page);
    const axe = new AxeBuilder({ page });
    // axe cannot see the picture on the canvas behind the words; design/checks/contrast.py measures the still ones
    if (name === "moving") axe.disableRules("color-contrast");
    const { violations } = await axe.analyze();
    expect(violations.map((v) => [v.id, v.nodes.slice(0, 4).map((n) => n.html)])).toEqual([]);
  });
