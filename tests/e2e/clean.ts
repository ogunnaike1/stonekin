import { expect, test } from "@playwright/test";

/** Anything the browser complains about fails the test that caused it. */
export function failOnComplaints() {
  let complaints: string[] = [];
  test.beforeEach(({ page }) => {
    complaints = [];
    page.on("pageerror", (e) => complaints.push(String(e)));
    page.on("console", (m) => m.type() === "error" && complaints.push(m.text()));
    page.on("response", (r) => r.status() >= 400 && complaints.push(`${r.status()} ${r.url()}`));
  });
  test.afterEach(() => expect(complaints).toEqual([]));
}
