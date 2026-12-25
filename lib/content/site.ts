export const nav: { name: string; href: string; mega?: "treat" | "shop" }[] = [
  { name: "Treatments", href: "/treatments", mega: "treat" },
  { name: "Spa", href: "/spa" },
  { name: "Results", href: "/results" },
  { name: "About", href: "/about" },
  { name: "Gallery", href: "/gallery" },
  { name: "Shop", href: "/shop", mega: "shop" },
  { name: "Contact", href: "/contact" },
];

export const depths = [
  { d: 1, name: "The surface", line: "Lashes, brows and nails. Nothing here goes below the skin." },
  {
    d: 2,
    name: "Outer skin",
    line: "The part you can see and touch. Cleansing, exfoliating, masks.",
  },
  {
    d: 3,
    name: "Living skin",
    line: "Where new skin is made. Peels and devices work at this level.",
  },
  {
    d: 4,
    name: "Deep skin",
    line: "Hair roots sit here. Always a consultation and a patch test first.",
  },
  { d: 5, name: "Muscle", line: "Under the skin altogether. Pressure, heat and water." },
] as const;

export type Depth = 0 | 1 | 2 | 3 | 4 | 5;
export const depthName = (d: Depth) => (d ? depths[d - 1]!.name : "Every depth");

/** One hour, to scale. Sample timings until the clinic supplies its own. */
export const hour = [
  {
    minutes: 10,
    name: "Talk and look",
    line: "Your skin under the lamp, and what you want from the visit.",
  },
  { minutes: 10, name: "Cleanse", line: "The day comes off first." },
  { minutes: 25, name: "Treatment", line: "The part you came for, chosen after we have looked." },
  { minutes: 10, name: "Rest", line: "Lights down, nobody talking." },
  { minutes: 5, name: "Aftercare", line: "What to do tonight, and what to leave alone." },
];
