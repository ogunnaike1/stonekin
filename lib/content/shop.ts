/* The shop is a side shelf: five products in the order they go on, and the five in one box.
   Prices, sizes, ingredients, benefits and NAFDAC numbers are the brand's to give: null, never a guess. */
import type { Depth } from "./site";

export type ProductKind = "single" | "set" | "body" | "tools";

export type Product = {
  id: string;
  /** Where it goes on, 1 to 5. 0 is all five. */
  layer: Depth;
  kind: ProductKind;
  name: string;
  type: string;
  what: string;
  img: string;
  /** What the picture shows. */
  alt: string;
  find?: string;
  /** Samples from the design, to be replaced by real stock and dates. */
  isNew?: boolean;
  soldOut?: boolean;
  /** Its own page. */
  pictures: { img: string; alt: string }[];
  /** It can be turned round in 3D. */
  model?: boolean;
  use: string[];
  size: string | null;
  priceKobo: number | null;
  nafdac: string | null;
  draft: boolean;
};

const GROUP = { img: "hero_home_m", alt: "All five products on their stone plinths" };
const CORE = { img: "product_core", alt: "Five discs of green stone, stacked" };
const UNKNOWN = { size: null, priceKobo: null, nafdac: null, draft: true };

/** The five steps, from the skin up. */
export const layers = [
  { n: 1, verb: "Cleanse", what: "Takes the day off, so the rest can reach you." },
  { n: 2, verb: "Prepare", what: "Water first. Damp skin takes a serum better." },
  { n: 3, verb: "Treat", what: "The concentrated step, chosen for one concern." },
  { n: 4, verb: "Seal", what: "Cream goes over serum and holds it there." },
  { n: 5, verb: "Protect", what: "Last on every morning, before you step outside." },
] as const;

export const products: Product[] = [
  {
    id: "cleanser",
    layer: 1,
    kind: "single",
    name: "Cleanser",
    type: "Gel wash for face and neck",
    what: layers[0].what,
    img: "product_cleanser",
    alt: "Cleanser: a tall frosted bottle with a dark green stone cap",
    find: "facial",
    isNew: true,
    pictures: [
      { img: "product_cleanser", alt: "Cleanser, with a dark green stone cap" },
      GROUP,
      CORE,
    ],
    use: [
      "Start here, on wet skin.",
      "Massage over face and neck, then rinse.",
      "Pat dry, then essence while skin is still damp.",
    ],
    ...UNKNOWN,
  },
  {
    id: "essence",
    layer: 2,
    kind: "single",
    name: "Essence",
    type: "Watery first layer",
    what: layers[1].what,
    img: "product_essence",
    alt: "Essence: a clear glass bottle with a deep green stone cap",
    pictures: [
      { img: "product_essence", alt: "Essence, with a deep green stone cap" },
      GROUP,
      CORE,
    ],
    use: ["Cleanse first. Leave skin damp.", "Press in with flat hands.", "Then serum."],
    ...UNKNOWN,
  },
  {
    id: "serum",
    layer: 3,
    kind: "single",
    name: "Serum",
    type: "Concentrated treatment",
    what: layers[2].what,
    img: "product_serum",
    alt: "Serum: glass bottle with a banded stone cap",
    pictures: [
      { img: "product_serum", alt: "Serum: glass bottle with a banded stone cap" },
      { img: "product_serum_open", alt: "Serum, opened: the dropper lifted out of the bottle" },
      GROUP,
      CORE,
    ],
    model: true,
    use: [
      "Cleanse, then essence. Leave skin slightly damp.",
      "Press in with flat hands.",
      "Wait a minute, then cream.",
    ],
    ...UNKNOWN,
  },
  {
    id: "cream",
    layer: 4,
    kind: "single",
    name: "Cream",
    type: "Moisturiser in a glass jar",
    what: layers[3].what,
    img: "product_cream",
    alt: "Cream: a glass jar with a jade stone lid, on green stone",
    find: "for daytime",
    pictures: [{ img: "product_cream", alt: "Cream, in a glass jar with a jade lid" }, GROUP, CORE],
    use: [
      "After serum, once it has settled.",
      "Smooth over face and neck.",
      "In the morning, day cream goes on last.",
    ],
    ...UNKNOWN,
  },
  {
    id: "daycream",
    layer: 5,
    kind: "single",
    name: "Day cream",
    type: "Final morning layer",
    what: layers[4].what,
    img: "product_daycream",
    alt: "Day cream: a white bottle with a pearl stone cap",
    find: "for daytime",
    soldOut: true,
    pictures: [{ img: "product_daycream", alt: "Day cream, with a pearl stone cap" }, GROUP, CORE],
    use: [
      "Last step, mornings only.",
      "Smooth over face and neck.",
      "Put it on before you step outside.",
    ],
    ...UNKNOWN,
  },
];

export const fullSet: Product = {
  id: "full-set",
  layer: 0,
  kind: "set",
  name: "The full set",
  type: "All five, boxed in order",
  what: "Cleanse, prepare, treat, seal, protect. One of each.",
  img: "hero_home_m",
  alt: "All five products on their stone plinths",
  pictures: [GROUP, CORE],
  use: [
    "From the darkest stone to the palest.",
    "Cleanser, essence, serum, cream.",
    "Day cream last, mornings only.",
  ],
  ...UNKNOWN,
};

/** Everything that can go in the bag, in the order the shop shows it. */
export const shelf: Product[] = [...products, fullSet];
export const productById = (id: string) => shelf.find((p) => p.id === id);
export const productHref = (p: Pick<Product, "id">) => `/shop/${p.id}`;

/** Where a parcel can go. The state sets the price and the days, both to be confirmed. */
export const states =
  "Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,FCT Abuja,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara".split(
    ",",
  );
