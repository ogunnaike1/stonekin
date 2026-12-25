"""The light that falls on each picture frame, cut out of the finished stops. A web picture multiplied by it looks as if it hangs in the room.
python3 lightmaps.py ../public/journey/light"""

import sys, os, json, math, numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
R = HERE
from grade import grade
from packkeys import window


def corners(v, P, W, H):
    """where points of the room land in a picture taken by camera v = x y z yaw pitch lens …"""
    y, p = math.radians(v[3]), math.radians(v[4])
    f = np.array([math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p)])
    r = np.cross(f, [0, 0, 1])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    L = max(W, H) * v[5] / 36
    d = np.array(P) - np.array(v[:3])
    q = d @ f
    return np.stack([W / 2 + L * (d @ r) / q, H / 2 - L * (d @ u) / q], 1).astype(np.float32)


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    at = json.load(open(f"{R}/jour/anchors.json"))
    plan = {q["name"]: q for q in json.load(open(f"{R}/jour/plan_d.json")) if q["name"]}
    for stop, names in (("frame", ["frame"]), ("small", [f"small-{i}" for i in range(1, 7)])):
        q = plan[stop]
        im = grade(window(cv2.imread(f"{R}/jour/d/d_{q['n']:03d}.png", cv2.IMREAD_UNCHANGED)[..., :3], q.get("over", 1)), 0, 1)
        H, W = im.shape[:2]
        for n in names:
            c = corners(q["v"], at[n], W, H)
            w, h = (96, 120)
            m = cv2.warpPerspective(im, cv2.getPerspectiveTransform(c, np.float32([[0, 0], [w * 4, 0], [w * 4, h * 4], [0, h * 4]])), (w * 4, h * 4))
            m = cv2.resize(cv2.GaussianBlur(m, (0, 0), 3), (w, h), interpolation=cv2.INTER_AREA).astype(float)
            top = np.percentile(m.max(2), 97)
            m = np.clip(m / top, 0, 1)
            g = m.mean(2, keepdims=True)
            m = g + (m - g) * 0.45  # half of its warmth: the pictures keep their own colours
            m = np.clip(m / np.percentile(m, 98), 0, 1) ** 0.85
            Image.fromarray((m[..., ::-1] * 255).round().astype("uint8")).save(f"{out}/{n}.webp", quality=90)
            print(n, os.path.getsize(f"{out}/{n}.webp"), "darkest", round(float(m.min()), 2))
