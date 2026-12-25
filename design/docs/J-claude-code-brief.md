# J. Master brief for Claude Code

You are building the STONELABSKIN website: **a skincare clinic and spa in Nigeria, with a small shop beside it.** The design is finished. Your job is to build it faithfully, in phases, and prove each phase before starting the next.

## 0. How to use this package

| Read | For |
|---|---|
| `CLAUDE.md` | Rules that hold all the time |
| This file | What to build and in what order |
| `reference/*.html` | **The design itself.** Open each page in a browser at 1440, 834 and 390 px. When a document and the reference disagree, the reference wins |
| `mockups/` | Pictures of the same pages, for checking your work side by side |
| `docs/A` to `docs/I` | Detail, as each phase needs it |
| `prompts/` | One prompt per phase, ready to paste |

The reference is plain HTML, CSS and JavaScript. **Do not copy its files into the app.** Read the structure, measurements and timing, then write components.

## 1. What you are building

Nine kinds of treatment, real booking with deposits, a spa page, a results page with strict rules, a staff side, and a shop of five products. Naira only. English. No account needed to book or buy. Phone first: most visitors will come from Instagram on Android.

**The order matters.** Booking is the product. If you ever have to choose what gets the space, the time or the care, it is the booking.

The idea that holds it together: **skin is built in layers, and every treatment works at one of them.** Five lines are the mark; the thick one says how deep, or where you are. If you ever have to invent a screen, start from that.

## 2. Ground rules

1. **Never invent facts.** No price, minutes, ingredient, claim, review, result, credential, address or statistic. Use `ToSupply`. Seed data is named "Test ..." and never reaches production.
   **Never add a picture of a person** that is not a photograph of a real one with a release.
2. **No fake function.** A button works or it is not there. If payments have no key, say so on the button.
3. **Server decides money, stock and time.** The browser sends ids, quantities and a start time. A treatment that needs a skin check is refused by the database, not only hidden by the page.
4. **Three Supabase clients, in three files**: browser, server, admin. Admin is `server-only`. Never create a client anywhere else.
5. **Types come from the database.** Run `supabase gen types typescript` after every migration. Never write a column name that the types do not know.
6. **One bag store.** The header reads the count from it. No component keeps a copy.
7. **Overlays are solid** (`bg-pearl`), not glass. Only the pieces listed in document A, section 3 are glass.
8. **Tokens only.** No raw hex, no Tailwind default colours, no radius except `rounded-pill`, no `shadow-*`.
9. **Do not add** a template look: no small label above headings, no tracked capitals, no arrows in buttons, no fade-up on scroll, no numbered sections, no rounded cards with grey shadows, no gradient backgrounds.
10. Accessibility is part of done: keyboard, focus, names, contrast, reduced motion.

## 3. Order of work

Do one phase per session. At the end of each: run the checks, take screenshots at 1440, 834 and 390, compare with `mockups/`, write what is left in `PROGRESS.md`, commit. **Do not start a phase while the one before fails its checks.**

| Phase | Build | Done when |
|---|---|---|
| **0 Set up** | Next.js, TypeScript strict, Tailwind with `theme.css`, fonts, lint, Playwright, axe, CI, folders, environment check that names missing keys | Blank page in Belleza on pearl; CI green |
| **1 System** | Everything in document F, sections 1 and 2, on a private `/kit` page | `/kit` matches `styleguide.html`; every state shown; axe clean |
| **2 Shell** | Bar, header, mega menus, dock in both sets, strata menu, footer, overlay host, page change, 404 | Works by keyboard and touch at three sizes; focus returns after every overlay |
| **3 Data** | Supabase migration, tests, generated types, storage buckets, test seed, clients | `supabase/tests` passes against the project; a visitor cannot read bookings or orders |
| **4 Treatments** | Menu with search, depth filter and tray; treatment page; spa; results | Real rows shown; choices survive a reload and Back; kinds that need a check say so |
| **5 Booking** | Booking flow, holds, deposits through Paystack in test mode, webhook, return page, `.ics`, move and cancel, reminders | The booking and payment lists in section 8 pass |
| **6 Home** | All 16 sections in their still state; hero carousel and booking strip | Matches the reference with reduced motion on; hero passes the performance check |
| **7 The journey** | One camera from the top of the home page to the street, wide and upright | Walks up and down without a black frame, a bare edge or a word left behind; loads as you go; reduced motion and slow links keep phase 6 |
| **8 Shop** | Shop, set builder, product page with the 3D view, quick view, bag, checkout, collection at a visit, order page, receipts | The shop list in section 8 passes |
| **9 Rest** | About, gallery, contact, policies, wishlist, all states | No page left out of document B |
| **10 Staff** | `/admin` screens, roles, copy guard, "needs attention" list | A person who has not seen it can add a treatment and move a visit |
| **11 Harden** | Speed, accessibility, search, security headers, rate limits, errors, analytics after consent | Budgets in document G met on a real phone |
| **12 Launch** | Real content, live keys, redirects, backups, monitoring | Launch list in section 9 |

**The clinic can go live after phase 7** with the shop hidden, if products are not ready. That is a good plan, not a compromise.

## 4. How the pages should look

Open the reference. The points people get wrong:

- **Hero.** Fills the screen under the bar, 680 to 1000 px tall. The words hang on the bare wall at the left; nothing is laid over the couch but one pane of glass along the foot, which carries the booking strip and the rail. On phones the strip sits under the picture, solid, and the picture is the upright one, not a crop.
- **Slides 1 and 3 share a camera.** Keep `object-position` the same family for both, so the room does not jump when day turns to evening.
- **Fault line.** Two halves at different heights with a vertical join; the break is at a different percentage each time (see `--at` in each page). Section padding is `--spacing-section`.
- **The journey.** The room is always in view. Words stand on a solid tile or on a wall that has been measured for contrast, never on leaves or stone. A card belongs to its tray and moves with it; a picture hangs in its frame. If something floats free of the room, it is wrong.
- **Day and night.** Ink on pearl until the lamp, pearl on green after it. The change happens once.
- **Stone bars.** Length is minutes, always: `flex: <minutes> 1 0` lying down, minutes times 7.4 px plus 56 standing up. Never even them out to make the words fit; let the words wrap.
- **Stepped columns.** The middle column of the shop grid, the second spa picture and the map drop by `--spacing-step`. It is the fault again.
- **Booking.** Summary on the right in emerald with a picture; on phones it becomes a slim bar at the top and Next stays at the bottom.
- **Newsletter.** The five lines again; the thick one is the field.
- **Footer.** Wordmark cut at 52% and slipped 2.2%.

## 5. How components behave

Document F lists them; `reference/js/` shows them working. Notes:

- **Overlay host:** one open at a time; focus goes to the close button or the first field; Tab stays inside; Escape closes; focus returns; the page behind does not scroll; Back on a phone closes it.
- **Choices:** the strip, the tray, a "Book" button and the booking page all read and write the same `t`, `day` and `time` in the address. There is no second list anywhere.
- **Tray:** `role="status"`, so a screen reader hears "2 treatments". On phones it takes the dock's place.
- **Skin check first:** the row shows time and price but no add button. One button adds "Skin check for laser and aesthetics".
- **"Not sure yet"** clears every other choice, and choosing a treatment clears it.
- **Several treatments:** show the end time as well as the start ("10:30 to 12:15"). If nothing fits all of them on any day in the next four weeks, say so and offer to split them over two visits.
- **Set builder:** taking a step out lifts its stone from the stack; the button always says how many will be added.
- **Bag:** adding opens the drawer on desktop and shows the message on phones. If a line is out of stock, keep it, mark it, and block checkout with a clear reason.
- **Collect at your appointment:** offered first when this device knows of a coming visit, or when the visitor pastes the link from their confirmation. Never ask for just a name or a number.
- **Buy bar:** appears only when the main button has gone off the top; the dock leaves at the same time.
- **Calendar:** days with no free time cannot be chosen and say why. Opening a day shows times grouped as morning, afternoon, late.
- **Forms:** check on leaving a field, not while typing. Nigerian phone numbers: accept `080...`, `+234...`, spaces; store as `+234...`.
- **Search:** treatments first, then products; "/" opens it; no result offers a skin check.

## 6. How animation works

Document D has every value. Four points decide whether it feels right:

1. The **shear** must decode the next picture before it starts, or a band arrives blank.
2. The **camera** catches up with the scroll with a time constant of 105 ms, whatever the frame rate. Shorter and a mouse wheel feels like a slideshow; longer and it feels like it is lagging.
3. Things **close faster than they open**.
4. **The page leads, the camera follows.** Sections say where they are on the road (`data-road`); no scroll distance is typed in pixels. Add a paragraph and nothing breaks.

Reduced motion: no autoplay, no shear, a still behind every section, everything appears in place.

## 7. How the Blender assets fit

- `public/journey/`: two roads (`d` wide, `m` upright), each a folder of pictures with their depth and one list. **Read everything from the list**: how many pictures, where the camera stood, what each stop is called, where the trays and frames are. The draft will be replaced by the final render with more and larger pictures, and not one line of code may have to change.
- `reference/js/journey.js` is the finished machine. Port it; do not reinvent it. The comments say why each odd-looking line is there.
- **Rendering the final journey is a job of its own**, for a session with Blender: document E, section 8, and the four prompts in `prompts/render/`. It can run while the site is being built.
- `public/models/serum.glb`: exported from Blender with named materials: Web Glass, Web Serum, Web Cap, Web Brass, Web Label. `reference/js/turn.js` (source in `viewer/turn.js`) sets their look and camera. Port it to React Three Fiber or keep it as a plain module inside a client component; both are fine. Keep three things: the clean plate behind the model, the same camera as the still, and drawing only when something moves.
- `img/cap_1..5.webp` stack by percentage in the set builder: each sits 15.35% of the box height above the last.
- To change a picture, change the scene and render again. Never retouch a render by hand; the next render would lose it.

## 8. How to test

**Every phase:** `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm e2e`, axe on each new page, screenshots at three widths, one pass with the keyboard only, one with reduced motion.

**Booking**
- [ ] Two browsers press the same time at once: one wins, the other sees other times
- [ ] Two treatments that need different people: both are free, or the time is not offered
- [ ] Two trained people, one laser machine: the second time is not offered
- [ ] A visitor's request for a treatment that needs a skin check is refused by the server, even when sent by hand
- [ ] Hold runs out while typing: the time is offered again if still free
- [ ] A visit across midnight UTC shows the right Lagos day
- [ ] A day off, a clinic holiday, the last slot of the day, a visit too long for the day
- [ ] Move and cancel, inside and outside the notice period
- [ ] `.ics` opens at the right time in Google, Apple and Outlook calendars
- [ ] The health note never appears in a log, an email, an export or analytics

**Payment, test keys**
- [ ] Card success, card declined, window closed, transfer that arrives late
- [ ] Webhook arrives before the return page, after it, twice, and not at all
- [ ] Webhook with a wrong signature gets 401 and changes nothing; an old timestamp too
- [ ] Amount different from the deposit or the order: refused and flagged
- [ ] Visit and order pages open with their token and not with their reference

**Shop**
- [ ] A changed price in the browser's request makes no difference to the charge
- [ ] Bag survives a reload; a price change since then is pointed out
- [ ] Last item bought by someone else while in the bag: clear message, nothing charged
- [ ] A state with no delivery price is explained before payment
- [ ] Collect at a visit: works with the visit's link, refused with its number, refused once the visit has passed
- [ ] Discount: wrong, expired, below minimum, used up

**Phones**
- [ ] iPhone Safari, Samsung Internet, Chrome on a 3 GB Android, the Instagram browser
- [ ] Nothing wider than the screen at 320 px
- [ ] Every target at least 44 px; dock clear of the home bar

**Speed:** Lighthouse on phone for home, treatments, booking, product. Budgets in document G, section 7.

**Gaps:** a build step searches rendered pages for `ToSupply`, `₦00,000`, `00 min`, "Test " and `lorem`. One hit stops a production build.

## 9. Launch list

- [ ] No gap left (above); every published treatment has minutes, a price, "not for" and a practitioner; every published product has a price, NAFDAC number and checked ingredients
- [ ] The lead practitioner has read every treatment page and approved the depth levels in writing
- [ ] Photographs of the real people and the real room are in; the gallery sentence about Blender is gone
- [ ] Live Paystack keys and webhook; one real visit booked, paid, moved, cancelled and refunded
- [ ] Email from the brand's domain lands in the inbox, not spam
- [ ] WhatsApp templates approved
- [ ] Policies reviewed
- [ ] Search Console, sitemap, share pictures checked on WhatsApp and Instagram
- [ ] Daily database backup, and one restore tried
- [ ] Error alerts reach a person
- [ ] The brand has been shown `/admin` and has done each task once

## 10. When something is unclear

Look in the reference, then the document for that subject. If neither answers it, choose the simplest thing that fits the ten rules, write it in `PROGRESS.md` under "Decisions", and go on. Stop and ask only for money, legal text, live keys, or anything that would show the public something untrue.
