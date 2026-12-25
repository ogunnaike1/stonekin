import { expect, test } from "@playwright/test";
import { failOnComplaints } from "./clean";

failOnComplaints();

test("finds by word, by kind and by depth, and keeps it in the address", async ({ page }) => {
  await page.goto("/treatments");
  const kinds = page.locator(".mcat");
  await expect(kinds).toHaveCount(9);
  const find = page.getByLabel("Find a treatment");
  await find.fill("hot stone");
  await expect(kinds).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Body massage" })).toBeVisible();
  await expect(page).toHaveURL(/find=hot(\+|%20)stone/);
  await page.reload();
  await expect(find).toHaveValue("hot stone");
  await expect(kinds).toHaveCount(1);
  await find.fill("masage");
  await expect(page.getByText("No match for “masage”")).toBeVisible();
  await page.getByRole("button", { name: "Show all nine" }).click();
  await expect(kinds).toHaveCount(9);
  await page.getByRole("button", { name: "The surface" }).click();
  await expect(kinds).toHaveCount(4); // lashes, brows, pedicure, and full skincare at every depth
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByLabel("Show one kind").selectOption("Brows");
  await expect(kinds).toHaveCount(1);
  await expect(page).toHaveURL(/kind=brows/);
});

test("several treatments go into one booking, kept in the address", async ({ page }) => {
  await page.goto("/treatments");
  const tray = page.locator(".tray");
  await expect(tray).toBeHidden();
  for (const name of ["Hydrating facial", "Brow tint", "Classic pedicure"]) {
    const add = page.getByRole("button", { name: `${name}, in your booking` });
    await add.focus();
    await page.keyboard.press("Enter");
    await expect(add).toHaveAttribute("aria-pressed", "true");
  }
  await expect(tray).toContainText("3 treatments");
  await expect(page).toHaveURL(/t=hydrating-facial&t=brow-tint&t=classic-pedicure/);
  await page.reload();
  await expect(tray).toContainText("3 treatments");
  await page.getByRole("button", { name: "Brow tint, in your booking" }).press("Space");
  await expect(tray).toContainText("Hydrating facial and Classic pedicure");
  await tray.getByRole("link", { name: "See free times" }).click();
  await expect(page).toHaveURL(/\/book\?t=hydrating-facial&t=classic-pedicure$/);
  await expect(page.getByRole("main").getByRole("listitem")).toHaveText([
    "Hydrating facial",
    "Classic pedicure",
  ]);
});

test("what needs a skin check cannot be booked, not even through the address", async ({ page }) => {
  await page.goto("/treatments?t=laser-hair-removal&t=laser-and-aesthetics&t=nonsense");
  await expect(page.locator(".tray")).toBeHidden();
  const laser = page.locator("#laser-and-aesthetics");
  await expect(laser.getByRole("button")).toHaveCount(1);
  await laser.getByRole("button", { name: "Skin check for laser and aesthetics" }).click();
  await expect(page).toHaveURL(/[?&]t=skin-check$/);
  await page.goto("/treatments/laser-and-aesthetics");
  const book = page.getByRole("main").getByRole("link", { name: "Book a skin check" });
  await expect(book).toHaveAttribute("href", "/book?t=skin-check");
});

test("the list follows the scroll", async ({ page }) => {
  await page.goto("/treatments");
  await expect(page.locator("#pedicure")).toBeVisible(); // not the loading state any more
  for (const [slug, name] of [
    ["pedicure", "Pedicure"],
    ["spa-therapy", "Spa therapy"],
  ]) {
    await page.locator(`#${slug}`).evaluate((s) => s.scrollIntoView());
    await expect(page.locator(".mnav [aria-current]")).toHaveText(name!);
  }
});

test("one treatment: a Book button is always in reach", async ({ page, isMobile }) => {
  await page.goto("/treatments/advanced-facials");
  await expect(page.getByRole("main").getByRole("link", { name: "Book this" })).toBeVisible();
  await page.locator("#main > section").last().scrollIntoViewIfNeeded();
  const book = isMobile
    ? page.locator(".buybar").getByRole("link", { name: "Book this" })
    : page.locator(".head").getByRole("link", { name: "Book appointment" });
  await expect(book).toBeInViewport();
  if (isMobile) await expect(page.locator(".dock")).not.toBeInViewport();
  const beds = await page
    .locator(".sess__core li")
    .evaluateAll((all) => all.map((li) => (li as HTMLElement).offsetHeight));
  expect(beds[2]).toBeGreaterThan(beds[0]!); // 25 minutes stand taller than 10
  expect(beds[0]).toBeGreaterThan(beds[4]!);
});
