import { header, footer, dock, img, ico, glyph, depth, fault, btn, lnk, hole, card, price, tbd, bookPlate } from "../parts.mjs";
import { templates } from "../overlays.mjs";
import { layers, products, treatments, depths, hour } from "../data.mjs";
import { contour, rules } from "./home.mjs";
import { acc } from "./shop.mjs";
import { field } from "./checkout.mjs";
const F = (o) => footer() + dock(o) + templates();
const T = (id) => treatments.find((t) => t.id === id);

/* ---- treatments: the whole menu. Add one or several, then pick a time for all of them ---- */
const row = (t, k) =>
  t.check
    ? `<li class="mrow" data-name="${t.name.toLowerCase()} ${k}"><div><h3 class="d-s">${tbd(`Treatment ${k}`)}</h3><p class="small muted">${tbd("One line: what happens, in plain words")}</p></div><span>${tbd("00 min")}</span>${price()}</li>`
    : `<li class="mrow" data-name="${t.name.toLowerCase()} ${k}"><div><h3 class="d-s">${tbd(`Treatment ${k}`)}</h3><p class="small muted">${tbd("One line: what happens, in plain words")}</p></div><span>${tbd("00 min")}</span>${price()}<button class="hole addt" type="button" aria-pressed="false" data-addt="${t.name}, treatment ${k}" aria-label="Add ${t.name}, treatment ${k}, to your booking">${ico("plus")}</button></li>`;
const menuPage = `<main id="main"><div class="wrap"><div class="shop__top"><h1 class="d-xl">Treatments</h1><p class="e-l">Nine kinds. Not sure which? Book a skin check, and we decide together.</p></div>
  <div class="tfind"><div class="find-in"><label class="sr" for="tf">Find a treatment</label>${ico("search")}<input id="tf" type="search" placeholder="Find a treatment" data-tfind></div><div class="levs" role="group" aria-label="Show by depth"><button type="button" class="chip on" data-level="0" data-pick="level" aria-pressed="true">All</button>${depths.map((d) => `<button type="button" class="chip" data-level="${d.d}" data-pick="level" aria-pressed="false">${depth(d.d)}${d.name}</button>`).join("")}</div></div></div>
  <div class="wrap mpage"><nav class="mnav" aria-label="Kinds of treatment">${treatments.map((t, i) => `<a href="#${t.id}" ${i === 0 ? 'aria-current="true"' : ""}>${t.name}</a>`).join("")}<div style="margin-top:28px">${btn("Book a skin check", "book.html")}</div></nav>
  <div>${treatments
    .map(
      (t, i) =>
        `<section class="mcat" id="${t.id}" data-d="${t.d}"><a href="treatment.html" class="mcat__pic" tabindex="-1" aria-hidden="true">${img(t.img, "", 'loading="lazy"')}</a><div><h2 class="d-l">${t.name}</h2><p class="mcat__d small">${depth(t.d)}<span>Works at: ${t.d ? depths[t.d - 1].name.toLowerCase() : "every depth"}</span></p><p class="e-m measure-s" style="margin:12px 0 26px">${t.line}</p>${t.check ? `<div class="mcat__first"><p><strong>We look first.</strong> These start with a skin check and a patch test. If they suit you, we book the treatment itself with you there.</p><button class="hole hole--line addt" type="button" aria-pressed="false" data-addt="Skin check for ${t.name.toLowerCase()}" aria-label="Add a skin check for ${t.name.toLowerCase()} to your booking">${ico("plus")}</button></div>` : ""}<ul>${[
          1,
          2,
          i % 3 === 0 ? 3 : 0,
        ]
          .filter(Boolean)
          .map((k) => row(t, k))
          .join("")}</ul><p class="mcat__more">${lnk("What to expect", "treatment.html")}</p></div></section>`,
    )
    .join("")}<p class="mnone e-m" hidden>Nothing by that name. Try a shorter word, or ask us on WhatsApp.</p></div></div>
  <section class="section g-mist" id="know"><div class="wrap">${fault("Before you book", "<span>The same for every treatment</span>", { at: "36%" })}<div class="grid" style="margin-top:16px"><h2 class="d-l" style="grid-column:1/6">Good to know</h2><div style="grid-column:6/13">${acc(
    [
      ["Patch tests", `<p>${tbd("Which treatments need one, and how many hours before.")}</p>`],
      [
        "When not to come in",
        `<p>${tbd("Written by the lead practitioner: pregnancy, recent peels, active infection, medicines that thin the skin.")}</p>`,
      ],
      ["Moving or cancelling", `<p>${tbd("Notice period and any fee.")}</p>`],
      ["Deposits", `<p>${tbd("Amount or percentage, and how it comes off the bill.")}</p>`],
      ["Children and teenagers", `<p>${tbd("Age limits, and who must come with them.")}</p>`],
    ],
    0,
  )}</div></div></div></section></main>
  <div class="tray plate" role="status" hidden><p><strong data-trayn>1 treatment</strong><br><span class="small" data-traylist></span></p><a class="btn" href="book.html">See free times</a></div>`;

/* ---- one treatment ---- */
const STEPS = [
  ["Talk and look", 10, "We ask what your skin has been doing, then look at it under the lamp."],
  ["Cleanse", 10, "Two rounds, warm towels in between."],
  ["Treatment", 25, "Exfoliation, extraction or a mask. Which one depends on the first ten minutes."],
  ["Rest", 10, "Lights down, nobody talking."],
  ["Aftercare", 5, "What to do tonight, and what to leave alone. You get it in writing."],
];
const session = (steps, h = "What happens,<br>minute by minute") =>
  `<div class="sess"><h2 class="d-l">${h}</h2><ol class="sess__core">${steps.map(([t, m, d], i) => `<li style="--m:${m};--c:var(--l${5 - i})"><i style="background-image:url(img/cap${5 - i}_band.webp)"></i><span class="sess__m">${m} min</span><div><h3 class="d-s">${t}</h3><p class="muted">${d}</p></div></li>`).join("")}</ol></div>`;
const tdetail = `<main id="main" class="td"><section class="td__hero g-emerald on-dark"><div class="td__t"><nav class="crumbs small" aria-label="Breadcrumb"><a href="treatments.html">Treatments</a><span>/</span><span aria-current="page">Advanced facials</span></nav><h1 class="d-xl">Advanced<br>facials</h1><p class="e-l">Deep cleansing, exfoliation and a mask, chosen after a skin check. No two are quite the same.</p>
  <dl class="td__facts"><div><dt>Time</dt><dd>${tbd("00 min")}</dd></div><div><dt>From</dt><dd>${price()}</dd></div><div><dt>With</dt><dd>${tbd("Practitioner")}</dd></div><div><dt>Works at</dt><dd>${depth(2)}Outer skin</dd></div></dl><div class="row" data-mainbuy>${btn("Book this", "book.html", "btn--light")}${lnk("Ask about it", "contact.html")}</div></div><div class="td__pic">${img("treat_facial", "A bowl of pale green clay mask with a brush, folded towels and eucalyptus")}</div></section>
  <section class="section"><div class="wrap">${fault("The session", "<span>Sample timings, 60 minutes in all</span>", { at: "40%" })}${session(STEPS)}</div></section>
  <section class="section g-mist"><div class="wrap grid"><div style="grid-column:1/7">${img("room_lamp", "The magnifying lamp in front of green stone", 'loading="lazy" style="width:100%;aspect-ratio:1;object-fit:cover"')}</div><div style="grid-column:8/13" class="stack"><h2 class="d-l">Good for,<br>not for</h2><div class="gn"><h3 class="d-s">Good for</h3><ul class="dots"><li>${tbd("Confirmed by the lead practitioner")}</li><li>${tbd("Second point")}</li></ul><h3 class="d-s">Not for</h3><ul class="dots"><li>${tbd("Conditions and medicines that rule it out")}</li></ul></div><p class="small">This page describes what happens in the room. It does not promise a medical result.</p></div></div></section>
  <section class="section"><div class="wrap">${fault("Afterwards", "<span>You also get this in writing</span>", { at: "54%", rise: true })}<div class="after"><h2 class="d-l">Tonight,<br>this week</h2><ol><li><h3 class="d-m">Tonight</h3><p>${tbd("What to leave off your skin, and what to put on")}</p></li><li><h3 class="d-m">Tomorrow</h3><p>${tbd("What is normal, sun protection")}</p></li><li><h3 class="d-m">This week</h3><p>${tbd("When products can go back on, when to come again")}</p></li><li><h3 class="d-m">Call us if</h3><p>${tbd("Signs that need a person to look")}</p></li></ol></div></div></section>
  <section class="section g-white"><div class="wrap grid"><h2 class="d-l" style="grid-column:1/6">Questions</h2><div style="grid-column:6/13">${acc(
    [
      ["What should I do before I come?", `<p>${tbd("Answer from the clinic")}</p>`],
      ["Can I choose who does it?", `<p>${tbd("Answer from the clinic")}</p>`],
      ["Can I wear make-up afterwards?", `<p>${tbd("Answer from the clinic")}</p>`],
    ],
    0,
  )}</div></div></section>
  <section class="section"><div class="wrap">${fault("Goes well with", lnk("All treatments", "treatments.html"), { at: "52%", rise: true })}<div class="t3">${[T("massage"), T("brows"), T("full")].map((t) => `<a href="treatment.html">${img(t.img, t.name, 'loading="lazy"')}<h3 class="d-m">${t.name}</h3><p class="muted">${t.line}</p></a>`).join("")}</div></div></section></main>
  <div class="buybar plate">${img("treat_facial", "")}<div><strong>Advanced facials</strong><br><span class="small">${tbd("00 min")}, from ${tbd()}</span></div><a class="btn btn--s" href="book.html">Book this</a></div>`;

/* ---- the spa ---- */
const SPA = [
  ["spa", "Steam, warmth and water", "A warm bowl, eucalyptus, steam and a long time to do very little.", 45],
  ["massage", "Stones and strokes", "Light pressure to deep. We ask first, and again halfway.", 60],
  ["pedicure", "Feet, at last", "A soak, pumice, shape and polish, sitting back.", 40],
];
const spaPage = `<main id="main"><section class="spah on-dark"><picture><source media="(orientation:portrait),(max-width:760px)" srcset="img/hero_spa_m.webp">${img("hero_spa", "The room after dark: the green stone arch glowing, candles on the floor", 'class="spah__img" fetchpriority="high"')}</picture><div class="wrap"><h1 class="d-xl">Nobody<br>needs you<br>for an hour</h1><p class="e-l">Phones off at the door. We bring the water.</p><div class="row">${btn("Book the spa", "book.html", "btn--light")}</div></div></section>
  <section class="section g-white"><div class="wrap">${fault("In the spa", "<span>Three ways to slow down</span>", { at: "42%" })}<div class="spar">${SPA.map(([id, h, d, m], i) => `<article class="spar__i"><a href="treatment.html" tabindex="-1" aria-hidden="true">${img(T(id).img, "", 'loading="lazy"')}</a><div><h2 class="d-l">${T(id).name}</h2><p class="e-l">${d}</p><p class="small">${tbd("00 min")}, from ${tbd()}</p><div class="row">${btn("Book", "book.html", "btn--s")}${lnk("What happens", "treatment.html")}</div></div></article>`).join("")}</div></div></section>
  <section class="section g-emerald on-dark" id="afternoon"><div class="wrap">${fault("Put an afternoon together", "<span>Sample times until the clinic supplies its own</span>", { at: "34%" })}<div class="aft"><div><h2 class="d-l">Make it<br>an afternoon</h2><p class="e-m measure-s">Pick two or three. They run one after another, in the same room.</p></div><div><ul class="aft__l">${SPA.map(([id, , , m], i) => `<li><button type="button" class="aft__b" aria-pressed="${i < 2}" data-min="${m}" data-band="${[4, 3, 2][i]}"><span class="d-m">${T(id).name}</span><span class="small">${m} min</span><span class="hole ${i < 2 ? "hole--light" : ""}">${ico(i < 2 ? "check" : "plus")}</span></button></li>`).join("")}</ul><div class="aft__bar" aria-hidden="true"></div><div class="row between"><p class="d-m" data-aft aria-live="polite">1 hour 45 minutes</p>${btn("See free times", "book.html", "btn--light")}</div></div></div></div></section>
  <section class="section"><div class="wrap grid"><h2 class="d-l" style="grid-column:1/6">When you come</h2><div style="grid-column:6/13">${acc(
    [
      ["What should I bring?", `<p>${tbd("Answer from the clinic")}</p>`],
      ["How early should I arrive?", `<p>${tbd("Answer from the clinic")}</p>`],
      ["Can I choose a man or a woman as my therapist?", `<p>${tbd("Answer from the clinic")}</p>`],
      ["Can two of us come together?", `<p>${tbd("Answer from the clinic")}</p>`],
    ],
    0,
  )}</div></div></section></main>`;

/* ---- results ---- */
const resultsPage = `<main id="main"><div class="wrap"><div class="shop__top"><h1 class="d-xl">Results</h1><p class="e-l">We show what happened, or we show nothing.</p></div>
  <div class="slab slab--wide" data-ba style="--x:42%"><div class="slab__a">${img("slab_polished", "The same stone after polishing")}</div><div class="slab__b">${img("slab_rough", "A slab of green stone, sawn and rough")}</div><input class="sr" type="range" min="0" max="100" value="42" aria-label="Show more of before or after"><span class="slab__h" aria-hidden="true"><span class="hole hole--fill">${ico("prev")}${ico("next")}</span></span><span class="tag slab__l">Before</span><span class="tag slab__r">After</span></div>
  <p class="small muted" style="margin-top:14px">A slab of stone, so you can try the handle. The first client photographs take its place.</p></div>
  <section class="section"><div class="wrap">${fault("By treatment", "<span>Opens when there are photographs with written consent</span>", { at: "30%" })}<div class="row" role="group" aria-label="Show results for" style="margin:8px 0 28px">${["Everything", "Facials", "Skin treatments", "Laser", "Lashes", "Brows"].map((t, i) => `<button type="button" class="chip ${i ? "" : "on"}" data-pick="res" aria-pressed="${!i}" ${i ? "disabled" : ""}>${t}</button>`).join("")}</div>
  <div class="resg">${[1, 2, 3, 4, 5, 6].map((i) => `<figure><div class="slot"><p class="cap"><b>Pair ${i}.</b> Before and after, same lamp, same distance.</p></div><figcaption><strong>${tbd("Treatment, number of sessions")}</strong><span class="small muted">${tbd("Date before, date after")}</span></figcaption></figure>`).join("")}</div></div></section>
  <section class="section g-mist" id="rules"><div class="wrap">${fault("How we photograph", "<span>What you see is what happened</span>", { at: "48%" })}<div class="grid" style="margin-top:16px"><h2 class="d-l" style="grid-column:1/7">Shown<br>properly</h2><ol class="use" style="grid-column:7/13"><li>Written consent first, and it can be withdrawn at any time.</li><li>Same room, same lamp, same distance. No filters.</li><li>The treatment, the number of sessions and both dates go in the caption.</li><li>Nothing made by a computer is ever shown as a client.</li><li>Skin differs. A result here is one person’s, not a promise about yours.</li></ol></div></div></section>
  <section class="cta">${img("hero_lamp", "The lamp from below, as you see it lying down", 'class="cta__img" loading="lazy"')}<div class="wrap"><div class="plate quick"><h2 class="d-m">Start with yours</h2><p>A skin check tells you what is possible before you pay for anything else.</p>${btn("Book a skin check", "book.html")}</div></div></section></main>`;

/* ---- booking ---- */
const names = ["Treatment", "Day", "Time", "You", "Confirm"];
const rail = (on) =>
  `<ol class="steps" aria-label="Booking steps" data-now="${on > 5 ? "All five steps done" : `Step ${on} of 5: ${names[on - 1].toLowerCase()}`}">${names.map((n, i) => `<li class="${i + 1 === on ? "on" : i + 1 < on ? "done" : ""}" ${i + 1 === on ? 'aria-current="step"' : ""}>${n}</li>`).join("")}</ol>`;
const cal = () => {
  const free = new Set([5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22, 23, 26, 27, 28, 29, 30]),
    full = new Set([7, 13, 22]);
  let h = "";
  for (let k = 0; k < 4; k++) h += "<span></span>";
  for (let d = 1; d <= 31; d++) {
    const wd = (d + 3) % 7,
      ok = free.has(d) && !full.has(d);
    h += `<button type="button" ${ok ? "" : "disabled"} class="${d === 14 ? "on" : ""} ${full.has(d) ? "full" : ""}" data-pick="day" aria-label="${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][wd]} ${d} January${full.has(d) ? ", fully booked" : ok ? "" : ", closed"}" aria-pressed="${d === 14}">${d}</button>`;
  }
  return `<div class="cal"><div class="row between cal__h"><h2 class="d-m">January 2027</h2><div class="row" style="gap:8px">${hole("prev", "Previous month", "", "disabled")}${hole("next", "Next month")}</div></div><div class="cal__g" role="group" aria-label="January 2027"><b>Mon</b><b>Tue</b><b>Wed</b><b>Thu</b><b>Fri</b><b>Sat</b><b>Sun</b>${h}</div><p class="small muted">Struck-through days are full. Sample calendar.</p></div>`;
};
const slots = () =>
  `<div class="slots"><h2 class="d-m">Thursday 14 January</h2>${[
    ["Morning", ["10:00", "10:45", "11:30"], [1]],
    ["Afternoon", ["12:15", "13:00", "13:45", "14:30", "15:15"], [0, 3]],
    ["Late", ["16:00", "16:45"], []],
  ]
    .map(
      ([t, xs, off]) =>
        `<p class="small muted">${t}</p><div class="slots__r">${xs.map((x, i) => `<button type="button" class="chip ${x === "13:00" ? "on" : ""}" data-pick="slot" aria-pressed="${x === "13:00"}" ${off.includes(i) ? "disabled" : ""}>${x}</button>`).join("")}</div>`,
    )
    .join("")}<p class="small muted">Lagos time. Each slot is held for ten minutes while you finish.</p></div>`;
const panel = {
  1: `<div><h1 class="d-l">What would you like?</h1><p class="muted" style="margin-top:12px">Pick one, or several for the same visit.</p></div><div class="pickt"><label class="pickt__i pickt__i--w"><input class="sr" type="checkbox" name="tr">${img("room_lamp", "")}<span class="d-s">Not sure yet</span><span class="small muted">A skin check. We look, then we suggest.</span></label>${treatments.map((t, i) => `<label class="pickt__i ${i === 0 ? "on" : ""}" ${t.check ? "data-check" : ""}><input class="sr" type="checkbox" name="tr" ${i === 0 ? "checked" : ""} value="${t.name}">${img(t.img, "")}<span class="d-s">${t.name}</span><span class="small muted">${t.check ? "Skin check first" : `${tbd("00 min")}, from ${tbd()}`}</span></label>`).join("")}</div><p class="pickt__n" role="status" hidden><strong>Laser starts with a skin check and a patch test.</strong> We book those now, and the treatment itself with you there.</p>`,
  2: `<h1 class="d-l">Which day?</h1>${cal()}`,
  3: `<h1 class="d-l">What time?</h1>${slots()}`,
  23: `<h1 class="d-l">When suits you?</h1><div class="when">${cal()}${slots()}</div>`,
  4: `<h1 class="d-l">Who is coming?</h1><div class="form-2" style="margin-top:28px">${field("bfn", "First name")}${field("bln", "Last name")}${field("bph", "Phone, WhatsApp if you have it", { t: "tel", im: "tel" })}${field("bem", "Email", { t: "email" })}<div class="field full"><label for="bnote">Anything we should know?</label><textarea id="bnote"></textarea><p class="hint">Allergies, pregnancy, recent peels, medicines. Only your practitioner reads this.</p></div></div><label class="tick" style="margin-top:20px"><input type="checkbox"><span>I agree that the clinic may keep this health note for my treatment. I can ask for it to be deleted.</span></label><label class="tick"><input type="checkbox" checked><span>Remind me on WhatsApp the day before</span></label>`,
};
const side = (o = {}) =>
  `<aside class="bk__side g-emerald on-dark">${img("treat_facial", "", 'class="bk__pic"')}<div class="bk__sum"><h2 class="d-m">Your visit</h2><dl class="facts"><div><dt>${ico("check")}Treatment</dt><dd data-picked>Advanced facials</dd></div><div><dt>${ico("cal")}Day</dt><dd ${o.day ? 'class="none"' : ""}>${o.day ?? "Thursday 14 January"}</dd></div><div><dt>${ico("clock")}Time</dt><dd ${o.time ? 'class="none"' : ""}>${o.time ?? "13:00, Lagos time"}</dd></div><div><dt>${ico("pin")}Where</dt><dd>${tbd("Clinic address")}</dd></div></dl><div class="sum"><div><span>Price</span>${price()}</div><div><span>${o.paid ? "Paid today" : "Due today"} <span class="muted small">deposit</span></span>${tbd()}</div></div></div></aside>`;
const bk = (step, key, o = {}) =>
  `<main id="main" class="bk"><div class="bk__main">${rail(step)}${panel[key]}<div class="row between bk__nav"><a class="lnk" href="${o.back || "treatments.html"}">Back</a>${btn(o.next || "Next: who is coming", o.href || "book-details.html")}</div></div>${side(o)}</main>`;
const booked = `<main id="main" class="bk bk--done"><div class="bk__main">${rail(6)}<h1 class="d-l">You’re booked in</h1><p class="e-l measure-s">Advanced facials, Thursday 14 January at 13:00. We sent the details to ${tbd("your WhatsApp and email")}.</p><div class="row">${btn(`${ico("cal")}Add to calendar`, "#")}${btn("Get directions", "contact.html", "btn--line")}</div>
  <h2 class="d-m" style="margin-top:28px">Before you come</h2><ol class="use"><li>${tbd("What to wear or bring")}</li><li>${tbd("What to avoid that day")}</li><li>${tbd("When to arrive")}</li></ol><p class="small muted">Need to move it? Use the link in your message up to ${tbd("00 hours")} before.</p></div>${side({ paid: 1 })}</main>`;

/* ---- about, gallery, contact ---- */
const about = `<main id="main"><section class="ab__hero">${img("onyx_wall", "Two matched slabs of green stone", 'class="ab__bg"')}<div class="wrap"><h1 class="d-xl">We look<br>before we touch</h1></div></section>
  <section class="section"><div class="wrap grid"><p class="d-m" style="grid-column:1/8">Most skin does not need more. It needs somebody to look at it properly, and then do one thing well.</p><div style="grid-column:9/13" class="stack"><p>That is the whole idea of the clinic: a quiet room, a good lamp, a trained pair of eyes, and no rush to sell you something.</p><div class="tbd-note"><p class="small"><strong>To supply.</strong> When and where the clinic began, and what it does that others do not.</p></div></div></div></section>
  <section class="g-emerald on-dark founder"><div class="grid"><div class="slot founder__pic"><p class="cap"><b>Portrait of the lead practitioner.</b> 4:5, window light from the left, plain wall.</p></div><div class="founder__t"><h2 class="d-l">${tbd("Practitioner’s name")}</h2><p class="e-l">${tbd("Their letter, 90 to 130 words.")}</p><dl class="cred"><div><dt>Training</dt><dd>${tbd("Certificate, school, year")}</dd></div><div><dt>Registration</dt><dd>${tbd("Body and number")}</dd></div><div><dt>Practising since</dt><dd>${tbd("Year")}</dd></div></dl></div></div></section>
  <section class="section"><div class="wrap">${fault("The people", lnk("Work with us", "contact.html"), { at: "62%", rise: true })}<h2 class="d-l" style="margin-top:8px">Who you’ll meet</h2><div class="p4" style="margin-top:40px">${[1, 2, 3, 4].map((i) => `<div><div class="slot" style="aspect-ratio:4/5"><p class="cap"><b>Team portrait ${i}.</b> Same wall and light as the lead.</p></div><h3 class="d-s" style="margin-top:16px">${tbd("Name")}</h3><p class="small muted">${tbd("Role and training")}</p></div>`).join("")}</div></div></section>
  <section class="section g-eucalyptus"><div class="wrap">${fault("House rules", "<span>Proposed. The clinic confirms each one before launch.</span>", { at: "40%" })}<div class="grid" style="margin-top:12px"><h2 class="d-l" style="grid-column:1/6">Before anything<br>touches your skin</h2><div class="rules--ink" style="grid-column:7/13">${rules}</div></div></div></section>
  <section class="cta" style="min-height:70vh">${img("hero_room", "The treatment room in daylight", 'class="cta__img" loading="lazy"')}<div class="wrap"><div class="plate quick"><h2 class="d-m">Come and see it</h2><p>Book a skin check, or just ask to look around.</p>${btn("Book appointment", "book.html")}</div></div></section></main>`;
const G = [
  ["treat_massage", "Warm stones on an emerald towel", "Treatments"],
  ["room_lamp", "The lamp", "The clinic"],
  ["treat_facial", "Clay mask and brush", "Treatments"],
  ["treat_pedicure", "A foot bath with eucalyptus", "Treatments"],
  ["room_towels", "Towels on the couch", "The clinic"],
  ["treat_spa", "Water and a candle", "The spa"],
  ["hero_room", "The treatment room in daylight", "The clinic"],
  ["treat_skin", "Ampoules on a brass tray", "Treatments"],
  ["treat_brow", "Tint, thread and brushes", "Treatments"],
  ["room_stone", "Two matched slabs of stone", "The clinic"],
  ["hero_spa", "The room after dark", "The spa"],
  ["hero_home", "The five products", "Products"],
];
const gallery = `<main id="main"><div class="wrap"><div class="shop__top"><h1 class="d-xl">Gallery</h1><p class="e-l">The room, the spa, and what is on the tray.</p></div><div class="row" role="group" aria-label="Show" style="margin-bottom:28px">${["Everything", "The clinic", "The spa", "Treatments", "Products", "Results"].map((t, i) => `<button type="button" class="chip ${i ? "" : "on"}" data-pick="gal" data-gkind="${i ? t : ""}" aria-pressed="${!i}" ${t === "Results" ? 'disabled title="Opens when there are consented photographs"' : ""}>${t}</button>`).join("")}</div>
  <div class="masonry">${G.map(([n, a, k], i) => `<figure class="m${i + 1}" data-kind="${k}"><button type="button" data-lightbox="${n}">${img(n, a, 'loading="lazy"')}</button></figure>`).join("")}</div></div>
  <section class="section"><div class="wrap">${fault("Photography", lnk("How we photograph results", "results.html#rules"), { at: "48%" })}<div class="grid" style="margin-top:16px"><h2 class="d-l" style="grid-column:1/7">About these<br>pictures</h2><p class="e-l" style="grid-column:7/13">They were made in Blender for the design. Photographs of the real rooms, the real team and real treatments replace them one by one, in the same frames.</p></div></div></section></main>`;
const contact = `<main id="main"><div class="wrap"><div class="shop__top"><h1 class="d-xl">Contact</h1><p class="e-l">WhatsApp is quickest. We answer in opening hours.</p></div>
  <div class="ct"><div><dl class="facts" style="margin-top:0"><div><dt>${ico("chat")}WhatsApp</dt><dd>${tbd("+234")}</dd></div><div><dt>${ico("phone")}Phone</dt><dd>${tbd("+234")}</dd></div><div><dt>${ico("mail")}Email</dt><dd>${tbd("Address")}</dd></div><div><dt>${ico("pin")}Clinic</dt><dd>${tbd("Street, area, city")}<br><span class="small muted">${tbd("Nearest landmark")}</span></dd></div><div><dt>${ico("clock")}Hours</dt><dd>${tbd("Days and times")}</dd></div></dl><div class="visit__map" style="margin-top:32px;min-height:380px">${contour()}<p class="cap"><b>Map.</b> Loads on tap, once the address is supplied.</p></div></div>
  <form class="ct__f g-white" data-demo><h2 class="d-m">Send a message</h2><div class="form-2">${field("cn", "Your name")}${field("cp", "Phone", { t: "tel" })}<div class="field full"><label for="ce">Email</label><input id="ce" type="email"></div><div class="field full"><label for="ct">What is it about?</label><select id="ct"><option>A treatment</option><option>A booking I have made</option><option>The spa</option><option>An order</option><option>Working together</option><option>Something else</option></select></div><div class="field full"><label for="cm">Message</label><textarea id="cm"></textarea><p class="hint">Please do not send photographs or health details here. We ask for those safely when you book.</p></div></div><button class="btn btn--wide" type="submit">Send message</button><p class="small muted">We use your details to reply, and for nothing else.</p></form></div></div>
  <section class="section"><div class="wrap grid"><h2 class="d-l" style="grid-column:1/6">Asked often</h2><div style="grid-column:6/13">${acc(
    [
      "Do I need to book?",
      "What if I am late?",
      "Is there parking?",
      "Do you treat all skin tones?",
      "Which states do you deliver products to?",
    ].map((q) => [q, `<p>${tbd("Answer from the clinic")}</p>`]),
    0,
  )}</div></div></section></main>`;
const policies = `<main id="main" class="wrap pagepad"><div class="shop__top"><h1 class="d-xl">The small print</h1><p class="e-l">Written to be read. Five short pages.</p></div><div class="mpage"><nav class="mnav"><a href="#b" aria-current="true">Bookings and deposits</a><a href="#d">Delivery and returns</a><a href="#p">Privacy</a><a href="#t">Terms</a><a href="#c">Cookies</a></nav><div class="stack" style="gap:56px">${[
  [
    "b",
    "Bookings and deposits",
    "Deposits, moving and cancelling, lateness, patch tests, age limits, when a treatment can be refused.",
  ],
  [
    "d",
    "Delivery and returns",
    "Collection at the clinic, delivery areas, prices by state, days, damaged parcels, returns window, opened products.",
  ],
  [
    "p",
    "Privacy",
    "What is collected, why, for how long, who sees health notes and photographs, how to ask for a copy or deletion, and the contact for the data protection officer (Nigeria Data Protection Act 2023).",
  ],
  ["t", "Terms", "Treatments, orders, prices, governing law."],
  ["c", "Cookies", "Only what the booking and the bag need. Analytics after consent."],
]
  .map(
    ([i, t, d]) =>
      `<section id="${i}"><h2 class="d-l">${t}</h2><p class="e-m measure" style="margin-top:14px">${tbd("To be written with the clinic’s lawyer.")} It must cover: ${d}</p></section>`,
  )
  .join("")}</div></div></main>`;

export default [
  {
    file: "treatments.html",
    title: "Treatments, STONELABSKIN",
    cls: "has-dock",
    js: ["clinic.js"],
    body: header({ on: "Treatments", solid: 1 }) + menuPage + F("treat"),
  },
  {
    file: "treatment.html",
    title: "Advanced facials, STONELABSKIN",
    cls: "has-dock",
    js: ["shop.js"],
    body: header({ on: "Treatments", solid: 1 }) + tdetail + F("treat"),
  },
  {
    file: "spa.html",
    title: "The spa, STONELABSKIN",
    cls: "has-dock",
    js: ["clinic.js"],
    body: header({ on: "Spa", dark: 1 }) + spaPage + F("treat"),
  },
  {
    file: "results.html",
    title: "Results, STONELABSKIN",
    cls: "has-dock",
    body: header({ on: "Results", solid: 1 }) + resultsPage + F(),
  },
  {
    file: "book-treatment.html",
    title: "Book: choose a treatment",
    cls: "plain",
    js: ["book.js"],
    body:
      header({ solid: 1, bar: false }) +
      bk(1, 1, { day: "Not chosen yet", time: "Not chosen yet", next: "Next: pick a day", href: "book.html" }) +
      templates(),
  },
  {
    file: "book.html",
    title: "Book: day and time",
    cls: "plain",
    js: ["book.js"],
    body: header({ solid: 1, bar: false }) + bk(3, 23, { back: "book-treatment.html" }) + templates(),
  },
  {
    file: "book-details.html",
    title: "Book: your details",
    cls: "plain",
    js: ["book.js"],
    body:
      header({ solid: 1, bar: false }) +
      bk(4, 4, { next: "Confirm and pay deposit", href: "booked.html", back: "book.html" }) +
      templates(),
  },
  { file: "booked.html", title: "You’re booked in", cls: "plain", body: header({ solid: 1, bar: false }) + booked + templates() },
  { file: "about.html", title: "About, STONELABSKIN", cls: "has-dock", body: header({ on: "About", solid: 1 }) + about + F() },
  {
    file: "gallery.html",
    title: "Gallery, STONELABSKIN",
    cls: "has-dock",
    js: ["clinic.js"],
    body: header({ on: "Gallery", solid: 1 }) + gallery + F(),
  },
  {
    file: "contact.html",
    title: "Contact, STONELABSKIN",
    cls: "has-dock",
    body: header({ on: "Contact", solid: 1 }) + contact + F(),
  },
  { file: "policies.html", title: "Policies, STONELABSKIN", cls: "has-dock", body: header({ solid: 1 }) + policies + F() },
];
