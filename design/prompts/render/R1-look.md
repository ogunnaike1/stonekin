Render job 1, look. Read design/docs/E-blender-production.md, sections 2, 7 and 8. Blender is at /Applications/Blender.app.

1. Run `place.py -- --save scenes`. It builds the clinic by day and after dark with full detail. Expect several minutes and a few GB of memory. Run one Blender at a time, always.
2. Run `journey.py -- render d --quality look --only stops`, then the same for m. The pictures go to jour/look. The first lines must say GPU METAL. If they do not, stop and tell me. The first render waits some minutes while Blender prepares its kernels; that is normal.
3. Make one sheet per road: each new stop beside the draft from design/reference/journey/still, same size, name underneath. Save them as renders/look-d.jpg and look-m.jpg and show me.
4. Run `journey.py -- time d --quality final` and `time m`. Tell me the seconds a picture, the number of pictures, and how many nights that is. If it is more than four, propose what to lower: first the samples to 256, then the size to 1920. Never the distance between pictures.

Change nothing in the scene yet.
