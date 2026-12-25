# Progress

One phase per session, in the order of `design/prompts/`. A phase starts only when the one before passes its checks.

## Phases

- [ ] **0 Set up** (`00-setup.md`): built, every check passes on the Mac. Open: CI has not run on GitHub yet, there is no repository
- [ ] **1 System** (`01-system.md`)
- [ ] **2 Shell** (`02-shell.md`)
- [ ] **3 Data** (`03-data.md`), plan first
- [ ] **4 Treatments** (`04-treatments.md`)
- [ ] **5 Booking** (`05-booking.md`), plan first
- [ ] **6 Home** (`06-home.md`)
- [ ] **7 The journey** (`07-journey.md`), plan first. The clinic can go live after this one, with the shop hidden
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

## Left

- Connect a GitHub repository and see CI pass there. Then tick phase 0.
