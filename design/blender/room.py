"""STONELABSKIN, the treatment room. Metres. Real cloth, one window, one lamp.
Blender -b -P room.py -- --shot hero --pct 50 --spp 64 --out out/hero.png
The shots: hero, evening, above, water, towels, throw, lamp, stone; hero_m, evening_m, above_m are upright, for phones.
"""

import sys, os, math, time, argparse, random

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
if "--" in sys.argv:
    sys.argv = [sys.argv[0]] + sys.argv[sys.argv.index("--") + 1 :]  # started from Blender itself: everything after -- is ours
import bpy, numpy as np, mathutils
from mathutils import Vector
from stonelab_kit import Graph, srgb, reset, mesh, lathe, link, aim, area, sun, fbm, box

TEX = HERE + "/tex/"
MESH = HERE + "/mesh/"
LAMP_ROT = (math.radians(30), math.radians(-13), 0)
CX = 1.22
BY = 2.03
TOP = 0.765
WALL = 3.40
X0, X1, Y0, H = -4.7, 4.3, -6.6, 3.35


def img(g, png, vec, data=False, ext="REPEAT", interp="Cubic"):
    n = g.n("TexImage")
    n.image = bpy.data.images.load(TEX + png, check_existing=True)
    n.extension, n.interpolation = ext, interp
    if data:
        n.image.colorspace_settings.name = "Non-Color"
    g.t.links.new(vec, n.inputs[0])
    return n


def xyz(g, space="Object"):
    s = g.n("SeparateXYZ")
    g.t.links.new(g.coords(space=space), s.inputs[0])
    return s.outputs


def comb(g, x, y, z=0.0):
    return g.n("CombineXYZ", X=x, Y=y, Z=z).outputs[0]


def P(g, **k):
    return g.n("BsdfPrincipled", **k)


# ------------------------------------------------------------------ surfaces
def m_plaster(name, axes="XZ", tint=None, bump=0.55, scale=3.6):
    g = Graph(name)
    o = xyz(g)
    u, v = o["XYZ".index(axes[0])], o["XYZ".index(axes[1])]
    vec = comb(g, g.math("DIVIDE", u, scale), g.math("DIVIDE", v, scale))
    c, h, r = img(g, "plaster_col.png", vec), img(g, "plaster_h.png", vec, True), img(g, "plaster_r.png", vec, True)
    big = g.noise(g.coords((0.9, 0.9, 0.9)), 1, 4, 0.55, 0.4)
    col = g.mix(1.0, c.outputs[0], g.ramp(big, [(0.25, "F1EFE8"), (0.75, "FFFFFF")]), "MULTIPLY")
    if tint:
        col = g.mix(1.0, col, tint, "MULTIPLY")
    n0 = g.bump(big, 0.22, 0.030)
    n1 = g.bump(h.outputs[0], bump, 0.0022, n0)
    return g.done(P(g, Base_Color=col, Roughness=g.math("ADD", 0.36, g.math("MULTIPLY", r.outputs[0], 0.42)), Specular_IOR_Level=0.38, Normal=n1))


def m_onyx(name="Onyx", cx=CX, w=1.024, h=2.72, glow=1.05, offs=(0, 0), cyl=None):
    g = Graph(name)
    o = xyz(g)
    if cyl:  # sides wrap round, the top is a flat cut through the same block
        u = g.math("ADD", g.math("MULTIPLY", g.math("ARCTAN2", o[1], o[0]), cyl / w), offs[0])
        v = g.math("ADD", g.math("DIVIDE", o[2], h), offs[1])
        geo = g.n("TexCoord")
        nz = g.n("SeparateXYZ")
        g.t.links.new(geo.outputs["Normal"], nz.inputs[0])
        flat = g.math("GREATER_THAN", nz.outputs[2], 0.7)
        u2, v2 = g.math("ADD", g.math("DIVIDE", o[0], w), 0.43), g.math("ADD", g.math("DIVIDE", o[1], h), 0.58)
        mixf = lambda a, b: g.math("ADD", g.math("MULTIPLY", a, g.math("SUBTRACT", 1.0, flat)), g.math("MULTIPLY", b, flat))
        u, v = mixf(u, u2), mixf(v, v2)
    else:
        a = g.math("ABSOLUTE", g.math("SUBTRACT", o[0], cx))
        u = g.math("DIVIDE", a, w)
        v = g.math("DIVIDE", o[2], h)
    vec = comb(g, u, v)
    c, t, r = img(g, "onyx_col.png", vec, ext="MIRROR"), img(g, "onyx_glow.png", vec, True, "MIRROR"), img(g, "onyx_rough.png", vec, True, "MIRROR")
    col = c.outputs[0]
    if not cyl:
        col = g.mix(g.math("LESS_THAN", a, 0.0011), col, "1A2A22")  # the joint between the two halves
    gam = g.n("Gamma", Color=col, Gamma=1.25)
    b = P(
        g,
        Base_Color=col,
        Roughness=g.math("ADD", 0.045, g.math("MULTIPLY", r.outputs[0], 0.30)),
        Specular_IOR_Level=0.55,
        Normal=g.bump(g.noise(g.coords((1, 1, 1)), 2.2, 2, 0.5), 0.02, 0.02),
    )
    if glow:
        b.inputs["Emission Strength"].default_value = 1
        em = g.n("VectorMath")
        em.operation = "SCALE"
        g.t.links.new(gam.outputs[0], em.inputs[0])
        g.t.links.new(g.math("MULTIPLY", t.outputs[0], glow), em.inputs["Scale"])
        g.t.links.new(em.outputs[0], b.inputs["Emission Color"])
    return g.done(b)


def m_terrazzo():
    g = Graph("Terrazzo")
    o = xyz(g)
    vec = comb(g, g.math("DIVIDE", o[0], 2.4), g.math("DIVIDE", o[1], 2.4))
    c, r = img(g, "terrazzo_col.png", vec), img(g, "terrazzo_r.png", vec, True)
    sm = g.noise(g.coords((1, 1, 1)), 1.7, 5, 0.62, 0.6)
    wear = g.noise(g.coords((1, 1, 1)), 14, 4, 0.6)
    ln = lambda a, off: g.math(
        "LESS_THAN", g.math("ABSOLUTE", g.math("SUBTRACT", g.math("FRACT", g.math("DIVIDE", g.math("ADD", a, off), 1.30)), 0.5)), 0.0019 / 1.30 * 0.75
    )
    strip = g.math("MAXIMUM", ln(o[0], 50.42), ln(o[1], 50.18))
    col = g.mix(1.0, c.outputs[0], g.ramp(sm, [(0.3, "E9E8E2"), (0.7, "FFFFFF")]), "MULTIPLY")
    col = g.mix(strip, col, "B08F55")
    ro = g.math("ADD", g.math("ADD", 0.085, g.math("MULTIPLY", r.outputs[0], 0.12)), g.math("MULTIPLY", g.math("MULTIPLY", sm, wear), 0.34))
    return g.done(
        P(
            g,
            Base_Color=col,
            Metallic=strip,
            Roughness=ro,
            Specular_IOR_Level=0.5,
            Normal=g.bump(g.noise(g.coords((1, 1, 1)), 1.1, 3, 0.5), 0.05, 0.02),
        )
    )


def m_paint(name, c, rough=0.42):
    g = Graph(name)
    p = g.coords()
    n = g.noise(p, 90, 4, 0.6)
    d = g.noise(g.coords((1, 1, 0.25)), 6, 5, 0.6)
    return g.done(
        P(
            g,
            Base_Color=g.mix(0.10, c, g.ramp(d, [(0.3, "9A9A92"), (0.7, "FFFFFF")]), "MULTIPLY"),
            Roughness=g.math("ADD", rough - 0.06, g.math("MULTIPLY", d, 0.14)),
            Normal=g.bump(n, 0.06, 0.002),
        )
    )


def m_linen(name, c="F6F4EE", crease=0.5):
    g = Graph(name)
    uv = g.coords(space="UV")
    w1 = g.n("TexWave", Scale=1)

    def th(axis):
        w = g.n("TexWave", Scale=330.0, Distortion=1.2, Detail=2, Detail_Scale=0.6)
        w.bands_direction = axis
        g.t.links.new(uv, w.inputs[0])
        return w.outputs[1]

    weave = g.math("MAXIMUM", th("X"), th("Y"))
    slub = g.noise(g.coords((1, 26, 1), "UV"), 7, 4, 0.6)
    slub2 = g.noise(g.coords((26, 1, 1), "UV"), 7, 4, 0.6)
    cr = g.noise(g.coords((1, 1, 1), "UV"), 9, 6, 0.62, 1.6)
    fine = g.noise(g.coords((1, 1, 1), "UV"), 34, 4, 0.6, 0.8)
    n1 = g.bump(cr, 0.30 * crease, 0.012)
    n2 = g.bump(fine, 0.16 * crease, 0.003, n1)
    n3 = g.bump(g.math("ADD", weave, g.math("ADD", slub, slub2)), 0.10, 0.0006, n2)
    b = P(
        g,
        Base_Color=g.mix(0.5, c, g.ramp(g.math("MULTIPLY", g.math("ADD", slub, slub2), 0.5), [(0.35, "D9D6CC"), (0.6, "FFFFFF")]), "MULTIPLY"),
        Roughness=0.86,
        Specular_IOR_Level=0.22,
        Normal=n3,
        Sheen_Weight=0.10,
        Sheen_Roughness=0.45,
    )
    tr = g.n("BsdfTranslucent", Color=srgb(c))
    mx = g.n("MixShader", Fac=0.12)
    g.t.links.new(b.outputs[0], mx.inputs[1])
    g.t.links.new(tr.outputs[0], mx.inputs[2])
    return g.done(mx)


def m_wool(name, c="0D4B3B", tip="2F8C71"):
    g = Graph(name)
    uv = g.coords(space="UV")
    v = g.n("TexVoronoi", Scale=210.0)
    g.t.links.new(uv, v.inputs[0])
    loop = v.outputs[0]
    big = g.noise(uv, 5, 5, 0.6, 0.5)
    fz = g.noise(uv, 420, 2, 0.7)
    w = g.n("TexWave", Scale=26.0, Distortion=0.6, Detail=2)
    w.bands_direction = "DIAGONAL"
    g.t.links.new(uv, w.inputs[0])
    h = g.math("SUBTRACT", g.math("ADD", g.math("MULTIPLY", fz, 0.4), g.math("MULTIPLY", w.outputs[1], 0.35)), loop)
    col = g.mix(g.ramp(loop, [(0.0, 0.0), (0.7, 0.55)]), g.mix(0.35, c, g.ramp(big, [(0.3, "9A9A9A"), (0.7, "FFFFFF")]), "MULTIPLY"), "04231B")
    b = P(g, Base_Color=col, Roughness=0.96, Specular_IOR_Level=0.12, Normal=g.bump(h, 0.55, 0.0035), Sheen_Weight=0.38, Sheen_Roughness=0.38)
    b.inputs["Sheen Tint"].default_value = srgb(tip)
    return g.done(b)


def m_terry(name, c="F7F6F1", gap="B9B6AA"):
    g = Graph(name)
    p = g.coords(space="UV")
    a = g.noise(p, 210, 3, 0.75)
    b2 = g.n("TexVoronoi", Scale=260.0)
    g.t.links.new(p, b2.inputs[0])
    h = g.math("ADD", g.math("MULTIPLY", a, 0.8), g.math("MULTIPLY", b2.outputs[0], 0.5))
    b = P(
        g,
        Base_Color=g.mix(g.ramp(h, [(0.32, 0.35), (0.70, 0.0)]), c, gap),
        Roughness=1.0,
        Specular_IOR_Level=0.10,
        Normal=g.bump(h, 0.9, 0.004),
        Sheen_Weight=0.22,
        Sheen_Roughness=0.6,
    )
    return g.done(b)


def m_brass(name="Brass", c="B8924F", rough=0.20):
    g = Graph(name)
    p = g.coords()
    s1 = g.noise(g.coords((1, 1, 60)), 30, 3, 0.7)
    sm = g.noise(p, 9, 6, 0.65, 1.0)
    pat = g.noise(p, 3.5, 5, 0.6)
    col = g.mix(g.ramp(sm, [(0.42, 0.0), (0.68, 0.55)]), c, "7D5C2A")
    return g.done(
        P(
            g,
            Base_Color=g.mix(0.18, col, g.ramp(pat, [(0.35, "D9B878"), (0.65, "8E6A34")])),
            Metallic=1.0,
            Roughness=g.math("ADD", rough - 0.05, g.math("MULTIPLY", sm, 0.30)),
            Normal=g.bump(s1, 0.05, 0.0006),
        )
    )


def m_basalt():
    g = Graph("Basalt")
    p = g.coords()
    n = g.noise(p, 42, 6, 0.68)
    v = g.n("TexVoronoi", Scale=150.0)
    g.t.links.new(p, v.inputs[0])
    pit = g.ramp(v.outputs[0], [(0.0, 1.0), (0.16, 0.0)])
    col = g.mix(g.math("MULTIPLY", pit, 0.5), g.ramp(n, [(0.3, "23272A"), (0.55, "34393A"), (0.75, "4A4F4E")]), "0E1011")
    return g.done(
        P(
            g,
            Base_Color=col,
            Roughness=g.math("ADD", 0.34, g.math("MULTIPLY", n, 0.30)),
            Specular_IOR_Level=0.45,
            Normal=g.bump(g.math("SUBTRACT", g.math("MULTIPLY", n, 0.5), pit), 0.22, 0.0015),
        )
    )


def m_glass(name="Glass", tint="F2FAF5", ior=1.5, rough=0.0):
    """Clear glass that lets light through as shadow, so nothing sits in a black pool."""
    g = Graph(name)
    a = g.n("BsdfGlass", Color=srgb(tint), Roughness=rough, IOR=ior)
    t = g.n("BsdfTransparent", Color=srgb(tint))
    lp = g.n("LightPath")
    f = g.math("MAXIMUM", lp.outputs["Is Shadow Ray"], lp.outputs["Is Diffuse Ray"])
    mx = g.n("MixShader", Fac=f)
    g.t.links.new(a.outputs[0], mx.inputs[1])
    g.t.links.new(t.outputs[0], mx.inputs[2])
    return g.done(mx)


def m_emit(name, c, k):
    g = Graph(name)
    e = g.n("Emission", Color=srgb(c), Strength=k)
    return g.done(e)


def m_leaf(name, c="7F9F8B", back="A9BFAE"):
    g = Graph(name)
    uv = xyz(g, "UV")
    a = g.math("ABSOLUTE", g.math("SUBTRACT", uv[0], 0.5))
    vein = g.ramp(a, [(0.0, 1.0), (0.018, 0.0)])
    sv = g.n("TexWave", Scale=7.0, Distortion=1.0, Detail=1)
    sv.bands_direction = "Y"
    g.t.links.new(comb(g, uv[0], g.math("SUBTRACT", uv[1], g.math("MULTIPLY", a, 0.8))), sv.inputs[0])
    oi = g.n("ObjectInfo")
    rn = oi.outputs["Random"]
    bl = g.noise(g.coords(), 40, 5, 0.65)
    col = g.mix(rn, c, "5F8470")
    col = g.mix(0.35, col, g.ramp(bl, [(0.3, "6A8C78"), (0.7, "C3D2C4")]))
    col = g.mix(g.math("MULTIPLY", vein, 0.5), col, "C9CFAE")
    b = P(
        g,
        Base_Color=col,
        Roughness=0.52,
        Specular_IOR_Level=0.35,
        Normal=g.bump(g.math("ADD", vein, g.math("MULTIPLY", sv.outputs[1], 0.25)), 0.25, 0.001),
    )
    t = g.n("BsdfTranslucent", Color=srgb("9DBB7E"))
    mx = g.n("MixShader", Fac=0.28)
    g.t.links.new(b.outputs[0], mx.inputs[1])
    g.t.links.new(t.outputs[0], mx.inputs[2])
    return g.done(mx)


# ------------------------------------------------------------------ geometry
def load(name, mat, loc=(0, 0, 0), sub=1, thick=0, keep=True):
    if not os.path.exists(MESH + name + ".npz"):
        print("missing", name)
        return None
    d = np.load(MESH + name + ".npz")
    v, f, uv = d["v"], d["f"], d["uv"]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], f.tolist())
    me.update()
    l = me.uv_layers.new(name="UV")
    idx = np.empty(len(me.loops), "int32")
    me.loops.foreach_get("vertex_index", idx)
    l.data.foreach_set("uv", uv[idx].ravel())
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = link(bpy.data.objects.new(name, me))
    o.location = loc
    me.materials.append(mat)
    if sub:
        m = o.modifiers.new("Sub", "SUBSURF")
        m.levels = m.render_levels = sub
    if thick:
        m = o.modifiers.new("Thick", "SOLIDIFY")
        m.thickness, m.offset = thick, 0
    return o


def tube(name, mat, pts, r, cyclic=False, res=12, smooth=True):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = r, 8, res
    sp = cu.splines.new("BEZIER" if smooth and len(pts) < 24 else "POLY")
    if sp.type == "POLY":
        sp.points.add(len(pts) - 1)
        [setattr(sp.points[i], "co", (*p, 1)) for i, p in enumerate(pts)]
    else:
        sp.bezier_points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            b = sp.bezier_points[i]
            b.co = p
            b.handle_left_type = b.handle_right_type = "AUTO"
    sp.use_cyclic_u = cyclic
    o = link(bpy.data.objects.new(name, cu))
    cu.materials.append(mat)
    return o


def rod(name, mat, a, b, r, bev=0.0015):
    a, b = Vector(a), Vector(b)
    L = (b - a).length
    o = lathe(name, [(0, 0), (r - bev, 0), (r, bev), (r, L - bev), (r - bev, L), (0, L)], mat, 48)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (b - a).to_track_quat("Z", "Y")
    o.location = a
    return o


def arch(name, mat, cx, y, w, h, t):
    R = w / 2
    sp = h - R
    pts = [(cx - R, 0)] + [(cx - R * math.cos(math.radians(a)), sp + R * math.sin(math.radians(a))) for a in np.linspace(0, 180, 181)] + [(cx + R, 0)]
    n = len(pts)
    v = [(x, y, z) for x, z in pts] + [(x, y + t, z) for x, z in pts]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + i + 1, i + 1) for i in range(n - 1)]
    o = mesh(name, v, f, mat, smooth=False)
    b = o.modifiers.new("Bevel", "BEVEL")
    b.width, b.segments, b.limit_method = 0.0022, 3, "ANGLE"
    return o


def flutes(mat, x0, x1, y, z0, z1, pitch=0.052, depth=0.022):
    n = round((x1 - x0) / pitch)
    p = (x1 - x0) / n
    X, Y = [], []
    for k in range(n):
        for a in np.linspace(0, 1, 15)[:-1]:
            u = (a - 0.5) * 2
            X.append(x0 + (k + a) * p)
            Y.append(y - depth * math.sqrt(max(0, 1 - (abs(u) / 0.94) ** 2.2)))
    X.append(x1)
    Y.append(y)
    m = len(X)
    v = [(X[i], Y[i], z) for z in (z0, z1) for i in range(m)]
    f = [(i, i + 1, m + i + 1, m + i) for i in range(m - 1)] + [tuple(range(m, 2 * m))[::1]]
    o = mesh("Flutes", v, f[:-1], mat)
    return o


def towel_roll(name, mat, loc, r=0.060, L=0.35, rot=0, seed=0, turns=3.6):
    """A rolled bath sheet: a thick strip wound on itself, a little loose, a little squashed, its last edge showing."""
    rnd = np.random.default_rng(seed)
    n, m = 560, 90
    t0 = r / turns * 0.80
    th = np.linspace(0.6, turns * 2 * math.pi, n)
    mid = 0.004 + (r - t0 / 2 - 0.004) * (th / th[-1]) ** 0.96 + 0.0010 * np.sin(th * 3.3 + seed) + 0.0008 * np.sin(th * 7.1)
    y = np.linspace(-L / 2, L / 2, m)
    e = np.clip((L / 2 - np.abs(y)) / 0.010, 0, 1) ** 0.5
    V = []
    for side in (1, -1):
        rr = mid[:, None] + side * t0 / 2 * (0.30 + 0.70 * e[None]) * (1 + 0.10 * np.sin(y[None] * 60 + th[:, None] * 2))
        ang = th[:, None] + 0.012 * np.sin(y[None] * 21 + seed)
        ys = y[None] + 0.0035 * np.sin(th[:, None] * 1.7 + seed) * np.sign(y[None]) * (1 - e[None]) + 0 * ang
        x, z = rr * np.cos(ang), rr * np.sin(ang)
        z = np.where(z < 0, z * (1 - 0.16 * np.clip(-z / r, 0, 1)), z)
        V.append(np.stack([x * 1.03, np.broadcast_to(ys, x.shape), z], -1))
    v = np.concatenate([V[0].reshape(-1, 3), V[1].reshape(-1, 3)])
    i = np.arange(n * m).reshape(n, m)
    q = lambda A: np.stack([A[:-1, :-1], A[:-1, 1:], A[1:, 1:], A[1:, :-1]], -1).reshape(-1, 4)
    f = [q(i), q(i + n * m)[:, ::-1]]
    for a, b in ((i[:, 0], i[:, 0] + n * m), (i[:, -1] + n * m, i[:, -1])):
        f.append(np.stack([a[:-1], a[1:], b[1:], b[:-1]], -1))
    for a, b in ((i[0] + n * m, i[0]), (i[-1], i[-1] + n * m)):
        f.append(np.stack([a[:-1], a[1:], b[1:], b[:-1]], -1))
    f = np.concatenate(f)
    s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(mid * np.cos(th)), np.diff(mid * np.sin(th))))])
    uv = np.concatenate([np.stack([np.repeat(s[:, None], m, 1), np.repeat(y[None], n, 0)], -1).reshape(-1, 2)] * 2)
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], f.tolist())
    me.update()
    l = me.uv_layers.new(name="UV")
    idx = np.empty(len(me.loops), "int32")
    me.loops.foreach_get("vertex_index", idx)
    l.data.foreach_set("uv", uv[idx].astype("float32").ravel())
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = link(bpy.data.objects.new(name, me))
    me.materials.append(mat)
    o.location, o.rotation_euler = loc, (0, 0, rot)
    tx = bpy.data.textures.get("Pile") or bpy.data.textures.new("Pile", "CLOUDS")
    tx.noise_scale, tx.noise_depth = 0.0045, 2
    d = o.modifiers.new("Pile", "DISPLACE")
    d.texture, d.strength, d.mid_level, d.texture_coords = tx, 0.0034, 0.5, "LOCAL"
    return o


def stone(mat, loc, r, sx=1, sy=0.8, sz=0.42, seed=0, rot=0, tilt=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=1)
    o = bpy.context.object
    rn = random.Random(seed)
    a, b, c = rn.uniform(0, 9), rn.uniform(0, 9), rn.uniform(0, 9)
    for v in o.data.vertices:
        x, y, z = v.co
        k = 1 + 0.055 * math.sin(x * 2.1 + a) * math.cos(y * 1.7 + b) + 0.035 * math.sin(y * 3.1 + z * 2 + c) + 0.018 * math.sin(x * 5 + z * 4 + b)
        e = 0.90
        v.co = (math.copysign(abs(x) ** e, x) * r * sx * k, math.copysign(abs(y) ** e, y) * r * sy * k, math.copysign(abs(z) ** 1.05, z) * r * sz * k)
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(mat)
    o.location, o.rotation_euler = loc, (tilt, 0, rot)
    return o


def leaf_mesh(k, seed):
    rn = random.Random(seed)
    n, m = 13, 11
    V, F, U = [], [], []
    cup, bend, tw = rn.uniform(0.10, 0.30), rn.uniform(-0.25, 0.35), rn.uniform(-0.25, 0.25)
    for i in range(n):
        t = i / (n - 1)
        w = 0.5 * (math.sin(math.pi * t**0.80) ** 0.62) * (1 - 0.10 * t)
        for j in range(m):
            s = (j / (m - 1) - 0.5) * 2
            x = s * w * 0.92
            y = t
            z = cup * x * x * 1.6 + bend * t * t * 0.5 + tw * x * t + 0.018 * math.sin(s * 5 + t * 7 + seed)
            V.append((x * k, y * k, z * k))
            U.append((j / (m - 1), t))
    for i in range(n - 1):
        for j in range(m - 1):
            a = i * m + j
            F.append((a, a + 1, a + m + 1, a + m))
    me = bpy.data.meshes.new(f"Leaf{seed}")
    me.from_pydata(V, [], F)
    me.update()
    l = me.uv_layers.new(name="UV")
    for p in me.polygons:
        p.use_smooth = True
        for li in p.loop_indices:
            l.data[li].uv = U[me.loops[li].vertex_index]
    return me


def eucalyptus(base, stems, height, mat, stemmat, seed=1, spread=0.42, leaf=0.052, lean=(0, 0), z0=0):
    rn = random.Random(seed)
    ms = [leaf_mesh(1.0, s) for s in range(5)]
    [m.materials.append(mat) for m in ms]
    for k in range(stems):
        a = 6.283 * k / stems + rn.uniform(-0.4, 0.4)
        s = spread * rn.uniform(0.45, 1.1)
        hh = height * rn.uniform(0.72, 1.04)
        pts = []
        for i in range(9):
            t = i / 8
            pts.append(
                Vector(
                    (
                        base[0] + (math.cos(a) * s + lean[0]) * t**1.7 + 0.018 * math.sin(t * 9 + k),
                        base[1] + (math.sin(a) * s * 0.7 + lean[1]) * t**1.7 + 0.018 * math.cos(t * 8 + k),
                        base[2] + z0 + (hh - z0) * t - 0.10 * s * t**3,
                    )
                )
            )
        tube(f"Stem{k}", stemmat, [tuple(p) for p in pts], 0.0030)
        L = []
        for i in range(8):
            for q in (0.0, 0.34, 0.67):
                L.append((pts[i].lerp(pts[i + 1], q), (pts[i + 1] - pts[i]).normalized(), (i + q) / 8))
        for i, (p, d, t) in enumerate(L):
            if t < 0.24 + 0.25 * z0 / max(height, 0.01):
                continue
            for sgn in (0, 1):
                if rn.random() < 0.07:
                    continue
                ang = i * 1.57 + sgn * math.pi + rn.uniform(-0.35, 0.35)
                side = d.cross(Vector((math.cos(ang), math.sin(ang), 0.2))).normalized()
                out = (side * 1.0 + d * rn.uniform(0.10, 0.75) + Vector((0, 0, rn.uniform(-0.35, 0.10)))).normalized()
                up = d.cross(out).cross(out) * -1
                yv = out
                zv = (d - out * d.dot(out)).normalized()
                xv = yv.cross(zv)
                M = mathutils.Matrix((xv, yv, zv)).transposed().to_4x4()
                sc = leaf * rn.uniform(0.72, 1.18) * (1.12 - 0.55 * t)
                o = link(bpy.data.objects.new("Leaf", rn.choice(ms)))
                o.matrix_world = (
                    mathutils.Matrix.Translation(p + out * 0.004)
                    @ M
                    @ mathutils.Matrix.Rotation(rn.uniform(-0.6, 0.6), 4, "Y")
                    @ mathutils.Matrix.Scale(sc, 4)
                )


# ------------------------------------------------------------------ the room
def lens_lamp(brass, x, y, c, rot):
    """The magnifying lamp: weighted foot, stand, two joints, a lens in a brass ring with its own light."""
    black = m_paint("Rubber", "15181A", 0.55)
    lathe(
        "Foot",
        [
            (0, 0),
            (0.150, 0),
            (0.153, 0.003),
            (0.153, 0.014),
            (0.149, 0.018),
            (0.030, 0.022),
            (0.024, 0.026),
            (0.022, 0.050),
            (0.017, 0.054),
            (0, 0.054),
        ],
        brass,
        160,
    ).location = (x, y, 0.004)
    lathe("Felt", [(0, 0), (0.146, 0), (0.146, 0.004), (0, 0.004)], black, 96).location = (x, y, 0)
    H1 = 1.52
    rod("Stand", brass, (x, y, 0.05), (x, y, H1), 0.0105)
    [
        setattr(
            lathe("Collar", [(0, 0), (0.0165, 0), (0.018, 0.0015), (0.018, 0.020), (0.0165, 0.0215), (0, 0.0215)], brass, 64), "location", (x, y, z)
        )
        for z in (0.78, H1 - 0.010)
    ]
    c = Vector(c)
    j1 = Vector((x, y, H1 + 0.022))
    el = Vector((x + (c.x - x) * 0.42, y + (c.y - y) * 0.42, H1 + 0.30))
    nrm = mathutils.Euler(rot).to_matrix() @ Vector((0, 0, 1))
    up = mathutils.Euler(rot).to_matrix() @ Vector((0, 1, 0))
    hub = c + up * 0.168
    for a, b in ((j1, el), (el, hub)):
        d = (b - a).normalized()
        sd = d.cross(Vector((0, 1, 0))).normalized() * 0.0095
        for s in (-1, 1):
            rod("Arm", brass, a + sd * s, b + sd * s, 0.0040)
    for q in (j1, el, hub):
        lathe("Joint", [(0, -0.017), (0.018, -0.017), (0.0195, -0.0155), (0.0195, 0.0155), (0.018, 0.017), (0, 0.017)], brass, 64).location = q
        bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o.name.startswith("Joint"):
            o.rotation_euler = (math.pi / 2, 0, 0)
    lathe("Knob", [(0, 0), (0.0085, 0), (0.010, 0.002), (0.010, 0.017), (0.0085, 0.019), (0, 0.019)], black, 40).location = (el.x, el.y - 0.017, el.z)
    bpy.data.objects["Knob"].rotation_euler = (math.pi / 2, 0, 0)
    R = 0.128
    parts = [
        lathe(
            "Ring",
            [
                (R - 0.004, -0.016),
                (R + 0.021, -0.016),
                (R + 0.024, -0.013),
                (R + 0.024, 0.010),
                (R + 0.020, 0.015),
                (R - 0.001, 0.016),
                (R - 0.004, 0.013),
            ],
            brass,
            256,
            closed=True,
        ),
        lathe(
            "Diffuser",
            [(R - 0.002, -0.0168), (R + 0.0165, -0.0168), (R + 0.0165, -0.0162), (R - 0.002, -0.0162)],
            m_emit("Led", "F3F7FF", 5.0),
            256,
            closed=True,
        ),
    ]
    prof = (
        [(0, -0.013)]
        + [(R * math.sin(math.radians(a)), -0.013 * math.cos(math.radians(a))) for a in range(6, 90, 6)]
        + [(R, 0)]
        + [(R * math.sin(math.radians(a)), 0.013 * math.cos(math.radians(a))) for a in range(84, 0, -6)]
        + [(0, 0.013)]
    )
    parts.append(lathe("Lens", prof, m_glass("Lens glass", "F1F8F4", 1.52), 200))
    for o in parts:
        o.location, o.rotation_euler = c, rot
    tube(
        "Cable",
        black,
        [
            (x + 0.013, y + 0.004, 1.50),
            (x + 0.017, y + 0.012, 1.1),
            (x + 0.013, y + 0.010, 0.6),
            (x + 0.016, y + 0.012, 0.12),
            (x + 0.10, y + 0.10, 0.010),
            (x + 0.34, y + 0.42, 0.006),
            (x + 0.40, y + 0.74, 0.006),
        ],
        0.0032,
    )


def build(plants=True):
    s = bpy.context.scene
    wall = m_plaster("Wall", "XZ")
    side = m_plaster("Side wall", "YZ")
    white = m_paint("Ceiling", "F1F0EA", 0.8)
    brass = m_brass()
    t = 0.16
    box("Back wall", (X1 - X0 + 2, t, H - 0.022), ((X0 + X1) / 2, WALL + t / 2, 0.022 + (H - 0.022) / 2), wall, bevel=0.0005)
    box("Gap", (X1 - X0 + 2, 0.02, 0.05), ((X0 + X1) / 2, WALL + 0.03, 0.02), m_paint("Gap", "1A1B19", 0.9), bevel=0.0005)
    box("Floor", (X1 - X0 + 2, WALL - Y0 + 2, 0.1), ((X0 + X1) / 2, (WALL + Y0) / 2, -0.05), m_terrazzo(), bevel=0.0005)
    box("Ceiling", (X1 - X0 + 2, WALL - Y0 + 2, 0.1), ((X0 + X1) / 2, (WALL + Y0) / 2, H + 0.05), white, bevel=0.0005)
    box("Right wall", (t, WALL - Y0, H), (X1 + t / 2, (WALL + Y0) / 2, H / 2), side, bevel=0.0005)
    box("Front wall", (X1 - X0 + 2, t, H), ((X0 + X1) / 2, Y0 - t / 2, H / 2), white, bevel=0.0005)
    # the window: a steel frame in the left wall
    wy0, wy1, wz0, wz1 = -2.75, 1.55, 0.32, 2.95
    f = m_paint("Steel", "20302A", 0.45)
    for a, b, c, d in ((Y0, wy0, 0, H), (wy1, WALL, 0, H), (wy0, wy1, 0, wz0), (wy0, wy1, wz1, H)):
        box("Left wall", (t, b - a, d - c), (X0 - t / 2, (a + b) / 2, (c + d) / 2), side, bevel=0.0005)
    n = 5
    for i in range(n + 1):
        y = wy0 + (wy1 - wy0) * i / n
        box("Mullion", (0.05, 0.034, wz1 - wz0), (X0 - 0.05, y, (wz0 + wz1) / 2), f, bevel=0.003)
    for z in (wz0, 1.95, wz1):
        box("Transom", (0.05, wy1 - wy0, 0.034), (X0 - 0.05, (wy0 + wy1) / 2, z), f, bevel=0.003)
    # the arch
    arch("Arch", m_onyx(), CX, WALL - 0.062, 2.048, 2.72, 0.020)
    R, sp = 1.024 - 0.050, 2.72 - 1.024
    pts = (
        [(CX - R, WALL - 0.020, 0.03)]
        + [(CX - R * math.cos(math.radians(a)), WALL - 0.020, sp + R * math.sin(math.radians(a))) for a in np.linspace(0, 180, 120)]
        + [(CX + R, WALL - 0.020, 0.03)]
    )
    tube("Halo", m_emit("Halo", "FFD39A", 95), pts, 0.0055, smooth=False)
    arch("Backer", m_paint("Backer", "2A2A26", 0.8), CX, WALL - 0.040, 1.90, 2.65, 0.010)
    # the bed
    pt = m_paint("Fluted oak, painted", "EFF0EA", 0.40)
    box("Core", (1.985, 0.74, 0.56), (CX, BY, 0.345), pt, bevel=0.004)
    flutes(pt, CX - 0.995, CX + 0.995, BY - 0.372, 0.066, 0.612)
    box("Kick", (1.90, 0.66, 0.062), (CX, BY, 0.031), m_paint("Kick", "20211E", 0.7), bevel=0.002)
    box("Rail", (2.03, 0.80, 0.022), (CX, BY, 0.628), pt, bevel=0.004)
    lin = m_linen("Linen")
    box("Mattress", (2.035, 0.835, 0.13), (CX, BY, TOP - 0.067), lin, bevel=0.045, seg=8)
    o = load("sheet", lin, (CX, BY, 0), 1, 0.0016)
    o = load("throw", m_wool("Wool"), (CX, BY - 0.007, 0.0040), 1, 0.0085)
    load("pillow", m_linen("Pillow linen", "F8F6F0", 0.8), (CX, BY, 0), 1, 0)
    ter = m_terry("Terry")
    z = TOP + 0.062
    [
        towel_roll(f"Towel{i}", ter, (CX - 0.215 + dx, BY - 0.045 + dy, z + dz), 0.060, 0.34, rot, i * 3 + 1)
        for i, (dx, dy, dz, rot) in enumerate(((-0.064, 0, 0, 0.02), (0.062, 0.010, 0, -0.03), (-0.002, -0.006, 0.101, 0.012)))
    ]
    # the drum: water, stones, a candle
    dx, dy = CX - 1.52, 1.70
    dr = m_onyx("Drum onyx", w=0.52, h=1.25, glow=0.0, cyl=0.205, offs=(0.12, 0.52))
    lathe("Drum", [(0, 0), (0.196, 0), (0.200, 0.004), (0.200, 0.474), (0.196, 0.478), (0, 0.478)], dr, 220).location = (dx, dy, 0.012)
    lathe("Drum foot", [(0, 0), (0.17, 0), (0.17, 0.013), (0, 0.013)], m_paint("Foot", "16181A", 0.7), 96).location = (dx, dy, 0)
    zt = 0.490
    prof = (
        [(0, 0), (0.046, 0), (0.050, 0.002), (0.050, 0.006)]
        + [(0.050 + 0.062 * math.sin(math.radians(a)), 0.006 + 0.050 * (1 - math.cos(math.radians(a)))) for a in range(10, 91, 10)]
        + [(0.1135, 0.062), (0.1125, 0.0635), (0.1110, 0.062)]
        + [(0.047 + 0.062 * math.sin(math.radians(a)), 0.0085 + 0.050 * (1 - math.cos(math.radians(a)))) for a in range(90, 5, -10)]
        + [(0, 0.0085)]
    )
    lathe("Bowl", prof, m_brass("Bowl brass", "B58B45", 0.24), 200).location = (dx - 0.055, dy - 0.04, zt)
    g = Graph("Water")
    w = g.n("BsdfGlass", Color=srgb("E8F3EC"), IOR=1.33, Normal=g.bump(g.noise(g.coords((1, 1, 1)), 22, 2, 0.5), 0.05, 0.003))
    lathe("Water", [(0, 0.045), (0.1075, 0.045)], g.done(w), 128).location = (dx - 0.055, dy - 0.04, zt)
    bs = m_basalt()
    h = zt
    for i, (r, k) in enumerate(((0.052, 0.44), (0.041, 0.44), (0.029, 0.46))):
        h += r * k
        stone(bs, (dx + 0.108 + 0.004 * i, dy + 0.025 - 0.003 * i, h), r, 1, 0.84, k, seed=i + 3, rot=i * 1.1)
        h += r * k - 0.002
    lens_lamp(brass, CX - 1.17, 2.62, (CX - 0.74, 2.12, 1.315), LAMP_ROT)
    # a tall vase of eucalyptus by the wall
    if plants:
        vx, vy = CX + 1.50, 2.78
        vp = [
            (0, 0),
            (0.095, 0),
            (0.110, 0.006),
            (0.135, 0.10),
            (0.142, 0.22),
            (0.128, 0.36),
            (0.090, 0.46),
            (0.062, 0.50),
            (0.058, 0.54),
            (0.064, 0.56),
            (0.0595, 0.56),
            (0.0535, 0.54),
            (0.0575, 0.50),
            (0.085, 0.458),
            (0.122, 0.36),
            (0.136, 0.22),
            (0.129, 0.10),
            (0.104, 0.012),
            (0, 0.012),
        ]
        lathe("Vase", vp, m_plaster("Vase clay", "XZ", "D5E0D7", 0.9, 0.9), 160).location = (vx, vy, 0)
        eucalyptus(
            (vx, vy, 0.30),
            19,
            1.52,
            m_leaf("Eucalyptus"),
            m_paint("Stem", "7A5A48", 0.6),
            seed=5,
            spread=0.60,
            leaf=0.082,
            lean=(-0.02, -0.10),
            z0=0.20,
        )


def light(day=1.0, sunk=1.0, led=1.0):
    a = area("Window sky", (X0 - 0.30, -0.60, 1.65), (X0 + 3, -0.60, 1.35), 4.5, 430 * day, "F4F6FF", 2.8)
    a.data.cycles.is_portal = False
    sun("Late sun", (0.80, 0.50, -0.300), 6.4 * sunk, angle=0.62, col="FFEBCF")
    # leaves outside the glass break up the sun
    if sunk:
        lm = m_paint("Outside leaf", "22382C", 0.8)
        rn = random.Random(8)
        me = [leaf_mesh(1.0, s + 40) for s in range(3)]
        [m.materials.append(lm) for m in me]
    if sunk:
        for i in range(230):
            o = link(bpy.data.objects.new("Outside", rn.choice(me)))
            o.location = (X0 - 1.5 - rn.random() * 0.9, rn.uniform(-3.6, 0.8), rn.uniform(1.2, 4.6))
            if rn.random() < 0.45 and o.location.z < 2.6:
                o.location.z += 1.3
            o.rotation_euler = (rn.uniform(-0.9, 0.9), rn.uniform(-0.9, 0.9), rn.uniform(0, 6.28))
            k = rn.uniform(0.16, 0.42)
            o.scale = (k * 0.42, k * 1.5, k)
    w = bpy.data.worlds.new("Sky")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = srgb("E8EEF4")
    bg.inputs[1].default_value = 0.9 * day


def evening():
    """The same room after dark: the window closes down, the stone and three candles do the work."""
    for n in ("Window sky", "Late sun"):
        bpy.data.objects.remove(bpy.data.objects[n])
    bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.015
    led(3.0)
    area("Low fill", (-1.6, -3.6, 2.6), (1.0, 2.0, 0.6), 1.8, 9, "FFE2C2")
    area("Throw light", (3.1, -0.6, 1.5), (1.75, 1.6, 0.55), 0.5, 9, "FFDDB0")
    a = area("Dusk", (X0 - 0.30, -0.60, 1.65), (X0 + 3, -0.60, 1.0), 4.5, 44, "A9C6DE", 2.8)
    for m in bpy.data.materials:
        if m.name == "Onyx":
            for n in m.node_tree.nodes:
                if n.type == "MATH" and n.operation == "MULTIPLY" and abs(n.inputs[1].default_value - 1.05) < 1e-4:
                    n.inputs[1].default_value = 1.75
    cg = m_glass("Candle glass", "DDEBE2", 1.5)
    g = Graph("Candle wax")
    wx = g.done(
        P(
            g,
            Base_Color=srgb("F6EFDD"),
            Roughness=0.42,
            Subsurface_Weight=0.8,
            Subsurface_Scale=0.02,
            Emission_Color=srgb("FFB765"),
            Emission_Strength=1.1,
        )
    )
    fg = Graph("Flame")
    lw = xyz(fg)
    e = fg.done(
        fg.n(
            "Emission",
            Color=fg.ramp(fg.math("DIVIDE", lw[2], 0.022), [(0.0, "3A5BFF"), (0.12, "FF9A3C"), (0.5, "FFD27A"), (1.0, "FFB04A")]),
            Strength=60.0,
        )
    )
    for x, y, z, k in (
        (CX - 1.38, 1.60, 0.49, 0.9),
        (CX - 2.06, 1.72, 0, 1.25),
        (CX - 2.28, 2.02, 0, 0.95),
        (CX - 1.04, 2.24, 0, 1.1),
        (CX - 0.86, 2.44, 0, 0.85),
    ):
        for prof, m in (
            ([(0, 0), (0.036, 0), (0.038, 0.002), (0.039, 0.090), (0.0382, 0.0908), (0.0372, 0.090), (0.0362, 0.007), (0, 0.006)], cg),
            ([(0, 0.0065), (0.0358, 0.0068), (0.0366, 0.050), (0.030, 0.048), (0.012, 0.047), (0, 0.047)], wx),
        ):
            o = lathe("Candle", prof, m, 96)
            o.location = (x, y, z)
            o.scale = (k, k, k)
        o = lathe("Flame", [(0, 0), (0.0019, 0.0026), (0.0034, 0.0078), (0.0030, 0.0134), (0.0015, 0.0190), (0, 0.0245)], e, 32)
        o.location = (x, y, z + 0.056 * k)
        area("Flame light", (x, y, z + 0.072 * k), (x, y - 0.5, z), 0.016, 2.6, "FFB066")


def cam(loc, target, lens=35, f=4.0, focus=None, shift=(0, 0), level=False):
    c = bpy.data.cameras.new("Cam")
    c.lens, c.sensor_width, c.shift_x, c.shift_y, c.clip_start = lens, 36, *shift, 0.01
    o = bpy.data.objects.new("Cam", c)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    aim(o, (target[0], target[1], loc[2]) if level else target)
    c.dof.use_dof = True
    c.dof.aperture_fstop = f
    c.dof.aperture_blades = 9
    c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    bpy.context.scene.camera = o
    return o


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


def setup(w, h, pct, spp, th=0.02):
    gpu()
    s = bpy.context.scene
    r, c = s.render, s.cycles
    r.engine = "CYCLES"
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, pct
    r.use_persistent_data = True
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = spp, True, th, 16
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.denoising_input_passes, c.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
    try:
        c.denoising_quality = "HIGH"
    except Exception:
        pass
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 10, 5, 4, 8, 16
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 8.0
    c.blur_glossy = 0.4
    c.use_light_tree = True
    c.filter_width = 1.35
    v = s.view_settings
    v.view_transform = "AgX"
    v.look = "AgX - Medium High Contrast"
    r.image_settings.file_format = "PNG"
    r.image_settings.color_depth = "16"
    r.dither_intensity = 0
    r.threads_mode = "AUTO"
    return s


def keep_scene(path):
    path = os.path.abspath(path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=path)
    bpy.ops.file.make_paths_relative()
    bpy.ops.wm.save_mainfile(compress=True)
    print("SAVED", path, flush=True)


def up_cam(loc, target, upv, lens, f, focus, shift=(0, 0)):
    """A camera with a chosen up direction, for looking straight up."""
    o = cam(loc, target, lens, f, focus, shift)
    d = (Vector(target) - Vector(loc)).normalized()
    z = -d
    x = Vector(upv).cross(z).normalized()
    y = z.cross(x)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = mathutils.Matrix((x, y, z)).transposed().to_quaternion()
    return o


def led(k):
    next(n for n in bpy.data.materials["Led"].node_tree.nodes if n.type == "EMISSION").inputs[1].default_value = k


LC = (CX - 0.74, 2.12, 1.315)
DR = (CX - 1.52, 1.70)


def s_above(w=0):
    led(16)
    up_cam((CX - 0.70, 1.93, 0.93), (LC[0] - (0.0 if w else 0.155), LC[1] + 0.03, LC[2] + 0.02), (0, -1, 0), 24, 4.0, LC, (0, 0.15 if w else 0))


def s_water(m=0):
    cam(
        (DR[0] - (0.10 if m else 0.62), DR[1] - (1.02 if m else 0.86), 0.98 if m else 0.84),
        (DR[0] + (0.05 if m else -0.13), DR[1] + 0.10, 0.62 if m else 0.585),
        50 if m else 58,
        2.8,
        (DR[0], DR[1] - 0.05, 0.53),
    )


SHOTS = {
    "hero": (1920, 1080, lambda: cam((-0.16, -4.10, 1.22), (-0.16, 2.2, 1.22), 40, 4.0, (1.0, 1.66, 0.8), (0, -0.012), True)),
    "hero_m": (1080, 1620, lambda: cam((0.92, -4.60, 1.25), (0.92, 2.2, 1.25), 40, 4.0, (1.0, 1.66, 0.8), (0, 0.105), True)),
    "evening": (1920, 1080, lambda: (evening(), cam((-0.16, -4.10, 1.22), (-0.16, 2.2, 1.22), 40, 2.8, (1.0, 1.66, 0.8), (0, -0.012), True))),
    "evening_m": (1080, 1620, lambda: (evening(), cam((0.92, -4.60, 1.25), (0.92, 2.2, 1.25), 40, 2.8, (1.0, 1.66, 0.8), (0, 0.105), True))),
    "above": (1920, 1080, s_above),
    "above_m": (1080, 1620, lambda: s_above(1)),
    "water": (1920, 1080, s_water),
    "water_m": (1080, 1620, lambda: s_water(1)),
    "towels": (960, 1200, lambda: cam((CX - 0.62, 0.78, 1.10), (CX - 0.23, BY - 0.05, TOP + 0.085), 62, 2.8, (CX - 0.24, BY - 0.20, TOP + 0.09))),
    "throw": (960, 1200, lambda: cam((CX + 1.55, 0.30, 1.12), (CX + 0.42, 1.66, 0.60), 50, 3.5, (CX + 0.5, 1.58, 0.66))),
    "lamp": (960, 1200, lambda: (led(12), cam((CX - 1.45, 0.72, 1.12), (CX - 0.78, 2.2, 1.36), 62, 2.8, LC))),
    "stone": (960, 1200, lambda: cam((CX + 0.52, 1.10, 1.52), (CX + 0.02, WALL, 1.72), 55, 4, (CX, WALL, 1.7))),
}
if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", default="hero")
    ap.add_argument("--pct", type=int, default=50)
    ap.add_argument("--spp", type=int, default=64)
    ap.add_argument("--out", default="out/hero.png")
    ap.add_argument("--exp", type=float, default=0.0)
    ap.add_argument("--th", type=float, default=0.03)
    ap.add_argument("--crop", default="")
    ap.add_argument("--save", default="", help="write the scene to a .blend to open and look round in, and do not render")
    a = ap.parse_args()
    t = time.time()
    w, h, fn = SHOTS[a.shot]
    reset()
    s = setup(w, h, a.pct, a.spp, a.th)
    build()
    light()
    fn()
    s.view_settings.exposure = a.exp - 0.18
    if a.save:
        keep_scene(a.save)
        sys.exit()
    if a.crop:
        x0, y0, x1, y1 = map(float, a.crop.split(","))
        s.render.use_border = s.render.use_crop_to_border = True
        s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0, x1, 1 - y1, 1 - y0
    print(f"BUILT {time.time() - t:.0f}s", flush=True)
    out = os.path.abspath(a.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    s.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print(f"DONE {a.shot} {time.time() - t:.0f}s", flush=True)
