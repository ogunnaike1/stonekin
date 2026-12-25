import { expect, test } from "@playwright/test";
import { failOnComplaints } from "./clean";

failOnComplaints();

test("contact: says what is wrong, where, and takes it back", async ({ page }) => {
  await page.goto("/contact?about=work");
  const form = page.getByRole("form", { name: "Send a message" });
  await expect(form.getByLabel("What is it about?")).toHaveValue("work");
  await form.getByRole("button", { name: "Send message" }).press("Enter");
  await expect(form.getByRole("alert")).toHaveText([
    "Tell us your name.",
    "Give a phone number or an email address, so we can reply.",
    "Write your message.",
  ]);
  const name = form.getByLabel("Your name");
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription("Tell us your name.");
  await name.fill("Ada");
  await expect(form.getByRole("alert")).toHaveCount(2);
  await form.getByLabel("Phone").fill("0803 555");
  await form.getByLabel("Email").fill("ada@");
  await form.getByLabel("Message", { exact: true }).fill("Can I look around?");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("alert")).toHaveText([
    "Nigerian mobile numbers have 11 digits, such as 0803 000 0000.",
    "Type the whole address, such as ada@example.com.",
  ]);
  await expect(form.getByLabel("Phone")).toBeFocused();
});

test("contact: is honest that nothing is sent yet, and keeps the words", async ({ page }) => {
  await page.goto("/contact");
  const form = page.getByRole("form", { name: "Send a message" });
  await form.getByLabel("Your name").fill("Ada");
  await form.getByLabel("Email").fill("ada@example.com");
  const message = form.getByLabel("Message", { exact: true });
  await message.fill("Can I look around?");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByRole("status")).toContainText("this was not sent");
  await expect(form.getByRole("button", { name: "Copy my message" })).toBeVisible();
  await expect(message).toHaveValue("Can I look around?");
});

test("contact: the map waits for a tap", async ({ page }) => {
  let asked = 0;
  await page.route("https://www.openstreetmap.org/**", (route) => {
    asked++;
    return route.fulfill({ contentType: "text/html", body: "<p>map</p>" });
  });
  await page.goto("/contact");
  await expect(page.getByRole("button", { name: "Show the map" })).toBeVisible();
  expect(asked).toBe(0);
  await page.getByRole("button", { name: "Show the map" }).press("Enter");
  await expect(page.getByTitle(/Map of Nigeria/)).toHaveCSS("opacity", "1");
  await expect(page.getByText("The pin comes with the clinic’s address.")).toBeVisible();
  expect(asked).toBe(1);
});
