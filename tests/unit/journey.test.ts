import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { eyeAt, placeAt, type Mark } from "@/components/home/journey/road";
import type { Road } from "@/components/home/journey/types";
import { tooThin } from "@/components/home/journey/why";

const dir = join(import.meta.dirname, "../../public/journey");

describe("the road", () => {
  const marks: Mark[] = [
    [0, 0],
    [1000, 10],
    [1500, 10],
    [2500, 20],
  ];
  it("starts and ends at its first and last stop", () => {
    expect(placeAt(marks, -50)).toBe(0);
    expect(placeAt(marks, 9999)).toBe(20);
    expect(placeAt([], 100)).toBe(0);
  });
  it("waits while a section is pinned, and never runs backwards", () => {
    expect(placeAt(marks, 1250)).toBe(10);
    const places = Array.from({ length: 260 }, (_, i) => placeAt(marks, i * 10));
    expect(places).toEqual(places.toSorted((a, b) => a - b));
  });
});

describe.each(["d", "m"])("public/journey/%s", (kind) => {
  const road = JSON.parse(readFileSync(join(dir, `${kind}.json`), "utf8")) as Road;
  it("has a picture and its depth for every place in the list", () => {
    const files = new Set(readdirSync(join(dir, kind)));
    const missing = road.keys.flatMap((k, i) => {
      const n = String(i).padStart(3, "0");
      return [`${n}.webp`, `${n}z.webp`, ...(k.a ? [`${n}b.webp`] : [])].filter(
        (f) => !files.has(f),
      );
    });
    expect(missing).toEqual([]);
  });
  it("puts the camera exactly on a picture at that picture's place", () => {
    road.keys.forEach((k, i) => {
      const eye = eyeAt(road.keys, i);
      expect(Math.hypot(...eye.p.map((v, n) => v - k.p[n]!))).toBeLessThan(1e-9);
    });
  });
});

describe("the connection", () => {
  const site = "stonelabskin.example";
  it("stops the camera for data saver and 2g only", () => {
    expect(tooThin({ saveData: true, effectiveType: "4g" }, site)).toMatch(/data saver/);
    expect(tooThin({ effectiveType: "2g" }, site)).toMatch(/2g/);
    expect(tooThin({ effectiveType: "slow-2g" }, site)).toMatch(/slow-2g/);
    expect(tooThin({ saveData: false, effectiveType: "3g" }, site)).toBeUndefined();
    expect(tooThin({ effectiveType: "4g" }, site)).toBeUndefined();
    expect(tooThin(undefined, site)).toBeUndefined();
  });
  it("is not looked at on this computer", () => {
    for (const here of ["localhost", "127.0.0.1", "[::1]"])
      expect(tooThin({ saveData: true, effectiveType: "slow-2g" }, here)).toBeUndefined();
  });
});
