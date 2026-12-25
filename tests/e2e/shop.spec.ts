import { expect, test } from "@playwright/test";
import { failOnComplaints } from "./clean";

failOnComplaints();

test("shop: layer, word, filters and order, all in the address", async ({ page }) => {
  await page.goto("/shop");
  const cards = page.locator(".pgrid .pc");
  const tiles = page.locator(".pgrid .tile");
  await expect(cards).toHaveCount(6);
  await expect(tiles).toHaveCount(2);
  await page.getByRole("button", { name: "Treat" }).press("Enter");
  await expect(cards).toHaveCount(1);
  await expect(tiles).toHaveCount(0);
  await expect(page).toHaveURL(/layer=3/);
  await page.reload();
  await expect(cards.getByRole("heading")).toHaveText("Serum");
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByLabel("Search the shop").fill("glass jar");
  await expect(cards.getByRole("heading")).toHaveText("Cream");
  await page.getByLabel("Search the shop").fill("lipstick");
  await expect(page.getByText("No match for “lipstick”")).toBeVisible();
  await page.getByRole("button", { name: "Show everything" }).click();
  await expect(cards).toHaveCount(6);

  // the same fields stand beside the grid, or in a sheet
  const wide = (page.viewportSize()?.width ?? 0) > 1100;
  if (!wide) await page.getByRole("button", { name: "Filter" }).click();
  const fields = wide
    ? page.getByRole("complementary", { name: "Filters" })
    : page.getByRole("dialog", { name: "Filter products" });
  await fields.getByLabel("Single products").check();
  await fields.getByLabel("In stock now").check();
  if (!wide) {
    await expect(fields.getByRole("button", { name: "Show 4 products" })).toBeVisible();
    await fields.getByRole("button", { name: "Show 4 products" }).click();
    await expect(page.getByRole("button", { name: "Filter, 2" })).toBeVisible();
  }
  await expect(cards).toHaveCount(4);
  await page.getByLabel("Sort").selectOption("Name, A to Z");
  await expect(cards.getByRole("heading")).toHaveText(["Cleanser", "Cream", "Essence", "Serum"]);
});

test("shop: what is sold out asks for a number and never goes in the bag", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.getByRole("button", { name: "Add to bag, Day cream" })).toHaveCount(0);
  await page
    .locator(".lay")
    .getByRole("button", { name: /Day cream is sold out/ })
    .click();
  const ask = page.getByRole("dialog", { name: "Tell me when it is back" });
  await ask.getByRole("button", { name: "Tell me once" }).click();
  await expect(ask.getByRole("alert")).toBeVisible();
  await expect(ask.getByLabel(/Phone/)).toBeFocused();
  await ask.getByLabel(/Phone/).fill("0803 000 0000");
  await page.keyboard.press("Enter");
  await expect(ask.getByRole("alert")).toHaveCount(0);
  await expect(ask.getByRole("status")).toContainText("Your number was not saved");
});

test("shop: build the set, step by step", async ({ page }) => {
  await page.goto("/shop#order");
  const sum = page.locator(".order__sum");
  await expect(sum).toContainText("4 of 5 layers");
  await page.getByRole("button", { name: "Essence, in your set" }).click();
  await expect(sum).toContainText("3 of 5 layers");
  await expect(sum).toContainText("2 layers left out");
  await expect(page.locator(".core .off")).toHaveCount(2);
  await page.getByRole("button", { name: "Change Cream" }).click();
  await page.getByRole("button", { name: "Leave this layer out" }).click();
  await expect(sum).toContainText("2 of 5 layers");
  await sum.getByRole("button", { name: "Add 2 to bag" }).click();
  await expect(
    page.getByRole("dialog", { name: "Your bag" }).getByRole("listitem").getByRole("heading"),
  ).toHaveText(["Cleanser", "Serum"]);
});

test("shop: quick view", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones go straight to the product");
  await page.goto("/shop");
  const card = page.locator(".pc", { hasText: "Essence" });
  await card.hover();
  const opener = card.getByRole("button", { name: "Quick view, Essence" });
  test.skip(!(await opener.isVisible()), "tablets go straight to the product");
  await opener.click();
  const view = page.getByRole("dialog", { name: "Essence, quick view" });
  await expect(view).toContainText("Goes on after");
  await page.keyboard.press("Escape");
  await expect(view).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("wishlist: the heart saves, the page shows it, and it can be taken off", async ({ page }) => {
  await page.goto("/wishlist");
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
  await page.goto("/shop/serum");
  const heart = page.locator(".pdp__t").getByRole("button", { name: "Serum, on your wishlist" });
  await heart.focus();
  await page.keyboard.press("Enter");
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await page.goto("/wishlist");
  await expect(page.locator(".pc")).toHaveCount(1);
  await page.getByRole("button", { name: "Serum, on your wishlist" }).click();
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
});

test("product: pictures, quantity, bag, and what was seen before", async ({ page }) => {
  await page.goto("/shop/cream");
  await page.waitForFunction(() => localStorage["stonelabskin-saved"]?.includes("cream"));
  await page.goto("/shop/serum");
  await page.getByRole("button", { name: /^Picture 2/ }).click();
  await expect(page.locator(".gal__main > img")).toHaveAttribute("src", /serum_open/);
  await expect(page.locator(".gal__n")).toHaveText("2 of 4");
  await expect(page.locator(".recent").getByRole("link")).toHaveText([/Cream/]);
  await page.getByRole("button", { name: "Write a review" }).click();
  await expect(page.getByText("Reviews open with the first orders")).toBeVisible();
  const buy = page.locator("[data-mainbuy]");
  await buy.getByRole("button", { name: "One more, Serum" }).click();
  await buy.getByRole("button", { name: "Add to bag" }).click();
  const bag = page.getByRole("dialog", { name: "Your bag" });
  await expect(bag.getByRole("listitem")).toContainText("2");
  await bag.getByRole("link", { name: "Open the full bag" }).click();
  await expect(page).toHaveURL(/\/bag$/);
  await expect(page.getByRole("main").getByRole("heading", { level: 2 }).first()).toHaveText(
    "Serum",
  );
  await page.getByRole("button", { name: "Add to bag, Cleanser" }).click();
  await expect(page.getByText("Two products.")).toBeVisible();
  await page.getByLabel("Where is it going?").selectOption("Oyo");
  await expect(page.locator(".sum")).toContainText("Oyo, price and days to confirm");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Remove Serum" }).click();
  await page.getByRole("button", { name: "Remove Cleanser" }).click();
  await expect(page.getByText("Nothing in here yet")).toBeVisible();
});

test("product: the bottle turns in 3D, and says so when it cannot", async ({ page }) => {
  await page.goto("/shop/serum");
  await page.getByRole("button", { name: "Turn it around" }).click();
  const canvas = page.getByRole("img", { name: /Serum bottle in 3D/ });
  await expect(canvas).toBeFocused({ timeout: 20_000 });
  const cap = page.getByRole("button", { name: "Lift the cap" });
  await cap.click();
  await expect(cap).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Back to pictures" }).click();
  await expect(canvas).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Turn it around" })).toBeFocused();
});
