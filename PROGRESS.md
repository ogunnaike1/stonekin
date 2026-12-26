# Progress

One phase per session, in the order of `design/prompts/`. A phase starts only when the one before passes its checks.

**Out of order, on request, 25 December 2026: the landing page.** `/` is the finished design, ported from `design/reference/index.html`, with the header, mega menus, dock, overlays, footer and camera. It covers most of phases 1, 2, 6 and 7; what is left of each is under "Left".

**Also on request, 25 December 2026: the pages around it.** `/treatments`, `/treatments/[slug]` (nine), `/spa`, `/results`, `/about`, `/gallery`, `/shop`, `/shop/[slug]` (six), `/contact`, and with them `/bag`, `/wishlist` and the page for a wrong address. Nothing is connected to Supabase, Paystack or WhatsApp yet.

## Phases

- [ ] **0 Set up** (`00-setup.md`): built, every check passes on the Mac. Open: CI has not run on GitHub yet, there is no repository
- [ ] **1 System** (`01-system.md`): what the landing page uses is built
- [ ] **2 Shell** (`02-shell.md`): built, but for the list below
- [ ] **3 Data** (`03-data.md`), plan first
- [ ] **4 Treatments** (`04-treatments.md`): the pages are built. Open: real names, prices and minutes, from the database
- [ ] **5 Booking** (`05-booking.md`), plan first
- [ ] **6 Home** (`06-home.md`): all 16 sections built, moving and still. Open: see below
- [ ] **7 The journey** (`07-journey.md`), plan first: ported, clean on the Mac. Open: real phones, see below. The clinic can go live after this one, with the shop hidden
- [ ] **8 Shop** (`08-shop.md`), plan first: shelf, product, bag and wishlist are built, on this device only. Open: stock, prices, delivery, checkout, payment, orders
- [ ] **9 Rest** (`09-rest.md`): spa, results, about, gallery and contact are built. Open: sending messages, policies, letters
- [ ] **10 Staff** (`10-staff.md`)
- [ ] **11 Harden** (`11-harden.md`)
- [ ] **12 Launch** (`12-launch.md`)
- [ ] **Final render of the journey** (`render/`): a separate job, any time beside phases 1 to 6. Needs Blender on the Mac

## Decisions

### Phase 0

- **Versions.** Document G gives major and minor; the newest patch of each on 25 December 2026 is pinned exactly in `package.json`.
- **TypeScript 7.1 and the linter.** `typescript-eslint` does not run on TypeScript 7 yet. `.pnpmfile.cjs` gives the lint tools their own TypeScript 6.0.3; the project itself is checked and built with 7.1.2.
- **ESLint 9, not 10.** `eslint-plugin-react`, which Next's own rules use, does not accept ESLint 10 yet.
- **Flutterwave is not installed.** Document G, section 5, advises launching with Paystack alone. Its folder and its keys are listed, so it can be added.
- **Missing and wrong keys.** A missing key never stops the site: the server log names it and says what is not switched on. With a key filled in wrongly, every page answers with an error until it is corrected; the log names the key without showing its value. Code that cannot work without a key calls `requireEnv()`.
- **The Brygada italic is its own family**, `--font-brygada-italic`, because `next/font` preloads a family whole or not at all. Where `font-skin` text is italic, use that variable; `italic` alone would only slant the upright.
- **Tailwind reads class names from `app/` and `components/` only**, so nothing in `design/` ends up in the site's CSS.
- **The design rules** (no raw hex, no `shadow-`, no `rounded-` but `rounded-pill`) are a unit test over `components/`: `tests/unit/design-rules.test.ts`.
- **`lib/db.types.ts` is an empty placeholder** until phase 3 generates it. The other files named in document G, section 2, come with the phase that needs them.
- **No `AGENTS.md`.** `next dev` writes one by itself; that is switched off, because `CLAUDE.md` holds the rules.
- **Browser tests use port 3100** and a production build, so they can run beside `pnpm dev`.

### Landing page

- **Styles** are the reference's own, in its order, in one Tailwind `components` layer, with the names of the theme's tokens. Tailwind's own reset is left out; `styles/base.css` is the reset.
- **`styles/strata.css`** holds the in-between stone tones the design uses and the theme does not name. The only raw hex outside `theme.css`.
- **Nothing is connected.** The words and lists are in `lib/content/` until phase 3. On the landing page every price, minute and address is still a "to supply" mark, and those marks also show in a production build, as asked; phase 1 wants them to render nothing there.
- **The day in "Pick a day"** is the design's sample, Thursday 14 January.
- **Pages not built yet** are listed in `app/(site)/[...path]/page.tsx` and say so. Delete a line there when its page is built.
- **Laser's Book button leads to a skin check**, because it cannot be booked without one.
- **Controls with nothing behind them say so**: the newsletter and the discount code answer "not switched on yet"; the review arrows are disabled until there are reviews.
- **Left out: the footer link "All screens in this design".** It is the index of the design package, not a page of the site. The only thing missing from the reference.
- **Pictures are plain `img`**, not `next/image`: the hero and camera choose their own files and need them decoded on time.
- **The camera also runs on "3g"**, decided 25 December 2026. Chrome calls many good lines 3g, on this Mac too, and the page then stayed still. Only data saver and 2g stop it, and on localhost the connection is not looked at. Prompt 07 and the documents still say 3G. The same line is changed in `design/reference/js/journey.js`.
- **In development the console says why** the camera did not start or stopped, with `[journey]` in front.
- **Fonts moved** to `public/fonts/`.
- **axe cannot see a canvas**, so its contrast rule is off in the test of the moving page only. `design/checks/contrast.py` measures the words over the still pictures.

### The pages around the landing page

- **Words and data** are typed files in `lib/content/`: `site`, `treatments`, `spa`, `results`, `about`, `gallery`, `shop`, `contact`. What is unknown is `null`, and shows as "Price to confirm", "Time to confirm" and so on. The landing page keeps its ₦00,000 marks, as asked for it before.
- **21 names of treatments are drafts**, each marked `draft: true` in `lib/content/treatments.ts`. They are common names of that kind, not the clinic's menu. The words on the nine treatment pages, and the order of the steps, are drafts too.
- **Sample minutes** from the design are kept where the design draws to scale, and called samples on the page: the session (10, 10, 25, 10, 5) and the afternoon at the spa (45, 60, 40).
- **Samples from the design in the shop**: Cleanser is "New", Day cream is "Sold out". Sold out holds everywhere: it cannot get into the bag, and offers a message instead.
- **Nothing that needs a skin check can be booked**, not from a button and not by typing it into the address. Its Book button books the skin check. `bookable` in `lib/content/treatments.ts` is the only list; phase 5 puts the same rule in the database.
- **The address keeps the choices**: `?t=` for treatments (once for each), on the spa page too, where `?t=` alone means nothing chosen; `?find`, `?kind`, `?depth` for treatments; `?layer`, `?kind`, `?stock`, `?find`, `?sort` for the shop; `?about=work` for contact. Library: nuqs. Those pages are drawn per request.
- **The bag starts empty** and, like the wishlist and "Seen recently", is kept on this device.
- **Filter by kind** is added to the treatments page as a list beside the search. The design has only the word and the depth.
- **The depth levels show** on these pages as in the design. The lead practitioner has still to approve them.
- **Price filter and price order** appear in the shop by themselves once every product has a price.
- **Results**: six empty frames, each kept for a kind of treatment, so the filter works. No pair is shown before there is written consent.
- **Controls with nothing behind them say so**: message form, "Tell me when it's back", discount code, letters, "Write a review". Nothing typed there is sent or kept.
- **The map** asks OpenStreetMap only after a tap, and shows Nigeria without a pin until there is an address.
- **3D**: `public/turn/turn.js` and `public/models/serum.glb` are the design's own files, fetched on the first press of "Turn it around". Only the serum has a model.
- **Pictures**: where the design repeats a picture in the next block, ours shows the product's stone instead (set builder, "You are here", "Seen recently").
- **Narrow screens**: "Price to confirm" is longer than a price, so times and prices go under the name on tablets and phones.
- **Styles**: `styles/inner.css` is the reference's `inner.css`; what is ours stands at its end, under "ours: not in the reference".
- **Loading states** are in a `(list)` folder for treatments and shop, so a wrong address below them still answers 404.

### The logo

- Chosen on 26 December 2026: A, the shared letters. One tall S and N serve STONELAB and SKIN. Every letter is drawn, none comes from a font.
- Files are in `design/logo/files/`, the rules of use in `design/logo/guide.html`. `design/logo/source/deliver.py` writes the files, `app/icon.svg` and `components/brand/logo-paths.ts`; change the drawing there.
- It replaces the name set in Belleza in the header, the menu and the footer, so these three differ from the reference on purpose. The footer's cut wordmark is gone: the logo stands whole from margin to margin, with the small print in its open corner.
- 42 px high in the header, 36 once stuck; 36 and 32 on phones. Never under 28.

## Left

### From the clinic, before launch

- Menu: names, minutes, prices, who does what, and approval of the depth levels and the nine draft pages.
- For each treatment: good for, not for, what to do before, aftercare, answers to the questions.
- Lead practitioner and team: names, portraits with a release, letter, training, registration. Confirmation of the house rules. How the clinic began.
- WhatsApp, phone, email, address, landmark, hours, social accounts.
- Products: prices, sizes, ingredients, benefits with sources, skin types, NAFDAC numbers, stock, delivery by state.
- Photographs of results with written consent, and photographs of the real rooms.

### Of the pages around the landing page

- Booking (phase 5): `/book` lists what was chosen and says it is not built.
- Checkout, policies and the social addresses are stand-ins.
- Sending: messages, back in stock, letters, reviews, discount codes.

### Of phase 1

- The private `/kit` page, with every variant and state on light and dark, and its axe check.
- The components the landing page does not use, such as Plate and Field as components of their own.

### Of phase 2

- The phone's Back button closing an overlay.
- The animated page change on links inside the site.

### Of phase 6

- Hide what is not approved or not real yet: the depth levels, the steps of the hour, reviews, results, house rules. They show with their placeholders now, as in the design. **Before launch.**
- The switch that hides the shelf (needs phase 3).
- The performance trace of the shear with the CPU slowed four times.

### Of phase 7

- A real mid-range Android and an iPhone: slowly, fast, turned sideways, time per step, memory after ten trips.
- Fast 3G.
- The proof with every third picture deleted.
- The screen recordings.
- The final render of the pictures.

### Of phase 0

- Connect a GitHub repository and see CI pass there. Then tick phase 0.

### Of the logo

- The pictures still carry the old lettering: the brass letters on the wall in "After dark", and the labels on the bottles (pictures and the 3D serum). They need rendering again in Blender with `design/logo/files/full-brass.svg` and `short-*.svg`.
- A check of the name and the logo at the Nigerian trademarks registry.
