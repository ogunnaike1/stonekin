Phase 7, the journey. Give me a plan first and wait.

Read document D, section 5, then design/reference/js/journey.js from top to bottom, comments included. Serve design/reference with `npx serve` and scroll index.html slowly at 1440 and at 390, down and back up.

Port journey.js to TypeScript as `components/home/journey`. It works; do not redesign it.
- `machine.ts`: the WebGL2 part. `road.ts`: scroll to road, and the camera between two pictures. `pins.ts`: words and frames tied to the room. `Journey.tsx`: the smallest client component that joins them. No library.
- Everything comes from `public/journey/d.json` and `m.json`. The number of pictures, their size and the names of the stops will change when the final render arrives. Prove it: delete every third picture from a copy of the folder and its list, point the page at it, and it must still walk.
- Import it with `next/dynamic` after the page is interactive. The still page from phase 6 is what loads first and what stays if anything fails.
- Pictures: nearest first, then ahead; the rest only after the first scroll; fifteen on the graphics card at most.
- Six stops have a second picture (`a` in the list) and some show water (`w`). Wide screens only. The button that holds them still is part of the feature, not an extra: it also pauses the carousel, and the carousel's pause holds them.
- Never start it with reduced motion, data saver, 2G or 3G, or without WebGL2. If the visitor switches reduced motion on while the page is open, take the canvas away.
- Leaving the page frees the textures, the context and the listeners. Coming back starts clean.
- The checks reach the journey through `window.SLS.journey`, with the members it has at the end of journey.js. Set it on localhost and with `NEXT_PUBLIC_CHECKS=1`, not in production. Keep the class names and `data-` attributes the checks look for.

Check, on a real mid-range Android and an iPhone as well as the Mac:
1. Top to bottom and back, slowly. Then as fast as it goes. No black frame, no bare edge, no card without its tray.
2. Through the door, slowly. It is the hardest place.
3. A jump from the core index to the shop: a short dissolve, not a flight.
4. Tab through the nine Book buttons: the camera brings each tray.
5. Turn the phone sideways and back.
6. Network set to Fast 3G in the browser's tools: the camera waits, it never guesses far.
7. Time to draw one step under 16 ms on the phone; memory flat after ten trips down and up.
8. Stand still at the first screen and at the spa on the Mac: the leaf shadows drift, the candle flickers, the fan stays quiet. Press the button: everything holds. Switch to another tab: nothing is drawn.
9. `SITE=http://localhost:3000/ python3 design/checks/walkcheck.py` is clean.
10. `design/checks/bridge.py`, called the same way, and again with `m`: the mean difference is no worse than with the reference pages.

Show me the numbers, and a screen recording of 1 at both sizes.
