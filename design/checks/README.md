# Checks

The scripts this design was tested with. They look at the reference pages next door, or at your built site when you name it.

```bash
pip3 install playwright pillow numpy && python3 -m playwright install chromium

python3 walkcheck.py                              # the reference pages
SITE=http://localhost:3000/ python3 walkcheck.py  # the site you are building
```

The built site has other addresses than the files here: `/treatments` for `treatments.html`, and so on. The list is `ROUTES` at the top of each script. Name one real treatment and one real product so that their pages are tested too: `TREATMENT=advanced-facials PRODUCT=serum SITE=... python3 keys.py`.

| Script | What it looks at |
|---|---|
| `walkcheck.py` | Walks the home page down and back up at three sizes and looks at the canvas alone: never black, never bare at an edge |
| `bridge.py` | Leaves out every picture of the road once, draws it from its two neighbours, and compares. The places it names first are where the road may need one more picture. `python3 bridge.py m` for the upright road |
| `contrast.py` | Hides the words that stand on a picture, measures what is behind them, and names every word below 4.5 to 1 (3 to 1 for large type) |
| `keys.py` | Keyboard, mouse and touch: skip link, carousel, menus, overlays, booking calendar, the walk, and what reduced motion does |
| `film_page.py` | Not a check: films the home page from top to bottom, frame by frame, so the film is smooth on any computer. `python3 film_page.py d frames` for a wide film, `m` for an upright one, then `python3 film_page.py join frames film.mp4` (needs ffmpeg). Made for Instagram, once the final pictures are in |

They find things by the class names and `data-` attributes of the reference pages. Keep those, or change the names at the top of each check.
