import { readFileSync, existsSync } from "node:fs";
import {
  page,
  header,
  footer,
  dock,
  img,
  ico,
  glyph,
  depth,
  fault,
  btn,
  lnk,
  hole,
  price,
  tbd,
  bookPlate,
  strip,
  coreix,
} from "../parts.mjs";
import { templates } from "../overlays.mjs";
import { products, treatments, depths, hour } from "../data.mjs";

/* ---------- the journey: every section is a stop on one road through the clinic. js/journey.js moves the camera; these are the words and where they stand */
const road = (k) => {
  try {
    return JSON.parse(readFileSync(new URL(`../../journey/${k}.json`, import.meta.url)));
  } catch {
    return null;
  }
};
const R = { d: road("d"), m: road("m") };
/* where a point of the room stands in the still picture of a stop, in per cent: the same words sit in the same place when nothing moves */
const seen = (r, c, P) => {
  const [w, x, y, z] = c.q,
    A = [
      1 - 2 * (y * y + z * z),
      2 * (x * y + z * w),
      2 * (x * z - y * w),
      2 * (x * y - z * w),
      1 - 2 * (x * x + z * z),
      2 * (y * z + x * w),
      2 * (x * z + y * w),
      2 * (y * z - x * w),
      1 - 2 * (x * x + y * y),
    ],
    d = P.map((v, i) => v - c.p[i]),
    dt = (i) => A[i] * d[0] + A[i + 1] * d[1] + A[i + 2] * d[2],
    q = -dt(6),
    L = Math.max(r.w, r.h) * c.l;
  return [50 + (((100 * L) / r.w) * dt(0)) / q, 50 - (((100 * L) / r.h) * dt(3)) / q];
};
const spot = (k, name, stop) => {
  const r = R[k],
    c = r?.keys.find((q) => q.s === stop);
  let P = r?.at[name];
  if (!c || !P) return null;
  if (Array.isArray(P[0])) P = P[0];
  if (/^level-/.test(name)) {
    const n = 6 - +name.slice(6);
    P = [P[0], P[1], P[2] + (n - 1) * r.gap];
  }
  return seen(r, c, P).map((v) => v.toFixed(2));
};
/* the four corners of a frame on the wall, as a box and the shape to cut it to */
const cut = (k, name, stop) => {
  const r = R[k],
    c = r?.keys.find((q) => q.s === stop),
    P = r?.at[name];
  if (!c || !P) return "";
  const Q = P.map((p) => seen(r, c, p)),
    X = Q.map((q) => q[0]),
    Y = Q.map((q) => q[1]),
    x = Math.min(...X),
    y = Math.min(...Y),
    w = Math.max(...X) - x,
    h = Math.max(...Y) - y,
    m = k === "m" ? "m" : "";
  return `--qx${m}:${x.toFixed(2)}%;--qy${m}:${y.toFixed(2)}%;--qw${m}:${w.toFixed(2)}%;--qh${m}:${h.toFixed(2)}%;--qc${m}:polygon(${Q.map((q) => `${((100 * (q[0] - x)) / w).toFixed(1)}% ${((100 * (q[1] - y)) / h).toFixed(1)}%`).join(",")});`;
};
const place = (name, stop, stopM = stop) => {
  const a = spot("d", name, stop),
    b = spot("m", name, stopM);
  return `${a ? `--x:${a[0]}%;--y:${a[1]}%;` : ""}${b ? `--xm:${b[0]}%;--ym:${b[1]}%;` : ""}`;
};
const still = (n, alt, o = {}) =>
  `<picture class="stop__pic"><source media="(max-aspect-ratio:1/1)" srcset="journey/still/${o.m || n}_m.webp"><img src="journey/still/${n}.webp" alt="${alt}" ${o.first ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>`;
const stop = (id, at, tone, alt, inner, o = {}) =>
  `<section class="stop stop--${id} ${tone}" id="${o.anchor || id}" data-road="${o.road || `${at} 0,${at} 1`}" ${o.roadM ? `data-road-m="${o.roadM}"` : ""} ${o.hold ? `style="--hold:${o.hold}svh"` : ""}>${still(o.still || at, alt, o)}<div class="stop__in">${inner}</div></section>`;

/* ---------- 1. the first screen: four pictures. The first one is the start of the road, and moves as soon as the page does */
const ALT = {
  room: "A treatment room: a fluted couch with white linen and an emerald throw, in front of an arch of matched green stone lit from behind",
  lamp: "Looking up at a round magnifying lamp from the pillow",
  spa: "The room after dark: the green stone arch glowing, candles on the floor",
  home: "Five skincare bottles with stone caps, stepping down on stone plinths",
};
/* slides 1 and 3 are the same tripod, by day and after dark: between them nothing moves but the light */
const PIC = {
  room: ["journey/still/hero.webp", "journey/still/hero_m.webp"],
  spa: [
    "journey/still/room-night.webp",
    existsSync(new URL("../../img/hero_night_m.webp", import.meta.url)) ? "img/hero_night_m.webp" : "img/hero_spa_m.webp",
  ],
};
const slide = (
  id,
  copy,
  tone = "on-light",
) => `<article class="slide slide--${id} ${id === "room" ? "is-on" : ""} ${tone}" data-tone="${tone}" aria-roledescription="slide">
  <picture><source media="${PIC[id] ? "(max-aspect-ratio:1/1)" : "(orientation:portrait),(max-width:760px)"}" srcset="${PIC[id]?.[1] || `img/hero_${id}_m.webp`}"><img class="slide__img" src="${PIC[id]?.[0] || `img/hero_${id}.webp`}" alt="${ALT[id]}" ${id === "room" ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>
  <div class="slide__copy">${copy}</div></article>`;
const SL = [
  ["room", "The room"],
  ["lamp", "The lamp"],
  ["spa", "The spa"],
  ["home", "The shelf"],
];
const hero = `<section class="hero" id="top" data-road="hero 0" aria-roledescription="carousel" aria-label="Highlights">
  <div class="hero__stage">
  ${slide("room", `<h1 class="d-xl">Give your skin<br>an hour</h1><p class="e-l">Facials, skin treatments, massage and laser, in one clinic and spa.</p><div class="row">${btn("Book appointment", "book.html")}${btn("See treatments", "#treatments", "btn--line")}</div>`)}
  ${slide("lamp", `<h2 class="d-xl">First,<br>we look</h2><p class="e-l">Every visit starts under the lamp. We see what your skin is doing before we suggest anything.</p><div class="row">${btn("Book a skin check", "book.html")}${btn("How a visit goes", "#hour", "btn--line")}</div>`)}
  ${slide("spa", `<h2 class="d-xl">Or do nothing<br>at all</h2><p class="e-l">Massage, warm stones and quiet, for the days you need to stop.</p><div class="row">${btn("Book the spa", "book.html", "btn--light")}${btn("See the spa", "spa.html", "btn--line")}</div>`, "on-dark")}
  ${slide("home", `<h2 class="d-xl">Then<br>take it<br>home</h2><p class="e-l">Five products, for the days between visits.</p><div class="row">${btn("See the shop", "shop.html")}</div>`)}
  </div>
  <div class="hero__foot"><div class="wrap"><div class="foot1 plate">${strip()}
  <div class="railbox"><ol class="rail" role="tablist" aria-label="Choose a picture">${SL.map(([, t], i) => `<li role="presentation"><button type="button" role="tab" aria-selected="${!i}" aria-label="Picture ${i + 1} of 4: ${t}" data-go="${i}"><i><b></b></i>${t}</button></li>`).join("")}</ol>
  <div class="row rail__ctl">${hole("pause", "Pause pictures", "", "data-pause")}${hole("prev", "Previous picture", "", "data-prev")}${hole("next", "Next picture", "", "data-next")}</div></div></div></div></div>
</section>
<section class="strip-m" aria-label="Check free times"><div class="jtile">${strip("strip--flat")}</div></section>`;

/* ---------- 2. the counter under the window: nine treatments, each on a slab the colour of the depth it works at */
const facts = `<span>${tbd("00 min")}</span><span>from ${tbd()}</span>`;
const tray = (t, i) =>
  `<li class="bay" data-pin="tray-${t.id}" data-card data-on="trays-${Math.floor(i / 3) + 1}" data-on-m="tray-${i + 1}" style="${place("tray-" + t.id, `trays-${Math.floor(i / 3) + 1}`, `tray-${i + 1}`)}"><article class="bay__c">${img(t.img, "", 'loading="lazy" class="bay__pic"')}<h3 class="d-s">${t.name}</h3><p class="small">${t.line}</p><p class="bay__f small">${depth(t.d)}<span>${t.d ? depths[t.d - 1].name : "Every depth"}</span>${facts}</p><div class="row">${btn("Book", "book.html", "btn--s")}${lnk("Details", "treatment.html")}</div></article></li>`;
const treat = `<section class="stop stop--walk on-light" id="treatments" data-road="trays-1 0,trays-1 .10,trays-2 .40,trays-2 .53,trays-3 .86,trays-3 1" data-road-m="${Array.from({ length: 9 }, (_, i) => `tray-${i + 1} ${(i / 8).toFixed(3)}`).join(",")}" style="--hold:250svh">${still("trays-1", "A long stone counter under a tall window, with nine treatments laid out on it", { m: "tray-1" })}
  <div class="stop__in"><header class="jtile walk__h"><h2 class="d-m">What do you need today?</h2><p>Nine kinds of treatment, in one clinic.</p>${lnk("The full menu", "treatments.html")}</header>
  <ol class="fit walk__l">${treatments.map(tray).join("")}</ol></div></section>`;

/* ---------- 3. the stone opens: five levels, one for each stone */
const level = (x) =>
  `<li class="level" data-pin="level-${x.d}" data-on="core-open" style="${place("level-" + x.d, "core-open")}--n:${x.d}"><div class="level__c"><h3 class="d-s">${x.name}</h3><p class="small">${x.line}</p><p class="level__t small">${treatments
    .filter((t) => t.d === x.d)
    .map((t) => `<a class="under" href="treatment.html">${t.name}</a>`)
    .join("")}</p></div></li>`;
const open = stop(
  "open",
  "core-open",
  "on-light",
  "Five round stones standing apart in the air above a plinth, pale at the top and dark green at the bottom",
  `<header class="open__h"><h2 class="d-l">How deep does it go?</h2><p class="e-m">Every treatment works at a certain depth. Keep scrolling, and the stone opens.</p></header><ol class="fit open__l">${depths.map(level).join("")}</ol><p class="open__n small">${tbd("Lead practitioner to approve the levels")}</p>`,
  { anchor: "depth", road: "core 0,core .10,core-open .80,core-open 1", hold: 170 },
);

/* ---------- 4. the visit: the room, the hour, the lamp */
export const hourbar = () =>
  `<ol class="hourbar" aria-label="One hour, to scale">${hour.map((h, i) => `<li style="--m:${h.m};--i:${i}"><i style="background-image:url(img/cap${[5, 4, 3, 2, 1][i]}_band.webp)"></i><span class="hourbar__m">${h.m} min</span><h3 class="d-s">${h.name}</h3><p class="small">${h.line}</p></li>`).join("")}</ol>`;
const arrive = stop(
  "arrive",
  "water",
  "on-light",
  "A brass bowl of water and three stacked stones on a drum of green stone, beside the couch",
  `<div class="jtile"><h2 class="d-l">Slow down<br>first</h2><p class="e-m">Thick walls, warm light, nobody rushing you. The room is quiet on purpose.</p></div>`,
);
const hoursec = stop(
  "hour",
  "pillow",
  "on-light",
  "A pillow and rolled towels on the couch, in front of the green stone",
  `<div class="jtile jtile--wide"><div class="hour__t"><h2 class="d-m">Where your hour goes</h2><p class="small">${tbd("Sample timings")}, drawn to scale. ${lnk("A treatment in full", "treatment.html")}</p></div>${hourbar()}</div>`,
  { hold: 80 },
);
const look = stop(
  "look",
  "lamp",
  "on-light",
  "The round lamp with its lens, in front of the green stone",
  `<div class="jtile"><h2 class="d-l">Then we look</h2><p class="e-m">One good lamp, and somebody trained to read what it shows. Nothing is chosen before that.</p>${btn("Book a skin check", "book.html")}</div>`,
  { road: "lamp 0,lamp .52,lamp-night 1", hold: 130 },
);

/* ---------- 5. after dark */
const spa = stop(
  "spa",
  "bowl",
  "on-dark",
  "After dark: a candle and a brass bowl of water on green stone",
  `<div class="say"><h2 class="d-l">Stay a while</h2><p class="e-l">Some days you do not want advice. You want warm stones, a dark room and an hour with your phone off.</p><ul class="say__l">${treatments
    .filter((t) => ["spa", "massage", "pedicure"].includes(t.id))
    .map(
      (t) =>
        `<li><a href="treatment.html"><span class="d-s">${t.name}</span><span class="small">${tbd("00 min")}, from ${tbd()}</span></a></li>`,
    )
    .join(
      "",
    )}</ul><div class="row">${btn("Book the spa", "book.html", "btn--light")}${lnk("See the spa", "spa.html")}</div></div>`,
  { hold: 80 },
);
const results = stop(
  "results",
  "room-night",
  "on-dark",
  "The whole room after dark, the stone arch glowing and candles on the floor",
  `<div class="res"><div class="slab" data-ba style="--x:46%"><div class="slab__a">${img("slab_polished", "The same stone after polishing", 'loading="lazy"')}</div><div class="slab__b">${img("slab_rough", "A slab of green stone, sawn and rough", 'loading="lazy"')}</div>
  <input class="sr" type="range" min="0" max="100" value="46" aria-label="Show more of before or after"><span class="slab__h" aria-hidden="true"><span class="hole hole--fill">${ico("prev")}${ico("next")}</span></span><span class="tag slab__l">Before</span><span class="tag slab__r">After</span></div>
  <div class="res__t"><h2 class="d-m">Same stone, finished</h2><p>Shown on stone until there are real results to share. Client photographs will appear here with written consent, the treatment named and both dates shown.</p>${lnk("All results", "results.html")}</div></div>`,
  { hold: 70 },
);
const review = `<figure class="rev is-on"><div class="lines" role="img" aria-label="Review text to supply"><i></i><i style="width:96%"></i><i style="width:88%"></i><i style="width:52%"></i></div><figcaption><strong>${tbd("First name, area")}</strong><span class="small muted">${tbd("Treatment, month and year")}</span></figcaption></figure>`;
const reviews = stop(
  "reviews",
  "room-night",
  "on-dark",
  "The room after dark, seen from the door",
  `<div class="say"><div class="row between"><h2 class="d-l">In their words</h2><div class="row">${hole("prev", "Previous review")}${hole("next", "Next review")}</div></div>${review}<p class="small muted">This stays hidden until there are at least three verified reviews. No sample quotes, no star rating without a count.</p></div>`,
  { hold: 40, still: "door" },
); /* while nothing moves, two neighbours never show the same picture */

/* ---------- 6. the green wall: who looks after you, this week's pictures, the shelf */
const RULES = [
  ["We look first", "Every visit starts under the lamp. We ask, look, and write it down."],
  ["A patch test when it matters", "For peels, tints and laser. You wait the full time before we go ahead."],
  ["Clean every time", "Fresh linen, fresh tools, and you can ask to see how they are kept."],
  ["A name you can check", "You know who is treating you, and what they trained in."],
];
export const rules = `<ol class="rules">${RULES.map(([t, d]) => `<li><h3 class="d-s">${t}</h3><p>${d}</p></li>`).join("")}</ol>`;
const quad = (name, stopAt, inner, w, h) =>
  `<div class="quad" data-quad="${name}" data-on="${stopAt}" style="${cut("d", name, stopAt)}${cut("m", name, stopAt)}--w:${w};--h:${h}">${inner}<i class="quad__light" style="background-image:url(journey/light/${name}.webp)"></i></div>`;
const founder = stop(
  "founder",
  "frame",
  "on-dark",
  "A brass frame on a deep green wall",
  `<div class="fit">${quad("frame", "frame", `<div class="slot"><p class="cap"><b>Portrait of the lead practitioner.</b> 4:5, window light from the left, plain wall, no retouching of skin.</p></div>`, 480, 600)}</div>
  <div class="say say--right"><h2 class="d-l">${tbd("Practitioner’s name")}</h2><p class="e-m">${tbd("A letter in their own words, 60 to 90 words.")}</p><dl class="cred"><div><dt>Training</dt><dd>${tbd("Certificate, school, year")}</dd></div><div><dt>Registration</dt><dd>${tbd("Body and number")}</dd></div><div><dt>Practising since</dt><dd>${tbd("Year")}</dd></div></dl>
  <h3 class="d-s">Before anything touches your skin</h3>${rules}<div class="row">${lnk("Meet the team", "about.html")}<span class="small muted">${tbd("House rules are a proposal")}</span></div></div>`,
  { hold: 80 },
);
const SEEN = [
  ["treat_facial", "A clay mask in a white bowl"],
  ["treat_massage", "Warm stones on a green towel"],
  ["room_lamp", "The lamp over the couch"],
  ["treat_pedicure", "Eucalyptus leaves in a stone basin"],
  ["treat_brow", "Brow brushes and a spool of thread"],
  ["treat_skin", "Glass ampoules on a brass tray"],
];
const social = stop(
  "social",
  "small",
  "on-dark",
  "Six small brass frames on a deep green wall",
  `<div class="fit">${SEEN.map(([n, a], i) => quad(`small-${i + 1}`, "small", `<a href="#">${img(n, a, 'loading="lazy"')}</a>`, 280, 350)).join("")}</div><div class="say say--right say--short"><h2 class="d-l">Seen this week</h2><p class="e-m">The last six pictures from the clinic’s Instagram hang here.</p>${lnk("Follow the clinic", "#")}</div>`,
);
const bottle = (p) =>
  `<li class="bottle" data-pin="product-${p.n}" data-on="shelf" data-on-m="${p.n > 3 ? "shelf-end" : "shelf"}" style="${place("product-" + p.n, "shelf")}"><article class="bottle__c"><h3 class="d-s"><a href="product.html">${p.name}</a></h3><p class="small">${p.type}</p><p class="row between">${price()}<button class="hole hole--fill" type="button" data-add="${p.id}" aria-label="Add to bag, ${p.name}">${ico("plus")}</button></p></article></li>`;
const shelf = stop(
  "shelf",
  "shelf",
  "on-dark",
  "Five skincare products on a pale green stone shelf",
  `<header class="say say--top"><h2 class="d-l">Take it home</h2><p class="e-m">A short shelf, for the days between visits. Collect at your appointment, or we send it.</p>${lnk("See the shop", "shop.html")}</header><ol class="fit shelf__l">${products.slice(0, 5).map(bottle).join("")}</ol>`,
  { hold: 70, roadM: "shelf 0,shelf .15,shelf-end .85,shelf-end 1" },
);

/* ---------- 7. out of the door: the name on the wall, book, find us */
const story = stop(
  "story",
  "sign",
  "on-dark",
  "The name STONELABSKIN in brass letters on a deep green wall at night",
  `<div class="say say--low"><h2 class="d-m">Three words, one name</h2><dl class="three"><div><dt class="d-s">Stone</dt><dd>for patience. It takes its shape slowly and keeps it.</dd></div><div><dt class="d-s">Lab</dt><dd>for method. Look, write it down, change one thing at a time.</dd></div><div><dt class="d-s">Skin</dt><dd>because that is who all of it is for.</dd></div></dl><p class="small muted">${tbd("To supply: the clinic’s own story, 120 to 160 words")}</p>${lnk("About the clinic", "about.html")}</div>`,
  { road: "door 0,sign .34,sign 1", hold: 90, still: "sign" },
);
const book = stop("book", "street", "on-dark", "The room after dark, seen from the door", bookPlate("Pick a day"), {
  hold: 50,
  still: "door",
});
export const contour = (w = 900, h = 560, seed = 3) => {
  let s = "";
  for (let k = 0; k < 13; k++) {
    const r = 26 + k * 30;
    let d = "";
    for (let a = 0; a <= 72; a++) {
      const t = (a / 72) * Math.PI * 2;
      const q =
        r * (1 + 0.16 * Math.sin(t * 2 + seed) + 0.09 * Math.sin(t * 3 + k * 0.35 + seed) + 0.05 * Math.sin(t * 5 - k * 0.2));
      d += `${a ? "L" : "M"}${(w * 0.56 + Math.cos(t) * q * 1.35).toFixed(1)} ${(h * 0.5 + Math.sin(t) * q).toFixed(1)}`;
    }
    s += `<path d="${d}Z" ${k % 4 === 0 ? 'stroke-width="2"' : ""}/>`;
  }
  return `<svg class="contour" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true">${s}</svg>`;
};
const visit = stop(
  "visit",
  "street",
  "on-dark",
  "The clinic from the street at night: a green wall, and the glowing stone arch seen through the open door",
  `<div class="say"><h2 class="d-l">Come in</h2><dl class="facts"><div><dt>${ico("pin")}Address</dt><dd>${tbd("Street, area, city")}</dd></div><div><dt>${ico("clock")}Hours</dt><dd>${tbd("Days and times")}</dd></div><div><dt>${ico("phone")}Phone</dt><dd>${tbd("+234")}</dd></div><div><dt>${ico("chat")}WhatsApp</dt><dd>${tbd("+234")}</dd></div><div><dt>${ico("mail")}Email</dt><dd>${tbd("Address")}</dd></div></dl><div class="row">${btn("Get directions", "contact.html", "btn--light")}</div></div>`,
  { hold: 30 },
);

const letters = `<section class="section g-eucalyptus letters" id="letters"><div class="wrap">${fault("Newsletter", "<span>Sent when there is something worth saying</span>", { at: "30%", rise: true })}<h2 class="d-l">Letters<br>about skin</h2><form class="letters__f" data-demo><i></i><i></i><div class="letters__bar"><label class="sr" for="lt">Email address</label><input id="lt" type="email" placeholder="Your email address" autocomplete="email" required><button class="btn btn--light" type="submit">Subscribe</button></div><i></i><i></i></form><p class="small">One unsubscribe link in every letter. We never pass your address on.</p></div></section>`;

export default [
  {
    file: "index.html",
    title: "STONELABSKIN: skincare clinic and spa",
    cls: "home has-dock",
    css: ["journey.css"],
    js: ["hero.js", "home.js", "journey.js"],
    body:
      header({ on: "Home" }) +
      coreix([
        ["top", "Top", "#E8ECE4", 1],
        ["treatments", "Treatments", "#DCE7DF", 3.2],
        ["depth", "How deep it goes", "#C9DACF", 2],
        ["arrive", "The room", "#A9C7B7", 1],
        ["hour", "Where your hour goes", "#8FB8A2", 1.2],
        ["look", "The lamp", "#7FAE98", 1.4],
        ["spa", "The spa", "#5E937B", 1.2],
        ["results", "Results", "#4C8069", 1.1],
        ["reviews", "Reviews", "#3B6E58", 0.9],
        ["founder", "Who looks after you", "#2C5E4A", 1.2],
        ["social", "Instagram", "#21523F", 0.9],
        ["shelf", "The shop", "#17503F", 1.1],
        ["story", "Our name", "#134438", 1.2],
        ["book", "Book", "#C39A4E", 0.9],
        ["visit", "Visit", "#0F3D33", 0.8],
        ["letters", "Letters", "#A9C7B7", 0.6],
      ]) +
      `<main id="main"><div class="jour"><div class="jour__stage" aria-hidden="true"></div>${hero}${treat}${open}${arrive}${hoursec}${look}${spa}${results}${reviews}${founder}${social}${shelf}${story}${book}${visit}</div>${letters}</main>` +
      footer({ news: false }) +
      dock("home") +
      templates(),
  },
];
