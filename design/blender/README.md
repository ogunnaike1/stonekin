# STONELABSKIN, Blender source

One clinic: a treatment room, a counter with nine trays, the five stones, a green wall, a shelf, a door and the street, by day and after dark. Put this folder into the design package as `design/blender`. The full story, and the plan for the final render, is in `docs/E-blender-production.md`. The four prompts in `prompts/render/` take Claude Code through it.

```bash
B=/Applications/Blender.app/Contents/MacOS/Blender

$B -b -P place.py   -- --save scenes                              # builds the clinic with full detail, twice: day and night
$B scenes/night.blend                                             # open it and look round

$B -b -P journey.py -- render d --quality look --only stops       # every stop of the landing page, small
$B -b -P journey.py -- time d --quality final                     # how long the final pictures will take on this Mac
$B -b -P journey.py -- render d --quality final                   # d is the wide road, m the upright one
$B -b -P journey.py -- depth d

$B -b -P stills.py  -- --shot t_facial,t_spa --pct 200 --spp 512 --th .008 --out out
```

**The road** is at the top of `journey.py`: `WIDE`, `WIDEN` (after dark), `UP`, `UPN`. One line is one place of the camera.
**The room** is in `room.py`, everything else in `place.py`. Sizes are constants near the top, in metres.
**Shots in `stills.py`:** t_facial, t_skin, t_spa, t_massage, t_laser, t_lash, t_brow, t_pedicure, core; p1 to p5, p3_open, p3_plate; order; slab_rough, slab_polished.

Then ordinary Python, once `pip3 install opencv-python numpy pillow`:

```bash
python3 packjourney.py d ../public/journey 2560 --second 1600     # pictures, depth and cameras for the browser
python3 stops.py d ../public/journey/still                        # the still of every stop
python3 lightmaps.py ../public/journey/light                      # the light on the picture frames
python3 grade.py out/t_facial.png out/t_facial_done.png           # glow, falloff and grain for a single still
```

`jour/` holds the plans of the draft and the points that words are tied to. Quick looks go to `jour/look`, finished pictures to `jour/d` and `jour/m`. A finished picture is made again only when its place on the road or the clinic itself has changed, or with `--again`.

Everything here was made for this project, so there is nothing to license. The one exception is the typeface on the street wall and the labels: Belleza, free to use under the SIL Open Font Licence (`fonts/`).
