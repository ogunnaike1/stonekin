import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bookable,
  bookHref,
  bookingHref,
  inHours,
  kindBySlug,
  pictures,
  shelf,
  treatments,
} from "@/lib/content";
import { finds } from "@/lib/find";
import { naira } from "@/lib/money";
import { nigerianPhone } from "@/lib/phone";

const root = join(import.meta.dirname, "../../public");
const file = (img: string) =>
  join(root, img.startsWith("still/") ? `journey/${img}.webp` : `img/${img}.webp`);

describe("content", () => {
  it("has nine kinds, every slug once, and names each unconfirmed thing a draft", () => {
    expect(treatments).toHaveLength(9);
    const slugs = treatments.flatMap((t) => [t.slug, ...t.items.map((i) => i.slug)]);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const i of treatments.flatMap((t) => t.items))
      if (i.minutes === null || i.priceKobo === null) expect(i.draft, i.slug).toBe(true);
  });
  it("never offers a treatment that needs a skin check", () => {
    for (const t of treatments.filter((x) => x.checkFirst)) {
      expect(bookHref(t)).toBe("/book?t=skin-check");
      for (const slug of [t.slug, ...t.items.map((i) => i.slug)])
        expect(bookable.has(slug), slug).toBe(false);
    }
  });
  it("points only to pictures and treatments that exist", () => {
    const all = [
      ...treatments.flatMap((t) => [t.img, t.page.room.img]),
      ...pictures.map((p) => p.img),
      ...shelf.flatMap((p) => [p.img, ...p.pictures.map((x) => x.img)]),
    ];
    expect(all.filter((img) => !existsSync(file(img)))).toEqual([]);
    for (const t of treatments)
      for (const other of t.page.goesWith) {
        expect(kindBySlug(other), other).toBeDefined();
        expect(other).not.toBe(t.slug);
      }
  });
  it("puts several treatments in one address", () => {
    expect(bookingHref(["brow-tint", "spa-pedicure"])).toBe("/book?t=brow-tint&t=spa-pedicure");
    expect(bookingHref([])).toBe("/book");
  });
});

describe("naira", () => {
  it("turns whole kobo into words", () => {
    expect(naira(1_850_000)).toBe("₦18,500");
    expect(naira(0)).toBe("₦0");
    expect(naira(105)).toBe("₦1.05");
    expect(naira(-50_000)).toBe("−₦500");
  });
  it("refuses half a kobo", () => expect(() => naira(10.5)).toThrow(RangeError));
});

describe("inHours", () => {
  it.each([
    [105, "1 hour 45 minutes"],
    [40, "40 minutes"],
    [120, "2 hours"],
    [0, ""],
  ])("says %i minutes", (minutes, said) => expect(inHours(minutes)).toBe(said));
});

describe("finds", () => {
  it("wants every word, in any order", () => {
    expect(finds("stone HOT", "Hot stone massage")).toBe(true);
    expect(finds("hot wax", "Hot stone massage")).toBe(false);
    expect(finds("  ", "anything")).toBe(false);
  });
});

describe("nigerianPhone", () => {
  it.each([
    "08030000000",
    "0803 000 0000",
    "+234 803 000 0000",
    "2348030000000",
    "+23408030000000",
  ])("reads %s", (typed) => expect(nigerianPhone(typed)).toBe("+2348030000000"));
  it.each(["", "0803 555 01", "12345678901", "+44 7700 900000", "080300000000"])(
    "refuses %s",
    (typed) => expect(nigerianPhone(typed)).toBeUndefined(),
  );
});
