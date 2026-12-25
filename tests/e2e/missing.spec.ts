import { expect, test } from "@playwright/test";

for (const path of ["/nothing-here", "/shop/nothing", "/treatments/nothing"])
  test(`${path} is answered with the page for it`, async ({ page }) => {
    const answer = await page.goto(path);
    expect(answer?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Nobody is in this room" })).toBeVisible();
    await expect(page.locator(".head")).toHaveClass(/is-dark/);
    await page.getByRole("main").getByRole("link", { name: "See treatments" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Treatments" })).toBeVisible();
    await expect(page.locator(".head")).toHaveClass(/head--solid/);
  });
