"""The still picture of every stop, for pages where nothing moves. python3 stops.py d ../public/journey/still   (then m). A fourth word is a larger width, for screens with many points."""

import sys, os, json, cv2
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grade import grade
from packkeys import window

HERE = os.path.dirname(os.path.abspath(__file__))
R = HERE
k, out = sys.argv[1], sys.argv[2]
src = sys.argv[3] if len(sys.argv) > 3 else f"{R}/jour/{k}"
os.makedirs(out, exist_ok=True)
big = int(sys.argv[4]) if len(sys.argv) > 4 else 0
n = []
for q in json.load(open(f"{R}/jour/plan_{k}.json")):
    if not q["name"]:
        continue
    p = f"{src}/{k}_{q['n']:03d}.png"
    if not os.path.exists(p):
        continue
    im = grade(window(cv2.imread(p, cv2.IMREAD_UNCHANGED)[..., :3], q.get("over", 1)), 0.008, 1)
    w = max(1600 if k == "d" else 900, min(big, im.shape[1]))
    im = (
        cv2.resize(im, (w, round(im.shape[0] * w / im.shape[1])), interpolation=cv2.INTER_AREA if im.shape[1] > w else cv2.INTER_CUBIC)
        if im.shape[1] != w
        else im
    )
    Image.fromarray(im[..., ::-1]).save(f"{out}/{q['name']}{'' if k == 'd' else '_m'}.webp", quality=80, method=5)
    n.append(q["name"])
print(len(n), n)
