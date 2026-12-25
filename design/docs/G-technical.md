# G. Technical recommendations

Versions were read from the npm registry on 23 December 2026. On 24 December I installed them together in a blank project: no peer conflicts, and `next build` compiled and type-checked with the theme file, the three fonts, Motion, React Three Fiber, Supabase and the rest imported. Pin these versions. (Flutterwave, WhatsApp and the test tools were not part of that check.)

## 1. The stack

| Tool | Version | What it is for here | Why this and not another |
|---|---|---|---|
| Next.js | 16.5 | Pages, server rendering, payment and booking endpoints, images, metadata | One codebase, one deploy. Needs Node 20.9 or newer |
| React | 19.3 | Interface | View transitions for the page change |
| TypeScript | 7.1 | Types end to end, generated from the database | Field-name mistakes stop at build time |
| Tailwind CSS | 4.3 | Styles from `tokens/theme.css` | The theme file removes Tailwind's own colours and fonts, so nothing generic can slip in |
| Supabase | js 2.121, ssr 0.12 | Postgres, staff sign-in, file storage | You already run it. The booking rules (nobody and no machine in two places at once) live in Postgres, where they cannot be bypassed |
| nuqs | 2.10 | Chosen treatments, booking steps and filters in the address | Back button and shared links work |
| Zustand | 5.1 | Bag, wishlist, overlay | Small. One store each |
| React Hook Form, Zod | 7.94, 4.6 | Forms and checks shared by browser and server | |
| Motion | 15.0 | Overlays, filter results, step changes | The renamed Framer Motion |
| `journey.js` | in this package, 5 KB compressed | The camera on the home page | No library does this job. It is one file with no dependencies: WebGL2, `position: sticky` for the pinning, and the scroll position. Port it to TypeScript as it is |
| Three.js, React Three Fiber, drei | 0.188, 9.8, 10.7 | "Turn it around" | Loaded on press only. `reference/js/turn.js` is a working plain version to port |
| Embla | 8.6 | Swipe rows and reviews on touch | The hero is custom; do not use a slider library for it |
| Radix primitives | 1.9 | Dialog, popover, slider behaviour | Unstyled and accessible |
| React Day Picker | 10.0 | Calendar grid and keyboard | Styled from the tokens |
| date-fns, date-fns-tz | 4.4, 3.2 | Lagos time | |
| Paystack | inline-js 2.28 | Deposits and orders | Card, transfer, USSD |
| Flutterwave | react-v3 1.3 | Second route | Only if the brand wants it; see section 5 |
| Resend | 6.51 | Receipts, booking letters, newsletter | |
| WhatsApp Business Cloud API | | Order and booking messages | Needs approved message templates; allow two weeks |
| Playwright, axe, Vitest | 1.66, 4.14, 5.1 | Tests | |
| Vercel | | Hosting | Choose the region nearest to the database |

### Decisions worth knowing

**Booking: your own, on Supabase.** This is a clinic, so booking is the product. A visit can hold several treatments, needs the right person for each, may need the one laser machine, takes a deposit in naira, and must refuse a treatment that needs a skin check first. `supabase/migrations/0001_init.sql` does all of it and is tested. A ready-made booking service would save work, but check three things before choosing one: that deposits can go through Paystack, that it understands "one machine" and "skin check first", and how much of the page stays yours.

**Shop: in the same database.** Five to fifty products, naira only, and orders that can wait at the desk for the next visit. A separate shop system would add a monthly fee, a second list of clients, and no way to say "collect at your appointment".

**Content: in the same database, edited in `/admin`.** Seven screens (document B, section 6). If the brand wants a richer editor later, Payload 3.97 runs inside Next.js 16 on the same Postgres and can replace those screens without touching the shop.

**No GSAP, no smooth-scroll library.** The browser's own `position: sticky` pins the sections, and the camera catches up with the scroll by itself. That is two libraries less on the page that has to load first. Motion does everything else on the site.

**Not used:** WebGL page transitions, a smooth-scroll library on phones, a carousel library for the hero, a component kit with its own look, a headless commerce vendor, a separate Express server.

### Things in Next.js 16 that catch people out

- `middleware.ts` is now `proxy.ts`, with a function called `proxy`.
- `params`, `searchParams`, `cookies()` and `headers()` must be awaited.
- Turbopack builds by default; an old `webpack` block in the config fails the build. ([Upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16))
- `next lint` is gone; call ESLint directly.
- For the page change, import `ViewTransition` from `react`. The old `experimental.viewTransition` switch is rejected by 16.5.

## 2. Folders

```
app/
  (site)/            home, treatments, spa, results, about, gallery, shop, contact, policies
  (plain)/           book, booking, checkout, order: slim header, no footer columns
  admin/
  api/webhooks/paystack/route.ts
  api/webhooks/flutterwave/route.ts
components/          ui, brand, layout, home, book, shop     (document F)
lib/
  supabase/browser.ts  server.ts  admin.ts      the only three places a client is made
  payments/paystack.ts  flutterwave.ts  signatures.ts
  money.ts  time.ts  depth.ts  copy-guard.ts
  db.types.ts        generated; never edited by hand
styles/theme.css
public/journey/{d,m,still}  public/models
supabase/
```

`lib/supabase/admin.ts` starts with `import "server-only"`. It holds the service key and is used by server actions and webhooks alone.

## 3. How booking works

A **visit** is one person, one deposit, one private link, and one or several treatments in a row (`bookings` and `booking_items`).

1. The address holds the chosen treatments. `free_slots(treatments, day)` returns start and end times when the whole visit fits. For each treatment it looks for somebody who does it, is at work, is not away and is not busy, and for the one machine if the treatment needs it. The same person does the whole visit where that is possible. Tidy-up time runs between treatments.
2. Choosing a time calls `hold_slot(treatments, time)`, which keeps it for ten minutes. If two people press together, the database lets one through and the other sees the nearest free times. Free times and holds use the same function, `plan_visit()`, so they cannot disagree.
3. **A treatment that needs a skin check cannot be booked by a visitor.** `hold_slot()` refuses with `CHECK_FIRST`. The site offers the check instead, and staff book the treatment itself from the diary.
4. Details are saved. Health notes go to their own table with the consent time and a delete-after date.
5. `deposit_due(visit)` adds up the deposits. The deposit is paid through the same path as an order, and `settle_payment()` confirms the visit.
6. If money lands after the hold ran out, the time is kept if nobody took it; if someone did, staff see a flag.
7. The confirmation carries an `.ics` file, directions, how to prepare, and the private link. `move_visit()` and `cancel_visit()` work from that link up to the notice the clinic sets (`booking_rules.notice_hours`, 24 until told otherwise). After that the page says to call.
8. A scheduled job each morning sends reminders for the next day, and each night clears old holds and deletes health notes that are past their date.

All times are stored in UTC and shown in `Africa/Lagos`, whatever the visitor's own clock says.

**Phase 2, if wanted:** choosing the practitioner, treatments for two at the same time, courses of several visits paid together, gift cards.

## 4. How buying works

1. The bag holds `{variantId, qty}` and nothing else. Names, prices and stock are read from the server each time it opens.
2. Checkout sends ids, quantities, contact, address and a code to a server action.
3. `create_order()` checks stock, reads prices, finds the delivery price for the state (nothing for the clinic or a visit), applies the code, and saves the order as `pending`. To collect at an appointment it needs the visit's private link, not its number. The total is worked out by the database. **The browser never sends an amount.**
4. The server asks Paystack to start a payment for that amount in kobo, saves the reference in `payments`, and returns an access code.
5. The browser opens Paystack's window with `new PaystackPop().resumeTransaction(accessCode)`.
6. Two things then happen in any order: the customer returns to `/checkout/return`, and Paystack calls the webhook. Both verify the payment with Paystack and call `settle_payment()`. Only the first one changes anything.
7. `settle_payment()` marks the order paid and takes the stock. It never fails quietly: money for an order already paid, for stock that has just gone, or for a slot that was lost is recorded with a flag for a person to act on.
8. The receipt goes by email, and by WhatsApp if the box was ticked.

Payment by transfer can take minutes. `/checkout/return` shows "Waiting for your transfer" and checks every 5 seconds for 2 minutes, then says we will write when it lands.

## 5. Payment details, checked in the providers' documents

**Paystack webhook**

- Paystack now signs with its own webhook secret (`whsec_...`) in a header called `Paystack-Signature`. The older `X-Paystack-Signature`, made with the secret key, is marked as deprecated but still arrives while the account has a secret key. Verify the new one when it is present, otherwise the old one. ([Paystack: webhooks](https://paystack.com/docs/v2/developer-tools/integration/webhooks), [signing secrets](https://support.paystack.com/en/articles/11633026))
- New header: `t=<unix seconds>,v1=<key id>:<hex>`. Sign `t + "." + rawBody` with HMAC-SHA512 and the whole secret. Refuse anything more than 300 seconds old.
- Old header: HMAC-SHA512 of the raw body with the secret key, as hex.
- Read the raw body before parsing (`await request.text()`), compare in constant time, answer 200 at once, then work.
- Save each event in `webhook_events` first. A repeat of the same event is answered 200 and ignored.
- Handle `charge.success`, `refund.processed`, `charge.dispute.create`.

**Flutterwave webhook** ([documents](https://developer.flutterwave.com/docs/webhooks))

- Accounts on version 3 send your secret hash itself in `verif-hash`. Accounts on version 4 send `flutterwave-signature`, a base64 HMAC-SHA256 of the raw body. ([Comparison](https://hookdeck.com/webhooks/platforms/guide-to-flutterwave-webhooks-features-and-best-practices.md)) Ask the brand which version the account uses and build for that one.
- Always verify the transaction by its id with Flutterwave before settling.

**Is a second provider worth it at launch?** My advice is no. Launch with Paystack, keep the choice in the design, and switch on Flutterwave when declined payments show it is needed. The table and the functions already allow both.

**Nothing here is configured.** No key exists yet. Until there is one, the pay button must say "Payments are not switched on yet", not pretend.

## 6. Keys and accounts needed

| Name | From | Secret |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | You | |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase | |
| `SUPABASE_SECRET_KEY` | Supabase | Yes |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Paystack, test then live | |
| `PAYSTACK_SECRET_KEY`, `PAYSTACK_WEBHOOK_SECRET` | Paystack | Yes |
| `NEXT_PUBLIC_FLW_PUBLIC_KEY`, `FLW_SECRET_KEY`, `FLW_SECRET_HASH` | Flutterwave, later | Yes |
| `RESEND_API_KEY`, `MAIL_FROM` | Resend, with the domain verified (SPF, DKIM, DMARC) | Yes |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` | Meta Business | Yes |
| `CRON_SECRET` | You | Yes |

Older Supabase projects call the two keys "anon" and "service_role". Payment companies pay out only to a verified business, so the brand should start Paystack verification in week one.

## 7. Speed budget

Test phone: a mid-range Android on 4G. Test page: home, first visit.

| Measure | Target |
|---|---|
| Largest paint | Under 2.5 s |
| Response to a tap (INP) | Under 200 ms |
| Layout shift | Under .05 |
| JavaScript on first load | Under 170 KB compressed; home under 200 KB |
| Fonts | 91 KB: Belleza, Commissioner and Brygada upright. The italic (36 KB) only where it is used |
| Pictures before scrolling, phone | Under 150 KB |
| Home page before the first scroll, phone | Under 700 KB |
| The whole journey, phone | 4.2 MB, a few pictures at a time as you go, and never on a slow link or data saver |
| The whole journey, wide | 6.2 MB, the same way. For scale: the 3D site that won Site of the Year in 2024 [loads 15 MB before you can move](https://dappasol.com/guides/best-threejs-websites/) |
| Time to draw one step of the journey | Under 6 ms on a mid-range phone; 16 ms is the limit |

How: `next/image` with AVIF, `priority` on the first hero picture only, `sizes` on every picture; the journey loads as you scroll and the 3D view on a press; no third-party script before consent; fonts by `next/font/local` with `adjustFontFallback`.

**Caching.** Treatment, spa, shop and product pages are cached and refreshed by tag when staff save. Free times, stock, bag, order and booking are never cached.

## 8. Safety

- Row-level security is on for every table. Bookings, their treatments, orders, payments and health notes have no public policy at all. `free_slots()` is the one booking function a visitor may call, and it returns times, never names.
- Order and booking pages open with a 32-character token, not the short reference.
- Rate-limit sign-in, codes, booking holds, contact and newsletter.
- Content Security Policy that allows only your domain, Supabase, Paystack and Flutterwave.
- Uploads: pictures only, type checked on the server, stored under random names. Consent files and client photographs sit in a private bucket; a result goes public only when it is published.
- Card details never touch this site.
- Privacy: collect health notes only with a separate tick, delete them on schedule, and give a way to ask for a copy or deletion (Nigeria Data Protection Act 2023; have a lawyer confirm the wording).

## 9. Browsers

Next.js 16 itself needs Chrome, Edge and Firefox 111 or Safari 16.4. View transitions, `:has()` and `color-mix()` are extras: where they are missing the page still works and looks right. Test on: iPhone Safari, Samsung Internet, Chrome on a phone with 3 GB of memory, and inside the Instagram browser, where many visitors will arrive.
