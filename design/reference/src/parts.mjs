import { P, layers, products, treatments, depths } from "./data.mjs";
const paths = {
  search: '<circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/>',
  heart: '<path d="M10 17S2.5 12.6 2.5 7.4A4 4 0 0 1 10 5.4a4 4 0 0 1 7.5 2C17.5 12.6 10 17 10 17z"/>',
  bag: '<path d="M3.5 6.5h13l1 11h-15z"/><path d="M6.8 8.5V5.4a3.2 3.2 0 0 1 6.4 0v3.1"/>',
  x: '<path d="M4 4l12 12M16 4L4 16"/>',
  plus: '<path d="M10 3v14M3 10h14"/>',
  minus: '<path d="M3 10h14"/>',
  prev: '<path d="M12.5 4l-6 6 6 6"/>',
  next: '<path d="M7.5 4l6 6-6 6"/>',
  down: '<path d="M4 7.5l6 6 6-6"/>',
  pause: '<path d="M7 4v12M13 4v12"/>',
  menu: '<path d="M2.5 6h15M2.5 14h15"/>',
  cal: '<path d="M3 5h14v12H3zM3 9h14M7 3v4M13 3v4"/>',
  clock: '<circle cx="10" cy="10" r="7.2"/><path d="M10 6v4.4l3 1.8"/>',
  pin: '<path d="M10 18s6-5.6 6-10a6 6 0 1 0-12 0c0 4.400 6 10 6 10z"/><circle cx="10" cy="8" r="2"/>',
  phone:
    '<path d="M5 2.500h3l1.400 4-2 1.600a10 10 0 0 0 4.500 4.500l1.600-2 4 1.400v3A2.500 2.500 0 0 1 15 17.500 12.500 12.500 0 0 1 2.500 5 2.500 2.500 0 0 1 5 2.500z"/>',
  chat: '<path d="M3 17.500l1.200-3.600a7.300 7.300 0 1 1 2.700 2.600z"/>',
  mail: '<path d="M2.500 4.500h15v11h-15zM2.500 5l7.500 6 7.500-6"/>',
  list: '<path d="M7 5h10.500M7 10h10.500M7 15h10.500M2.500 5h1.500M2.500 10h1.500M2.500 15h1.500"/>',
  sliders:
    '<path d="M2.500 6h8M14.500 6h3M2.500 14h3M9.500 14h8"/><circle cx="12.500" cy="6" r="2"/><circle cx="7.500" cy="14" r="2"/>',
  truck:
    '<path d="M1.500 5h10v9h-10zM11.500 8.500h4l3 3V14h-7z"/><circle cx="5" cy="15.500" r="1.600"/><circle cx="15" cy="15.500" r="1.600"/>',
  card: '<path d="M2 4.500h16v11H2zM2 8.500h16"/>',
  check: '<path d="M3.500 10.500l4.500 4.500 9-10"/>',
  turn: '<path d="M16.500 8c-.8-1.700-3.400-3-6.500-3-4 0-7 2-7 4.500S6 14 10 14"/><path d="M8 11.500L10.500 14 8 16.500"/>',
  bank: '<path d="M2.500 8L10 3l7.500 5zM4.500 8v7M8.200 8v7M11.800 8v7M15.500 8v7M2.500 17h15"/>',
  hash: '<path d="M7.500 3l-2 14M14.500 3l-2 14M3.500 7.500h14M2.500 12.500h14"/>',
};
export const ico = (n, c = "") => `<svg class="ico ${c}" viewBox="0 0 20 20" aria-hidden="true">${paths[n]}</svg>`;
export const glyph = (n, c = "") =>
  `<span class="glyph ${c}" ${n ? `role="img" aria-label="Layer ${n} of 5"` : 'aria-hidden="true"'}>${[1, 2, 3, 4, 5].map((i) => `<i${i === n || n === 0 ? ' class="on"' : ""}></i>`).join("")}</span>`;
/* the same mark, read as depth: the thick line is how far down a treatment works */
export const depth = (d, c = "") =>
  `<span class="glyph ${c}" role="img" aria-label="${d ? `Works at: ${depths[d - 1].name.toLowerCase()}` : "Works at every depth"}">${[5, 4, 3, 2, 1].map((i) => `<i${i === d || d === 0 ? ' class="on"' : ""}></i>`).join("")}</span>`;
export const tbd = (t = P) => `<span class="tbd" title="Placeholder: the brand supplies this">${t}</span>`;
export const price = (c = "") => `<span class="price ${c}">${tbd()}</span>`;
export const img = (n, alt = "", a = "") => `<img src="img/${n}.webp" alt="${alt}" ${a}>`;
export const fault = (left, right = "", o = {}) =>
  `<div class="fault ${o.rise ? "fault--rise" : ""}" ${o.at ? `style="--at:${o.at}"` : ""}><div class="fault__name">${left}</div><div>${right || "<span></span>"}</div></div>`;
export const btn = (t, href = "#", c = "") => `<a class="btn ${c}" href="${href}">${t}</a>`;
export const lnk = (t, href = "#") => `<a class="lnk" href="${href}">${t}</a>`;
export const hole = (i, label, c = "", a = "") =>
  `<button class="hole ${c}" type="button" aria-label="${label}" ${a}>${ico(i)}</button>`;

export const card = (
  p,
  o = {},
) => `<article class="pc ${o.show ? "show" : ""} ${o.sold ? "sold" : ""} ${o.c || ""}" data-id="${p.id}">
  <div class="pc__img"><a href="product.html" tabindex="-1">${img(o.img || p.img, `${p.name}, ${p.type.toLowerCase()}`, 'loading="lazy"')}</a>
    ${o.flag ? `<span class="pc__flag">${o.flag}</span>` : ""}
    <button class="hole hole--bare pc__wish" type="button" aria-label="Save ${p.name} to wishlist" aria-pressed="${!!o.saved}">${ico("heart")}</button>
    <div class="pc__act"><button type="button" data-quick="${p.id}">Quick view</button>${o.sold ? `<button type="button" data-open="notify" aria-label="Tell me when it’s back, ${p.name}"><span>Tell me when it’s back</span>${ico("mail")}</button>` : `<button type="button" data-add="${p.id}" aria-label="Add to bag, ${p.name}"><span>Add to bag</span>${ico("plus")}</button>`}</div></div>
  <div class="pc__body">${glyph(p.n)}<h3 class="d-s"><a href="product.html">${p.name}</a></h3>${price()}<p class="pc__type">${p.type}</p></div></article>`;

const navs = [
  ["Treatments", "treatments.html", "treat"],
  ["Spa", "spa.html"],
  ["Results", "results.html"],
  ["About", "about.html"],
  ["Gallery", "gallery.html"],
  ["Shop", "shop.html", "shop"],
  ["Contact", "contact.html"],
];
export const mega = (which) =>
  which === "shop"
    ? `<div class="mega" id="mega-shop"><div class="wrap mega__in">
  <div class="mega__layers" style="grid-column:1/7"><h3>Five products, in the order they go on</h3>${layers.map((l) => `<a href="shop.html"><span class="mega__chip" style="background-image:url(img/cap${l.n}_chip.webp)"></span><span><span class="d-s">${products.find((p) => p.n === l.n).name}</span><br><span class="small muted">${l.what}</span></span>${glyph(l.n)}</a>`).join("")}</div>
  <div class="mega__list" style="grid-column:7/9"><h3>Also here</h3><a href="shop.html">Everything in the shop</a><a href="product.html">The full set</a><a href="wishlist.html">Your wishlist</a><a href="bag.html">Your bag</a><h3 style="margin-top:28px">Help</h3><a href="policies.html">Delivery and returns</a><a href="contact.html">Ask on WhatsApp</a></div>
  <a href="shop.html" style="grid-column:9/13;position:relative">${img("hero_home", "Five bottles with green stone caps on stone plinths", 'style="width:100%;height:392px;object-fit:cover;object-position:62% 60%"')}<span class="d-s" style="display:block;margin-top:14px">Take it home</span><span class="small muted">A short shelf, for the days between visits</span></a></div></div>`
    : `<div class="mega" id="mega-treat"><div class="wrap mega__in">
  <div style="grid-column:1/9"><h3>Nine kinds of treatment</h3><div class="mega__nine">${treatments.map((t) => `<a href="treatment.html">${img(t.img, "")}<span><span class="d-s">${t.name}</span>${depth(t.d)}</span></a>`).join("")}</div></div>
  <div class="mega__list" style="grid-column:9/11"><h3>Before you book</h3><a href="treatments.html">The full menu</a><a href="index.html#depth">How deep it works</a><a href="index.html#hour">How a visit goes</a><a href="treatments.html#know">Patch tests and aftercare</a><a href="contact.html">Ask a question</a></div>
  <a href="book.html" style="grid-column:11/13">${img("room_towels", "White rolled towels and a pillow in front of green stone", 'style="width:100%;height:300px;object-fit:cover"')}<span class="d-s" style="display:block;margin-top:14px">Not sure yet?</span><span class="small muted">Book a skin check. We look first.</span></a></div></div>`;

export const header = (
  o = {},
) => `${o.bar === false ? "" : `<section class="bar" aria-label="Announcement"><div class="wrap"><p>Open for appointments. <a class="under" href="book.html">See free times</a></p><p class="r"><a class="under" href="contact.html">Ask on WhatsApp</a></p></div></section>`}
<header class="head ${o.dark ? "is-dark" : ""} ${o.solid ? "head--solid" : ""} ${o.stuck ? "is-stuck" : ""}"><div class="head__in wrap"><div class="head__clip"><div class="head__plate plate"></div></div>
  <a class="word" href="index.html" aria-label="STONELABSKIN, home">STONELABSKIN</a>
  <nav class="nav" aria-label="Main">${navs.map(([t, h, m]) => `<a href="${h}" ${o.on === t ? 'aria-current="page"' : ""} ${m ? `data-mega="${m}" aria-haspopup="true" class="${o.mega === m ? "open" : ""}"` : ""}>${t}</a>`).join("")}</nav>
  <div class="head__act">${hole("search", "Search", "hole--bare keep", 'data-open="search"')}<a class="bag hole hole--bare" href="bag.html" data-open="bag" aria-label="Bag, ${o.count ?? 2} products">${ico("bag")}<span class="count" aria-hidden="true"><b>${o.count ?? 2}</b></span></a><a class="btn btn--s" href="book.html">Book appointment</a>${hole("menu", "Menu", "only-t", 'data-open="menu"')}</div>
  ${o.mega ? mega(o.mega) : ""}</div>${o.mega ? "" : `<template data-mega-tpl="shop">${mega("shop")}</template><template data-mega-tpl="treat">${mega("treat")}</template>`}</header>`;
/* phones: four things within reach of a thumb. On shop pages the last two change to the shop and the bag. */
export const dock = (on) => {
  const shop = on === "shop" || on === "bag";
  return `<nav class="dock plate" aria-label="Quick actions"><button type="button" data-open="menu">${ico("menu")}Menu</button>${shop ? `<a href="shop.html" ${on === "shop" ? 'class="on"' : ""}>${ico("sliders")}Shop</a>` : `<a href="treatments.html" ${on === "treat" ? 'class="on"' : ""}>${ico("list")}Treatments</a>`}<a href="book.html" class="dock__book">${ico("cal")}Book</a>${shop ? `<a href="bag.html" data-open="bag" ${on === "bag" ? 'class="on"' : ""}>${ico("bag")}Bag, 2</a>` : `<a href="contact.html">${ico("chat")}WhatsApp</a>`}</nav>`;
};
export const bigword = () =>
  `<div class="split" aria-hidden="true"><span class="up">STONELABSKIN</span><span class="dn">STONELABSKIN</span></div>`;
export const footer = (o = {}) => `<footer class="foot on-dark"><div class="wrap foot__cols">
  ${o.news === false ? `<div class="stack"><p class="e-l measure-s">A skincare clinic and spa. We look first, then we choose.</p><div class="row">${btn("Book appointment", "book.html", "btn--light")}</div></div>` : `<div class="stack"><p class="e-l measure-s">Letters about skin, sent when there is something worth saying.</p><form class="news" data-demo><label class="sr" for="news">Email address</label><input id="news" type="email" placeholder="Email address" autocomplete="email"><button class="btn btn--light" type="submit">Subscribe</button></form><p class="small muted">One unsubscribe link in every letter. We never pass your address on.</p></div>`}
  <div><h3>The clinic</h3><ul>${navs
    .filter((n) => n[0] !== "Shop" && n[0] !== "Contact")
    .map(([t, h]) => `<li><a href="${h}">${t}</a></li>`)
    .join("")}<li><a href="book.html">Book appointment</a></li></ul></div>
  <div><h3>Help</h3><ul><li><a href="contact.html">Contact</a></li><li><a href="treatments.html#know">Patch tests and deposits</a></li><li><a href="shop.html">Shop</a></li><li><a href="policies.html">Delivery and returns</a></li><li><a href="policies.html">Privacy</a></li><li><a href="policies.html">Terms</a></li><li><a href="policies.html">Cookies</a></li></ul></div>
  <div><h3>Visit</h3><ul class="visit"><li><span class="tbd">Clinic address</span></li><li><span class="tbd">Phone and WhatsApp</span></li><li><span class="tbd">Email</span></li><li><span class="tbd">Opening hours</span></li><li style="margin-top:14px"><a href="#">Instagram</a><a href="#">TikTok</a><a href="#">Facebook</a></li></ul></div>
</div>${bigword()}<div class="wrap between row small muted" style="padding-block:20px 26px"><span>© 2026 STONELABSKIN</span><a class="under" href="screens.html">All screens in this design</a><span>Prices in naira, VAT shown at checkout</span></div></footer>`;

export const bookPlate = (h = "Book an appointment") => `<form class="plate quick" action="book.html"><h2 class="d-m">${h}</h2>
  <div class="field"><label for="q-t">Treatment</label><select id="q-t"><option>Not sure, book a skin check</option>${treatments.map((t) => `<option>${t.name}</option>`).join("")}</select></div>
  <div class="field"><label for="q-d">Day</label><input id="q-d" type="text" value="Thursday 14 January" readonly></div>
  <button class="btn btn--wide" type="submit">See free times</button><p class="small">You choose the time next. Nothing is charged at this step.</p></form>`;
/* the booking strip under the first headline: two choices and one button */
export const strip = (c = "plate") =>
  `<form class="strip ${c}" action="book.html" aria-label="Check free times"><div class="field"><label for="s-t">Treatment</label><select id="s-t"><option>Not sure, a skin check</option>${treatments.map((t, i) => `<option ${i ? "" : "selected"}>${t.name}</option>`).join("")}</select></div><div class="field"><label for="s-d">Day</label><select id="s-d"><option>First free day</option><option>This week</option><option>Next week</option><option>Pick a date</option></select></div><button class="btn" type="submit">See free times</button></form>`;

export const coreix = (items) =>
  `<nav class="coreix" aria-label="Page sections">${items.map(([id, name, col, h = 1]) => `<a href="#${id}" style="background:${col};flex-grow:${h}"><span>${name}</span></a>`).join("")}<i></i></nav>`;

export const page = (o) => `<!doctype html>
<html lang="en-NG">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${o.title}</title>
<meta name="description" content="${o.desc || "STONELABSKIN design reference"}">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/belleza-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/base.css"><link rel="stylesheet" href="css/components.css"><link rel="stylesheet" href="css/pages.css"><link rel="stylesheet" href="css/inner.css">${(o.css || []).map((c) => `<link rel="stylesheet" href="css/${c}">`).join("")}
</head>
<body class="${o.cls || ""}">
<!--BODY-->
<a class="skip" href="#main">Skip to content</a>
${o.body}
<!--/BODY-->
<script src="js/site.js" defer></script>${(o.js || []).map((j) => `<script src="js/${j}" defer></script>`).join("")}
</body>
</html>`;
