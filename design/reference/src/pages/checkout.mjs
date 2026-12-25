import { img, ico, glyph, btn, lnk, price, tbd } from "../parts.mjs";
import { products, states } from "../data.mjs";
const head = `<header class="chead"><div class="wrap between row"><a class="word" href="index.html">STONELABSKIN</a><a class="lnk" href="bag.html">Back to bag</a></div></header>`;
const field = (id, l, o = {}) =>
  `<div class="field ${o.full ? "full" : ""} ${o.bad ? "bad" : ""}"><label for="${id}">${l}</label>${o.sel ? `<select id="${id}">${o.sel.map((s) => `<option ${s === o.v ? "selected" : ""}>${s}</option>`).join("")}</select>` : `<input id="${id}" type="${o.t || "text"}" value="${o.v || ""}" autocomplete="${o.ac || "on"}" ${o.im ? `inputmode="${o.im}"` : ""} ${o.bad ? `aria-invalid="true" aria-describedby="${id}-e"` : ""}>`}${o.bad ? `<p class="err" id="${id}-e">${ico("x")}${o.bad}</p>` : o.h ? `<p class="hint">${o.h}</p>` : ""}</div>`;
const choice = (n, t, r, d, on, i) =>
  `<label class="choice ${on ? "on" : ""}"><input type="radio" name="${n}" ${on ? "checked" : ""}><span><strong>${t}</strong></span><span>${r}</span><span class="d">${d}</span></label>`;
const sum = `<aside class="co__sum g-mist"><h2 class="d-m">Your order</h2><ul class="co__items">${[products[2], products[3]].map((p) => `<li>${img(p.img, "")}<span><strong>${p.name}</strong><br><span class="small muted">1 item</span></span>${price()}</li>`).join("")}</ul><div class="sum"><div><span>Subtotal</span>${price()}</div><div><span>Delivery to Lagos</span>${price()}</div><div class="total"><strong>Total</strong>${price("price--l")}</div><p class="small muted">Includes VAT.</p></div></aside>`;
const main = `<main id="main" class="co"><div class="co__form"><h1 class="d-l">Checkout</h1>
  <ol class="steps" aria-label="Progress" data-now="Step 2 of 3: delivery"><li class="done">Contact</li><li class="on" aria-current="step">Delivery</li><li>Payment</li></ol>
  <section><div class="row between"><h2 class="d-m">Contact</h2><button class="small under" type="button">Edit</button></div><p>${tbd("name@email.com")}<br>${tbd("+234 000 000 0000")}</p></section>
  <section><h2 class="d-m">Delivery</h2><div class="form-2">${field("fn", "First name", { ac: "given-name" })}${field("ln", "Last name", { ac: "family-name" })}${field("ad", "Street address", { full: 1, ac: "address-line1" })}${field("ld", "Nearest landmark or bus stop", { full: 1, h: "Riders find you faster with one of these." })}${field("st", "State", { sel: states, v: "Lagos", ac: "address-level1" })}${field("lg", "City or area", { ac: "address-level2" })}${field("ph", "Phone for the rider", { t: "tel", im: "tel", v: "0803 555 01", bad: "That number is short. Nigerian mobile numbers have 11 digits.", ac: "tel" })}</div>
  <fieldset style="margin-top:28px"><legend class="lab">How should it reach you?</legend>${choice("ship", "Collect at your appointment", "Free", `Thursday 14 January, 13:00. We keep it at the desk for you.`)}${choice("ship", "Door delivery", price(), `${tbd("Courier name")}, ${tbd("0 to 0 working days")}`, 1)}${choice("ship", "Collect at the clinic", tbd("Fee or free"), `${tbd("Clinic address")}. We message you when it is ready.`)}</fieldset></section>
  <section><h2 class="d-m">Payment</h2><fieldset><legend class="sr">Pay with</legend>${choice("pay", `Pay with Paystack`, `<span class="row" style="gap:8px">${ico("card")}${ico("bank")}${ico("hash")}</span>`, "Card, bank transfer or USSD. You finish on Paystack’s secure window.", 1)}${choice("pay", "Pay with Flutterwave", `<span class="row" style="gap:8px">${ico("card")}${ico("bank")}</span>`, "A second route, if your bank declines the first.")}</fieldset>
  <label class="tick" style="margin-top:20px"><input type="checkbox" checked><span>Send order updates on WhatsApp</span></label><label class="tick"><input type="checkbox"><span>Email me letters about skin</span></label>
  <a class="btn btn--wide" href="confirmed.html" style="margin-top:24px">Pay ₦00,000</a><p class="small muted" style="margin-top:14px">By paying you accept the <a class="under" href="policies.html">terms</a>. Your card details go to Paystack and never touch our server.</p></section></div>${sum}</main>`;
const done = `<main id="main" class="thx"><div class="thx__l"><div class="thx__core" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<img src="img/cap_${n}.webp" alt="" style="--n:${n}">`).join("")}</div></div><div class="thx__r"><h1 class="d-l">Thank you.<br>It’s on its way to packing</h1><p class="e-l">Order ${tbd("SLS-000000")}. A receipt has gone to ${tbd("name@email.com")}.</p>
  <ol class="track"><li class="on"><strong>Paid</strong><span class="small muted">Today, confirmed by Paystack</span></li><li><strong>Packed</strong><span class="small muted">${tbd("Same or next working day")}</span></li><li><strong>With the rider</strong><span class="small muted">You get a WhatsApp message with a number to call</span></li><li><strong>Delivered</strong><span class="small muted">${tbd("0 to 0 working days")} to Lagos</span></li></ol>
  <div class="row">${btn("Track this order", "#")}${btn("Book a treatment", "book.html", "btn--line")}</div><p class="small muted">Something not right? Reply to the email or message us. You have ${tbd("0 days")} to return an unopened product.</p></div></main>`;
const foot = `<footer class="cfoot small muted"><div class="wrap row between"><span>© 2026 STONELABSKIN</span><span class="row"><a class="under" href="policies.html">Delivery and returns</a><a class="under" href="policies.html">Privacy</a><a class="under" href="contact.html">Help on WhatsApp</a></span></div></footer>`;
export { field, choice };
export default [
  { file: "checkout.html", title: "Checkout, STONELABSKIN", cls: "plain", body: head + main + foot },
  {
    file: "confirmed.html",
    title: "Order placed, STONELABSKIN",
    cls: "plain",
    body: head.replace("Back to bag", "Keep shopping").replace("bag.html", "shop.html") + done + foot,
  },
];
