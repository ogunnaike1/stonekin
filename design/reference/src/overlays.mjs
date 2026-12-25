import { img, ico, glyph, depth, btn, lnk, hole, price, tbd, card } from "./parts.mjs";
import { layers, products, treatments } from "./data.mjs";
const qty = (n = 1) =>
  `<div class="qty"><button type="button" data-d="-" aria-label="One less">−</button><output>${n}</output><button type="button" data-d="+" aria-label="One more">+</button></div>`;
export const line = (p, n = 1, h = "h3") =>
  `<li class="line-item">${img(p.img, "")}<div><${h} class="d-s">${p.name}</${h}><p class="small muted">${p.type}</p></div>${price()}<div>${qty(n)}</div><button type="button" class="small under" style="justify-self:end;align-self:center">Remove</button></li>`;
export const drawer =
  () => `<div class="veil"></div><div class="drawer" data-from="translateX(100%)" role="dialog" aria-modal="true" aria-label="Your bag">
  <div class="between row" style="padding:22px 28px;border-bottom:1px solid var(--rule)"><h2 class="d-m">Your bag</h2>${hole("x", "Close bag", "hole--bare", "data-close data-first")}</div>
  <div style="flex:1;overflow:auto;padding:4px 28px"><ul>${line(products[2])}${line(products[3])}</ul>
    <div class="missing">${glyph(5, "glyph--l")}<div><p><strong>Day cream goes on last</strong></p><p class="small muted">It sits over the cream you already have here.</p></div><button class="hole hole--fill" type="button" aria-label="Add Day cream">${ico("plus")}</button></div></div>
  <div style="padding:20px 28px 28px;border-top:1px solid var(--rule-2);display:grid;gap:18px"><details class="code"><summary class="small"><span class="under">Add a discount code</span></summary><div class="news news--line"><label class="sr" for="dc">Discount code</label><input id="dc" type="text"><button class="btn btn--s" type="button">Apply</button></div></details>
    <div class="sum"><div><span>Subtotal</span>${price()}</div><div class="small muted"><span>Delivery</span><span>By courier, or collect at your appointment</span></div></div>${btn("Go to checkout", "checkout.html", "btn--wide")}<a class="small under" href="bag.html" style="justify-self:center">Open the full bag</a></div></div>`;
export const search =
  () => `<div class="veil"></div><div class="find" data-from="translateY(-102%)" role="dialog" aria-modal="true" aria-label="Search"><div class="wrap"><div class="find__bar"><label class="sr" for="q">Search treatments and products</label>${ico("search")}<input id="q" class="d-l" type="search" placeholder="Search" value="facial" data-first>${hole("x", "Close search", "", "data-close")}</div>
  <div class="grid find__res"><div style="grid-column:1/4"><h3 class="small muted">Try</h3><ul class="plainlinks"><li><a href="treatments.html">back massage</a></li><li><a href="treatments.html">patch test</a></li><li><a href="treatments.html">lash set</a></li><li><a href="shop.html">cream for daytime</a></li></ul></div>
  <div style="grid-column:4/9"><h3 class="small muted">Treatments, 2</h3>${[treatments[0], treatments[8]].map((t) => `<a class="hit" href="treatment.html">${img(t.img, "")}<span><span class="d-s">${t.name}</span><br><span class="small muted">${t.line}</span></span>${depth(t.d)}</a>`).join("")}</div>
  <div style="grid-column:9/13"><h3 class="small muted">Products, 1</h3><a class="hit" href="product.html">${img("product_cleanser", "")}<span><span class="d-s">Cleanser</span><br><span class="small muted">Gel wash for face and neck</span></span>${price()}</a></div></div></div></div>`;
export const menu =
  () => `<nav class="beds" aria-label="Menu"><div class="beds__top" style="background:var(--l5);color:var(--ink)"><span class="word" style="font-size:1.35rem">STONELABSKIN</span>${hole("x", "Close menu", "hole--bare", "data-close data-first")}</div>
  ${[
    ["Treatments", "treatments.html", "#E8ECE4", "ink"],
    ["Spa", "spa.html", "#D3E0D4", "ink"],
    ["Results", "results.html", "#BCD3C5", "ink"],
    ["About", "about.html", "#A5C5B2", "ink"],
    ["Gallery", "gallery.html", "#86B09B", "ink"],
    ["Shop", "shop.html", "#33705A", "on-dark"],
    ["Contact", "contact.html", "#1D5745", "on-dark"],
    ["Book appointment", "book.html", "#0F3D33", "on-dark"],
  ]
    .map(
      ([t, h, c, k], i) =>
        `<a href="${h}" style="background:${c};color:var(--${k})">${t}${i === 0 ? depth(1) : i === 7 ? ico("cal") : ""}</a>`,
    )
    .join("")}
  <div class="beds__top small" style="background:var(--deep);color:var(--on-dark);font:400 var(--small)/1.4 var(--lab)"><a href="index.html" style="font:inherit;padding:0;flex:none">Home</a><a href="contact.html" style="font:inherit;padding:0;flex:none">Ask on WhatsApp</a></div></nav>`;
export const quick = () =>
  `<div class="veil"></div><div class="quickv" data-from="translateY(4%)" role="dialog" aria-modal="true" aria-label="Serum, quick view"><div class="quickv__img">${img("product_serum", "Serum bottle")}</div><div class="quickv__t"><div class="between row"><span class="row" style="gap:12px">${glyph(3)}<span class="small">Layer 3 of 5, Treat</span></span>${hole("x", "Close", "hole--bare", "data-close data-first")}</div><h2 class="d-l">Serum</h2><p>${price("price--l")}</p><p class="e-m">${tbd("Two sentences on what it is and what it feels like.")}</p><dl class="mini"><div><dt>Goes on after</dt><dd>Essence</dd></div><div><dt>Goes on before</dt><dd>Cream</dd></div><div><dt>Size</dt><dd>${tbd("00 ml")}</dd></div></dl><div class="row">${qty()}<button class="btn" type="button" style="flex:1">Add to bag</button></div><p>${lnk("All the details", "product.html")}</p></div></div>`;
export const filterFields = (
  k = "",
) => `<fieldset><legend>Price</legend><div class="range"><i></i><b style="left:12%"></b><b style="left:74%"></b></div><div class="between row small"><span>${tbd()}</span><span>${tbd()}</span></div></fieldset>
  <fieldset><legend>Kind</legend>${["Single products", "Sets", "Body", "Tools"].map((t, i) => `<label class="tick"><input type="checkbox" ${i ? "" : "checked"}><span>${t}</span></label>`).join("")}</fieldset>
  <fieldset><legend>Skin type</legend><p class="small muted">Shown once the brand confirms which products suit which skin.</p></fieldset>
  <fieldset><legend>Availability</legend><label class="tick"><input type="checkbox" checked><span>In stock now</span></label><label class="tick"><input type="checkbox"><span>On offer</span></label></fieldset>`;
export const filterSheet = () =>
  `<div class="veil"></div><div class="sheet" data-from="translateY(100%)" role="dialog" aria-modal="true" aria-label="Filter products"><form><div class="between row sheet__h"><h2 class="d-m">Filter</h2>${hole("x", "Close filters", "hole--bare", "data-close data-first")}</div><div class="sheet__b filters">${filterFields()}</div><div class="sheet__f"><button class="lnk" type="reset">Clear all</button><button class="btn" type="button" data-close style="flex:1">Show ${tbd("00")} products</button></div></form></div>`;
export const change =
  () => `<div class="veil"></div><div class="drawer" data-from="translateX(100%)" role="dialog" aria-modal="true" aria-label="Choose a serum"><div class="between row" style="padding:22px 28px;border-bottom:1px solid var(--rule)"><div class="row" style="gap:16px">${glyph(3, "glyph--l")}<h2 class="d-m">Layer 3, Treat</h2></div>${hole("x", "Close", "hole--bare", "data-close data-first")}</div>
  <div style="flex:1;overflow:auto;padding:22px 28px"><p class="muted" style="margin-bottom:18px">Pick one. The rest of your routine stays as it is.</p>${[
    ["Serum", "Concentrated treatment", "product_serum", 1],
    [tbd("Second serum"), tbd("One line"), "product_serum_open", 0],
  ]
    .map(
      ([n, d, im, on], i) =>
        `<label class="choice choice--pic ${on ? "on" : ""}"><input type="radio" name="chg" ${on ? "checked" : ""}>${img(im, "")}<strong class="d-s">${n}</strong>${price()}<span class="d">${d}</span></label>`,
    )
    .join("")}</div>
  <div style="padding:20px 28px 28px;border-top:1px solid var(--rule-2);display:grid;gap:16px"><button class="btn btn--wide" type="button" data-close>Use this one</button><button type="button" class="small under" data-close style="justify-self:center">Leave this layer out</button></div></div>`;
export const viewer = () =>
  `<div class="veil veil--deep"></div><div class="look" data-from="translateY(3%)" role="dialog" aria-modal="true" aria-label="Picture viewer"><img data-lookimg src="img/treat_spa.webp" alt=""><div class="look__cap on-dark"><span data-looktext>Treatments</span><span class="row" style="gap:8px">${hole("prev", "Previous picture", "", 'data-look="-1"')}${hole("next", "Next picture", "", 'data-look="1"')}${hole("x", "Close", "hole--light", "data-close data-first")}</span></div></div>`;
export const notify = () =>
  `<div class="veil"></div><div class="drawer drawer--s" data-from="translateX(100%)" role="dialog" aria-modal="true" aria-label="Tell me when it is back"><div class="between row" style="padding:22px 28px;border-bottom:1px solid var(--rule)"><h2 class="d-m">Tell me when it’s back</h2>${hole("x", "Close", "hole--bare", "data-close data-first")}</div><form class="stack" data-demo style="padding:28px;gap:22px"><p>Day cream is sold out. Leave a number and we will message you once.</p><div class="field"><label for="nt">Phone, WhatsApp if you have it</label><input id="nt" type="tel" inputmode="tel" autocomplete="tel"></div><button class="btn btn--wide" type="submit">Tell me once</button><p class="small muted">We delete the number after we have messaged you.</p></form></div>`;
export const templates = () =>
  `<template id="tpl-bag">${drawer()}</template><template id="tpl-search">${search()}</template><template id="tpl-menu">${menu()}</template><template id="tpl-quick">${quick()}</template><template id="tpl-notify">${notify()}</template><template id="tpl-filter">${filterSheet()}</template><template id="tpl-change">${change()}</template><template id="tpl-look">${viewer()}</template>`;
export { qty };
