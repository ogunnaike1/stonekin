import { expect, test } from "@playwright/test";
import { failOnComplaints } from "./clean";

failOnComplaints();

test("spa: the afternoon adds up, and lives in the address", async ({ page }) => {
  await page.goto("/spa");
  const part = (name: string) => page.locator(".aft__b", { hasText: name });
  const total = page.locator(".aft").getByRole("status");
  const go = page.locator(".aft").getByRole("link", { name: "See free times" });
  await expect(total).toHaveText("1 hour 45 minutes");
  await expect(go).toHaveAttribute("href", "/book?t=spa-therapy&t=body-massage");
  await part("Pedicure").focus();
  await page.keyboard.press("Space");
  await expect(total).toHaveText("2 hours 25 minutes");
  await expect(page).toHaveURL(/t=spa-therapy&t=body-massage&t=pedicure/);
  // drawn to scale: 60 minutes against 40
  await expect
    .poll(() =>
      page.locator(".aft__bar i").evaluateAll((all) => {
        const [, massage, pedicure] = all.map((i) => i.getBoundingClientRect().width);
        return Math.abs(massage! / pedicure! - 1.5) < 0.05;
      }),
    )
    .toBe(true);
  for (const name of ["Spa therapy", "Body massage", "Pedicure"]) {
    await part(name).click();
    await expect(part(name)).toHaveAttribute("aria-pressed", "false");
  }
  await expect(total).toHaveText("Pick something");
  await expect(go).toHaveAttribute("href", "/book");
  await page.reload();
  await expect(total).toHaveText("Pick something");
});

test("results: the slider follows keys and finger, the frames follow the filter", async ({
  page,
}) => {
  await page.goto("/results");
  const slab = page.locator("[data-ba]");
  const x = () => slab.evaluate((s) => parseFloat(s.style.getPropertyValue("--x")));
  await page.getByRole("slider").focus();
  await page.keyboard.press("ArrowRight");
  expect(await x()).toBe(43);
  const box = (await slab.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(await x()).toBeCloseTo(80, 0);
  const frames = page.locator(".resg figure");
  await expect(frames).toHaveCount(6);
  await page.getByRole("button", { name: "Facials" }).click();
  await expect(frames).toHaveCount(2);
  await page.getByRole("button", { name: "Laser" }).click();
  await expect(frames).toHaveCount(1);
  await page.getByRole("button", { name: "Everything" }).click();
  await expect(frames).toHaveCount(6);
});

test("gallery: filters, and a viewer with buttons, keys and swipe", async ({ page }) => {
  await page.goto("/gallery");
  const hung = page.locator(".masonry figure");
  await expect(hung).toHaveCount(12);
  await page.getByRole("button", { name: "The spa" }).click();
  await expect(hung).toHaveCount(2);
  const opener = hung.first().getByRole("button");
  await opener.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog", { name: "Picture viewer" });
  const says = viewer.getByRole("status");
  await expect(says).toHaveText("Water and a candle, 1 of 2");
  await page.keyboard.press("ArrowRight");
  await expect(says).toHaveText("The room after dark, 2 of 2");
  await page.keyboard.press("ArrowRight");
  await expect(says).toHaveText("Water and a candle, 1 of 2");
  await viewer.getByRole("button", { name: "Previous picture" }).click();
  await expect(says).toHaveText("The room after dark, 2 of 2");
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width * 0.7, height * 0.4);
  await page.mouse.down();
  await page.mouse.move(width * 0.3, height * 0.4, { steps: 4 });
  await page.mouse.up();
  await expect(says).toHaveText("Water and a candle, 1 of 2");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(opener).toBeFocused();
  await page.getByRole("button", { name: "Results" }).click();
  await expect(page.getByRole("heading", { name: "No results to show yet" })).toBeVisible();
});
