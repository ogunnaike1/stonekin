"""The journey: one camera from the top of the landing page to the bottom, through one place.
Blender -b -P journey.py -- plan d --quality final     decides which pictures are needed, writes jour/plan_d.json
Blender -b -P journey.py -- time d --quality final     renders three pictures and says how long the lot will take
Blender -b -P journey.py -- render d --quality final   renders them, and skips what is there: stop and start as you like
Blender -b -P journey.py -- depth d                    how far away everything is, a second or two a picture
Blender -b -P journey.py -- twin m --quality final     the first phone screen again, after dark, for the carousel
d is the wide road for computers and tablets, m the upright one for phones.
--quality look | draft | final. --only stops, or --only hero,bowl, or --only 12,13,40. --again also makes what is finished.
Every place the camera passes is a K() in the lists below."""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
A = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
import bpy, json, math, time, random, argparse, hashlib, numpy as np, resource
from mathutils import Vector, Matrix, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + "/jour"
PLACE = HERE + "/scenes"
GAP = 0.050  # GAP: how far the stones of the core open
SIZE = {"d": (1600, 900), "m": (720, 1280)}
# pct: of the size above. bounces: all, diffuse, shiny, through glass
QUALITY = {
    "look": dict(pct=40, spp=12, th=0.1, least=4, bounces=(8, 4, 3, 7), fast=True, deep=False, light=False, blur=0.4),
    "draft": dict(pct=80, spp=12, th=0.05, least=12, bounces=(8, 4, 3, 7), fast=False, deep=False, light=False, blur=0.4),
    "final": dict(pct=160, spp=512, th=0.008, least=64, bounces=(16, 8, 6, 12), fast=False, deep=True, light=True, blur=0.15),
}
OVER = 1.10  # the final pictures show this much more than the window does, so their rim stays out of sight when the camera moves
# stops that live a little while you stand there: a second picture with the flames lower, or the leaves moved by a breath of wind. The browser goes slowly between the two
ALIVE = {"hero": "leaf", "trays-1": "leaf", "trays-2": "leaf", "trays-3": "leaf", "bowl": "flame", "room-night": "flame"}


def look(p, a):
    d = Vector(a) - Vector(p)
    return math.degrees(math.atan2(d.x, d.y)), math.degrees(math.atan2(d.z, math.hypot(d.x, d.y)))


def K(name, p, a=None, yaw=None, pitch=None, lens=40, f=4.0, foc=None, ev=0.0, led=2.0, day=1, open=0.0, stop=False):
    if a is not None:
        yaw0, pitch0 = look(p, a)
        yaw = yaw0 if yaw is None else yaw
        pitch = pitch0 if pitch is None else pitch
        foc = foc or (Vector(a) - Vector(p)).length
    return dict(name=name, v=[*p, yaw, pitch, lens, math.log(foc or 4.0), f, ev, led], day=day, open=open, stop=stop)


WIDE = [
    K("hero", (-0.16, -4.10, 1.22), (-0.16, 2.2, 1.255), foc=6.0, stop=True),
    K("", (-0.95, -3.78, 1.24), yaw=-30, pitch=-2, foc=4.6, ev=-0.15),
    K("", (-2.20, -3.02, 1.31), yaw=-64, pitch=-8, foc=2.4, f=2.8, ev=-0.42),
    K("trays-1", (-2.95, -1.94, 1.38), (-4.40, -1.90, 0.978), f=2.0, foc=1.42, ev=-0.55, stop=True),
    K("trays-2", (-2.95, -0.62, 1.38), (-4.40, -0.58, 0.978), f=2.0, foc=1.42, ev=-0.55, stop=True),
    K("trays-3", (-2.95, 0.70, 1.38), (-4.40, 0.74, 0.978), f=2.0, foc=1.42, ev=-0.55, stop=True),
    K("", (-2.86, 0.74, 1.31), yaw=-44, pitch=-8, foc=2.2, f=3.2, ev=-0.05),
    K("core", (-2.72, 0.78, 1.24), (-2.76, 2.25, 1.09), lens=42, foc=1.48, ev=0.35, stop=True),
    K("core-open", (-2.66, 0.52, 1.29), (-2.70, 2.25, 1.225), lens=42, foc=1.72, ev=0.35, open=4, stop=True),
    K("", (-0.8737, 0.3508, 0.8686), yaw=19.576, pitch=-11.895, foc=1.363, open=4),
    K("water", (-0.7749, 0.6796, 0.8707), yaw=27.782, pitch=-14.253, foc=1.087, open=4, stop=True),
    K("", (-0.4334, 0.7329, 0.9528), yaw=31.866, pitch=-11.176, foc=1.221, open=4),
    K("pillow", (-0.3409, 0.7216, 0.9757), yaw=31.845, pitch=-10.117, foc=1.282, open=4, stop=True),
    K("", (0.2821, 1.0573, 1.0024), yaw=20.322, pitch=4.512, lens=36.70, foc=1.158, led=12.05, open=4),
    K("lamp", (0.3957, 1.2894, 0.9799), yaw=11.608, pitch=13.869, lens=34.10, foc=0.930, led=16.06, open=4, stop=True),
]
WIDEN = [
    K("lamp-night", (0.3957, 1.2894, 0.9799), yaw=11.608, pitch=13.869, lens=34.10, foc=0.930, led=16.06, day=0, ev=0.15, stop=True),
    K("", (-0.30, 1.02, 0.93), yaw=20, pitch=-2, lens=42, foc=1.0, day=0, ev=0.2, f=3.2, led=10),
    K("bowl", (-0.92, 0.84, 0.84), (-0.43, 1.80, 0.600), lens=48, f=2.8, foc=1.03, day=0, ev=-0.25, stop=True),
    K("", (-1.05, -0.60, 1.02), yaw=14, pitch=-4, lens=44, foc=2.4, day=0, ev=0.2),
    K("room-night", (-0.16, -4.10, 1.22), (-0.16, 2.2, 1.255), foc=6.0, f=3.2, day=0, ev=0.0, stop=True),
    K("", (1.15, -2.55, 1.38), yaw=42, pitch=0, lens=38, foc=4.0, day=0, ev=0.15),
    K("frame", (2.38, -0.78, 1.50), (4.30, -0.82, 1.585), lens=36, foc=1.92, day=0, ev=0.35, stop=True),
    K("small", (2.40, -2.44, 1.52), (4.30, -2.64, 1.615), lens=36, foc=1.90, day=0, ev=0.35, stop=True),
    K("shelf", (2.62, -4.11, 1.36), (4.30, -4.11, 1.215), lens=39, foc=1.60, f=3.2, day=0, ev=0.35, stop=True),
    K("", (1.30, -5.05, 1.42), yaw=46, pitch=-1, lens=37, foc=5.0, day=0, ev=0.2),
    K("door", (-0.16, -6.45, 1.42), yaw=2, pitch=-1, lens=34, foc=8.5, day=0, ev=0.25, stop=True),
    *[
        K(
            ".",
            (-0.16 - 0.03 * i, y, 1.42 + 0.008 * i),
            yaw=2 - 1.2 * i,
            pitch=-1 + 0.3 * i,
            lens=34 - 0.2 * i,
            foc=8.0 - 0.5 * i,
            day=0,
            ev=0.27 + 0.02 * i,
            stop=True,
        )
        for i, y in enumerate((-6.80, -7.06, -7.32, -7.62, -8.00))
    ],
    K("", (-0.80, -8.70, 1.50), yaw=-9, pitch=2, lens=33, foc=3.6, day=0, ev=0.45),
    K("sign", (-2.42, -10.10, 1.66), (-2.52, -6.9, 1.86), lens=34, foc=3.2, day=0, ev=0.55, stop=True),
    K("street", (-0.74, -11.30, 1.58), (-1.62, -6.9, 1.62), lens=32, foc=4.6, day=0, ev=0.55, stop=True),
]
TRAYS = [-2.36 + i * 0.44 for i in range(9)]
UP = [
    K("hero", (0.98, -4.75, 1.30), (1.02, 2.2, 1.98), lens=48, foc=6.4, stop=True),
    K("", (-0.10, -3.95, 1.28), yaw=-34, pitch=-1, lens=42, foc=4.6, ev=-0.15),
    K("", (-2.20, -3.20, 1.29), yaw=-68, pitch=-10, lens=38, foc=2.0, f=3.2, ev=-0.4),
    *[
        K(f"tray-{i + 1}", (-3.26, y + 0.01, 1.30), (-4.40, y + 0.02, 0.80), lens=36, f=2.2, foc=1.13, ev=-0.55, stop=True)
        for i, y in enumerate(TRAYS)
    ],
    K("", (-3.02, 1.02, 1.31), yaw=-46, pitch=-9, lens=36, foc=1.5, f=3.2, ev=-0.1),
    K("core", (-2.98, 0.98, 1.28), (-2.97, 2.25, 0.98), lens=36, foc=1.32, ev=0.35, stop=True),
    K("core-open", (-2.96, 0.84, 1.31), (-2.96, 2.25, 1.06), lens=36, foc=1.46, ev=0.35, open=4, stop=True),
    K("", (-1.70, 0.42, 1.12), yaw=8, pitch=-8, lens=35, foc=1.8, ev=0.1, open=4),
    K("water", (-0.64, 0.24, 1.00), (-0.28, 1.72, 0.46), lens=35, foc=1.50, stop=True),
    K("pillow", (0.36, 0.50, 1.16), (0.92, 2.05, 0.80), lens=35, foc=1.62, led=6, stop=True),
    K("lamp", (0.44, 1.10, 0.99), (0.56, 2.26, 1.16), lens=32, foc=1.05, led=16, stop=True),
]
UPN = [
    K("lamp-night", (0.44, 1.10, 0.99), (0.56, 2.26, 1.16), lens=32, foc=1.05, led=16, day=0, ev=0.15, stop=True),
    K("", (-0.10, 0.92, 0.98), yaw=2, pitch=-8, lens=40, foc=1.0, day=0, ev=0.0, f=3.2, led=10),
    K("bowl", (-0.42, 0.70, 1.02), (-0.24, 1.80, 0.28), lens=46, f=2.8, foc=1.14, day=0, ev=-0.25, stop=True),
    K("", (0.10, -1.20, 1.10), yaw=10, pitch=-5, lens=46, foc=3.2, day=0, ev=-0.05),
    K("room-night", (0.98, -4.75, 1.30), (1.02, 2.2, 0.72), lens=48, foc=6.2, f=3.2, day=0, ev=0.0, stop=True),
    K("", (1.75, -2.60, 1.40), yaw=46, pitch=-3, lens=40, foc=3.6, day=0, ev=0.15),
    K("frame", (2.10, -0.36, 1.50), (4.30, -0.34, 1.05), lens=34, foc=2.22, day=0, ev=0.35, stop=True),
    K("small", (1.84, -2.45, 1.52), (4.30, -2.45, 0.93), lens=34, foc=2.48, day=0, ev=0.35, stop=True),
    K("shelf", (2.47, -3.845, 1.36), (4.30, -3.845, 1.115), lens=34, foc=1.72, f=3.2, day=0, ev=0.35, stop=True),
    K("shelf-end", (2.47, -4.375, 1.36), (4.30, -4.375, 1.115), lens=34, foc=1.72, f=3.2, day=0, ev=0.35, stop=True),
    K("", (1.50, -5.20, 1.42), yaw=48, pitch=-1, lens=38, foc=5.0, day=0, ev=0.2),
    K("door", (-0.10, -6.45, 1.42), yaw=5, pitch=-2, lens=40, foc=8.5, day=0, ev=0.25, stop=True),
    *[
        K(
            ".",
            (-0.12 - 0.03 * i, y, 1.42 + 0.008 * i),
            yaw=4.4 - 1.6 * i,
            pitch=-2 + 0.2 * i,
            lens=40 - 0.6 * i,
            foc=8.0 - 0.5 * i,
            day=0,
            ev=0.27 + 0.02 * i,
            stop=True,
        )
        for i, y in enumerate((-6.80, -7.06, -7.32, -7.62, -8.00))
    ],
    K("", (-1.10, -9.60, 1.55), yaw=-14, pitch=0, lens=36, foc=4.0, day=0, ev=0.45),
    K("sign", (-2.12, -11.90, 1.68), (-2.16, -6.9, 1.44), lens=35, foc=5.0, day=0, ev=0.55, stop=True),
    K("street", (-0.58, -11.70, 1.56), (-0.50, -6.9, 0.92), lens=36, foc=4.9, day=0, ev=0.55, stop=True),
]


def road(k):
    """The road before and after dark. The first place of the evening is the last place of the day: there the light changes, not the camera."""
    return [WIDE, WIDEN] if k == "d" else [UP, UPN]


def sample(keys, step=0.012):
    """Even steps along one road: time between points follows how far the camera really travels and turns."""
    V = np.array([k["v"] for k in keys])
    n = len(V)
    d = [0.0]
    for a, b in zip(V, V[1:]):
        d.append(max(math.sqrt(np.sum((b[:3] - a[:3]) ** 2) + (math.radians(b[3] - a[3]) * 1.3) ** 2 + (math.radians(b[4] - a[4]) * 1.3) ** 2), 0.06))
    x = np.cumsum(d)
    O = np.array([k["open"] for k in keys])
    out = []

    def tan(j):
        if j in (0, n - 1):
            return V[j] * 0
        a, b = (V[j] - V[j - 1]) / (x[j] - x[j - 1]), (V[j + 1] - V[j]) / (x[j + 1] - x[j])
        t = (a * (x[j + 1] - x[j]) + b * (x[j] - x[j - 1])) / (x[j + 1] - x[j - 1])
        same = np.sign(a) == np.sign(b)
        lim = 3 * np.minimum(abs(a), abs(b))
        return np.where(same, np.clip(t, -lim, lim), 0)  # never swings past a point it is heading for

    for i in range(n - 1):
        h = x[i + 1] - x[i]
        m = max(int(math.ceil(h / step)), 6)
        T0, T1 = tan(i), tan(i + 1)
        for q in range(m + (i == n - 2)):
            u = q / m
            u2, u3 = u * u, u * u * u
            out.append(
                dict(
                    v=V[i] * (2 * u3 - 3 * u2 + 1) + T0 * h * (u3 - 2 * u2 + u) + V[i + 1] * (3 * u2 - 2 * u3) + T1 * h * (u3 - u2),
                    open=float(O[i] + (O[i + 1] - O[i]) * u),
                    name=keys[i]["name"] if q == 0 else (keys[-1]["name"] if q == m else ""),
                    day=keys[i]["day"],
                )
            )
    return out


def rot(yaw, pitch):
    y, p = math.radians(yaw), math.radians(pitch)
    d = Vector((math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p)))
    return d.to_track_quat("-Z", "Y")


def put(cm, v, over=1):
    s = bpy.context.scene
    cm.rotation_mode = "QUATERNION"
    cm.location = v[:3]
    cm.rotation_quaternion = rot(v[3], v[4])
    c = cm.data
    c.lens = v[5] / over
    c.dof.focus_distance = math.exp(v[6])
    c.dof.aperture_fstop = v[7]
    s.view_settings.exposure = v[8] - 0.18
    next(n for n in bpy.data.materials["Led"].node_tree.nodes if n.type == "EMISSION").inputs[1].default_value = max(v[9], 0.1)


def camera():
    c = bpy.data.cameras.new("Journey")
    c.sensor_width, c.sensor_fit, c.clip_start, c.dof.use_dof, c.dof.aperture_blades = 36, "AUTO", 0.01, True, 9
    o = bpy.data.objects.new("Journey", c)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def openness(k):
    for o in bpy.data.objects:
        if o.name.startswith("Disc") and "n" in o:
            n = o["n"]
            o["z0"] = o.get("z0", o.location.z)
            o.location.z = o["z0"] + GAP * sum(min(max(k - (4 - j), 0), 1) for j in range(1, n))


def offs(k):
    return [[0, 0, 0]] + [[0, 0, round(GAP * sum(min(max(k - (4 - j), 0), 1) for j in range(1, n)), 5)] for n in range(1, 6)] + [[0, 0, 0]] * 2


def rays(sc, dg, v, w, h, nx=13, ny=8):
    R = np.array(rot(v[3], v[4]).to_matrix())
    f = v[5] / 36 * max(w, h)
    P = []
    for i in range(nx):
        for j in range(ny):
            q = np.array([((i + 0.5) / nx - 0.5) * w / f, ((j + 0.5) / ny - 0.5) * h / f, -1.0])
            d = R @ q
            hit, loc, *_ = sc.ray_cast(dg, Vector(v[:3]) + Vector(d) * 0.03, Vector(d))
            P.append(loc if hit else Vector(v[:3]) + Vector(d) * 9.0)
    return np.array(P)


def proj(P, v, w, h):
    R = np.array(rot(v[3], v[4]).to_matrix())
    f = v[5] / 36 * max(w, h)
    q = (P - np.array(v[:3])) @ R
    z = -q[:, 2]
    ok = z > 0.02
    return np.stack([f * q[:, 0] / np.where(ok, z, 1), f * q[:, 1] / np.where(ok, z, 1)], 1), ok


def scripts():
    return hashlib.sha1(
        b"".join(open(f"{HERE}/{f}", "rb").read() for f in ("room.py", "place.py", "stills.py", "stonelab_kit.py") if os.path.exists(f"{HERE}/{f}"))
    ).hexdigest()[:12]


def scene():
    """Which version of the scripts the two scene files were built from."""
    return open(PLACE + "/made.txt").read().strip() if os.path.exists(PLACE + "/made.txt") else ""


def enter(part):
    """Leaves the old scene before the new one is read: two clinics at once need more memory than most machines have."""
    if scene() and scene() != scripts():
        print("NOTE: the scripts have changed since the scenes were saved. Run place.py -- --save scenes, or this shows the old clinic", flush=True)
    bpy.ops.wm.read_homefile(use_empty=True)
    bpy.ops.wm.open_mainfile(filepath=f"{PLACE}/{part}.blend")


def choose(k, part, keys, par, cover):
    """Greedy: go as far along the road as the browser can bridge, then ask for another picture."""
    w, h = SIZE[k]
    S = 1600 / 1600 if k == "d" else 1280 / 1600
    out = []
    if keys:
        pts = sample(keys)
        enter(part)
        sc = bpy.context.scene
        dg = bpy.context.evaluated_depsgraph_get()
        for o in bpy.data.objects:  # leaves outside, and things the camera never sees, do not decide anything
            if o.name.startswith(("Outside", "Garden shrub")) or not o.visible_camera:
                o.hide_viewport = True
        dg = bpy.context.evaluated_depsgraph_get()
        i = 0
        chosen = [0]
        stops = [j for j, p in enumerate(pts) if p["name"]]
        P = rays(sc, dg, pts[0]["v"], w, h)
        a0, _ = proj(P, pts[0]["v"], w, h)
        j = 1
        while j < len(pts):
            b, ok = proj(P, pts[j]["v"], w, h)
            d = (b - a0)[ok]
            med = np.median(d, 0)
            res = np.percentile(np.linalg.norm(d - med, axis=1), 90) if ok.mean() > 0.5 else 1e9
            opened = abs(pts[j]["open"] - pts[i]["open"])
            far = res > par * S or np.linalg.norm(med) > cover * w or opened > 1.01 or abs(pts[j]["v"][8] - pts[i]["v"][8]) > 0.30
            if far and j - 1 > i:
                i = j - 1
            elif j in stops:
                i = j
                j += 1
            else:
                j += 1
                continue
            if chosen[-1] != i:
                chosen.append(i)
            P = rays(sc, dg, pts[i]["v"], w, h)
            a0, _ = proj(P, pts[i]["v"], w, h)
            j = max(j, i + 1)
        if chosen[-1] != len(pts) - 1:
            chosen.append(len(pts) - 1)
        for i in chosen:
            out.append(dict(part=part, name=pts[i]["name"], open=round(pts[i]["open"], 3), v=[round(float(x), 5) for x in pts[i]["v"]]))
        print(part, len(pts), "steps,", len(chosen), "pictures", flush=True)
    return out


def plan(k, par, cover, keep=False, over=1):
    out = []
    for part, keys in zip(("day", "night"), road(k)):
        out += choose(k, part, keys, par, cover)
    old = json.load(open(f"{OUT}/plan_{k}.json")) if keep and os.path.exists(f"{OUT}/plan_{k}.json") else []
    nxt = max([q["n"] for q in old] + [-1]) + 1  # a place on the road that has not moved keeps its number, so its finished picture stays good
    for q in out:
        q["name"] = q["name"].strip(".")
        q.update({"alive": ALIVE[q["name"]]} if k == "d" and q["name"] in ALIVE else {})
        hit = next(
            (
                o
                for o in old
                if o["part"] == q["part"] and abs(o["open"] - q["open"]) < 1e-3 and max(abs(x - y) for x, y in zip(o["v"], q["v"])) < 2e-4
            ),
            None,
        )
        q["n"] = hit["n"] if hit else nxt
        nxt += 0 if hit else 1
        q.update({"over": over} if over != 1 else {})
    print(sum(q["n"] <= max([o["n"] for o in old] + [-1]) for q in out), "kept", flush=True)
    os.makedirs(OUT, exist_ok=True)
    json.dump(out, open(f"{OUT}/plan_{k}.json", "w"), indent=0)
    print("PLAN", len(out), len(out), "to render", [(q["n"], q["name"]) for q in out if q["name"]], flush=True)


def settings(w, h, q):
    gpu()
    s = bpy.context.scene
    r, c = s.render, s.cycles
    r.engine = "CYCLES"
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, q["pct"]
    r.use_persistent_data = True
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = q["spp"], True, q["th"], min(q["spp"], q["least"])
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.denoising_input_passes, c.denoising_prefilter = "RGB_ALBEDO_NORMAL", "FAST" if q["fast"] else "ACCURATE"
    try:
        c.denoising_quality = "FAST" if q["fast"] else "HIGH"
    except Exception:
        pass
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = q["bounces"]
    c.transparent_max_bounces = 24
    c.blur_glossy = q["blur"]
    c.seed = 7
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = "PNG", "RGB", "16" if q["deep"] else "8"
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    return s


def gpu():
    """Use the graphics card when there is one: Metal on a Mac, OptiX, CUDA or HIP elsewhere."""
    try:
        p = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("METAL", "OPTIX", "CUDA", "HIP"):
            try:
                p.compute_device_type = kind
            except TypeError:
                continue
            p.get_devices()
            found = [d for d in p.devices if d.type == kind]
            if found:
                for d in p.devices:
                    d.use = d.type == kind
                bpy.context.scene.cycles.device = "GPU"
                print("GPU", kind, flush=True)
                return
    except Exception as e:
        print("CPU,", e, flush=True)


def names(plan, only):
    if not only or only == "stops":
        return {q["n"] for q in plan if q["name"]} if only else None
    want = set(only.split(","))
    lost = want - {str(q["n"]) for q in plan} - {q["name"] for q in plan}
    print("NOT IN THE PLAN:", *lost, flush=True) if lost else None
    return {q["n"] for q in plan if str(q["n"]) in want or q["name"] in want}


def stir(what):
    """Puts the flames or the leaves in their second place, and returns what is needed to put them back."""
    rn = random.Random(5)
    old = []

    def keep(thing, name, new):
        v = getattr(thing, name)
        old.append((thing, name, v.copy() if hasattr(v, "copy") else v))
        setattr(thing, name, new)

    for o in list(bpy.data.objects):
        if what == "flame" and o.name.startswith("Flame"):
            if o.type == "LIGHT":
                keep(o.data, "energy", o.data.energy * rn.uniform(0.50, 0.66))
            else:
                keep(o, "scale", Vector((o.scale.x * 1.12, o.scale.y * 0.92, o.scale.z * 0.80)))
                keep(o, "rotation_euler", Euler((rn.uniform(-0.10, 0.10), rn.uniform(-0.14, 0.14), 0)))
        elif what == "leaf" and o.name.startswith("Garden shrub"):
            keep(o, "rotation_euler", Euler((-rn.uniform(0.007, 0.015), rn.uniform(0, 0.006), 0)))
        elif what == "leaf" and o.name.startswith(("Outside", "Leaf", "Twig")) and not o.visible_camera:
            m = o.matrix_world.copy()
            h = min(max(m.translation.z, 0.2), 3) / 2
            w = 0.040 * h * (0.65 + 0.35 * math.sin(m.translation.x * 2.1 + m.translation.y * 1.3))
            a = Euler([rn.gauss(0, 0.10) for _ in range(3)]).to_matrix().to_4x4() if o.name.startswith(("Outside", "Leaf")) else Matrix()
            keep(o, "matrix_world", Matrix.Translation(Vector((0.10, 1, -0.22)) * w) @ m @ a)
    bpy.context.view_layer.update()
    return old


def settle(old):
    for thing, name, v in old:
        setattr(thing, name, v)
    bpy.context.view_layer.update()


def render(k, out, q0, only, second=False, again=False):
    plan = json.load(open(f"{OUT}/plan_{k}.json"))
    over = plan[0].get("over", 1)
    w, h = round(SIZE[k][0] * over), round(SIZE[k][1] * over)
    os.makedirs(out, exist_ok=True)
    only = names(plan, only)
    T = []
    log = f"{out}/made.json"
    made = json.load(open(log)) if os.path.exists(log) else {}
    path = lambda q, b: f"{out}/{k}_{q['n']:03d}{b}.png"
    card = lambda q: [q["part"], q["open"], q["v"], over, scene()]

    def there(q, b):
        """A picture counts as finished only if it was made from this very place, in this very scene, and at least this well."""
        m = made.get(os.path.basename(path(q, b)))
        return not again and os.path.exists(path(q, b)) and (m is None or (m["card"] == card(q) and m["pct"] >= q0["pct"] and m["spp"] >= q0["spp"]))

    for part in ("day", "night"):
        mine = [q for q in plan if q["part"] == part and (only is None or q["n"] in only)]
        todo = [(q, b) for q in mine for b in ("", "_b") if (not b or (second and q.get("alive"))) and not there(q, b)]
        if not todo:
            continue
        enter(part)
        s = settings(w, h, q0)
        cm = camera()
        print(part, len(todo), "to render", flush=True)
        if q0["light"]:
            real_light()
        for q, b in todo:
            t = time.time()
            openness(q["open"])
            put(cm, q["v"], over)
            old = stir(q["alive"]) if b else []
            s.render.filepath = f"{out}/part_{k}.png"
            bpy.ops.render.render(write_still=True)
            settle(old)
            os.replace(f"{out}/part_{k}.png", path(q, b))
            made[os.path.basename(path(q, b))] = dict(card=card(q), pct=q0["pct"], spp=q0["spp"])
            json.dump(made, open(log + ".part", "w"))
            os.replace(log + ".part", log)
            T.append(time.time() - t)
            print(
                f"DONE {k} {q['n']}{b} {q['name']} {T[-1]:.0f}s {resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / (1e9 if sys.platform == 'darwin' else 1e6):.1f}GB",
                flush=True,
            )
    return T


def twin(k, out, q0):
    """The first screen again, after dark, from the same tripod: the carousel on phones goes from one to the other and only the light changes."""
    v = list(next(p["v"] for p in road(k)[0] if p["name"] == "hero"))
    v[7], v[8] = 3.2, 0.0
    enter("night")
    s = settings(*SIZE[k], q0)
    put(camera(), v)
    os.makedirs(out, exist_ok=True)
    col = bpy.data.collections.new("Not the ceiling")
    [
        col.objects.link(o) for o in bpy.data.objects if o.name.startswith("Ceiling")
    ]  # the light behind the arch draws a bright stripe under the ceiling, just where the words stand
    for c in col.collection_objects:
        c.light_linking.link_state = "EXCLUDE"
    for o in bpy.data.objects:
        if o.name.startswith("Halo"):
            o.light_linking.receiver_collection = col
    s.render.filepath = f"{out}/{k}_hero_night.png"
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print(f"DONE {k} hero after dark {time.time() - t:.0f}s", flush=True)


def real_light():
    """Water and the lens bend real light instead of a plain shadow. Clean enough for a final render only."""
    for m in bpy.data.materials:
        if m.use_nodes and (m.name.startswith("Lens glass") or m.name == "Water"):
            for n in m.node_tree.nodes:
                if n.type == "MIX_SHADER":
                    [m.node_tree.links.remove(l) for l in list(n.inputs[0].links)]
                    n.inputs[0].default_value = 0
    for o in bpy.data.objects:
        n = o.name.split(".")[0]
        if n in ("Lens", "Water"):
            o.cycles.is_caustics_caster = True
        elif n in ("Bowl", "Drum", "sheet", "pillow", "Floor", "Counter top"):
            o.cycles.is_caustics_receiver = True
        elif o.type == "LIGHT" and o.name.startswith(("Late sun", "Flame light")):
            o.data.cycles.is_caustics_light = True


def depth_material():
    m = bpy.data.materials.new("Depth")
    m.use_nodes = True
    m.cycles.emission_sampling = "NONE"
    t = m.node_tree
    t.nodes.clear()
    new = lambda n: t.nodes.new("ShaderNode" + n)
    cam, oi, cb, e, o = new("CameraData"), new("ObjectInfo"), new("CombineColor"), new("Emission"), new("OutputMaterial")
    t.links.new(cam.outputs["View Z Depth"], cb.inputs[0])
    t.links.new(oi.outputs["Object Index"], cb.inputs[1])
    t.links.new(cb.outputs[0], e.inputs[0])
    t.links.new(e.outputs[0], o.inputs[0])
    return m


def fresh(k, q):
    """Is there a depth picture, and does it belong to this place in this scene?"""
    p = f"{OUT}/z/{k}_{q['n']:03d}.npz"
    if not os.path.exists(p):
        return False
    with np.load(p) as Z:
        return "v" not in Z.files or (np.allclose(Z["v"], q["v"] + [q["open"], q.get("over", 1)], atol=1e-4) and str(Z["s"]) == scene())


def depth(k, only):
    """One sample a pixel, no light: how far away everything is, and which moving stone it belongs to."""
    plan = json.load(open(f"{OUT}/plan_{k}.json"))
    w, h = SIZE[k]
    os.makedirs(OUT + "/z", exist_ok=True)
    only = names(plan, only)
    tmp = os.path.join(bpy.app.tempdir or "/tmp", f"journey_{k}_{os.getpid()}.exr")
    for part in ("day", "night"):
        todo = [q for q in plan if q["part"] == part and (only is None or q["n"] in only) and not fresh(k, q)]
        if not todo:
            continue
        enter(part)
        s = settings(w, h, dict(QUALITY["look"], pct=100, spp=1))
        c, i, vl = s.cycles, s.render.image_settings, s.view_layers[0]
        cm = camera()
        c.use_denoising, c.use_adaptive_sampling, c.max_bounces, c.filter_width, c.sample_clamp_direct, c.sample_clamp_indirect = (
            False,
            False,
            0,
            0.01,
            0,
            0,
        )
        vl.material_override = depth_material()
        s.world = bpy.data.worlds.new("Nothing")
        s.world.color = (0, 0, 0)  # or the sky counts as five centimetres away
        for o in [o for o in bpy.data.objects if o.type == "LIGHT"]:
            bpy.data.objects.remove(o)
        for o in bpy.data.objects:  # 1 to 5 are the stones; 6 is water, which the browser ripples
            if o.name.startswith("Water"):
                o.pass_index = 6
        i.file_format, i.color_mode, i.color_depth, i.exr_codec = "OPEN_EXR", "RGB", "32", "NONE"
        for q in todo:
            t = time.time()
            openness(q["open"])
            put(cm, q["v"], q.get("over", 1))
            cm.data.dof.use_dof = False
            s.render.filepath = tmp
            bpy.ops.render.render(write_still=True)
            im = bpy.data.images.load(tmp)
            a = np.empty(w * h * 4, "float32")
            im.pixels.foreach_get(a)
            bpy.data.images.remove(im)
            a = a.reshape(h, w, 4)[::-1]
            z = a[..., 0].copy()
            z[(z < 0.01) | ~np.isfinite(z)] = 60
            np.savez_compressed(
                f"{OUT}/z/{k}_{q['n']:03d}.npz",
                z=z,
                i=np.round(a[..., 1]).astype("uint8"),
                v=np.array(q["v"] + [q["open"], q.get("over", 1)]),
                s=scene(),
            )
            print(f"DEPTH {k} {q['n']} {z.min():.2f}..{z.max():.1f} {time.time() - t:.1f}s", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("do", choices=("plan", "render", "depth", "time", "twin"))
    ap.add_argument("k", choices=("d", "m"))
    ap.add_argument("--quality", default="draft", choices=tuple(QUALITY))
    ap.add_argument(
        "--par", type=float, default=0, help="how far near and far things may slide apart between two pictures, in pixels of a 1600 px picture"
    )
    ap.add_argument("--cover", type=float, default=0, help="how much of the picture's width it may move in one go")
    ap.add_argument("--out", default="")
    ap.add_argument("--pct", type=int, default=0)
    ap.add_argument("--spp", type=int, default=0)
    ap.add_argument("--th", type=float, default=0)
    ap.add_argument("--only", default="")
    ap.add_argument("--fast", action="store_true")
    ap.add_argument("--again", action="store_true", help="also what is already there")
    ap.add_argument("--alive", action="store_true", help="also the second picture of the stops that live; a final render always makes them")
    ap.add_argument("--keep", action="store_true", help="a place that has not moved keeps its number and its picture")
    a = ap.parse_args(A)
    q = dict(QUALITY[a.quality])
    q.update({n: getattr(a, n) for n in ("pct", "spp", "th") if getattr(a, n)})
    q["fast"] = q["fast"] or a.fast
    final = a.quality == "final"
    out = os.path.abspath(a.out or OUT + "/" + ("look" if a.quality == "look" else a.k))
    if a.do == "plan":
        plan(a.k, a.par or (100 if final else 185), a.cover or (0.24 if final else 0.36 if a.k == "d" else 0.42), a.keep, OVER if final else 1)
    if a.do == "depth":
        depth(a.k, a.only)
    if a.do == "render":
        render(a.k, out, q, a.only, a.alive or final, a.again)
    if a.do == "twin":
        twin(a.k, out, q)
    if a.do == "time":
        p = json.load(open(f"{OUT}/plan_{a.k}.json"))
        pick = [str(x["n"]) for x in p if x["name"] in ("trays-2", "tray-5", "core-open", "bowl")]
        T = render(a.k, OUT + "/time", q, ",".join(pick), again=True)
        n = len(p)
        m = sum(T) / max(len(T), 1)
        print(f"TIME {m:.0f} s a picture, {n} pictures in the plan: about {m * n / 3600:.1f} hours", flush=True)


if __name__ == "__main__":
    main()
