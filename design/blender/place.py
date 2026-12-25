"""The whole clinic as one place, for the journey down the landing page: the treatment room, a stone counter under the window with the nine treatments,
the five stones of the core, a wall with frames and a shelf, the door, and the street outside after dark. Metres.
Everything the camera passes stands where it stands: there is no cut and no second set.
Blender -b -P place.py -- --save scenes              writes scenes/day.blend and scenes/night.blend: open them and look round
DETAIL=draft Blender -b -P place.py -- --save scenes  the same without the fuzz of the towels, for a machine with little memory"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ARGS = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
sys.argv = ["room"]
import json
import stills as S
from stills import *
import room as RM

RM.LAMP_ROT = (math.radians(-38), math.radians(-9), 0)
FONT = next((p for p in (HERE + "/fonts/Belleza.ttf", os.path.normpath(HERE + "/../assets/fonts/Belleza.ttf")) if os.path.exists(p)), None)
S.stage = S.shot = lambda *a, **k: None
FINAL = os.environ.get("DETAIL", "final") == "final"
CNT = dict(x0=-4.66, x1=-4.14, y0=-2.62, y1=1.42, z=0.90)
TRAY_X = -4.40
ORDER = ["facials", "skin", "spa", "massage", "laser", "lashes", "brows", "pedicure", "full"]
DEPTH = dict(facials=2, skin=3, spa=5, massage=5, laser=4, lashes=1, brows=1, pedicure=1, full=0)
TRAY_Y = [-2.36 + i * 0.44 for i in range(9)]
PL = 0.020
CORE = (-3.15, 2.25, 0.92)
CR, CH = 0.085, 0.054
GAP = 0.050
GAL = 4.30
FRAME = (-0.34, 1.56, 0.64, 0.80)
SMALL = [(-2.05 - c * 0.40, 1.78 - r * 0.46, 0.28, 0.35) for r in range(2) for c in range(3)]
SHELF = dict(y0=-4.86, y1=-3.36, z=1.10)
DOOR = (-0.16, 1.30, 2.45)
OUT = -6.92


# where the words are tied to: read by the browser, in metres
def anchors():
    a = {f"tray-{n}": [TRAY_X + 0.16, y, CNT["z"] + PL] for n, y in zip(ORDER, TRAY_Y)}
    a.update({f"level-{d}": [CORE[0], CORE[1], CORE[2] + CH * (5 - d + 0.5)] for d in range(1, 6)})
    a.update({f"product-{n}": [GAL - 0.262, SHELF["y1"] - 0.22 - (n - 1) * 0.265, SHELF["z"] - 0.012] for n in range(1, 6)})
    y, z, w, h = FRAME
    a["frame"] = [
        [GAL - 0.012, y + w / 2, z + h / 2],
        [GAL - 0.012, y - w / 2, z + h / 2],
        [GAL - 0.012, y - w / 2, z - h / 2],
        [GAL - 0.012, y + w / 2, z - h / 2],
    ]
    for i, (y, z, w, h) in enumerate(SMALL):
        a[f"small-{i + 1}"] = [
            [GAL - 0.012, y + w / 2, z + h / 2],
            [GAL - 0.012, y - w / 2, z + h / 2],
            [GAL - 0.012, y - w / 2, z - h / 2],
            [GAL - 0.012, y + w / 2, z - h / 2],
        ]
    return a


def tray(fn, loc, turn=90, k=1.0, slab=None):
    a = set(bpy.data.objects)
    fn()
    [bpy.data.objects.remove(o) for o in [o for o in bpy.data.objects if o not in a and o.type in ("LIGHT", "CAMERA")]]
    e = LINK(bpy.data.objects.new("Tray", None))
    e.location, e.rotation_euler, e.scale = loc, (0, 0, math.radians(turn)), (k, k, k)
    new = [o for o in bpy.data.objects if o not in a and o != e]
    for o in new:
        if o.parent is None:
            o.parent = e
    bpy.context.view_layer.update()
    for o in new:  # these sets were made for a bigger table: a drop beyond the edge of its slab goes
        if o.type == "MESH" and max(o.dimensions) < 0.034 and slab:
            c = sum((o.matrix_world @ Vector(q) for q in o.bound_box), Vector()) / 8
            if c.z < CNT["z"] + PL + 0.012 and (abs(c.x - TRAY_X) > slab[0] / 2 - 0.010 or abs(c.y - loc[1]) > slab[1] / 2 - 0.010):
                bpy.data.objects.remove(o)
                continue
        if o.name.startswith(("File", "Grit")):
            o.matrix_world = mathutils.Matrix.Translation((0, 0, 0.0002 - PL)) @ o.matrix_world  # it lies on the counter, in front of its slab
        if FINAL:
            continue
        for m in list(o.modifiers):  # a draft leaves the fuzz of the towels out: from a metre and a half the weave alone is plenty
            if m.type == "SUBSURF":
                m.levels = m.render_levels = 0
            elif m.type == "DISPLACE":
                o.modifiers.remove(m)
    return e


def laser_set():
    """The handpiece as in its own still. There the cord runs out of the picture; here its end would show, so it goes back under the towel."""
    t_laser()
    old = [o for o in bpy.data.objects if o.name.startswith("Cable")][-1]
    mat = old.data.materials[0]
    bpy.data.objects.remove(old)
    tube(
        "Cable",
        mat,
        [
            (0.0772, -0.0282, 0.0330),
            (0.1020, -0.0450, 0.0170),
            (0.1290, -0.0520, 0.0040),
            (0.1560, -0.0330, 0.0038),
            (0.1640, 0.0200, 0.0038),
            (0.1560, 0.0850, 0.0038),
            (0.1330, 0.1450, 0.0038),
            (0.1180, 0.2100, 0.0060),
        ],
        0.0036,
    )


def counter():
    old = set(bpy.data.objects)
    c = CNT
    pt = bpy.data.materials.get("Fluted oak, painted") or m_paint("Fluted oak, painted", "EFF0EA", 0.40)
    L = c["y1"] - c["y0"]
    m = (c["y0"] + c["y1"]) / 2
    top = limestone("Counter stone", "F0F0E9", 0.30)
    box("Counter body", (c["x1"] - c["x0"] - 0.06, L - 0.02, 0.78), ((c["x0"] + c["x1"]) / 2 - 0.01, m, 0.465), pt, bevel=0.004)
    f = flutes(pt, -L / 2 + 0.01, L / 2 - 0.01, 0, 0.08, 0.853)
    f.name = "Counter flutes"
    f.rotation_euler = (0, 0, math.radians(90))
    f.location = (c["x1"] - 0.035, m, 0)
    box("Counter kick", (0.36, L - 0.10, 0.08), ((c["x0"] + c["x1"]) / 2 - 0.02, m, 0.04), m_paint("Kick 2", "20211E", 0.7), bevel=0.002)
    box("Counter top", (c["x1"] - c["x0"] + 0.03, L + 0.04, 0.042), ((c["x0"] + c["x1"]) / 2 + 0.012, m, c["z"] - 0.021), top, bevel=0.0035, seg=5)
    fns = dict(
        facials=t_facial,
        skin=t_skin,
        spa=t_spa,
        massage=t_massage,
        laser=laser_set,
        lashes=t_lash,
        brows=t_brow,
        pedicure=t_pedicure,
        full=lambda: S.order(1),
    )
    size = dict(lashes=1.75, brows=1.55, skin=1.25, laser=1.0, pedicure=0.92, massage=0.86, facials=1.12, spa=1.05, full=1.0)
    mid = dict(lashes=0.05, brows=0.05, pedicure=0.13, full=0.08, massage=0.11, facials=0.12, spa=0.10)
    for n, y in zip(ORDER, TRAY_Y):
        d = DEPTH[n]
        w, dp = 0.385, 0.30
        if d:
            box(
                "Plate " + n,
                (dp, w, PL),
                (TRAY_X, y, c["z"] + PL / 2),
                m_stone("Plate " + n, flat=True, w=0.50, h=1.1, rough=0.09, **STONE[6 - d]),
                bevel=0.0022,
                seg=4,
            )
        else:
            [
                box(
                    f"Plate {n} {q}",
                    (dp - 0.003 * q, w - 0.003 * q, PL / 5 - 0.0002),
                    (TRAY_X, y, c["z"] + PL / 5 * (q - 0.5)),
                    m_stone(f"Leaf {q}", flat=True, w=0.50, h=1.1, rough=0.09, **STONE[q]),
                    bevel=0.0006,
                )
                for q in range(1, 6)
            ]
        tray(fns[n], (TRAY_X + mid.get(n, 0.08) * size[n], y, c["z"] + PL), 90, size[n], (dp, w))
    return [o for o in bpy.data.objects if o not in old]


def core(open_=0.0):
    x, y, z = CORE
    lathe(
        "Core column", cylinder_profile(0.150, 0, z - 0.03, 0.002), m_stone("Column", cyl=0.15, w=0.75, h=1.6, rough=0.16, **STONE[5]), 220
    ).location = (x, y, 0)
    box("Core cap", (0.34, 0.34, 0.030), (x, y, z - 0.015), limestone("Core slab", "F0F0E9", 0.30), bevel=0.003)
    out = []
    for n in range(1, 6):
        o = put(
            lathe("Disc", cylinder_profile(CR, 0, CH - 0.0006, 0.0018), m_stone(f"Disc {n}", cyl=CR, w=0.46, h=0.62, rough=0.05, **STONE[n]), 260),
            (x, y, z + (n - 1) * CH + 0.0003),
            (0, 0, n * 1.3),
        )
        o.pass_index = n
        o["n"] = n
        out.append(o)  # 1 is the lowest and darkest
    lift(open_)
    return out


def lift(k):
    """k runs from 0 to 4: one more joint opens with every whole number, from the top."""
    for o in bpy.data.objects:
        if o.name.startswith("Disc") and "n" in o:
            n = o["n"]
            o.location.z = CORE[2] + (n - 1) * CH + 0.0003 + GAP * sum(min(max(k - (4 - j), 0), 1) for j in range(1, n))


def offsets(k):
    return [[0, 0, 0]] + [[0, 0, round(GAP * sum(min(max(k - (4 - j), 0), 1) for j in range(1, n)), 5)] for n in range(1, 6)] + [[0, 0, 0]] * 2


def frame(y, z, w, h, brass, board, t=0.014, d=0.026):
    for a, b, c2, e in ((y, z + h / 2 + t / 2, w + 2 * t, t), (y, z - h / 2 - t / 2, w + 2 * t, t)):
        box("Frame", (d, c2, e), (GAL - d / 2, a, b), brass, bevel=0.0016)
    for a in (y - w / 2 - t / 2, y + w / 2 + t / 2):
        box("Frame", (d, t, h), (GAL - d / 2, a, z), brass, bevel=0.0016)
    box("Board", (0.006, w, h), (GAL - 0.006, y, z), board, bevel=0.0004)


def green_wall():
    m = bpy.data.materials.get("Street wall") or m_plaster("Street wall", "XZ", "1E5243", 0.85, 3.0)
    g = m_plaster("Green wall", "YZ", "215A49", 0.75, 3.2)
    [o.data.materials.__setitem__(0, g) for o in bpy.data.objects if o.name.startswith("Right wall")]


def corner():
    x, y = -4.12, 2.82
    vp = [
        (0, 0),
        (0.120, 0),
        (0.135, 0.008),
        (0.170, 0.12),
        (0.182, 0.28),
        (0.165, 0.46),
        (0.118, 0.58),
        (0.082, 0.63),
        (0.076, 0.68),
        (0.084, 0.705),
        (0.078, 0.705),
        (0.070, 0.68),
        (0.076, 0.63),
        (0.112, 0.578),
        (0.158, 0.46),
        (0.174, 0.28),
        (0.162, 0.12),
        (0.128, 0.014),
        (0, 0.014),
    ]
    lathe("Corner vase", vp, m_plaster("Corner clay", "XZ", "E4E8DF", 0.9, 0.9), 160).location = (x, y, 0)
    eucalyptus((x, y, 0.40), 21, 1.95, m_leaf("Eucalyptus corner"), m_paint("Stem", "7A5A48", 0.6), seed=12, spread=0.62, leaf=0.085, z0=0.28)


def gallery():
    br = m_brass("Frame brass", rough=0.22)
    bd = m_paint("Board", "B9CCBE", 0.75)
    y, z, w, h = FRAME
    frame(y, z, w, h, br, bd)
    [frame(*q, br, bd, 0.009, 0.020) for q in SMALL]
    s = SHELF
    L = s["y1"] - s["y0"]
    m = (s["y0"] + s["y1"]) / 2
    box(
        "Shelf",
        (0.26, L, 0.046),
        (GAL - 0.13, m, s["z"] + 0.023),
        m_stone("Shelf stone", flat=False, w=0.62, h=1.5, rough=0.07, **STONE[4]),
        bevel=0.0025,
        seg=4,
    )
    box("Shelf edge", (0.004, L, 0.010), (GAL - 0.262, m, s["z"] + 0.004), br, bevel=0.001)
    for n in range(1, 6):
        yy = s["y1"] - 0.22 - (n - 1) * 0.265
        hh = (0.074, 0.056, 0.038, 0.022, 0.0)[5 - n]
        hh = (0.0, 0.022, 0.038, 0.056, 0.074)[5 - n]
        if hh:
            put(
                lathe(
                    "Plinth", cylinder_profile(0.046, 0, hh, 0.0012), m_stone(f"Plinth {n}", cyl=0.046, w=0.30, h=0.62, rough=0.18, **STONE[n]), 200
                ),
                (GAL - 0.125, yy, s["z"] + 0.046),
                (0, 0, math.pi),
            )
        a = set(bpy.data.objects)
        vessel2(n, (0, 0, 0))
        e = LINK(bpy.data.objects.new("Bottle", None))
        e.location, e.rotation_euler, e.scale = (GAL - 0.125, yy, s["z"] + 0.046 + hh + 0.0002), (0, 0, math.radians(-90)), (1.18,) * 3
        for o in [o for o in bpy.data.objects if o not in a and o != e and o.parent is None]:
            o.parent = e


def wall_with_door(name, mat, y, t):
    """A wall with an arched way through it."""
    cx, w, h = DOOR
    R = w / 2
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode, cu.extrude = "2D", "BOTH", t / 2
    x0, x1, z1 = X0 - 3.2, X1 + 3.2, H + 1.4
    path = (
        [(cx - R, -0.3)]
        + [(cx - R * math.cos(math.radians(a)), h - R + R * math.sin(math.radians(a))) for a in np.linspace(0, 180, 97)]
        + [(cx + R, -0.3)]
    )
    pts = [(x0, -0.3), (x0, z1), (x1, z1), (x1, -0.3)] + path[::-1]
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    [setattr(sp.points[i], "co", (*p, 0, 1)) for i, p in enumerate(pts)]
    sp.use_cyclic_u = True
    o = LINK(bpy.data.objects.new(name, cu))
    cu.materials.append(mat)
    o.rotation_euler = (math.radians(90), 0, 0)
    o.location = (0, y, 0)
    return o


def strip_arch(name, mat, y0, y1, off=0.0):
    cx, w, h = DOOR
    R = w / 2 + off
    path = (
        [(cx - R, 0)]
        + [(cx - R * math.cos(math.radians(a)), h - w / 2 + R * math.sin(math.radians(a))) for a in np.linspace(0, 180, 121)]
        + [(cx + R, 0)]
    )
    n = len(path)
    v = [(x, y, z) for y in (y0, y1) for x, z in path]
    return mesh(name, v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mat)


def door():
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith("Front wall")]
    wall_with_door("Rear wall inside", bpy.data.materials["Wall"], Y0 - 0.07, 0.14)
    g = m_plaster("Street wall", "XZ", "1E5243", 0.85, 3.0)
    wall_with_door("Rear wall outside", g, Y0 - 0.23, 0.17)
    br = m_brass("Jamb brass", rough=0.24)
    strip_arch("Jamb", br, Y0 + 0.006, OUT + 0.012, -0.0015)
    cx, w, h = DOOR
    R = w / 2 + 0.045
    pts = (
        [(cx - R, OUT - 0.020, 0.02)]
        + [(cx - R * math.cos(math.radians(a)), OUT - 0.020, h - w / 2 + R * math.sin(math.radians(a))) for a in np.linspace(0, 180, 120)]
        + [(cx + R, OUT - 0.020, 0.02)]
    )
    tube("Door line", br, pts, 0.009, smooth=False)
    pav = limestone("Paving", "7E8A80", 0.34)
    [
        box("Paving", (1.18, 0.88, 0.06), (-7.0 + i * 1.19, OUT - 0.44 - j * 0.89, -0.032 - 0.0015 * ((i * 7 + j * 3) % 3)), pav, bevel=0.004)
        for i in range(13)
        for j in range(9)
    ]
    box("Step", (1.9, 0.42, 0.05), (cx, OUT - 0.20, -0.004), limestone("Step", "D9DCD2", 0.3), bevel=0.004)
    cu = bpy.data.curves.new("Name", "FONT")
    cu.font = bpy.data.fonts.load(FONT, check_existing=True) if FONT else cu.font
    cu.body = "STONELABSKIN"
    cu.size, cu.extrude, cu.bevel_depth, cu.space_character, cu.align_x = 0.40, 0.010, 0.0012, 1.06, "RIGHT"
    o = LINK(bpy.data.objects.new("Name", cu))
    cu.materials.append(m_brass("Letter brass", rough=0.20))
    o.rotation_euler = (math.radians(90), 0, 0)
    o.location = (cx - 1.02, OUT - 0.034, 2.36)
    c3 = cu.copy()
    c3.extrude, c3.bevel_depth, c3.offset = 0.001, 0, -0.004
    c3.materials.clear()
    c3.materials.append(m_emit("Name glow", "FFD39A", 26))
    o2 = LINK(bpy.data.objects.new("Name glow", c3))
    o2.rotation_euler, o2.location, o2.visible_camera = o.rotation_euler, (cx - 1.02, OUT - 0.016, 2.36), False
    for sx, sd in ((1.05, 11), (-1.05, 23)):
        if sx < 0:
            continue
        x = cx + sx
        vp = [(0, 0), (0.165, 0), (0.180, 0.008), (0.205, 0.22), (0.215, 0.44), (0.212, 0.47), (0.196, 0.47), (0.196, 0.43), (0, 0.43)]
        lathe("Planter", vp, m_plaster("Planter clay", "XZ", "C9D6CB", 0.9, 0.9), 160).location = (x, OUT - 0.42, 0)
        eucalyptus((x, OUT - 0.42, 0.40), 15, 1.42, m_leaf("Eucalyptus out"), m_paint("Stem", "7A5A48", 0.6), seed=sd, spread=0.46, leaf=0.074)


def weld(things, name, at=(0, 0, 0)):
    """Hundreds of leaves become one thing for each material. Blender looks at every thing again before every picture: sixteen thousand of them cost twenty seconds each time."""
    groups, seen, out, dg = {}, {}, [], bpy.context.evaluated_depsgraph_get()
    for o in things:
        me = o.data if o.type == "MESH" else bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        groups.setdefault(me.materials[0], []).append((np.array(o.matrix_world), me))
    for mat, L in groups.items():
        V, C, T, U, n = [], [], [], [], 0
        for M, me in L:
            if me.name not in seen:
                v, c, t, u = (
                    np.empty(len(me.vertices) * 3, "f4"),
                    np.empty(len(me.loops), "i4"),
                    np.empty(len(me.polygons), "i4"),
                    np.zeros(len(me.loops) * 2, "f4"),
                )
                me.vertices.foreach_get("co", v)
                me.loops.foreach_get("vertex_index", c)
                me.polygons.foreach_get("loop_total", t)
                if me.uv_layers:
                    me.uv_layers[0].data.foreach_get("uv", u)
                seen[me.name] = (v.reshape(-1, 3), c, t, u)
            v, c, t, u = seen[me.name]
            V.append(v @ M[:3, :3].T + M[:3, 3] - np.array(at))
            C.append(c + n)
            T.append(t)
            U.append(u)
            n += len(v)
        V, C, T, U = [np.concatenate(q) for q in (V, C, T, U)]
        me = bpy.data.meshes.new(name)
        me.vertices.add(len(V))
        me.vertices.foreach_set("co", V.astype("f4").ravel())
        me.loops.add(len(C))
        me.loops.foreach_set("vertex_index", C.astype("i4"))
        me.polygons.add(len(T))
        me.polygons.foreach_set("loop_start", np.concatenate([[0], np.cumsum(T)[:-1]]).astype("i4"))
        me.polygons.foreach_set("use_smooth", np.ones(len(T), bool))
        me.update(calc_edges=True)
        me.uv_layers.new(name="UV").data.foreach_set("uv", U.astype("f4"))
        me.materials.append(mat)
        o = LINK(bpy.data.objects.new(name, me))
        o.location = at
        out.append(o)
    [bpy.data.objects.remove(o) for o in things]
    return out


def shrub(base, *a, **k):
    old = set(bpy.data.objects)
    eucalyptus(base, *a, **k)
    bpy.context.view_layer.update()
    return weld([o for o in bpy.data.objects if o not in old], "Garden shrub", base)


def m_foliage(name, dark, light_, through):
    """A leaf against the light: dark where it is turned away, glowing where the sun comes through."""
    g = Graph(name)
    rn = g.n("NewGeometry").outputs["Random Per Island"]
    uv = xyz(g, "UV")
    vein = g.ramp(g.math("ABSOLUTE", g.math("SUBTRACT", uv[0], 0.5)), [(0.0, 1.0), (0.03, 0.0)])
    col = g.mix(g.math("MULTIPLY", vein, 0.35), g.mix(rn, dark, light_), "B9C99A")
    b = P(g, Base_Color=col, Roughness=0.38, Specular_IOR_Level=0.45)
    t = g.n("BsdfTranslucent", Color=srgb(through))
    mx = g.n("MixShader", Fac=0.42)
    g.t.links.new(b.outputs[0], mx.inputs[1])
    g.t.links.new(t.outputs[0], mx.inputs[2])
    return g.done(mx)


def garden_plants():
    a = set(bpy.data.objects)
    st = m_paint("Garden stem", "4B3F31", 0.7)
    leaves = [
        m_foliage("Garden leaf", "2A5442", "4B7C5C", "7DB071"),
        m_foliage("Garden leaf 2", "386A50", "739F7B", "9BC78C"),
        m_foliage("Garden leaf 3", "22473A", "3C6C56", "639A66"),
    ]
    for i, (x, y, h, sd, lf, n) in enumerate(
        (
            (-7.3, -3.9, 2.5, 3, 0.13, 15),
            (-8.2, -2.7, 3.3, 9, 0.15, 19),
            (-7.0, -1.9, 1.7, 14, 0.11, 14),
            (-8.6, -1.0, 3.0, 21, 0.15, 19),
            (-7.4, 0.1, 2.2, 33, 0.12, 16),
            (-8.3, 1.1, 3.4, 40, 0.16, 19),
            (-7.1, 2.0, 1.9, 52, 0.12, 15),
            (-8.5, 3.0, 3.1, 61, 0.15, 18),
            (-7.6, 4.1, 2.6, 71, 0.14, 16),
            (-9.4, -4.8, 3.6, 77, 0.17, 18),
            (-9.6, 5.2, 3.6, 83, 0.17, 18),
        )
    ):
        shrub((x, y, -0.1), n, h, leaves[i % 3], st, seed=sd, spread=1.05, leaf=lf)
    for i in range(13):
        shrub(
            (-6.3 - (i * 7 % 5) * 0.55, -5.2 + i * 0.86, -0.55),
            15,
            1.35 + (i * 5 % 4) * 0.22,
            leaves[(i + 1) % 3],
            st,
            seed=100 + i,
            spread=0.95,
            leaf=0.085 + 0.012 * (i % 3),
        )
    box("Garden wall", (0.1, 22, 2.05), (-11.2, 0, 0.85), m_plaster("Garden wall", "YZ", "DDE3D8", 0.5, 3.0), bevel=0.002)
    box("Garden floor", (7, 22, 0.05), (-8.2, 0, -0.2), m_paint("Garden floor", "7F8C7A", 0.8), bevel=0.002)
    col = bpy.data.collections.new("Garden")
    for o in bpy.data.objects:
        if o not in a:
            o.visible_shadow = o.visible_diffuse = False
            col.objects.link(o)
        elif o.name.startswith("Outside"):
            o.visible_camera = False  # these only break up the sun
    return col


def garden_lights(col):
    l = bpy.data.lights.new("Garden sun", "SUN")
    l.energy, l.angle, l.color = 11.0, 0.03, srgb("FFF0D2")[:3]
    o = LINK(bpy.data.objects.new("Garden sun", l))
    aim_dir(o, SUN)
    o.light_linking.receiver_collection = col
    l = bpy.data.lights.new("Garden fill", "SUN")
    l.energy, l.angle, l.color = 1.9, 1.2, srgb("F2F6FF")[:3]
    o = LINK(bpy.data.objects.new("Garden fill", l))
    aim_dir(o, (-0.80, 0.1, -0.55))
    o.light_linking.receiver_collection = col
    o.visible_glossy = False


def garden():
    """What stands outside the window. Seen by the camera and by polished things only: the light in the room stays as it is."""
    garden_lights(garden_plants())
    w = bpy.context.scene.world
    g = w.node_tree
    bg = next(n for n in g.nodes if n.type == "BACKGROUND")
    out = next(n for n in g.nodes if n.type == "OUTPUT_WORLD")
    b2 = g.nodes.new("ShaderNodeBackground")
    b2.name = "Seen sky"
    b2.inputs[0].default_value, b2.inputs[1].default_value = srgb("EFF5F4"), 5.5
    lp, mx = g.nodes.new("ShaderNodeLightPath"), g.nodes.new("ShaderNodeMixShader")
    g.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0])
    g.links.new(bg.outputs[0], mx.inputs[1])
    g.links.new(b2.outputs[0], mx.inputs[2])
    g.links.new(mx.outputs[0], out.inputs[0])


def aim_dir(o, d):
    o.rotation_euler = Vector(d).to_track_quat("-Z", "Y").to_euler()


def core_light(k=1.0):
    """The last pane of the window falls on the core and on nothing else."""
    col = bpy.data.collections.new("Core set")
    [col.objects.link(o) for o in bpy.data.objects if o.name.startswith(("Disc", "Core c"))]
    o = area("Core key", (-4.55, 0.95, 2.05), (CORE[0], CORE[1], CORE[2] + 0.15), 0.34, 34 * k, "FFEBCF")
    o.light_linking.receiver_collection = col


def linked(name, things, out=False):
    """A list of things for one light: only these, or everything but these."""
    col = bpy.data.collections.new(name)
    [col.objects.link(o) for o in things]
    if out:
        [setattr(c.light_linking, "link_state", "EXCLUDE") for c in col.collection_objects]
    return col


SUN = (0.74, 0.42, -0.52)


def counter_sun(things, sun=13.0, sky=0.50):
    """Late sun on the counter and what lies on it, cut up by the window bar and by branches that only this sun knows about.
    The broad window light that fills the room is turned down there, so that the sun can draw."""
    a = set(bpy.data.objects)
    lf = m_paint("Sun leaf", "22382C", 0.8)
    rn = random.Random(4)
    d = Vector(SUN).normalized()
    for i in range(15):
        p = Vector((TRAY_X + rn.uniform(-0.10, 0.16), CNT["y0"] - 0.1 + i * 0.29 + rn.uniform(-0.08, 0.08), CNT["z"])) - d * rn.uniform(1.35, 2.1)
        q = rn.uniform(-1, 1)
        twig(
            tuple(p),
            tuple(p + Vector((rn.uniform(-0.2, 0.2), 0.42 * (1 if q > 0 else -1), rn.uniform(-0.24, 0.24)))),
            lf,
            lf,
            7,
            rn.uniform(0.075, 0.115),
            seed=30 + i,
        )
    branch = [o for o in bpy.data.objects if o not in a]
    for o in branch:
        o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
    bpy.data.objects["Late sun"].light_linking.blocker_collection = linked("Not in the room's sun", branch, True)
    w = bpy.data.objects["Window sky"]
    w.light_linking.receiver_collection = linked("Not under the broad light", things, True)
    flat = [o for o in things if o.name.startswith(("Counter", "Plate"))]
    for name, on, shine in (
        ("Counter sky", [o for o in things if o not in flat], True),
        ("Counter sky, matt", flat, False),
    ):  # polished stone shows the garden itself, not the lamp that stands in for the sky
        w2 = LINK(bpy.data.objects.new(name, w.data.copy()))
        w2.matrix_world = w.matrix_world.copy()
        w2.visible_camera, w2.visible_glossy = False, shine
        w2.data.energy = w.data.energy * sky
        w2.light_linking.receiver_collection = linked(name, on)
    l = bpy.data.lights.new("Counter sun", "SUN")
    l.energy, l.angle, l.color = sun, 0.016, srgb("FFE9C4")[:3]
    o = LINK(bpy.data.objects.new("Counter sun", l))
    aim_dir(o, SUN)
    o.light_linking.receiver_collection = linked("Counter set 2", things)


def strip_light(name, loc, out, along, length, wide, power, col, spread=180):
    """A line of light: loc is its middle, out the way it shines, along the way it runs."""
    l = bpy.data.lights.new(name, "AREA")
    l.shape, l.size, l.size_y, l.energy, l.color, l.spread = "RECTANGLE", length, wide, power, srgb(col)[:3], math.radians(spread)
    o = LINK(bpy.data.objects.new(name, l))
    z = -Vector(out).normalized()
    x = Vector(along).normalized()
    x = (x - z * x.dot(z)).normalized()
    y = z.cross(x)
    o.matrix_world = mathutils.Matrix.Translation(loc) @ mathutils.Matrix((x, y, z)).transposed().to_4x4()
    o.visible_camera = False
    return o


def panel(name, x, y, z, w, h, k, col="FFE3BC"):
    """A soft panel facing the green wall. Only shiny things see it: it draws a line of light down brass and glass, as a photographer's softbox does."""
    g = Graph(name)
    uv = xyz(g, "UV")
    e = lambda t, s: g.math("MULTIPLY", g.ramp(t, [(0.0, 0.0), (s, 1.0)]), g.ramp(t, [(1 - s, 1.0), (1.0, 0.0)]))
    f = g.math("MULTIPLY", e(uv[0], 0.35), e(uv[1], 0.25))
    front = g.math("SUBTRACT", 1.0, g.n("NewGeometry").outputs["Backfacing"])
    m = g.done(g.n("Emission", Color=srgb(col), Strength=g.math("MULTIPLY", g.math("MULTIPLY", f, front), k)))
    o = mesh(name, [(x, y - w / 2, z - h / 2), (x, y + w / 2, z - h / 2), (x, y + w / 2, z + h / 2), (x, y - w / 2, z + h / 2)], [(0, 1, 2, 3)], m)
    l = o.data.uv_layers.active or o.data.uv_layers.new(name="UV")
    [setattr(l.data[i], "uv", q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = o.visible_volume_scatter = False
    return o


def night_lights():
    """After dark: pools of light on the right-hand wall, a line of light under the shelf, light washing up the street wall."""
    n = bpy.context.scene.world.node_tree.nodes["Seen sky"]
    n.inputs[0].default_value, n.inputs[1].default_value = srgb("2B4A58"), 0.10
    bpy.data.lights["Garden sun"].energy = 0.05
    bpy.data.lights["Garden fill"].energy = 0.02
    [bpy.data.objects.remove(bpy.data.objects[q]) for q in ("Core key", "Counter sun", "Counter sky", "Counter sky, matt")]
    m = (SHELF["y0"] + SHELF["y1"]) / 2
    for y, z, p, w in ((FRAME[0], FRAME[1], 5.5, 0.16), (SMALL[1][0], 1.55, 5.5, 0.16), (m, 1.24, 6.0, 1.1)):
        strip_light("Wall wash", (GAL - 0.95, y, 3.12), (0.95, 0, z - 3.12), (0, 1, 0), w, 0.10, p, "FFD9AC", 80)
    strip_light("Shelf key", (GAL - 1.15, m, 2.55), (1.02, 0, 1.22 - 2.55), (0, 1, 0), 1.5, 0.22, 11, "FFE8CC", 75)
    strip_light("Shelf light", (GAL - 0.16, m, SHELF["z"] - 0.010), (0.35, 0, -1), (0, 1, 0), 1.44, 0.012, 2.6, "FFD3A0")
    cx, w, h = DOOR
    panel("Panel frames", 1.25, -1.25, 1.62, 5.6, 2.3, 2.4)
    panel("Panel shelf left", 2.55, -2.62, 1.45, 0.34, 1.1, 9.0)
    panel("Panel shelf right", 2.55, -5.62, 1.45, 0.34, 1.1, 9.0)
    strip_light("Up wash", (cx - 3.15, OUT - 0.20, 0.035), (0, 0.16, 1), (1, 0, 0), 4.4, 0.03, 24, "FFDDB4", 100)
    strip_light("Up wash", (cx + 3.0, OUT - 0.20, 0.035), (0, 0.16, 1), (1, 0, 0), 4.0, 0.03, 20, "FFDDB4", 100)
    area("Couch spot", (1.05, 1.15, 3.25), (0.95, 2.0, 0.8), 0.10, 11, "FFDDB4", 0.10, spread=46)
    area("Drum spot", (-0.62, 1.05, 3.25), (-0.32, 1.68, 0.5), 0.08, 5, "FFDDB4", 0.08, spread=30)
    area("Sign light", (cx - 2.3, OUT - 1.5, 4.0), (cx - 2.3, OUT, 2.4), 1.6, 8, "FFE6C6", 0.2, spread=70)
    area("Moon", (-3, OUT - 5.5, 6.5), (0, OUT, 0), 5.0, 95, "B9D2E6")
    area("Threshold", (cx, OUT + 0.15, h - 0.10), (cx, OUT - 0.5, 0), 0.5, 7, "FFDDB4", 0.2)


def whole(night=False, open_=0.0):
    build()
    light()
    c = counter()
    core(open_)
    core_light()
    gallery()
    corner()
    door()
    garden()
    counter_sun(c)
    if night or FINAL:
        green_wall()
    if night:
        evening()
        night_lights()


def bake():
    """Everything that is worked out from something else becomes plain shape, so the file opens in a second."""
    dg = bpy.context.evaluated_depsgraph_get()
    n = 0
    for o in [o for o in bpy.data.objects if o.type == "MESH" and o.modifiers]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        o.modifiers.clear()
        o.data = me
        n += 1
    print("baked", n, flush=True)


if __name__ == "__main__" and "--save" in ARGS:
    out = os.path.abspath(ARGS[ARGS.index("--save") + 1])
    os.makedirs(out, exist_ok=True)
    os.makedirs(HERE + "/jour", exist_ok=True)
    json.dump(anchors(), open(HERE + "/jour/anchors.json", "w"), indent=1)
    import hashlib

    here = os.path.dirname(os.path.abspath(__file__))
    mark = hashlib.sha1(
        b"".join(open(f"{here}/{f}", "rb").read() for f in ("room.py", "place.py", "stills.py", "stonelab_kit.py") if os.path.exists(f"{here}/{f}"))
    ).hexdigest()[:12]
    for part in ("day", "night"):
        t = time.time()
        reset()
        setup(1600, 900, 100, 12, 0.05)
        whole(part == "night")
        bake()
        keep_scene(f"{out}/{part}.blend")
        print(f"{part}: {len(bpy.data.objects)} things in {time.time() - t:.0f}s", flush=True)
    open(f"{out}/made.txt", "w").write(
        mark
    )  # journey.py compares this with the scripts, so that no picture is ever made from an old clinic without a word
