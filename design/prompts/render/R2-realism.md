Render job 2, realism. This is the one that decides whether it looks real. Read document E, sections 3 to 6, and the list "What made the first version look like a cartoon" in section 4. That list is the law.

Work through the stops in this order: hero, trays-2, core-open, water, pillow, lamp, bowl, room-night, frame, shelf, street. For each one:

1. Render it at final quality: `journey.py -- render d --quality final --only hero`, with the name of the stop. Open the picture and look at it at 200%, corner to corner.
2. Write down the three things that most give it away as computer-made. Be hard on it. Compare with photographs of real clinics, stone, linen and brass, not with other renders.
3. Fix the worst one, in the scene, with real sizes and real materials. Usually it is one of these: an edge too sharp, a surface with one shine all over, a thing too clean or too straight, light from nowhere, two copies of the same object, a pattern that repeats, a shadow with no soft edge.
4. Render again and show me before and after, cropped to the same place. Wait for my word before the next stop.

Rules:
- Add detail, never decoration. No new objects unless something is missing that a real room would have.
- The camera, the light side and the empty wall behind the words do not change. Words stand there.
- Keep the stone, the green, the white and the brass as they are. They are the brand.
- No people, no hands, no skin. Not even in a reflection.
- Every change goes into the scripts, not into a .blend by hand, so that both roads and both times of day get it. After a change build the scenes again with `place.py -- --save scenes`. Then `render` knows by itself that the old picture no longer counts.

Ideas that are ready to use, in order of worth: `onyx.py 4096 10880 0.00025 23` for a stone picture twice as fine; two more kinds of plant in `garden()`; a ring of water under the bowl; a thumb print on the brass; one towel not quite straight; threads as displacement on the pillow.
