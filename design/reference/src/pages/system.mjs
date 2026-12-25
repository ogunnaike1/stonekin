import { header, footer, dock, img, ico, glyph, fault, btn, lnk, hole, card, price, tbd, bigword, coreix } from "../parts.mjs";
import { templates, menu, qty } from "../overlays.mjs";
import { layers, products, treatments } from "../data.mjs";
const st = (t, body, c = "") =>
  `<section class="state ${c}"><h2 class="small muted">${t}</h2><div class="state__b">${body}</div></section>`;
const states = `<main id="main" class="wrap pagepad"><div class="shop__top"><h1 class="d-l">When things are empty, slow or wrong</h1><p class="e-m">Every state says what happened and what to do next.</p></div><div class="states">
  ${st("Empty bag", `<div class="ebag">${img("room_water", "A brass bowl of still water")}<div><p class="d-m">Nothing in here yet</p><p>The shelf is short, so it will not take long. Or let us look at your skin first.</p><div class="row">${btn("See the shop", "shop.html", "btn--s")}${lnk("Book a skin check", "book.html")}</div></div></div>`, "w2")}
  ${st("Loading", `<div class="skel" role="status" aria-label="Loading products"><i></i><i></i><i></i><i></i><i></i></div><p class="small muted">The stones fill from the bottom up. Shown only after 300 ms.</p>`)}
  ${st("Payment did not go through", `<p class="d-m">Your bank said no</p><p>You have not been charged. Try another card, pay by transfer, or ask your bank to allow online payments.</p><div class="row">${btn("Try again", "#", "btn--s")}${btn("Pay by transfer", "#", "btn--line btn--s")}</div>`)}
  ${st("Payment still pending", `<p class="d-m">Waiting for your transfer</p><p>This can take a few minutes. Keep the page open, or leave it: we will message you when it lands.</p><div class="pend"><i></i></div>`)}
  ${st(
    "No results",
    `<p class="d-m">No match for “masage”</p><p>Check the spelling, or pick one of these.</p><div class="row">${treatments
      .slice(0, 4)
      .map((t) => `<button class="chip" type="button">${t.name}</button>`)
      .join("")}</div>`,
  )}
  ${st("Slot just taken", `<p class="d-m">Someone booked 13:00 first</p><p>Your other choices are saved. These are the nearest free times.</p><div class="row"><button class="chip" type="button">13:45</button><button class="chip" type="button">14:30</button><button class="chip" type="button">Fri, 13:00</button></div>`)}
  ${st("No time fits", `<p class="d-m">Nothing fits all three in one visit</p><p>The next four weeks are too full for that. We can split them over two days.</p><div class="row">${btn("See two visits", "#", "btn--s")}${btn("Take one out", "#", "btn--line btn--s")}</div>`, "w2")}
  ${st("Offline", `<p class="d-m">You’re offline</p><p>Your choices and your bag are safe on this phone. We will carry on when the signal is back.</p>`)}
  ${st("Form errors", `<div class="field bad"><label for="se">Email</label><input id="se" type="email" value="ada@gmail" aria-invalid="true"><p class="err">${ico("x")}Add the ending, such as .com</p></div>`)}
  ${st("Sold out", `<p class="d-m">Day cream is sold out</p><p>Leave your number and we will message you once, when it is back.</p><div class="news news--line"><label class="sr" for="bk">Phone</label><input id="bk" type="tel" placeholder="Phone"><button class="btn btn--s" type="button">Tell me</button></div>`)}
  ${st("Added to bag", `<div class="toast">${glyph(3)}<span style="flex:1">Serum is in your bag</span><a class="under" href="bag.html">Open bag</a></div>`)}
  ${st("Cookies", `<p>We use cookies for your bag and your booking. May we also count visits, without names?</p><div class="row">${btn("Only what is needed", "#", "btn--line btn--s")}${btn("Count visits too", "#", "btn--line btn--s")}</div>`, "w2")}
</div></main>`;
const nf = `<main id="main" class="nf on-dark"><picture><source media="(orientation:portrait),(max-width:760px)" srcset="img/hero_spa_m.webp"><img class="nf__bg" src="img/hero_spa.webp" alt=""></picture><div class="wrap"><h1 class="d-xl">Nobody is in<br>this room</h1><p class="e-l">The page has moved, or was never here.</p><div class="row">${btn("Back to the front door", "index.html", "btn--light")}${btn("See treatments", "treatments.html", "btn--line")}</div></div></main>`;

const sw = (n, h, use, d) =>
  `<div class="swatch ${d ? "on-dark" : ""}" style="background:${h}"><strong>${n}</strong><span>${h}</span><span class="small">${use}</span></div>`;
const guide = `<main id="main" class="sg"><section class="sg__cover"><div class="wrap"><h1 class="word" style="font-size:clamp(2.4rem,7.4vw,7rem);letter-spacing:.01em">STONELABSKIN</h1><p class="e-l measure-s">A clinic and a spa, built on one idea: skin has depth, and so does stone. The mark shows how deep you are.</p></div></section>
  <section class="section"><div class="wrap">${fault("Colour", "<span>Emerald and pearl. 60% pearl and white, 20% mist and eucalyptus, 18% emerald, 2% brass</span>", { at: "26%" })}<div class="sg__sw">${sw("Pearl", "#F6F7F2", "Main ground")}${sw("White", "#FFFFFF", "Fields, raised sheets")}${sw("Mist", "#DCE7DF", "Second ground")}${sw("Eucalyptus", "#A9C7B7", "Soft accent, glass edge, hover")}${sw("Emerald", "#0F3D33", "Main button, dark ground", 1)}${sw("Ink green", "#0E2A23", "Text, footer", 1)}${sw("Moss", "#4A6157", "Second text", 1)}${sw("Brass", "#C39A4E", "Metal: thin lines and marks on emerald")}${sw("Brass ink", "#7E5A1C", "Brass for words on light", 1)}${sw("Leaf", "#1F6A4C", "All well", 1)}${sw("Amber", "#7A5200", "Take care", 1)}${sw("Clay red", "#9A2F22", "Something is wrong", 1)}</div>
  <h2 class="d-s" style="margin:48px 0 16px">The stone, at five depths</h2><div class="sg__layers">${layers
    .slice()
    .reverse()
    .map(
      (l) =>
        `<div><i style="background-image:url(img/cap${l.n}_band.webp);background-color:var(--l${l.n})"></i><strong>${l.col}</strong><span class="small muted">${{ 1: "#17503F", 2: "#5E937B", 3: "#A5C5B2", 4: "#D3E0D4", 5: "#E8ECE4" }[l.n]}</span></div>`,
    )
    .join("")}</div></div></section>
  <section class="section g-mist"><div class="wrap">${fault("Type", "<span>Three families, one for each word in the name</span>", { at: "50%", rise: true })}<div class="sg__type"><div><p class="d-xl">Stone</p><p class="small"><strong>Belleza.</strong> Headlines, names, numerals. A flared sans that looks cut, not drawn.</p></div><div><p style="font:400 var(--d-xl)/.95 var(--lab);letter-spacing:-.04em">Lab</p><p class="small"><strong>Commissioner.</strong> Body, buttons, forms, labels. Has ₦ and the dotted letters in Ṣadé and Ọlá.</p></div><div><p style="font:400 var(--d-xl)/.95 var(--skin);letter-spacing:-.03em">Skin</p><p class="small"><strong>Brygada 1918.</strong> Introductions, letters, prices. Tabular figures: ₦18,500.</p></div></div>
  <div class="sg__scale">${[
    ["Hero", "d-xl", "Give your skin an hour", "148 / 0.90"],
    ["Section", "d-l", "How deep does it go?", "88 / 0.95"],
    ["Sub-section", "d-m", "Before anything touches your skin", "52 / 1.02"],
    ["Card name", "d-s", "Advanced facials", "28 / 1.12"],
    ["Introduction", "e-l", "Every visit starts under the lamp. We look before we suggest anything.", "32 / 1.34"],
    ["Lead", "e-m", "Pick a level, and the stone opens there.", "21 / 1.5"],
    ["Body", "", "What to do tonight, and what to leave alone.", "17 / 1.6"],
    ["Small", "small muted", "Works at: outer skin", "14 / 1.5"],
  ]
    .map(([n, c, t, s]) => `<div><span class="small muted">${n}<br>${s}</span><p class="${c}">${t}</p></div>`)
    .join("")}</div></div></section>
  <section class="section"><div class="wrap">${fault("The mark", "<span>Five lines. The thick one is how deep you are.</span>", { at: "40%" })}<div class="sg__marks">${["The surface", "Outer skin", "Living skin", "Deep skin", "Muscle"].map((l, k) => `<div><span class="glyph glyph--x">${[1, 2, 3, 4, 5].map((i) => `<i class="${i === 5 - k ? "on" : ""}"></i>`).join("")}</span><p class="small">${l}</p></div>`).join("")}</div>
  <div class="sg__use"><div><p class="small muted">On a treatment</p><div class="row">${glyph(4)}<span class="d-s">Advanced facials</span></div></div><div><p class="small muted">In the carousel</p><ol class="rail" role="tablist" aria-label="Sample rail" style="width:100%;--prog:.6">${["The room", "The lamp", "The spa", "The shelf"].map((t, i) => `<li role="presentation"><button type="button" role="tab" aria-selected="${i === 1}"><i><b></b></i>${t}</button></li>`).join("")}</ol></div><div><p class="small muted">In a booking</p><ol class="steps"><li class="done">Treatment</li><li class="on">Day</li><li>Time</li><li>You</li></ol></div><div><p class="small muted">In the menu</p><p><span style="position:relative;padding-bottom:12px">Spa<i style="position:absolute;left:0;right:0;bottom:0;height:5px;background:currentColor"></i></span></p></div></div></div></section>
  <section class="section g-emerald on-dark"><div class="wrap">${fault("Shape and glass", "<span>Stone is square. If it is round, you can press it.</span>", { at: "32%" })}<div class="sg__ctl"><div class="row">${btn("Book appointment", "#", "btn--light")}${btn("Quiet button", "#", "btn--line")}${lnk("A broken underline")}</div><div class="row">${hole("prev", "Previous")}${hole("next", "Next")}${hole("heart", "Save")}${hole("plus", "Add", "hole--light")}</div></div>
  <div class="sg__glass" style="background-image:url(img/onyx_wall.webp)"><div class="plate"><p class="d-m">Plate glass</p><p>Clear face, bright rim, one thick eucalyptus edge. One per view: on the first screen it is the booking strip.</p></div></div></div></section>
  <section class="section"><div class="wrap">${fault("Icons", "<span>20 px grid, 1.4 px line, round ends</span>", { at: "22%", rise: true })}<div class="sg__ico">${["search", "cal", "clock", "list", "chat", "phone", "pin", "mail", "menu", "x", "plus", "minus", "prev", "next", "down", "pause", "check", "heart", "bag", "sliders", "truck", "card", "bank", "turn"].map((n) => `<span title="${n}">${ico(n)}</span>`).join("")}</div></div></section>
  <section class="g-ink on-dark" style="padding-block:72px 32px;overflow:hidden">${bigword()}</section></main>`;
export default [
  { file: "states.html", title: "States, STONELABSKIN", body: header({ solid: 1 }) + states + footer() + templates() },
  {
    file: "404.html",
    title: "Page not found, STONELABSKIN",
    cls: "has-dock",
    body: header({ dark: 1 }) + nf + dock() + templates(),
  },
  { file: "styleguide.html", title: "Brand board, STONELABSKIN", body: guide },
  { file: "board-mobile-menu.html", title: "Phone menu", cls: "is-board", body: menu() },
];
