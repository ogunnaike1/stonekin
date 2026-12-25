Render job 4, deliver. Every picture of both plans exists.

1. `python3 packjourney.py d ../public/journey 2560 --second 1600`, `packjourney.py m ../public/journey 1080`, then `stops.py` for both roads and `lightmaps.py`. If the packer names pictures as OLD, they belong to an earlier plan: run `render` and `depth` again.
2. Tell me the size of each folder. Goal: a wide picture under 220 KB at 2560 and 110 KB at 1600, an upright one under 100 KB. The stops are saved a little finer than the road between them and may be a third larger. If it is more, lower --quality from 80 in steps of 4, and stop when the linen or the wall starts to show squares.
3. Run the site and go through all the checks of prompt 07, on the Mac, on an iPhone and on an Android. `bridge.py` names the places where the browser has the hardest job; look at those first.
4. Run the contrast check on every stop. The final pictures are a little cleaner and can be a little brighter than the draft. If a word fails, darken the exposure of that stop (`ev` in journey.py) and render it and its two neighbours again. Do not put a shade over the picture.
5. Replace the same stills in the hero carousel, so slide 1 and the start of the road are one and the same picture: `hero` and `room-night` from `public/journey/still/` (with `_m` for phones), and `grade.py jour/m/m_hero_night.png` for the phone's third slide.
6. Commit the pictures with Git LFS, and keep the 16-bit originals outside the project, backed up.
