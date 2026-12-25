"""Everything the browser needs for one road: colour pictures, depth pictures, cameras, stops and the places words are tied to.
python3 packjourney.py d ../public/journey 2560 --second 1600
python3 packjourney.py m ../public/journey 1080"""

import sys, os, json, math, argparse, numpy as np, cv2

A = sys.argv[1:]
from PIL import Image
from packkeys import small_depth
from grade import grade
from softdepth import soften

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = HERE


def quat(yaw, pitch):
    y, p = math.radians(yaw), math.radians(pitch)
    z = -np.array([math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p)])
    x = np.cross([0, 0, 1], z)
    x /= np.linalg.norm(x)
    u = np.cross(z, x)
    m = np.stack([x, u, z], 1)
    t = np.trace(m)
    if t > 0:
        s = math.sqrt(t + 1) * 2
        q = [s / 4, (m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s]
    else:
        i = int(np.argmax(np.diag(m)))
        j, k = (i + 1) % 3, (i + 2) % 3
        s = math.sqrt(1 + m[i, i] - m[j, j] - m[k, k]) * 2
        q = [0] * 4
        q[0] = (m[k, j] - m[j, k]) / s
        q[i + 1] = s / 4
        q[j + 1] = (m[j, i] + m[i, j]) / s
        q[k + 1] = (m[k, i] + m[i, k]) / s
    return [round(float(v), 6) for v in q]


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("k")
    ap.add_argument("out")
    ap.add_argument("width", type=int)
    ap.add_argument("--src", default="")
    ap.add_argument("--quality", type=int, default=80)
    ap.add_argument("--dw", type=int, default=0)
    ap.add_argument("--second", type=int, default=0, help="a second, smaller size for laptops and tablets")
    ap.add_argument("--stops", type=int, default=0, help="a larger size for the places where the camera rests")
    a = ap.parse_args(A)
    k = a.k
    plan = json.load(open(f"{ROOT}/jour/plan_{k}.json"))
    src = a.src or f"{ROOT}/jour/{k}"
    W, H = (1600, 900) if k == "d" else (720, 1280)
    dw = a.dw or (800 if k == "d" else 360)
    dh = dw * H // W
    d = f"{a.out}/{k}"
    keys, size, zs, size2, old = [], 0, 0, 0, []
    over = plan[0].get("over", 1)
    made = json.load(open(src + "/made.json")) if os.path.exists(src + "/made.json") else {}
    for e in (d, d + "2"):
        if e == d or a.second:
            os.makedirs(e, exist_ok=True)
        if os.path.isdir(e):
            [os.remove(e + "/" + f) for f in os.listdir(e)]
    for q in plan:
        p = f"{src}/{k}_{q['n']:03d}.png"
        z = f"{ROOT}/jour/z/{k}_{q['n']:03d}.npz"
        if not (os.path.exists(p) and os.path.exists(z)):
            continue
        m, Z = made.get(os.path.basename(p)), np.load(z)
        if (m and m["card"][:4] != [q["part"], q["open"], q["v"], over]) or (
            "v" in Z.files and not np.allclose(Z["v"], q["v"] + [q["open"], over], atol=1e-4)
        ):
            old.append(q["n"])
            continue  # made for an earlier plan: it would stand in the wrong place
        n = f"{len(keys):03d}"
        second = p[:-4] + "_b.png"
        second = second if q.get("alive") and os.path.exists(second) else ""
        for folder, width, b, path in [
            (f, w0, b, x)
            for b, x in (("", p), ("b", second))
            if x
            for f, w0 in ((d, max(a.width, a.stops if q["name"] else 0)), (d + "2", a.second))
            if w0
        ]:
            full = grade(cv2.imread(path, cv2.IMREAD_UNCHANGED)[..., :3], 0, 0, False)
            w = min(round(width * over), full.shape[1])
            im = full if full.shape[1] == w else cv2.resize(full, (w, round(full.shape[0] * w / full.shape[1])), interpolation=cv2.INTER_AREA)
            Image.fromarray(im[..., ::-1]).save(
                f"{folder}/{n}{b}.webp", quality=a.quality + (6 if q["name"] else 0), method=5
            )  # people stand still at the stops: a little more care there
        iz, idx, tr = small_depth(
            soften(np.where(Z["z"] < 0.12, 60, np.minimum(Z["z"], 60)), [*q["v"][:5], q["v"][5] / over, *q["v"][6:]]), Z["i"], dw, dh, 1
        )
        lo, hi = float(iz.min()), float(iz.max())
        Image.fromarray(np.dstack([np.round((iz - lo) / max(hi - lo, 1e-6) * 255).astype("uint8"), idx, tr])).save(
            f"{d}/{n}z.webp", lossless=True, quality=70, method=4
        )
        size += os.path.getsize(f"{d}/{n}.webp")
        size2 += os.path.getsize(f"{d}2/{n}.webp") if a.second else 0
        zs += os.path.getsize(f"{d}/{n}z.webp")
        v = q["v"]
        keys.append(
            dict(
                p=v[:3],
                q=quat(v[3], v[4]),
                l=round(v[5] / 36, 6),
                r=[round(lo, 5), round(hi - lo, 5)],
                f=round(math.exp(v[6]), 3),
                **({"o": q["open"]} if q["open"] else {}),
                **({"a": q["alive"]} if second else {}),
                **({"w": 1} if (Z["i"] == 6).mean() > 0.002 else {}),
                **({"s": q["name"]} if q["name"] else {}),
            )
        )
    anchors = json.load(open(f"{ROOT}/jour/anchors.json"))
    json.dump(
        dict(
            w=W,
            h=H,
            dw=dw,
            dh=dh,
            gap=0.05,
            **({"over": over} if over != 1 else {}),
            **({"second": a.second} if a.second else {}),
            keys=keys,
            at=anchors,
        ),
        open(f"{a.out}/{k}.json", "w"),
        separators=(",", ":"),
    )
    print("OLD, made for another plan, left out:", *old) if old else None
    print(
        f"{len(keys)} of {len(plan)} pictures, {size / 1e6:.1f} MB + depth {zs / 1e6:.1f} MB"
        + (f", second size {size2 / 1e6:.1f} MB" if a.second else "")
    )
