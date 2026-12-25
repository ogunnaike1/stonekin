# Progress

One phase per session, in the order of `design/prompts/`. A phase starts only when the one before passes its checks.

**Out of order, on request, 25 December 2026: the landing page.** `/` is the finished design, ported from `design/reference/index.html`, with the header, mega menus, dock, overlays, footer and camera. It covers most of phases 1, 2, 6 and 7; what is left of each is under "Left".

## Phases

- [ ] **0 Set up** (`00-setup.md`): built, every check passes on the Mac. Open: CI has not run on GitHub yet, there is no repository
- [ ] **1 System** (`01-system.md`): what the landing page uses is built
- [ ] **2 Shell** (`02-shell.md`): built, but for the list below
- [ ] **3 Data** (`03-data.md`), plan first
- [ ] **4 Treatments** (`04-treatments.md`)
- [ ] **5 Booking** (`05-booking.md`), plan first
- [ ] **6 Home** (`06-home.md`): all 16 sections built, moving and still. Open: see below
- [ ] **7 The journey** (`07-journey.md`), plan first: ported, clean on the Mac. Open: real phones, see below. The clinic can go live after this one, with the shop hidden
- [ ] **8 Shop** (`08-shop.md`), plan first
- [ ] **9 Rest** (`09-rest.md`)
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
- **Nothing is connected.** The words and lists are in `lib/content.ts` until phase 3. Every price, minute and address is still a "to supply" mark, and those marks also show in a production build, as asked; phase 1 wants them to render nothing there.
- **The bag starts with the design's two samples**, Serum and Cream. Take them out in phase 8.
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

## Left

### Of phase 1

- The private `/kit` page, with every variant and state on light and dark, and its axe check.
- The components the landing page does not use, such as Plate and Field as components of their own.

### Of phase 2

- The overlays that open only from pages not built: quick view, filter, change a step, back in stock, the gallery's viewer.
- The phone's Back button closing an overlay.
- The animated page change on links inside the site.
- The designed 404 page.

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
