import { describe, expect, it } from "vitest";
import { checkMessage } from "@/lib/message";

const good = { name: "Ada", phone: "", email: "ada@example.com", topic: "spa", message: "Hello" };

describe("checkMessage", () => {
  it("accepts a phone number or an email address", () => {
    expect(checkMessage(good)).toBeUndefined();
    expect(checkMessage({ ...good, email: "", phone: "0803 000 0000" })).toBeUndefined();
  });
  it("wants one way to reply", () => {
    expect(checkMessage({ ...good, email: "" })).toHaveProperty("phone");
  });
  it("tells all the mistakes at once", () => {
    const mistakes = checkMessage({ name: " ", phone: "", email: "", topic: "spa", message: "" });
    expect(Object.keys(mistakes!).sort()).toEqual(["message", "name", "phone"]);
  });
  it("refuses what no form would send", () => {
    for (const odd of [null, "x", {}, { ...good, topic: "other things" }, { ...good, name: 4 }])
      expect(checkMessage(odd)).toBeDefined();
    expect(checkMessage({ ...good, message: "x".repeat(2001) })).toHaveProperty("message");
  });
});
