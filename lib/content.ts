/* The words and lists of the design, until phase 3 reads them from the database.
   Everything the brand has not confirmed is shown with <ToSupply>. Nothing here is a claim. */

export type Treatment = {
  slug: string;
  /** The tray it stands on: "tray-facials" in public/journey/*.json. */
  id: string;
  /** How deep it works: 1 is the surface, 5 is muscle, 0 is all of them. A proposal, for the lead practitioner to confirm. */
  depth: 0 | 1 | 2 | 3 | 4 | 5;
  /** The site books a skin check first, and staff book the treatment itself. */
  checkFirst?: boolean;
  name: string;
  img: string;
  line: string;
  /** Other words people may search by. */
  find?: string;
};

export const treatments: Treatment[] = [
  {
    slug: "advanced-facials",
    id: "facials",
    depth: 2,
    name: "Advanced facials",
    img: "treat_facial",
    line: "Deep cleansing, exfoliation and a mask, chosen after a skin check.",
  },
  {
    slug: "skin-treatments",
    id: "skin",
    depth: 3,
    name: "Skin treatments",
    img: "treat_skin",
    line: "Peels and device sessions for texture, tone and congestion.",
  },
  {
    slug: "spa-therapy",
    id: "spa",
    depth: 5,
    name: "Spa therapy",
    img: "treat_spa",
    line: "Steam, warmth and water, taken slowly.",
  },
  {
    slug: "body-massage",
    id: "massage",
    depth: 5,
    name: "Body massage",
    img: "treat_massage",
    line: "Full-body work, from light pressure to deep. Warm stones if you like heat.",
  },
  {
    slug: "laser-and-aesthetics",
    id: "laser",
    depth: 4,
    checkFirst: true,
    name: "Laser and aesthetics",
    img: "treat_laser",
    line: "Light-based sessions, after a consultation and a patch test.",
  },
  {
    slug: "eyelash-treatments",
    id: "lashes",
    depth: 1,
    name: "Eyelash treatments",
    img: "treat_lash",
    line: "Classic, hybrid or volume sets, placed lash by lash.",
  },
  {
    slug: "brows",
    id: "brows",
    depth: 1,
    name: "Brows",
    img: "treat_brow",
    line: "Shaping, tinting and semi-permanent strokes.",
  },
  {
    slug: "pedicure",
    id: "pedicure",
    depth: 1,
    name: "Pedicure",
    img: "treat_pedicure",
    line: "Soak, pumice, shape and polish.",
  },
  {
    slug: "full-skincare",
    id: "full",
    depth: 0,
    name: "Full skincare",
    img: "treat_full",
    line: "Treatments and home care planned together, over several visits.",
    find: "facial",
  },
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

export const depthName = (d: Treatment["depth"]) => (d ? depths[d - 1]!.name : "Every depth");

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

export type Product = {
  id: string;
  layer: 1 | 2 | 3 | 4 | 5;
  name: string;
  type: string;
  what: string;
  img: string;
  find?: string;
};

/** The shop is a side shelf: five products, in the order they go on. */
export const products: Product[] = [
  {
    id: "cleanser",
    layer: 1,
    name: "Cleanser",
    type: "Gel wash for face and neck",
    what: "Takes the day off, so the rest can reach you.",
    img: "product_cleanser",
    find: "facial",
  },
  {
    id: "essence",
    layer: 2,
    name: "Essence",
    type: "Watery first layer",
    what: "Water first. Damp skin takes a serum better.",
    img: "product_essence",
  },
  {
    id: "serum",
    layer: 3,
    name: "Serum",
    type: "Concentrated treatment",
    what: "The concentrated step, chosen for one concern.",
    img: "product_serum",
  },
  {
    id: "cream",
    layer: 4,
    name: "Cream",
    type: "Moisturiser in a glass jar",
    what: "Cream goes over serum and holds it there.",
    img: "product_cream",
  },
  {
    id: "daycream",
    layer: 5,
    name: "Day cream",
    type: "Final morning layer",
    what: "Last on every morning, before you step outside.",
    img: "product_daycream",
  },
];

export const nav: { name: string; href: string; mega?: "treat" | "shop" }[] = [
  { name: "Treatments", href: "/treatments", mega: "treat" },
  { name: "Spa", href: "/spa" },
  { name: "Results", href: "/results" },
  { name: "About", href: "/about" },
  { name: "Gallery", href: "/gallery" },
  { name: "Shop", href: "/shop", mega: "shop" },
  { name: "Contact", href: "/contact" },
];

export const treatmentHref = (t: Treatment) => `/treatments/${t.slug}`;
export const productHref = (p: Product) => `/shop/${p.id}`;
/** What needs a skin check is never booked directly: its Book button books the check. */
export const bookHref = (t: Treatment) => `/book?t=${t.checkFirst ? "skin-check" : t.slug}`;
