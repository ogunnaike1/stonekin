# Quality audit

Phase 10 of the brief: thirteen questions, answered against the finished pages, with what was changed when the answer was no.

| # | Question | Answer | Evidence | What changed, or was decided, to get there |
|---|---|---|---|---|
| 1 | Premium international brand? | Yes | One room, real materials, one subject per view, no badge noise | **The first version answered the wrong question.** It was a product shop with a clinic attached. It was rebuilt: clinic and spa first, products near the end |
| 2 | Distinctive type? | Yes | Belleza, Brygada 1918 and Commissioner; none was on any site in the research | 66 open-source families were tested; only 21 have a ₦ sign |
| 3 | Harmonious colour? | Yes | Every green comes out of the same slab of stone; the ground is white | The first palette (stone, brown, champagne) was replaced with emerald and pearl, chosen from three |
| 4 | Memorable hero? | Yes | A white room, one arch of matched green stone, a made-up couch, sun through leaves. **Scroll, and you walk into it** | The first pictures looked computer-made. All were thrown away and the room rebuilt with simulated cloth, real sizes and one window |
| 5 | Beautiful carousel? | Yes | Five uneven beds slide in from both sides; day turns to evening in strips; the rail is the brand mark | Slides 1 and 3 were given the same camera, so nothing moves but the light |
| 6 | Recognisable identity? | Yes | Five lines, the thick one says how deep or where you are: treatments, rail, menu, steps, filter, newsletter, loader | The mark used to mean "which product". Now it means "how deep", which only a clinic can say |
| 7 | Smooth, purposeful motion? | Yes, to be proven again in the build | One camera, no cuts; it moves only when you do. Only leaves, candles and water move by themselves, and one button stops them. Elsewhere transform, opacity and clip-path only | The first version flipped through film frames and showed two at once between them. Now the browser moves the camera between pictures, so there is no in-between to see |
| 8 | Does 3D add value? | Yes | The whole home page is one walk through the clinic. Each treatment lies on stone the colour of its depth, the core opens to explain that depth, the portrait hangs in a real frame | The first film showed a bottle. The second was one section long. Now the 3D **is** the page, and the words live in it |
| 9 | A complete shop? | Yes | Shop, product, quick view, drawer, bag, checkout, payment states, thank you, tracking, wishlist, search, empty and error states | "Collect at your appointment" joins it to the clinic |
| 10 | All reference features there? | Yes, all | Document B, section 4, line by line | Several treatments in one booking was missing from the first version. It is now in the design and in the tested database |
| 11 | Properly designed for phones? | Yes | Own pictures, own road through the clinic, own dock, booking strip under the first screen, chips, tray, slim booking bar | The strip was glass over the picture; on phones it is now solid and below it |
| 12 | Realistic to build? | Yes | Reference pages run; the package set compiles; 33 database checks pass; the 3D view works in a browser | |
| 13 | Free of generic AI habits? | Yes | No small labels above headings, tracked capitals, 01 02 03, arrows in buttons, italic keyword, card shadows, side stripes, background gradients, fade-ups, invented people | |

## Checks that were run

| Check | Result |
|---|---|
| Behaviour, `checks/keys.py`: keyboard, mouse, touch, reduced motion | 57 tests passed, none failed |
| The walk, `checks/walkcheck.py`: down the home page and back up, looking at the moving picture alone | 34 places at 1440, 834 and 390 px: never black, no bare edge |
| Between the pictures, `checks/bridge.py`: every picture left out once and drawn from its two neighbours, over twice the real distance | Wide: 4.8 of 255 off on average. Upright: 5.1. The one big step in that average is meant to be there: the lamp by day against the lamp after dark |
| From the ordinary first picture to the moving one | No shift at 1920, 1440, 834 and 390 px; colour within 2 of 255 wide, 4 on a phone |
| Words over pictures, `checks/contrast.py` | No word below the line at 1920, 1440, 1280, 834, 390 and 360 px |
| Accessibility: axe 4, WCAG 2.2 AA and best practice, every page and board at two widths | Clean. Two notes on `board-mobile-menu`, which is a drawing of the open menu and not a page |
| Missing files, script errors, sideways overflow, every page at two widths | None |
| Database: rules, holds, double bookings, prices, private notes | 33 tests passed in a throwaway Postgres (`supabase/tests`, `node run.mjs`) |
| Links and file names in these documents | All there |
| The packed Blender scripts, run from the zip | Every command of document E, section 8, at small size: scenes with full detail, plan, time, render with real light, depth, twin, stills |

**Found and put right in the last round**

- Leaves tore into streaks as soon as the camera turned. Each plant now moves as one soft shape.
- The first picture jumped 40 px on a large screen when the moving one took over. Both now use the same geometry.
- One upright line showed on the bare wall where a picture ended. Every picture now fades towards its own rim.
- The joint between two stones stretched like rubber while they opened.
- For a moment, in a corner that neither neighbour had seen, the rim of a picture was drawn out into streaks. It is a plain tone now, and the final pictures have a margin.
- The ripple cut the water's edge into dots. It now dies out before it gets there.
- On phones the words of the spa, the results, the story and the visit stood on bright stone. They now have a solid ground.
- Nine slabs on the counter all looked grey, because they mirrored the lamp that stands in for the sky.
- Three things move by themselves, so there is now a button that stops them, joined to the carousel's own pause.

## What this audit cannot tell you

- **Whether the clinic agrees.** How deep each treatment works, the house rules and the sample timings are proposals. The lead practitioner decides.
- **Real phones.** Everything was tested in desktop Chrome at phone sizes. Safari on an iPhone and a mid-range Android must be tried during the build.
- **Speed in the wild.** Budgets are set; they can only be measured on the built site.
- **Whether clients like it.** Show the home page and the booking to five people from Lagos or Ibadan before launch. Ask one thing: "How would you book?"
- **The room.** It does not exist. The better the pictures look, the more it matters to replace them with the real one.
