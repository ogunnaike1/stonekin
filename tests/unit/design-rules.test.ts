import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findViolations } from "./design-rules";

const root = join(import.meta.dirname, "../../components");

describe("components/", () => {
  it("uses no raw hex, no shadow and no radius but rounded-pill", () => {
    const found = readdirSync(root, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(tsx?|css)$/.test(file))
      .flatMap((file) =>
        findViolations(readFileSync(join(root, file), "utf8")).map(
          (violation) => `components/${file} ${violation}`,
        ),
      );
    expect(found).toEqual([]);
  });
});

describe("the rules themselves", () => {
  it.each([
    'className="bg-[#0F3D33]"',
    'fill="#fff"',
    'color: "#0e2a23cc"',
    "color: #abc;",
    'className="shadow-lg"',
    'className="hover:shadow-none"',
    'className="drop-shadow-md"',
    "style={{ boxShadow: x }}",
    'className="rounded-lg"',
    'className="rounded-full"',
    'className="rounded-[4px]"',
    'className="md:rounded-t-pill"',
  ])("refuse %s", (source) => {
    expect(findViolations(source)).toHaveLength(1);
  });

  it.each([
    'className="rounded-pill bg-pearl text-ink"',
    '<a href="#add">Add</a>',
    '<a href="/treatments#face">Face</a>',
    "&#160;",
    "#treatments",
    "this.#bed = 1",
  ])("allow %s", (source) => {
    expect(findViolations(source)).toEqual([]);
  });
});
