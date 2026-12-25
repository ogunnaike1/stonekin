// Everything the brand has not confirmed is a marked placeholder. Nothing here is a claim.
export const P = "₦00,000"; // price placeholder, always shown with a dashed underline

/* The clinic comes first. Nine kinds of treatment, each at the depth it works. d 1 is the surface, 5 is muscle, 0 is all of them.
   check: true means the site books a skin check first, and staff book the treatment itself.
   The depths are a proposal: the lead practitioner confirms where each treatment belongs before launch. */
export const treatments = [
  {
    id: "facials",
    d: 2,
    name: "Advanced facials",
    img: "treat_facial",
    line: "Deep cleansing, exfoliation and a mask, chosen after a skin check.",
  },
  {
    id: "skin",
    d: 3,
    name: "Skin treatments",
    img: "treat_skin",
    line: "Peels and device sessions for texture, tone and congestion.",
  },
  { id: "spa", d: 5, name: "Spa therapy", img: "treat_spa", line: "Steam, warmth and water, taken slowly." },
  {
    id: "massage",
    d: 5,
    name: "Body massage",
    img: "treat_massage",
    line: "Full-body work, from light pressure to deep. Warm stones if you like heat.",
  },
  {
    id: "laser",
    d: 4,
    check: true,
    name: "Laser and aesthetics",
    img: "treat_laser",
    line: "Light-based sessions, after a consultation and a patch test.",
  },
  {
    id: "lashes",
    d: 1,
    name: "Eyelash treatments",
    img: "treat_lash",
    line: "Classic, hybrid or volume sets, placed lash by lash.",
  },
  { id: "brows", d: 1, name: "Brows", img: "treat_brow", line: "Shaping, tinting and semi-permanent strokes." },
  { id: "pedicure", d: 1, name: "Pedicure", img: "treat_pedicure", line: "Soak, pumice, shape and polish." },
  {
    id: "full",
    d: 0,
    name: "Full skincare",
    img: "treat_full",
    line: "Treatments and home care planned together, over several visits.",
  },
];
export const depths = [
  { d: 1, name: "The surface", line: "Lashes, brows and nails. Nothing here goes below the skin." },
  { d: 2, name: "Outer skin", line: "The part you can see and touch. Cleansing, exfoliating, masks." },
  { d: 3, name: "Living skin", line: "Where new skin is made. Peels and devices work at this level." },
  { d: 4, name: "Deep skin", line: "Hair roots sit here. Always a consultation and a patch test first." },
  { d: 5, name: "Muscle", line: "Under the skin altogether. Pressure, heat and water." },
];
/* One hour, to scale. Sample timings until the clinic supplies its own. */
export const hour = [
  { m: 10, name: "Talk and look", line: "Your skin under the lamp, and what you want from the visit." },
  { m: 10, name: "Cleanse", line: "The day comes off first." },
  { m: 25, name: "Treatment", line: "The part you came for, chosen after we have looked." },
  { m: 10, name: "Rest", line: "Lights down, nobody talking." },
  { m: 5, name: "Aftercare", line: "What to do tonight, and what to leave alone." },
];

/* The shop is a side shelf: five products, in the order they go on. */
export const layers = [
  { n: 1, verb: "Cleanse", what: "Takes the day off, so the rest can reach you.", col: "Night green" },
  { n: 2, verb: "Prepare", what: "Water first. Damp skin takes a serum better.", col: "Deep green" },
  { n: 3, verb: "Treat", what: "The concentrated step, chosen for one concern.", col: "Green onyx" },
  { n: 4, verb: "Seal", what: "Cream goes over serum and holds it there.", col: "Jade" },
  { n: 5, verb: "Protect", what: "Last on every morning, before you step outside.", col: "Pearl" },
];
export const products = [
  { id: "cleanser", n: 1, name: "Cleanser", type: "Gel wash for face and neck", img: "product_cleanser", alt: "product_core" },
  { id: "essence", n: 2, name: "Essence", type: "Watery first layer", img: "product_essence", alt: "product_core" },
  { id: "serum", n: 3, name: "Serum", type: "Concentrated treatment", img: "product_serum", alt: "product_serum_open" },
  { id: "cream", n: 4, name: "Cream", type: "Moisturiser in a glass jar", img: "product_cream", alt: "product_core" },
  { id: "daycream", n: 5, name: "Day cream", type: "Final morning layer", img: "product_daycream", alt: "product_core" },
  { id: "set", n: 0, name: "The full set", type: "All five, boxed in order", img: "hero_home_m", alt: "product_core" },
];
export const states =
  "Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,FCT Abuja,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara".split(
    ",",
  );
