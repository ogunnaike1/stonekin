Render job 3, the nights. The stops are approved.

1. Build the scenes once more, `place.py -- --save scenes`, and change nothing in the scripts after that. Then `journey.py -- plan d --quality final`. Tell me how many pictures it asks for. Then `plan m`.
2. Render every tenth picture of both roads at look quality and lay them out in order. Check that nothing appears, disappears or jumps in brightness between neighbours. Fix that before the long run.
3. Write a small shell script, render-all.sh, that runs under `caffeinate -i` and goes through: render d, depth d, render m, depth m, twin m, all with --quality final. It must carry on after a crash: `render` skips what is finished, so loop until every picture of the plan exists. Log the time of each picture.
4. Start it in the evening. In the morning tell me how many are done, the slowest five, and whether any picture is black, empty or much brighter than its neighbours (compare the mean of each with the two beside it).

Keep the Mac on its charger, lid open or on a display, and nothing else heavy running.
