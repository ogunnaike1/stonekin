/* The nine kinds of treatment and what is on each menu. Phase 3 reads all of this from the database instead.
   `draft: true` marks words the clinic has not confirmed yet. `null` is something only the clinic can say:
   it is shown as "Price to confirm" or "Time to confirm", never guessed. */
import type { Depth } from "./site";

export type MenuItem = {
  slug: string;
  name: string;
  /** What happens, in plain words. No promise about a result. */
  line: string;
  minutes: number | null;
  priceKobo: number | null;
  draft: boolean;
};

export type Step = { name: string; minutes: number; line: string };

export type Treatment = {
  slug: string;
  /** The tray it stands on: "tray-facials" in public/journey/*.json. */
  id: string;
  /** How deep it works: 1 is the surface, 5 is muscle, 0 is all of them. A proposal, for the lead practitioner to confirm. */
  depth: Depth;
  /** The site books a skin check first, and staff book the treatment itself. */
  checkFirst?: boolean;
  name: string;
  img: string;
  /** What the picture shows. */
  alt: string;
  line: string;
  /** Other words people may search by. */
  find?: string;
  minutes: number | null;
  priceKobo: number | null;
  items: MenuItem[];
  /** Its own page. */
  page: {
    /** The name on two lines, where it breaks well. */
    title: string[];
    intro: string;
    /** Sample timings until the clinic supplies its own. The page says so. */
    steps: Step[];
    /** The second picture, from img/ or journey/still/. */
    room: { img: string; alt: string; position?: string };
    lastQuestion: string;
    goesWith: [string, string, string];
    draft: boolean;
  };
};

const item = (slug: string, name: string, line: string): MenuItem => ({
  slug,
  name,
  line,
  minutes: null,
  priceKobo: null,
  draft: true,
});

/** The rhythm of the design's sample hour: 10, 10, 25, 10 and 5 minutes. */
const SAMPLE = [10, 10, 25, 10, 5] as const;
type FiveSteps = [
  [string, string],
  [string, string],
  [string, string],
  [string, string],
  [string, string],
];
const steps = (five: FiveSteps): Step[] =>
  five.map(([name, line], i) => ({ name, line, minutes: SAMPLE[i]! }));
const AFTER: [string, string] = [
  "Aftercare",
  "What to do tonight, and what to leave alone. You get it in writing.",
];

export const treatments: Treatment[] = [
  {
    slug: "advanced-facials",
    id: "facials",
    depth: 2,
    name: "Advanced facials",
    img: "treat_facial",
    alt: "A bowl of pale green clay mask with a brush, folded towels and eucalyptus",
    line: "Deep cleansing, exfoliation and a mask, chosen after a skin check.",
    minutes: null,
    priceKobo: null,
    items: [
      item(
        "hydrating-facial",
        "Hydrating facial",
        "A gentle cleanse, light exfoliation and a mask for dry skin.",
      ),
      item(
        "deep-cleansing-facial",
        "Deep cleansing facial",
        "Steam, two rounds of cleansing, and extraction where it is needed.",
      ),
      item(
        "clay-mask-facial",
        "Clay mask facial",
        "Cleanse, exfoliate, then a clay mask brushed on and left to rest.",
      ),
    ],
    page: {
      title: ["Advanced", "facials"],
      intro:
        "Deep cleansing, exfoliation and a mask, chosen after a skin check. No two are quite the same.",
      steps: steps([
        ["Talk and look", "We ask what your skin has been doing, then look at it under the lamp."],
        ["Cleanse", "Two rounds, warm towels in between."],
        [
          "Treatment",
          "Exfoliation, extraction or a mask. Which one depends on the first ten minutes.",
        ],
        ["Rest", "Lights down, nobody talking."],
        AFTER,
      ]),
      room: { img: "room_lamp", alt: "The magnifying lamp in front of green stone" },
      lastQuestion: "Can I wear make-up afterwards?",
      goesWith: ["body-massage", "brows", "full-skincare"],
      draft: true,
    },
  },
  {
    slug: "skin-treatments",
    id: "skin",
    depth: 3,
    name: "Skin treatments",
    img: "treat_skin",
    alt: "Four glass ampoules on a brass tray, on dark green stone",
    line: "Peels and device sessions for texture, tone and congestion.",
    minutes: null,
    priceKobo: null,
    items: [
      item(
        "light-chemical-peel",
        "Light chemical peel",
        "A thin layer of peeling solution, timed, then taken off.",
      ),
      item(
        "microdermabrasion",
        "Microdermabrasion",
        "A hand-held tip polishes the outer layer of the skin.",
      ),
    ],
    page: {
      title: ["Skin", "treatments"],
      intro:
        "Peels and device sessions for texture, tone and congestion. We look first, and start gently.",
      steps: steps([
        ["Talk and look", "What you have used on your skin lately, then a look under the lamp."],
        ["Prepare", "A cleanse, and cover for the parts that need it."],
        ["Treatment", "A peel or a device session. Which one depends on what we have seen."],
        ["Cool down", "Cool cloths, lights down."],
        AFTER,
      ]),
      room: {
        img: "still/lamp",
        alt: "The lamp over the couch, in front of the green stone arch",
        position: "38% 50%",
      },
      lastQuestion: "Can I go back to work the same day?",
      goesWith: ["advanced-facials", "eyelash-treatments", "full-skincare"],
      draft: true,
    },
  },
  {
    slug: "spa-therapy",
    id: "spa",
    depth: 5,
    name: "Spa therapy",
    img: "treat_spa",
    alt: "A brass bowl of still water beside a lit candle",
    line: "Steam, warmth and water, taken slowly.",
    minutes: null,
    priceKobo: null,
    items: [
      item(
        "steam-and-body-scrub",
        "Steam and body scrub",
        "Steam first, then a full-body scrub and a warm rinse.",
      ),
      item("warm-body-wrap", "Warm body wrap", "Wrapped and warm, in a quiet room, lying still."),
    ],
    page: {
      title: ["Spa", "therapy"],
      intro: "Steam, warmth and water, taken slowly. There is nothing for you to do.",
      steps: steps([
        ["Arrive", "We ask how you are, and how warm you like it."],
        ["Steam", "Warm air and eucalyptus, for as long as it is comfortable."],
        ["Treatment", "A scrub or a wrap, in a warm room."],
        ["Rest", "Candles, water, nobody talking."],
        AFTER,
      ]),
      room: {
        img: "still/water",
        alt: "The brass bowl on its stone table beside the couch",
        position: "46% 50%",
      },
      lastQuestion: "What do I wear?",
      goesWith: ["body-massage", "pedicure", "advanced-facials"],
      draft: true,
    },
  },
  {
    slug: "body-massage",
    id: "massage",
    depth: 5,
    name: "Body massage",
    img: "treat_massage",
    alt: "Smooth dark stones on a folded emerald towel",
    line: "Full-body work, from light pressure to deep. Warm stones if you like heat.",
    minutes: null,
    priceKobo: null,
    items: [
      item("swedish-massage", "Swedish massage", "Long, light strokes over the whole body."),
      item(
        "deep-tissue-massage",
        "Deep tissue massage",
        "Slow, firm pressure on the back, shoulders and legs.",
      ),
      item(
        "hot-stone-massage",
        "Hot stone massage",
        "Warm stones rest on the back, then move with the hands.",
      ),
    ],
    page: {
      title: ["Body", "massage"],
      intro: "Full-body work, from light pressure to deep. Warm stones if you like heat.",
      steps: steps([
        ["Talk first", "How firm you like it, and anywhere we should leave alone."],
        ["Settle", "Warm towels, and a few minutes to lie still."],
        ["Massage", "Light pressure to deep. We ask first, and again halfway."],
        ["Rest", "Lights down, nobody talking."],
        AFTER,
      ]),
      room: {
        img: "still/pillow",
        alt: "The couch made up with white linen, towels rolled at its head",
        position: "72% 50%",
      },
      lastQuestion: "What do I wear?",
      goesWith: ["spa-therapy", "pedicure", "advanced-facials"],
      draft: true,
    },
  },
  {
    slug: "laser-and-aesthetics",
    id: "laser",
    depth: 4,
    checkFirst: true,
    name: "Laser and aesthetics",
    img: "treat_laser",
    alt: "A white hand-held device resting on dark green stone beside folded towels",
    line: "Light-based sessions, after a consultation and a patch test.",
    minutes: null,
    priceKobo: null,
    items: [
      item(
        "laser-hair-removal",
        "Laser hair removal",
        "Short pulses of light aimed at the hair root, over several visits.",
      ),
      item(
        "laser-skin-resurfacing",
        "Laser skin resurfacing",
        "Light passes over the skin, one small section at a time.",
      ),
    ],
    page: {
      title: ["Laser and", "aesthetics"],
      intro:
        "Light-based sessions, after a consultation and a patch test. We never start without both.",
      steps: steps([
        ["Talk and look", "Your skin under the lamp, and how the patch test went."],
        ["Prepare", "The skin is cleaned, and your eyes are covered."],
        ["Treatment", "Short pulses of light, one small section at a time."],
        ["Cool down", "Cool cloths, lights down."],
        AFTER,
      ]),
      room: {
        img: "hero_lamp",
        alt: "The magnifying lamp from below, as you see it lying down",
        position: "78% 50%",
      },
      lastQuestion: "How many visits does it take?",
      goesWith: ["skin-treatments", "advanced-facials", "full-skincare"],
      draft: true,
    },
  },
  {
    slug: "eyelash-treatments",
    id: "lashes",
    depth: 1,
    name: "Eyelash treatments",
    img: "treat_lash",
    alt: "A tray of lash extensions and a pair of gold tweezers",
    line: "Classic, hybrid or volume sets, placed lash by lash.",
    minutes: null,
    priceKobo: null,
    items: [
      item("classic-lash-set", "Classic lash set", "One extension on each natural lash."),
      item(
        "volume-lash-set",
        "Volume lash set",
        "Small fans of very fine lashes, placed one by one.",
      ),
    ],
    page: {
      title: ["Eyelash", "treatments"],
      intro:
        "Classic, hybrid or volume sets, placed lash by lash. You lie down and close your eyes.",
      steps: steps([
        [
          "Talk and look",
          "The length and curl you would like, and what your own lashes can carry.",
        ],
        ["Clean", "Your lashes are cleaned, and the lower ones are covered."],
        ["Placing", "Lash by lash, with your eyes closed the whole time."],
        ["Rest", "A few still minutes while everything sets."],
        ["Aftercare", "How to wash and brush them. You get it in writing."],
      ]),
      room: {
        img: "room_towels",
        alt: "Rolled white towels and a pillow in front of green stone",
      },
      lastQuestion: "Can I wear mascara afterwards?",
      goesWith: ["brows", "advanced-facials", "pedicure"],
      draft: true,
    },
  },
  {
    slug: "brows",
    id: "brows",
    depth: 1,
    name: "Brows",
    img: "treat_brow",
    alt: "Brow brushes, a dish of tint and a spool of thread on terrazzo",
    line: "Shaping, tinting and semi-permanent strokes.",
    minutes: null,
    priceKobo: null,
    items: [
      item(
        "brow-shaping",
        "Brow shaping",
        "Measured first, then shaped with thread, wax or tweezers.",
      ),
      item("brow-tint", "Brow tint", "Colour brushed on, timed, then wiped away."),
      item("microblading", "Microblading", "Fine, semi-permanent strokes, drawn by hand."),
    ],
    page: {
      title: ["Brows"],
      intro: "Shaping, tinting and semi-permanent strokes. Measured first, then drawn.",
      steps: steps([
        ["Talk and measure", "The shape you like, marked on your face before anything is done."],
        ["Clean", "The skin is cleaned and dried."],
        ["Shape", "Shaping, tint or strokes, as we agreed at the start."],
        ["Check", "You sit up, look in the mirror, and we adjust."],
        AFTER,
      ]),
      room: {
        img: "still/lamp-night",
        alt: "The lamp in the evening, glowing in front of the green stone",
        position: "38% 50%",
      },
      lastQuestion: "Can I wear make-up afterwards?",
      goesWith: ["eyelash-treatments", "advanced-facials", "body-massage"],
      draft: true,
    },
  },
  {
    slug: "pedicure",
    id: "pedicure",
    depth: 1,
    name: "Pedicure",
    img: "treat_pedicure",
    alt: "A white foot bath with eucalyptus leaves, on terrazzo",
    line: "Soak, pumice, shape and polish.",
    minutes: null,
    priceKobo: null,
    items: [
      item("classic-pedicure", "Classic pedicure", "Soak, pumice, shape and polish."),
      item("spa-pedicure", "Spa pedicure", "The classic, with a scrub and a longer foot massage."),
    ],
    page: {
      title: ["Pedicure"],
      intro: "Soak, pumice, shape and polish, sitting back.",
      steps: steps([
        ["Soak", "Warm water and eucalyptus, while we ask what you would like."],
        ["Pumice", "Heels and edges, gently."],
        ["Shape and polish", "Nails cut, filed and polished, or left bare."],
        ["Rest", "Feet up while the polish dries."],
        AFTER,
      ]),
      room: {
        img: "still/bowl",
        alt: "The water bowl and a candle on the stone table, after dark",
        position: "70% 50%",
      },
      lastQuestion: "Can I bring my own polish?",
      goesWith: ["body-massage", "spa-therapy", "brows"],
      draft: true,
    },
  },
  {
    slug: "full-skincare",
    id: "full",
    depth: 0,
    name: "Full skincare",
    img: "treat_full",
    alt: "Five discs of green stone, stacked from dark to pale",
    line: "Treatments and home care planned together, over several visits.",
    find: "facial",
    minutes: null,
    priceKobo: null,
    items: [
      item(
        "skincare-plan",
        "Skincare plan",
        "A skin check, then treatments and home care written down together.",
      ),
      item(
        "plan-review",
        "Plan review",
        "We look again, and change the plan if your skin has changed.",
      ),
    ],
    page: {
      title: ["Full", "skincare"],
      intro: "Treatments and home care planned together, over several visits.",
      steps: steps([
        ["Talk and look", "What your skin has been doing, what you use, and what you want."],
        ["Cleanse", "The day comes off first."],
        ["First treatment", "Chosen after we have looked."],
        ["The plan", "The next visits and the care at home, written down together."],
        AFTER,
      ]),
      room: { img: "room_stone", alt: "The couch in front of the lit green stone arch" },
      lastQuestion: "Can I change the plan later?",
      goesWith: ["advanced-facials", "skin-treatments", "body-massage"],
      draft: true,
    },
  },
];

/** What stands for "not sure yet", and for every treatment that needs a look first. */
export const SKIN_CHECK = { slug: "skin-check", name: "Skin check" } as const;

/** All the words of one kind, for the search: its own and those of everything on its menu. */
export const wordsOf = (t: Treatment) =>
  [
    t.name,
    t.line,
    t.find,
    t.checkFirst && "skin check patch test",
    ...t.items.map((i) => `${i.name} ${i.line}`),
  ]
    .filter(Boolean)
    .join(" ");

export const kindBySlug = (slug: string) => treatments.find((t) => t.slug === slug);

/** Everything a visitor may put in one booking, by the slug in the address. What needs a skin check is not in here. */
export const bookable: ReadonlyMap<string, string> = new Map([
  [SKIN_CHECK.slug, SKIN_CHECK.name],
  ...treatments
    .filter((t) => !t.checkFirst)
    .flatMap((t): [string, string][] => [
      [t.slug, t.name],
      ...t.items.map((i): [string, string] => [i.slug, i.name]),
    ]),
]);

export const treatmentHref = (t: Treatment) => `/treatments/${t.slug}`;
/** Several treatments, one booking: the address repeats ?t=. */
export const bookingHref = (slugs: readonly string[]) =>
  slugs.length ? `/book?${slugs.map((s) => `t=${encodeURIComponent(s)}`).join("&")}` : "/book";
/** What needs a skin check is never booked directly: its Book button books the check. */
export const bookHref = (t: Treatment) => bookingHref([t.checkFirst ? SKIN_CHECK.slug : t.slug]);

/** "Before you book" on the treatments page: the same for every treatment. */
export const goodToKnow = [
  {
    q: "Patch tests",
    a: "Peels, tints and laser start with one. How many hours before is for the clinic to confirm.",
  },
  {
    q: "When not to come in",
    a: "Tell us first about pregnancy, recent peels, an active infection, or medicines that thin the skin. The lead practitioner is writing the full list.",
  },
  {
    q: "Moving or cancelling",
    a: "The notice we need, and any fee: to be confirmed by the clinic.",
  },
  {
    q: "Deposits",
    a: "How much is due when you book, and how it comes off the bill: to be confirmed by the clinic.",
  },
  {
    q: "Children and teenagers",
    a: "Age limits, and who must come with them: to be confirmed by the clinic.",
  },
];

/** What the written aftercare covers. The clinic fills in each one. */
export const afterwards = [
  { when: "Tonight", what: "What to leave off your skin, and what to put on." },
  { when: "Tomorrow", what: "What is normal, and sun protection." },
  { when: "This week", what: "When products can go back on, and when to come again." },
  { when: "Call us if", what: "The signs that need a person to look." },
];
