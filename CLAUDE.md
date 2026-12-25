# STONELABSKIN

Skincare clinic and spa in Nigeria, with a small shop beside it. Next.js 16, React 19, TypeScript, Tailwind 4, Supabase, Paystack.

**Booking is the product.** Treatments and booking come before the shop in every decision about space, time and care.

**The design is finished.** It lives in `design/reference/*.html`. Open the matching page before you write a component. When a document and the reference disagree, the reference wins. Do not copy its files; rebuild as components.

Work through `design/prompts/` in order, one phase per session. Keep `PROGRESS.md`: what is done, decisions, what is left.

## Commands
`pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm e2e`, `pnpm db:types` (after every migration)

## Always
- Tokens from `styles/theme.css` only. No raw hex, no default Tailwind colours, no shadows, no radius except `rounded-pill`.
- Square means stone, round means press.
- Three fonts: `font-stone` headlines, `font-skin` introductions and prices, `font-lab` everything else. Prices use `tabular-nums`. Never set ₦ or people's names in `font-stone`.
- One pane of glass per view. Overlays are solid pearl.
- Stone bars are drawn to scale: length is minutes, always.
- Money is whole kobo as integers, formatted in `lib/money.ts`. Times are UTC, shown in `Africa/Lagos` by `lib/time.ts`.
- The browser sends ids, quantities and a start time. Prices, deposits, stock, totals and free times come from the server.
- Chosen treatments, day and time live in the address. The strip, the tray and the booking page read the same place.
- Supabase clients are made in `lib/supabase/{browser,server,admin}.ts` and nowhere else. `admin.ts` is `server-only`.
- Column names come from `lib/db.types.ts`. If a name is not there, it does not exist.
- One bag store. Nothing else keeps a copy of the bag or its count.
- `await params`, `await searchParams`, `await cookies()`. The request file is `proxy.ts`.
- The home page's camera is `components/home/journey`. It reads everything from `public/journey/*.json`. Sections say where they are on the road; never type a scroll distance or a number of pictures.
- Animate only transform, opacity and clip-path. Every animation has a reduced-motion version (document D).
- Server components by default. `"use client"` at the smallest leaf that needs it.

## Never
- Invent a price, minutes, ingredient, claim, review, result, credential, address or number. Use `<ToSupply what="..." />`.
- Add a picture of a person that is not a real photograph with a release. No generated faces, hands or skin.
- Let a visitor book a treatment that needs a skin check. The database refuses it; do not work round it.
- Show the depth levels before the lead practitioner has approved them.
- Ship a control that does nothing.
- Add: a small label above a heading, tracked capitals, arrows in buttons, sections numbered 01 02 03, fade-up on scroll, grey card shadows, gradient backgrounds, pop-ups.
- Trust a payment without checking it with the provider, or a webhook without checking its signature.
- Put health notes in logs, emails, exports or analytics.

## Done means
Matches the mockup at 1440, 834 and 390. Works by keyboard. axe is clean. Reduced motion checked. Empty, loading, error and success states exist. Tests written for anything that touches money, stock, time or consent.
