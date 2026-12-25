import { header, footer, dock, img, ico, glyph, fault, btn, lnk, hole, card, price, tbd } from "../parts.mjs";
import { templates, qty, line, drawer, quick, search, filterFields, filterSheet, change } from "../overlays.mjs";
import { layers, products } from "../data.mjs";
const F = (o) => footer() + dock(o) + templates();

/* build the set: moved here from the home page, because the shop is where it helps */
const routine = `<section class="section g-mist order" id="order"><div class="wrap">
  ${fault("The full set", `<span>Morning, five steps</span>${lnk("How to layer", "#layering")}`)}
  <div class="grid order__in"><div class="order__left"><h2 class="d-l">Build your<br>own five</h2><p class="e-m measure-s" style="margin-top:20px">Keep a step, swap it or leave it out. The stones stack as you go.</p>
  <div class="core" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<img src="img/cap_${n}.webp" alt="" data-cap="${n}" class="${n > 4 ? "off" : ""}" style="--n:${n}">`).join("")}</div></div>
  <ol class="order__rows">${layers
    .slice()
    .reverse()
    .map((l) => {
      const p = products.find((x) => x.n === l.n);
      return `<li class="lay ${l.n === 5 ? "is-off" : ""}" data-layer="${l.n}"><span class="num">${l.n}</span><div class="lay__t"><h3 class="d-m">${l.verb}</h3><p class="small">${l.what}</p></div><div class="lay__p">${img(p.img, "", 'loading="lazy"')}<div><strong>${p.name}</strong><button type="button" class="small under" data-open="change">Change</button></div></div>${price()}<button class="hole ${l.n === 5 ? "" : "hole--fill"}" type="button" aria-pressed="${l.n !== 5}" aria-label="${l.n === 5 ? "Add" : "Remove"} ${p.name}">${ico(l.n === 5 ? "plus" : "check")}</button></li>`;
    })
    .join("")}</ol>
  <div class="order__sum"><p><strong data-n>4 of 5 layers</strong><br><span class="small muted">Day cream is still missing</span></p><p>${price("price--l")}</p>${btn("Add 4 to bag", "#", '" data-addset="1')}</div></div></div></section>`;
const layering = `<section class="section" id="layering"><div class="wrap">${fault("How to layer", lnk("Ask us", "contact.html"), { at: "34%" })}<div class="howto"><h2 class="d-l">Five layers,<br>skin up</h2><ol>${layers
  .map(
    (l) =>
      `<li style="--c:var(--l${l.n})"><i style="background-image:url(img/cap${l.n}_band.webp)"></i><span class="num">${l.n}</span><div><h3 class="d-m">${l.verb}</h3><p>${l.what}</p></div></li>`,
  )
  .reverse()
  .join("")}</ol></div></div></section>`;
const bar = (sel = 0) =>
  `<div class="layerbar" role="group" aria-label="Shop by layer"><button type="button" class="layerbar__all" data-pick="layer" aria-pressed="${!sel}"><span>All</span></button>${layers.map((l) => `<button type="button" data-pick="layer" aria-pressed="${sel === l.n}" class="${sel === l.n ? "on" : ""}"><i style="background-image:url(img/cap${l.n}_band.webp);background-color:var(--l${l.n})"></i><span>${l.verb}</span></button>`).join("")}</div>`;
const filters = `<aside class="filters"><h2 class="sr">Filters</h2>${filterFields()}</aside>`;
const grid = `<div class="pgrid">${card(products[0], { flag: "New" })}${card(products[1])}${card(products[2], { saved: 1, show: 1 })}${card(products[3])}<a class="tile" href="#layering">${img("product_core", "Five discs of green stone, stacked", 'loading="lazy"')}<span class="tile__t"><span class="d-m">What goes on first?</span><span class="lnk">How to layer</span></span></a>${card(products[4], { sold: 1, flag: "Sold out" })}${card(products[5], { flag: "Set of five" })}<a class="tile tile--wide" href="book.html">${img("hero_lamp", "The magnifying lamp from below", 'loading="lazy"')}<span class="tile__t"><span class="d-m">Not sure what you need?</span><span>Book a skin check. You leave with a list, not a bag.</span><span class="lnk">See free times</span></span></a></div>`;
export const shopMain = `<main id="main" class="shop"><div class="wrap"><div class="shop__top"><h1 class="d-xl">Take it home</h1><p class="e-l">A short shelf for the days between visits. Collect at your appointment, or we send it.</p></div>${bar()}
  <div class="tools"><div class="find-in"><label class="sr" for="fs">Search the shop</label>${ico("search")}<input id="fs" type="search" placeholder="Search the shop"></div><button class="chip only-s" type="button" data-open="filter">${ico("sliders")}Filter, 2</button><p class="small muted tools__n">${tbd("00")} products</p><label class="sr" for="sort">Sort</label><select id="sort" class="sel" style="width:230px"><option>Layer order</option><option>Newest</option><option>Price, low to high</option><option>Price, high to low</option><option>Name, A to Z</option></select></div>
  <div class="shop__in">${filters}<div><h2 class="sr">Products</h2>${grid}<div class="more"><p class="small">Showing 6 of ${tbd("00")}</p><div class="more__bar"><i></i></div><button class="btn btn--line" type="button">Show more</button></div></div></div></div>${routine}${layering}</main>`;

const acc = (items, open = 0) =>
  `<div class="acc">${items.map(([q, a], i) => `<details ${i === open ? "open" : ""}><summary>${q}${ico("plus")}</summary><div class="in">${a}</div></details>`).join("")}</div>`;
const pdp = `<main id="main" class="pdp"><div class="wrap"><nav class="crumbs small" aria-label="Breadcrumb"><a href="shop.html">Shop</a><span>/</span><a href="shop.html">Treat</a><span>/</span><span aria-current="page">Serum</span></nav>
  <div class="pdp__in"><div class="gal"><ul class="gal__th">${["product_serum", "product_serum_open", "hero_home_m", "product_core"].map((n, i) => `<li><button type="button" data-gal="${n}" class="${i ? "" : "on"}" aria-label="Picture ${i + 1}">${img(n, "")}</button></li>`).join("")}</ul><figure class="gal__main">${img("product_serum", "Serum: glass bottle with a banded stone cap", 'data-galmain fetchpriority="high"')}<button class="btn btn--s gal__turn" type="button" data-turn>${ico("turn")}Turn it around</button><span class="gal__n small">1 of 4</span></figure></div>
  <div class="pdp__t"><div class="row between"><div class="row" style="gap:16px">${glyph(3, "glyph--l")}<p class="small">Layer 3 of 5<br><span class="muted">After essence, before cream</span></p></div><button class="hole hole--bare" type="button" data-wish aria-pressed="false" aria-label="Save Serum">${ico("heart")}</button></div>
  <h1 class="d-l">Serum</h1><p class="e-m">${tbd("What it is, what it feels like, who it is for. Two sentences, no promises about results.")}</p><p>${price("price--l")}</p>
  <fieldset><legend class="small muted" style="margin-bottom:10px">Size</legend><div class="row"><button class="chip on" type="button" data-pick="size" aria-pressed="true">${tbd("00 ml")}</button><button class="chip" type="button" data-pick="size" aria-pressed="false">${tbd("00 ml")}</button></div></fieldset>
  <div class="row pdp__buy" data-mainbuy>${qty()}<button class="btn" type="button" data-add="serum" style="flex:1">Add to bag</button></div>
  <ul class="assure small"><li>${ico("pin")}Collect at your next appointment, or at the desk.</li><li>${ico("truck")}Delivery across Nigeria. Your state sets the price and the days.</li><li>${ico("card")}Card, bank transfer or USSD through Paystack.</li><li>${ico("check")}NAFDAC number ${tbd("00-0000")}</li></ul>
  ${acc(
    [
      [
        "Benefits",
        `<ul class="dots"><li>${tbd("Benefit one, with its source")}</li><li>${tbd("Benefit two")}</li><li>${tbd("Benefit three")}</li></ul>`,
      ],
      ["Ingredients", `<p>${tbd("Full INCI list, in the order on the pack.")}</p>`],
      [
        "How to use it",
        `<ol class="use"><li>Cleanse, then essence. Leave skin slightly damp.</li><li>${tbd("How much")} pressed in with flat hands.</li><li>Wait a minute, then cream.</li></ol>`,
      ],
      ["Skin types", `<p>${tbd("Listed only when the brand has tested and confirmed them.")}</p>`],
      ["Questions", `<p><strong>Can I use it with a treatment?</strong><br>${tbd("Answer from the clinic")}</p>`],
    ],
    2,
  )}</div></div></div>
  <section class="section g-mist nbr"><div class="wrap">${fault("Where it sits", lnk("Build the set", "shop.html#order"), { at: "30%" })}<div class="nbr__in"><h2 class="d-l">Under it,<br>over it</h2>${[products[1], products[2], products[3]].map((p, i) => `<a href="product.html" class="${i === 1 ? "mid" : ""}"><span class="small">${["Goes on before", "You are here", "Goes on after"][i]}</span>${img(p.img, p.name, 'loading="lazy"')}<span class="row" style="gap:12px;margin-top:14px">${glyph(p.n)}<span class="d-s">${p.name}</span></span></a>`).join("")}</div></div></section>
  <section class="section"><div class="wrap">${fault("Reviews", "<span>From verified orders</span>", { at: "58%", rise: true })}<div class="grid" style="margin-top:16px"><div style="grid-column:1/6"><h2 class="d-l">No reviews yet</h2></div><div style="grid-column:7/12" class="stack"><p class="e-m">Be the first to write one. We ask fourteen days after delivery, so you have had time to use it.</p><div>${btn("Write a review", "#", "btn--line")}</div></div></div></div></section>
  <section class="section g-pearl" style="padding-top:0"><div class="wrap">${fault("You may also need", lnk("All products", "shop.html"), { at: "44%" })}<div class="p4">${[products[0], products[1], products[3], products[4]].map((p) => card(p)).join("")}</div><h2 class="d-m" style="margin:72px 0 20px">Seen recently</h2><div class="recent">${[products[5], products[3], products[0]].map((p) => `<a href="product.html" class="hit">${img(p.img, "")}<span><span class="d-s">${p.name}</span><br><span class="small muted">${p.type}</span></span>${price()}</a>`).join("")}</div></div></section></main>
  <div class="buybar plate">${img("product_serum", "")}<div><strong>Serum</strong><br>${price()}</div><button class="btn btn--s" type="button" data-add="serum">Add to bag</button></div>`;

const summary = (n = "Go to checkout", href = "checkout.html") =>
  `<div class="sum"><div><span>Subtotal</span>${price()}</div><div><span>Delivery <span class="muted small">Lagos, ${tbd("0 to 0 days")}</span></span>${price()}</div><div><span>Discount</span><span class="muted">None added</span></div><div class="total"><strong>Total</strong>${price("price--l")}</div><p class="small muted">Includes VAT.</p>${n ? btn(n, href, "btn--wide") : ""}</div>`;
const bag = `<main id="main" class="wrap pagepad"><div class="shop__top"><h1 class="d-xl">Your bag</h1><p class="e-l">Two products. Collect them at your visit, or have them sent.</p></div>
  <div class="bagp"><div><ul style="border-top:1px solid var(--rule-2)">${line(products[2], 1, "h2")}${line(products[3], 2, "h2")}</ul>
  <div class="gap3"><h2 class="d-m">Goes with these</h2><ul class="g3">${[products[0], products[1], products[4]].map((p) => `<li>${img(p.img, "", 'loading="lazy"')}<div class="row between"><span class="row" style="gap:10px">${glyph(p.n)}<strong>${p.name}</strong></span><button class="hole hole--fill" type="button" aria-label="Add ${p.name}">${ico("plus")}</button></div></li>`).join("")}</ul></div></div>
  <aside class="bagp__sum"><h2 class="d-m">Summary</h2><div class="field"><label for="st">Where is it going?</label><select id="st"><option>Collect at the clinic</option><option selected>Lagos</option><option>FCT Abuja</option><option>Oyo</option></select></div><div class="field"><label for="dc2">Discount code</label><div class="news news--line"><input id="dc2" type="text"><button class="btn btn--s" type="button">Apply</button></div></div>${summary()}</aside></div></main>`;

const wish = `<main id="main" class="wrap pagepad"><div class="shop__top"><h1 class="d-xl">Wishlist</h1><p class="e-l">Kept on this device. Sign in with your email to see it everywhere.</p></div><h2 class="sr">Saved products</h2><div class="p4" style="margin-top:8px">${[products[2], products[5], products[4]].map((p, i) => card(p, { saved: 1, sold: i === 2, flag: i === 2 ? "Sold out" : "" })).join("")}<div class="slot" style="aspect-ratio:4/5"><p class="cap"><b>Room for more.</b> Tap the heart on any product and it lands here.</p></div></div></main>`;
const open = (o) => `<div class="overlay">${o}</div>`;
export default [
  {
    file: "shop.html",
    title: "Shop, STONELABSKIN",
    cls: "has-dock",
    js: ["shop.js", "set.js"],
    body: header({ on: "Shop", solid: 1 }) + shopMain + F("shop"),
  },
  {
    file: "product.html",
    title: "Serum, STONELABSKIN",
    cls: "has-dock",
    js: ["shop.js"],
    body: header({ on: "Shop", solid: 1 }) + pdp + F("shop"),
  },
  { file: "bag.html", title: "Your bag, STONELABSKIN", cls: "has-dock", body: header({ solid: 1 }) + bag + F("bag") },
  { file: "wishlist.html", title: "Wishlist, STONELABSKIN", cls: "has-dock", body: header({ solid: 1 }) + wish + F("shop") },
  {
    file: "board-bag-drawer.html",
    title: "Bag drawer open",
    cls: "has-dock is-board",
    body: header({ on: "Shop", solid: 1 }) + shopMain + dock("bag") + open(drawer()),
  },
  {
    file: "board-quick-view.html",
    title: "Quick view open",
    cls: "has-dock is-board",
    body: header({ on: "Shop", solid: 1 }) + shopMain + dock("shop") + open(quick()),
  },
  {
    file: "board-search.html",
    title: "Search open",
    cls: "has-dock is-board",
    body: header({ on: "Shop", solid: 1 }) + shopMain + dock("shop") + open(search()),
  },
  {
    file: "board-filter.html",
    title: "Filter sheet open",
    cls: "has-dock is-board",
    body: header({ on: "Shop", solid: 1 }) + shopMain + dock("shop") + open(filterSheet()),
  },
  {
    file: "board-change.html",
    title: "Change a layer",
    cls: "has-dock is-board",
    body: header({ on: "Shop", solid: 1 }) + shopMain + dock("shop") + open(change()),
  },
  {
    file: "board-mega-shop.html",
    title: "Shop menu open",
    cls: "is-board",
    body: header({ on: "Shop", solid: 1, mega: "shop" }) + shopMain,
  },
  {
    file: "board-mega-treatments.html",
    title: "Treatments menu open",
    cls: "is-board",
    body: header({ on: "Treatments", solid: 1, mega: "treat" }) + shopMain,
  },
];
export { acc, summary };
