Phase 6, the home page, standing still. Read document B, "Home", document C, section 2, and document D, sections 3 and 4.

Open design/reference/index.html at three sizes **with reduced motion switched on** in the system settings. That is what you are building now: 16 sections, each with the still picture of its stop behind it and its words standing in the picture. Phase 7 adds the camera to this page without changing a word of it. So the still page has to be finished and beautiful by itself.

- One component, `Stop`, carries the picture, the tone and the place on the road (`data-road`, `--hold`). All sections up to Visit are made with it.
- Words tied to a thing (nine cards, five levels, five labels, seven frames) sit by per cent inside a box that covers the section the way the picture does (`.fit`). The numbers are worked out from `journey/d.json` and `m.json` at build time, never typed. `spot()` in design/reference/src/pages/home.mjs shows how.
- While still, the nine treatments are a plain grid with their own pictures.

The first screen is the piece to spend time on.
- Follow document D, section 4 step by step for the carousel. Decode the next picture before the shear starts. Upright pictures for phones and upright tablets. Pause button, arrow keys, swipe, and autoplay that stops when it should, and always once the page has scrolled.
- Slides 1 and 3 are the same room from the same camera. When one replaces the other nothing but the light may move. Check it by overlaying two screenshots.
- The booking strip never moves and never waits for the pictures. On phones it stands under them.

The hour: real steps of one treatment, or hidden. Levels: hidden until approved. Reviews and results stay hidden or stay stone until real ones exist. The shelf: hidden with one switch in the CMS, so the clinic can launch first.

Record a performance trace of the shear with the CPU slowed four times. No long task over 50 ms. Show me before and after if you had to fix it.
