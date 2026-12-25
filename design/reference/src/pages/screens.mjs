import { tbd } from "../parts.mjs";
// Index of the design reference. Not part of the website.
const G = [
  [
    "Start here",
    [
      [
        "index",
        "Home",
        "First screen, then one walk through the clinic: counter, stones, couch, lamp, spa, green wall, shelf, door and street",
      ],
      ["styleguide", "Brand board", "Colour, type, the mark, glass, icons"],
    ],
  ],
  [
    "The clinic",
    [
      ["treatments", "Treatments", "Search, filter by depth, add several"],
      ["treatment", "One treatment", "The session drawn to scale"],
      ["spa", "The spa", "Put an afternoon together"],
      ["results", "Results", "Before and after, and the rules"],
      ["about", "About", ""],
      ["gallery", "Gallery", "Click a picture"],
      ["contact", "Contact", ""],
    ],
  ],
  [
    "Booking",
    [
      ["book-treatment", "Booking 1", "One treatment or several"],
      ["book", "Booking 2 and 3", "Day and time"],
      ["book-details", "Booking 4", "You"],
      ["booked", "Booked", ""],
    ],
  ],
  [
    "The shop",
    [
      ["shop", "Shop", "Filters, grid, build the set"],
      ["product", "Product", "Press “Turn it around” for live 3D"],
      ["bag", "Bag", ""],
      ["checkout", "Checkout", "Collect at your visit, or delivery"],
      ["confirmed", "Thank you", "Also the tracking page"],
      ["wishlist", "Wishlist", ""],
    ],
  ],
  [
    "The rest",
    [
      ["policies", "Policies", ""],
      ["states", "States", "Empty, slow, wrong"],
      ["404", "404", ""],
    ],
  ],
  [
    "Opened over a page",
    [
      ["board-mega-treatments", "Treatments menu", ""],
      ["board-mega-shop", "Shop menu", ""],
      ["board-search", "Search", ""],
      ["board-mobile-menu", "Phone menu", "Eight beds of stone"],
      ["board-bag-drawer", "Bag drawer", ""],
      ["board-quick-view", "Quick view", ""],
      ["board-change", "Change a step", ""],
      ["board-filter", "Filter sheet", "Phones and tablets"],
    ],
  ],
];
const all = G.flatMap(([, xs]) => xs.map((x) => x[0]));
export const order = all;
const card = ([f, t, d]) => {
  const n = all.indexOf(f);
  return `<li><a class="scr" href="${f}.html"><span class="scr__p" aria-hidden="true"><i class="scr__d" style="--x:${n % 4};--y:${Math.floor(n / 4)}"></i><i class="scr__m" style="--x:${n % 7};--y:${Math.floor(n / 7)}"></i></span><strong class="d-s">${t}</strong>${d ? `<span class="small muted">${d}</span>` : ""}</a></li>`;
};
export default [
  {
    file: "screens.html",
    title: "All screens, STONELABSKIN",
    js: [],
    body: `<main id="main" class="wrap pagepad"><div class="shop__top"><div><p class="word" style="margin-bottom:28px">STONELABSKIN</p><h1 class="d-xl">All screens</h1></div><p class="e-l">The design reference. Every page works at phone, tablet and desktop width. A ${tbd("dashed line")} marks something the brand still has to supply.</p></div>
  ${G.map(([g, xs]) => `<section class="scrs"><h2 class="d-m">${g}</h2><ul>${xs.map(card).join("")}</ul></section>`).join("")}</main>`,
  },
];
