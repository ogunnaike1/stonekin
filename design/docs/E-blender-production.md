# E. Blender production

Everything you see in the design is one clinic and the things on its trays, built and rendered for STONELABSKIN with the scripts in `blender/`. Nothing is a stock model or a downloaded texture. Change one number and render again.

**What is in this package is the draft of the journey**: right in every place, light, camera and stop, rendered small on a two-core machine without a graphics card. Sections 7 to 9 are the plan for rendering it again on the MacBook Pro at the finest quality Cycles can give. No design decision is left open there. It is machine time.

## 1. The decision: what moves, what is still, what is live 3D

| Moment | Delivered as | Why |
|---|---|---|
| **The journey**, whole home page | **Finished Cycles pictures with their depth, and a camera moved by the browser between them** | Light through a window, a lens, water in brass and light inside stone need a path tracer. This keeps every bit of that and still follows a finger exactly |
| Phones | **The same place on its own upright road** | Not a crop. Trays are passed one at a time; the thing is above, the words below |
| Slow links, data saver, reduced motion | **The still of each stop** | Same story, no weight |
| Heroes, treatments, spa, results | **Stills** | They are photographs of things that do not move |
| "Turn it around", product page | **Live 3D, one model of about 100 KB** | Here the visitor has asked to handle one object. Loaded on a press only |

### Why this method, and not the usual ones

Researched on 24 December 2026; sources in `research/research.md`, section "The scroll".

| Way | Realism | Weight for this page, estimated | Follows the finger | Verdict |
|---|---|---|---|---|
| Picture sequence on a canvas, the way Apple does product pages | Full | About 1,200 pictures, 70 to 100 MB | Steps from picture to picture | Right idea, wrong length: this page is a walk, not one product turning |
| Video scrubbed by scroll | Full | 25 MB and up, every frame a full picture | Late by a seek; phones need a trick to start it | No |
| Live 3D with baked light | Good, never this. Glass, water, cloth and glow have to be faked | 10 to 25 MB before the first look | Perfectly | No: this is the look that was turned down |
| Gaussian splats | Soft at edges and in reflections | 10 to 40 MB | Perfectly | Not for polished stone and brass, not yet |
| **Pictures with depth** | **Full. At a stop it is the render itself** | **6.2 MB wide, 4.2 MB upright** | **Perfectly, at any speed, both ways** | **Chosen** |

The idea is borrowed from headsets, which have used depth to redraw a finished frame for a slightly moved head [since 2019](https://www.meta.com/blog/introducing-asw-2-point-0-better-accuracy-lower-latency/). The gain for Blender is large: **the Mac renders about 200 pictures instead of 1,200, so each can have six times the care.**

What it costs: things that change shape (steam, cloth in wind, a person) cannot be bridged and would need a picture for every step. Small movements at a stop can: two pictures and a slow fade between them, which is how the leaves and candles live. Reflections in water and glass slide a little wrongly between two pictures, so pictures stand closer together there.

**No people.** The first round of this design had computer-made skin. It looked computer-made, and it always will at this budget. A clinic is judged on skin, so skin appears only when it is a photograph.

## 2. Files

```
blender/
  place.py           the whole clinic: room, counter and nine trays, core, corner, green wall, door, street, garden; day and night
  journey.py         the two roads through it: which pictures are needed, rendering, depth
  packjourney.py     finished pictures + depth -> what the browser loads
  softdepth.py       one soft depth for every plant, so that leaves travel and do not tear
  stops.py           the still picture of every stop
  lightmaps.py       the light that falls on each picture frame, so that web pictures hang in the room
  room.py            the treatment room: surfaces, furniture, light, cameras
  stills.py          nine treatments, five products, the stones, the results slabs
  grade.py           the camera's part: glow, falloff, fringing, sharpening, grain
  cloth.py           simulates the sheet, the throw and the pillow
  onyx.py  onyx.c    makes the stone: colour, glow and roughness, 4 mm of real slab per 8 pixels
  surf.py  surf.c    makes the plaster and the terrazzo
  bottles.py         the five product forms
  export_glb.py      five web models with stone caps, then optimise_glb.sh
  make_labels.py     the printed labels, from the brand fonts
  stonelab_kit.py    shapes and material helpers used by all of them
  tex/  mesh/  textures/      what the makers above have already made
  scenes/            the clinic by day and after dark, as .blend files. The first command makes them (section 8)
  jour/              plan_d.json and plan_m.json: every camera of the draft
```

Run in Blender 5.3 on the MacBook. The scripts look for the graphics chip and use it: the first lines they print say `GPU METAL` when they have found it. I could not try them on a Mac, so run the quick look first. **The very first render in 5.3 waits several minutes** while Blender prepares its kernels for the chip; [that is known](https://www.blender.org/releases/5-3/) and happens once.

## 3. The place

Units are metres, and every size is a real one. That is half of why it reads as a photograph.

| Thing | Size | How it is made |
|---|---|---|
| Room | 9 by 10 by 3.35 m | White walls 16 cm thick, a 22 mm shadow gap at the floor |
| Window | 4.3 by 2.6 m, left wall | Steel frame, five bays. 230 leaves stand outside it and break up the sun |
| Stone arch | 2.05 by 2.72 m, 20 mm thick | Two slabs, mirrored at a 2 mm joint. Lit from behind by a warm line 20 mm off the wall |
| Couch | 2.04 by .84 m, .765 m high | Fluted front, 52 mm pitch; mattress with 45 mm rounded edges |
| Sheet, throw, pillow | 2.5 by 1.3 m; 1.0 by 1.9 m; 60 by 40 cm | **Simulated.** The cloth was dropped on the couch and allowed to settle. No fold is drawn by hand |
| Towels | 34 cm wide, 12 cm across | A strip wound on itself 3.6 times, a little loose, squashed by its own weight |
| Lamp | 1.52 m stand, two joints, 30 cm ring, 26 cm lens | A real lens (IOR 1.52), so it magnifies and bends what is behind it |
| Drum, bowl, stones | 40 cm, 22 cm, 5 to 10 cm | The drum is cut from the same slab; water has its own surface |
| Vase | 56 cm, 19 stems, 1.5 m tall | Eucalyptus with five leaf shapes, veins, and light through the leaves |
| **Counter** | 4.04 m long, 52 cm deep, 90 cm high, under the window | Same flutes as the couch, a pale stone top. Nine slabs of 38.5 by 30 cm, 44 cm apart, each cut from the colour of the depth its treatment works at; the ninth is five thin leaves, one for each |
| **Trays** | True size; lashes and brows 1.55 to 1.75 times | The same objects as the treatment stills, set down on the slabs |
| **Core** | Five stones, 17 cm across, 5.4 cm high, on a plinth of 92 cm | Open: 5 cm between each. Lit by the last pane of the window |
| **Green wall** | The right-hand wall | Plaster in the green of the street wall. One frame of 64 by 80 cm, six of 28 by 35, brass, 14 and 9 mm wide |
| **Shelf** | 1.5 m, 26 cm deep, 1.10 m high | Pale stone with a brass edge; five bottles at 1.18 times true size on stepped plinths |
| **Door** | 1.30 by 2.45 m, the shape of the arch | Brass lining, a line of light round it outside |
| **Street** | Green plaster, stone paving | The name in brass (Belleza), letters 19 cm high, 34 mm off the wall and lit from behind |
| **Garden** | 24 shrubs in three greens and a wall, 2 to 6 m outside the window | Seen by the camera and by polished things only. The sun stands behind it, as it must, so the leaves glow. The light in the room does not change |

## 4. Surfaces

| Surface | Recipe |
|---|---|
| Green onyx | Growth bands bent by noise, dark centres, white and cream margins, gold hairlines. 2048 by 5440 px for one slab of 1.02 by 2.72 m. Three maps: colour, how much light passes, roughness .05 to .35. Seed 23 is the chosen slab; any other number gives another stone |
| Plaster | Trowel strokes in three sizes, polished on the high spots. Colour, height, roughness, 4096 px for 3.6 m |
| Terrazzo | Chips sorted by size, brass strips every 1.3 m, roughness .09 to .5 so the floor shines in worn patches |
| Linen | White, a weave of 330 threads, slubs both ways, creases from noise, 12% of light passes through |
| Wool | Emerald, knitted loops, a soft edge where it catches the light (sheen .38) |
| Towelling | Pile from displacement of 3.4 mm, dark between the loops |
| Brass | `#B8924F`, brushed one way, smudged by hands: roughness .15 to .45 |
| Basalt | Dark grey with pits, oiled |
| Glass | IOR 1.5; lets light through as shadow, so nothing sits in a black pool |

**What made the first version look like a cartoon, and what fixed it.** Keep this list; it is the difference.

| It looked computer-made because | So now |
|---|---|
| Light came evenly from everywhere | One window. One side of every picture goes dark |
| Surfaces were one colour with one shine | Every surface has at least three maps, and its shine changes across it |
| Cloth was modelled | Cloth is simulated |
| Edges were perfect | Everything has a small round edge, and nothing is quite straight |
| Colours were strong everywhere | The room is white. Colour belongs to the stone and the throw |
| The picture was perfectly clean | A little glow, falloff at the corners, colour fringing, grain, 0.5 to 1.5% each |
| Bodies and skin | None |

## 5. Light

| Set | Key | Fill | Other |
|---|---|---|---|
| Day | Sun `#FFEBCF`, 6.4, low from the left through the leaves | Window sky, 4.5 by 2.8 m, 430 W, slightly blue | Warm line behind the arch; the stone gives off its own colour at 1.05 |
| After dark | The arch at 1.75 | Five candles with their own flames, 2.6 W each | Blue dusk at the window, 44 W; two weak warm lights so the throw does not vanish |
| Green wall, after dark | Three lights from the ceiling, 5.5 to 6 W, and one of 11 W for the shelf | What the arch throws back | A line of light under the shelf |
| Counter, by day | Its own sun, 13, crisp, through 15 branches that no other light knows about | Half of the window sky | Polished slabs mirror the garden, not the lamp that stands in for the sky. That is what lets you see the colour of the stone |
| Brass and glass, after dark | Three soft panels, 2.4 and 9 | | Only shiny things see them. They draw a line of light down each edge, as a photographer's softbox does |
| Street | The name from behind; two lines washing up the wall, 24 and 20 W | Moon, 95 W, blue | The room itself, through the door |
| Lamp shots | Ring light, 12 to 16 | Day set | |
| Trays | Window .95 m wide, 13.5 W, and the sun through leaves | A pale card at the right | |

View: AgX with "Medium High Contrast", exposure -.18.

## 6. Cameras

| Shot | Lens | f | Notes |
|---|---|---|---|
| `hero`, `evening` | 40 mm, eye height 1.22 m, level | 4.0, 2.8 | **The same tripod.** The carousel depends on it. Left third is bare wall for the headline |
| `hero_m`, `evening_m` | 40 mm, further back, shifted up | 4.0, 2.8 | Wall above the couch for the headline |
| `above`, `above_m` | 24 mm, from the pillow, looking up | 4.0 | What the client sees |
| `water` | 58 mm, low | 2.8 | |
| Trays (`t_...`) | 85 to 100 mm | 4 to 16 | Lashes at f/16, because the subject is 1 cm deep |
| Products (`p1` to `p5`) | 92 mm | 8 | The live 3D view uses the same camera |
| Journey, wide | 32 to 48 mm | 2.0 to 4.0 | 18 stops, joined smoothly. Focus and exposure follow: half a stop darker at the window, a third brighter at the green wall |
| Journey, upright | 32 to 48 mm | 2.2 to 4.0 | 25 stops, closer and lower: the thing sits in the upper half |

## 7. The journey: how the road is made

`WIDE` and `UP` at the top of `journey.py` are lists of places. One line is one place:

```python
K("bowl", (-.92, .84, .84), (-.43, 1.80, .600), lens=48, f=2.8, foc=1.03, day=0, ev=-.25, stop=True)
#  name    camera            looks at             mm      f      focus     night  exposure   the page can rest here
```

- **`plan` decides which pictures are needed.** It walks the road in small steps and asks, at each one, how far near and far things have slid apart since the last picture. When that passes a limit it asks for another. So pictures stand close together past the trays and far apart along a bare wall. The draft allows 205 px of a 1600 px picture and ended with 100 wide and 109 upright. The final allows 100.
- **`plan --keep`** gives a place that has not moved its old number, so its finished picture is used again. Always use it after a small change.
- **`render` knows what is finished.** Beside the pictures it keeps `made.json`: from which place, which scene, how large and how clean each one was made. If the road or the clinic has changed since, it makes the picture again; it never puts a worse picture in the place of a better one. `--again` makes it whatever the note says. `depth` works the same way, and `packjourney.py` leaves out, by number, anything that belongs to an older plan.
- **The final pictures have a margin.** They show a tenth more than the window does (`OVER` at the top), so their rim stays out of sight while the camera moves. The page, the stills and the light maps allow for it by themselves.
- **The door is the hard place.** Walking backwards through it, a wall comes in from behind the camera, and no earlier picture has seen it. Five extra places stand there 26 to 38 cm apart. Keep them.
- **Day and night are two scenes of one place.** At the lamp the same camera is rendered in both, and the browser fades one into the other. That is not a trick: light adds up, so a room half way between two lights looks exactly like that mixture.
- **Six stops live.** `ALIVE` at the top names them. For each, `render --alive` (always on with `--quality final`) makes a second picture: `stir()` lowers the flames to 58% and bends them, or moves every leaf outside 1 to 4 cm down the wind. To give another stop life, add its name; to give another thing life, add it to `stir()`.
- **The five stones** have object numbers 1 to 5; water is 6. Give any other thing that should move a number and a line in `offs()` and in `lift()` in `journey.js`, and it will be moved exactly.

### To change something

| You want to | Do this |
|---|---|
| Move a stop | Change its line, `plan --keep`, `render`, `depth`, pack |
| Change a thing in the room | Change the script, `place.py -- --save scenes`, then `render`, `depth`, pack. If you forget the second step, `render` says so |
| Make the camera wait longer | Nothing in Blender. Change `--hold` on the section |
| Add a tenth treatment | One name in `ORDER` and `DEPTH`, one object function, a longer counter (`CNT`), one more stop on the upright road |
| Swap the bottles for the real ones | `bottles.py`, then the shelf and the last tray follow |
| Use the real room | Measure it, change the constants at the top of `room.py` and `place.py`. The road is in metres and still holds |

## 8. The final render, on the MacBook Pro

The plan for the finest result. Two or three nights of machine time, and about a day of looking.

**Day one, one hour: does it run?**

```bash
cd blender
B=/Applications/Blender.app/Contents/MacOS/Blender

$B -b -P place.py   -- --save scenes                       # builds the clinic twice, day and night, with full detail. About ten minutes, once
$B -b -P journey.py -- render d --quality look --only stops    # every stop, small, in jour/look. Compare with ../mockups/journey-storyboard.jpg
$B -b -P journey.py -- time d --quality final                  # renders three pictures at full quality and says how long the lot will take
```

**Then the nights.** `render` skips what is finished, so it can be stopped and started again at any time.

```bash
$B -b -P journey.py -- plan d --quality final                  # more pictures, closer together
caffeinate -i $B -b -P journey.py -- render d --quality final  # night one: wide
$B -b -P journey.py -- depth d                                 # about a second a picture
$B -b -P journey.py -- plan m --quality final
caffeinate -i $B -b -P journey.py -- render m --quality final  # night two: upright
$B -b -P journey.py -- depth m
$B -b -P journey.py -- twin m --quality final                  # the first phone screen again, after dark, for the carousel
```

**Then the web files**, with ordinary Python (once: `pip3 install opencv-python numpy pillow`).

```bash
python3 packjourney.py d ../public/journey 2560 --second 1600  # two sizes: large screens, laptops
python3 packjourney.py m ../public/journey 1080
python3 stops.py d ../public/journey/still && python3 stops.py m ../public/journey/still
python3 lightmaps.py ../public/journey/light                   # the light on the portrait and the six small frames
```

### What "final" means

| Setting | Draft, in this package | Final |
|---|---|---|
| Size | 1120 by 630 on the road, 1600 or 2240 wide at the stops; upright 475 by 844 and 633 by 1126, the first one 900 by 1600 | **2560 by 1440; upright 1080 by 1920**, and a twentieth more on every side |
| Samples | 8 to 16, noise limit .05 to .07 | **512, noise limit .008**, at least 64 |
| Denoiser | OpenImageDenoise with colour and shape | The same, on its highest setting. At 512 samples it only polishes |
| Bounces | 8, of which 4 diffuse, 3 shiny, 7 through glass | **16, of which 8, 6 and 12** |
| Light through water and the lens | As plain shadow | **Real caustics** from the sun, the ring and the candles |
| Towels | Smooth, woven surface | **Pile**: 1.4 million more faces, 3 mm loops |
| Stone picture | 2048 by 5440 px | **4096 by 10880 px** (`python3 onyx.py 4096 10880 0.00025 23`) |
| Distance between pictures | 205 px | **100 px** |
| File | 8 bit | **16 bit**, graded once at the end |

**How long.** I do not know which chip the MacBook has, so `time` measures it. As a guide only: on Blender's public scores an M4 Pro is about half an M4 Max, and [an M5 Max half as fast again as that](https://geturna.com/en/blender-benchmarks). Expect the final pictures to take from one to eight minutes each across those chips.

### If there is still time: what adds most, in this order

1. **Look at every stop at 200%** and fix the one thing that gives it away. That beats every setting.
2. One branch of a second kind of plant close to the glass, out of focus.
3. Traces of use: a ring of water under the bowl, a thumb print on the brass, one towel not quite straight.
4. Threads as real displacement on the pillow, for the `pillow` stop only.
5. Photographs of real surfaces from the real room, once there is one: plaster, floor, cloth.

What does **not** help: more light, more objects, more gloss, more blur, fog.

### Checks before the pictures go into the site

- [ ] Every stop side by side with the draft: same light side, same empty wall behind the words
- [ ] Flick through the pictures of the road in order. No jump in brightness, no light switching on
- [ ] `trays`, `bowl` and `lamp` at full size: no crawling grain, no smeared leaves, no white dots
- [ ] The laser's cord on `trays-2`: in the draft it stops on the slab, in the scripts it now runs back under the towel
- [ ] The page itself, slowly, through the door and past the water: the two places where the browser has the hardest job
- [ ] `SITE=http://localhost:3000/ python3 design/checks/contrast.py`: words over pictures still pass

## 9. Things I ran into, so you do not have to

| What happened | What to do |
|---|---|
| Two Blenders at once ran out of memory and one was stopped without a word | One at a time. The draft takes 4 GB, full detail about 6, and more at full size. The scripts empty the memory between day and night for the same reason |
| Building the place took four minutes and opening it another four | Displaced towels were rebuilt each time. The draft leaves them out. For the final, `--save` works them out once, ten minutes for both scenes here, and after that they open in seconds |
| Pictures of the garden wall changed the light in the room | It is hidden from everything but the camera |
| Every picture waited twenty seconds before it began | The garden was sixteen thousand separate leaves, and Blender looks at every thing again before every picture. `weld()` makes each shrub one thing |
| The depth pass ate all the memory | Its material gives off light, so Cycles counted four million lamps. `emission_sampling = "NONE"` |
| Pink walls, square letters | A scene file that is moved loses its textures and its font. Save again in the new place, or use `place.py -- --save` there |
| The nine slabs on the counter all looked grey | They are polished and seen at a low angle, so they mirrored the lamp that stands in for the sky. Matt things keep that lamp, polished ones now see the garden |
| Leaves outside looked cut out of paper | They were lit from the front. The sun now comes from behind them, and they stand further off, at f/2 |
| Frames looked like wood | Brass is only as good as what it mirrors, and the room behind the camera is dark. Hence the panels |
| A dark line round near things when the browser moved the camera | Edges are not trusted: the depth picture marks them, and the other neighbour fills in |
| Leaves tore into streaks as soon as the camera moved | A leaf is smaller than a point of the depth picture. `softdepth.py` gives each plant, and the whole garden, one soft shape. Move a plant and you move its line in `PLANTS` there |
| The sky counted as five centimetres away | The empty world of the depth pass has to be black: `s.world.color = (0, 0, 0)` |
| Streaks in a corner for a moment, where neither neighbour had seen that far | Past its rim a picture now gives a plain tone. The final pictures have a margin, so it hardly ever comes to that |
| Dotted lines where the water meets the bowl | The ripple dies out a few points before the edge |
| A faint upright line on the bare wall, where one picture ended and its neighbour went on | Every picture fades out over the last tenth towards its own rim |
| The joint between two stones stretched like rubber when they opened | Where one object number meets the next, the depth picture says "do not trust" |
| The wall flashed in at the door | More pictures there, nothing else helped |

## 10. Web delivery

| Asset | Format | Size target |
|---|---|---|
| Hero, wide | WebP, 1920 px; `next/image` serves AVIF where it can | Under 180 KB |
| Hero, phone | The same, 900 px | Under 90 KB |
| Treatment, product | The same, 960 px | Under 60 KB |
| Journey, wide | WebP, 1600 and 2560 px, quality 80, the stops 86 | Under 110 KB and 220 KB a picture with the margin; the stops a third more |
| Journey, upright | WebP, 1080 px, the same two qualities | Under 100 KB a picture with the margin; the stops a third more |
| Its depth | WebP without loss, 800 px wide; 360 upright | Under 20 KB and 10 KB |
| Stops, still | WebP, 1600 and 900 px, for `next/image` | Under 150 KB and 90 KB |
| Model | GLB, meshopt, WebP textures at 1024 px | Under 200 KB |
| Clean plate for 3D | WebP | Under 40 KB |

Export settings for GLB: +Y up, apply modifiers, no animation, no cameras or lights. The stone is painted on to each cap from the slab picture, so the web model carries the same stone as the photograph.

### The live 3D view

The viewer uses the same camera as the still (92 mm, same place), and draws the model over a *clean plate*: a render of the same set where the bottle casts its shadow but cannot be seen. The switch from picture to 3D shows no jump. Do this for each product that gets the 3D view: one more plate, one line in `CAM` in `viewer/turn.js`.

**The bottles are a proposal.** When the real packaging is chosen, change the numbers in `bottle()` in `bottles.py`, or load the maker's CAD file and give it the same materials.

## 11. Before launch

- [ ] If the real room exists: photograph it from the same places and retire these pictures (document H, section 6)
- [ ] If it does not yet: every still again at 512 samples, and the journey as in section 8
- [ ] Real packaging sizes and label artwork in `bottles.py`
- [ ] Clean plates and models for every product
- [ ] Compare each new picture with the one here: same light side, same empty space for words
- [ ] The sentence on the gallery page that says these pictures were made in Blender stays until the last one is gone
