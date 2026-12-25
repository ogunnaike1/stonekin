# D. Motion specification

Working code for all of this is in `reference/js/` and `reference/css/`. Read it for timing and logic, then rebuild as components.

## 1. Rules

1. **Motion explains a change.** Something opened, moved, was chosen, or is next. If it explains nothing, leave it out.
2. **Nothing fades up on scroll.** Text is simply there. The reference site fades sections in so slowly that they look empty while you scroll.
3. **Only `transform`, `opacity` and `clip-path` move.** Never height, top or margin. One listed exception: the header height.
4. **One big move per view.** While the camera travels, nothing else does.
5. **The page never waits for motion.** Every control works during every transition.
6. **Reduced motion is a designed version**, listed in the last column.

## 2. Tokens

| Token | Value | Feels like | Used for |
|---|---|---|---|
| `settle` | `cubic-bezier(.16,.84,.28,1)` | A stone set down gently | Things that open, arrive, grow |
| `shear` | `cubic-bezier(.72,0,.16,1)` | Rock moving along a fault | Carousel, fault lines, page change |
| `press` | `cubic-bezier(.3,0,.2,1)` | A button | Hover, press, things that close |
| `t1` `t2` `t3` `t4` | 140, 280, 560, 1100 ms | | State, small, medium, picture |

Things close about half as fast again as they open: 480 ms in, 260 ms out.

## 3. Every motion

Library key: **CSS** plain, **WA** Web Animations or Motion, **GL** the small WebGL2 machine in `reference/js/journey.js`, **R3F** React Three Fiber.

### Page and navigation

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion | With |
|---|---|---|---|---|---|---|
| Page change | Link to another page | 620 ms shear | The new page crosses the old behind a stepped edge | Same | Plain change | CSS view transitions |
| Treatment picture to its page | Click on a treatment | 560 ms settle | The picture travels to its place at the top of the page | Same | Plain change | View transition name on the picture |
| Header plate | Scrolled 60 px past the bar | 560 ms settle; height 280 ms | Glass drops in from above, header goes 88 to 64 px | 64 to 56 px | No slide, just appears | CSS |
| Link line | Hover, focus | 280 ms settle | 1 px line draws from the left; the current page keeps its 5 px line | None | Instant | CSS |
| Mega menu | Hover for 90 ms, click, or arrow down | 420 ms settle | Reveals from the top edge; closes 160 ms after leaving, on Escape, or when focus leaves | Not used | Instant | WA |
| Phone menu | Menu in the dock | 520 ms, plus 40 ms per bed; 28 ms apart; settle | Eight beds slide in from alternate sides | Phone and tablet only | Instant | WA |
| Core index | Scroll | Follows the scroll exactly | Marker moves down the core | Hidden on phones and tablets | Same | Scroll listener |
| Dock and buy bar | Main button leaves the top | 280 ms settle | Dock goes down, bar comes up, never both | Phone only | Instant | CSS and an observer |

### Hero

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion | With |
|---|---|---|---|---|---|---|
| **Shear carousel** | 7 s, arrows, rail, swipe over 48 px, arrow keys | 880 to 1100 ms shear; whole move 1.24 s | See section 4 | Same, upright pictures | Straight swap, autoplay off | WA |
| **Day turns to evening** | Slide 2 to 3 | Same | The first and third pictures share one camera, so when the beds slide in, the same room goes dark in strips | Same | Swap | WA |
| Slide text | After the shear | 620 ms settle, 70 ms apart | Lines come 26 px from alternate sides | Same | None | WA |
| Rail | Each slide | 560 ms settle | Active line grows 1 to 9 px and fills as time passes | Four lines, no labels | Line is full | CSS |
| Hand-over | First 24 px of scroll | 880 to 1100 ms shear | Whatever picture is showing gives way to the first one, which is already moving | Same | None | WA, then GL |

The booking strip never moves. Autoplay stops while: paused, keyboard focus is inside, the tab is hidden, the hero is off screen, or a transition is running. It does not stop on mouse hover, because the hero fills the screen and a resting mouse would freeze it.

### The journey (home page, top to bottom)

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion | With |
|---|---|---|---|---|---|---|
| **The camera** | Scroll | Follows the scroll and catches up in about a third of a second (105 ms time constant) | One camera through one building, 18 stops, no cut. See section 5 | Its own upright road, 25 stops | A still picture behind every section | GL |
| **Day turns to evening** | Scroll, at the lamp | Direct | The same picture lit twice; one fades into the other. The camera stands still | Same | Two pictures, one after the other | GL |
| **The stone opens** | Scroll, at the core | Direct | Four joints open one after another, top first. Each row of words appears as its stone comes free | Same | Already open | GL |
| **Words that belong to a thing** | Scroll | Direct | Nine treatment cards, five levels, five products, seven framed pictures stay fixed to their object in the room | Treatment cards slide sideways, 1.22 times as fast as the trays | In the same places on the still | GL and `transform` |
| **The room breathes** | Standing still at one of six stops, or beside water | Leaves: a slow wave, about 7 s. Flames: uneven, three rhythms at once. Water: three small waves, dying out just before the edge | Leaf shadows on the wall and the counter drift, candles flicker and light the stone, water trembles in the bowl | None: it would eat the battery | None | GL. **One button under the core index holds it still**; the carousel's pause does the same |
| Lean | Mouse | 220 ms time constant | The camera leans 1.1% of its focus distance round the thing in focus | None | None | GL |
| Blur | Fast scrolling on wide screens | Direct | Half of what one frame moves is drawn as blur, as in a film camera | None | None | GL |
| A long jump | Core index, menu link, more than 13 pictures away | 170 ms out, 320 ms in | A short dissolve, not a flight through every room | Same | Plain jump | WA |

### Home, treatments, spa

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion | With |
|---|---|---|---|---|---|---|
| Fault line | Its top is 18% up from the bottom edge, once | 900 ms shear | The right half slips to its level | Same | Already slipped | CSS and an observer |
| **The hour is laid** | 22% up from the bottom edge, once | 900 ms settle, 110 ms apart | Five beds stretch from the left, in the order they happen | From the top down | Already laid | CSS and an observer |
| Before and after | Drag, tap, arrow keys | Direct | The edge follows the finger exactly, no easing | Same | Same | Pointer events |
| Session | 25% up from the bottom edge, once | 700 ms settle, 90 ms apart | Beds are laid from the top down | Same | Already laid | CSS and an observer |
| **Treatment tray** | Add the first treatment | 420 ms settle | Rises from the foot; after that only the count changes. Plus becomes a tick | Takes the dock's place | Appears | WA |
| Search and depth filter | Typing, chip | Instant | Kinds that do not match leave at once. No sliding: people are scanning | Same | Same | None |
| **Afternoon bar** | Choose a treatment | 520 ms settle | A bed as long as its minutes joins the bar; the total changes in words | Same | Instant | WA |
| Reviews | Arrows, swipe | 560 ms settle | Middle sheet changes places with its neighbour | One at a time | Instant | Embla |

### Booking

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion | With |
|---|---|---|---|---|---|---|
| Treatment chosen | Press | 140 ms | Outline, thick line, summary picture changes | Same | Same | CSS |
| Day and time chosen | Press | 140 ms | Fill only | Same | Same | CSS |
| Step | Next, Back | 420 ms shear | Step slides, summary stays still | Same | Instant | WA |
| Hold running out | Last two minutes | None | Words only: "Held for 1 minute 40" | Same | Same | None |

### Shop, product, bag

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion | With |
|---|---|---|---|---|---|---|
| Card picture | Hover | 1100 ms settle | Scale 1.045 | None | None | CSS |
| Card actions | Hover, focus | 280 ms settle | Two buttons slide up over the picture | Round add button always there | Instant | CSS |
| Heart | Press | 320 ms | 1, 1.22, 1 | Same | Fill only | WA |
| Filter results | Any filter | 280 ms settle | Cards slide to new places | Same | Instant | Motion `layout` |
| Layer bar | Hover, choose | 280 ms settle | Bed rises 64, 78, 98 px | No hover step | Instant | CSS |
| Set builder | Add or remove a step | 560 ms settle | Stone drops onto the stack, or lifts and fades to 22% | Same | Instant | CSS |
| Gallery picture | Thumbnail, swipe | 520 ms settle | Reveals from the top edge | Swipe track | Instant | WA |
| **3D view opens** | Turn it around | 320 ms fade, then one 2.6 s turn, ease-out | Bottle turns once to show it can be turned | Same | No turn | R3F |
| 3D view turning | Drag, arrow keys | Direct, then coasts, 6% slower each frame | Bottle turns; tilts 17 degrees at most and springs back | Same | No coasting | R3F |
| Lift the cap | Button | About 700 ms ease-out | Cap and pipette rise | Same | Instant | R3F |
| Bag drawer | Add, bag | 480 ms settle in, 260 press out | From the right | Full width | Instant | WA |
| Search | Icon, `/` key | Same | From the top | Full height | Instant | WA |
| Filter sheet | Filter | Same | From the bottom, can be dragged down | Phone, tablet | Instant | WA |
| Quick view | Button | Same | Rises 4% | From the bottom | Instant | WA |
| Count in the bag | Add | 280 ms settle | Old number up and out, new one in | Same | Instant | CSS |
| Added message | Add when the drawer is off | 280 ms in, stays 5 s | Rises from the bottom | Above the dock | Appears | CSS |

### Small things

| Motion | Trigger | Duration and easing | What moves | Phone | Reduced motion |
|---|---|---|---|---|---|
| Button | Hover, press | 280 ms press | Eucalyptus fills from below; press scales to .985 | Press only | Colour change |
| Broken underline | Hover | 280 ms settle | The break slides from 64% to 18% | None | None |
| Arrows lean | Mouse within the circle | Direct, 6 px at most; back in 420 ms | Carousel, review and 3D buttons only | None | None |
| Panels open | Press | 280 ms settle | Plus turns 45 degrees; content appears at once | Same | Instant |
| Loading | Waiting over 300 ms | 1.6 s loop, 120 ms apart, shear | Five beds fill from the bottom up | Same | Beds shown still |

## 4. The shear carousel, step by step

1. Decode the next picture first (`img.decode()`), so no band can arrive empty.
2. Lay five boxes over the stage. They cut the picture at 0, 17, 33, 61, 79 and 100% of its height. The cuts are uneven on purpose, like real beds.
3. Each box holds the whole next picture, shifted up so that its own strip shows.
4. Odd boxes start 101% to the left, even ones to the right. Going back swaps the sides.
5. Run each box to its place: durations 880, 1020, 940, 1100, 980 ms; delays 120, 0, 200, 60, 260 ms; easing `shear`.
6. At 420 ms change the rail and the header tone, so they agree with what is now mostly on screen.
7. When all five land, show the real slide underneath and remove the boxes.
8. Bring in the new text.

It is a carousel, so it also needs: `aria-roledescription`, a pause button, tabs that take arrow keys, and slides that are out of the tab order while hidden.

## 5. The journey, step by step

The whole home page is one walk through the clinic. The picture never cuts and never repeats: down the page is further along the walk.

### The stops

| Stop | Section | What the camera does on the way there | Words |
|---|---|---|---|
| `hero` | First screen | Stands still. It moves with the first pixel of scroll | Headline on the bare wall, booking strip |
| `trays-1`, `-2`, `-3` | Treatments | Turns left, walks to the window, then along the stone counter, three trays at a time | One card under each tray, tied to it |
| `core`, `core-open` | How deep it goes | Turns the corner to the plinth. The five stones come apart | One row beside each stone |
| `water` | Slow down first | Along the sunlit wall to the drum | Tile |
| `pillow` | Where your hour goes | Over the linen | The hour, to scale, on a wide tile |
| `lamp`, `lamp-night` | Then we look | Lies back and looks up. Then the sun goes down | Tile |
| `bowl` | The spa | Down to the candle and the water | On the dark wall |
| `room-night` | Results, reviews | Back to where the page began, now after dark | On the dark wall |
| `frame` | Who looks after you | Turns right, to the green wall | The portrait hangs in the frame, multiplied by the light that falls on it in the finished picture (`journey/light/frame.webp`, 450 bytes). Without that it looks pasted on |
| `small` | Instagram | Along the wall | Six pictures in six frames, each with its own light |
| `shelf` | The shop | On to the shelf | A label under each bottle |
| `door`, `sign` | Three words, one name | Backwards out of the door, looking in, then to the name on the street wall | Under the name |
| `street` | Book, visit | One step back | Book plate; then the facts |

Letters and the footer are ordinary sections again. Their first line slides over the last picture.

### How it works

1. Blender renders a picture at each point of the road where the browser needs one: 100 on the wide road, 109 on the upright one. With each comes a small second picture that says how far away every point is.
2. For any place between two pictures, `journey.js` bends both neighbours to the exact camera of that place and lays them over each other. What one of them cannot see, the other can. This is what headsets do to keep the world steady when a game is late ([depth-based reprojection](https://www.meta.com/blog/introducing-asw-2-point-0-better-accuracy-lower-latency/)); here it is done with finished film pictures.
3. At a stop the camera stands exactly on a picture, so what you read beside is the untouched render.
4. The things that move in the room (five stones) carry a number in the depth picture and a height in the list of cameras, so they are moved exactly too.
5. Six stops have a **second picture**: the same camera, with the leaves outside moved by a breath of wind, or the flames a little lower. The browser goes back and forth between the two, not evenly over the whole picture but as a wave across it, so two candles never flicker together. Every highlight and shadow is right, because Cycles worked out both. Water has a number of its own (6), and what it mirrors is bent by three small waves.
6. The depth picture also says where **not** to trust it: along every edge, and along the joint between two stones. There the other neighbour decides. Every picture fades out over the last tenth towards its own rim, so its border never shows on a bare wall. Beyond the rim it gives only a plain tone, and the final pictures carry a margin (`over` in the list), so that is hardly ever seen. And a plant is one soft shape: moved leaf by leaf, it would tear into streaks.

### Scroll to road

- In `reference/src/pages/home.mjs` each section says where it is: `data-road="trays-1 0, trays-1 .10, trays-2 .40, ..."`. The name is a stop, the number is how far through the section's own pinned stretch. **The page leads and the camera follows**: make a section longer and the camera waits longer. Nothing is typed in pixels.
- A section is one screen plus `--hold` (30 to 250 svh), and pins while the camera waits. Between two sections there is `--walk` (34 svh) of open road, plus the screen it takes for the words to leave.
- Between two stops the road is eased 55% towards a soft start and stop.
- `data-road-m` gives the upright road where the phone has more stops.

### Loading

| When | What | Weight, wide |
|---|---|---|
| With the page | The first picture, as an ordinary image. It is the largest paint | 147 KB |
| Then | Four pictures with their depth | About 0.4 MB |
| On the first scroll | The nearest pictures first, then ahead in the direction of travel, five at a time | All of it: 6.2 MB |

- Fifteen pictures at most are held on the graphics card. The rest wait as small files in memory.
- If the pictures ahead have not arrived, the camera waits 2.7 pictures from the nearest one it has. It never shows a long guess.
- A machine that cannot keep up gets fewer pixels (down to 55%), never fewer pictures.

### When none of this runs

Reduced motion, data saver, a 2G or 3G link, no WebGL2, or the page opened straight from a folder: the canvas is never made. Every section shows the still picture of its stop, already in the markup, with its words in the same places. **This is a finished page, not an error page**: check it as often as the moving one.

### Rules for whoever changes it

- Words stand on a solid tile, or on a wall that `contrast.py` has measured. Never on leaves, stone or skin.
- Links and buttons tied to a tray or a bottle are ordinary links in reading order. Reaching one with the Tab key brings its part of the road.
- Three things move by themselves: leaves, flames, water. Nothing else may. Because they do, there is a button to stop them ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)), and they stop with the carousel.
- If you move a stop, render that picture and its neighbours again (document E, section 7).

## 6. Not used, and why

| Idea from the brief | Decision |
|---|---|
| Custom cursor | No. It hides the pointer people rely on. The before-and-after handle and the 3D view use the normal resize and grab cursors |
| Smooth-scroll library | No. The page scrolls the way the browser scrolls it; the camera does its own catching up. One less thing between a finger and the page |
| Sideways scrolling sections | Only as swipe rows on phones, where people expect them |
| Letters animating one by one | No. It slows reading and breaks screen readers |
| Magnetic buttons | Arrows only. A main button should not move away from a click |
| Parallax on every picture | None. The journey has real depth, which makes fake depth look cheap beside it |
| Video for the journey | No. [Going backwards stutters unless every frame is a full picture](https://ulric.studio/insights/scroll-scrub-stack), and then it is as heavy as pictures |
| Live 3D for the journey | No. The light in this room takes minutes a picture to work out. Live 3D would mean simpler light, simpler glass and flat cloth, which is what was rejected |
| Sound | No. People open this at work and in traffic |

## 7. Checking it

- Chrome performance panel, 4 times CPU slowdown: no long task over 50 ms during the shear or the journey.
- Walk the home page from top to bottom and back, slowly, then as fast as the wheel goes. No black frame, no bare edge, no word left behind.
- No layout shift from any motion (CLS stays under .05).
- Turn on reduced motion in the system settings and walk the whole site.
- Pause, tab through, and use only the keyboard on the carousel, the treatment cards, the slider, the 3D view and the menu.
