"""Close-up pictures: nine treatments, the five products, the five stones. Same window, same stone, same cloth as the room. Metres.
Blender -b -P stills.py -- --shot t_facial,t_spa --pct 100 --spp 64 --out out
"""

import sys, os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ARGV = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
sys.argv = ["room"]
from room import *
from stonelab_kit import cylinder_profile, arc, label_shell, mat_label, join
from room import link as LINK

rn = random.Random(3)


# ------------------------------------------------------------------ the set
def m_stone(name, tint=None, k=0.0, mul=None, w=0.62, h=1.5, offs=(0.1, 0.2), rough=0.06, flat=False, cyl=None, glow=0):
    """The house onyx at hand scale. tint/k lightens it, mul deepens it: five depths of one stone."""
    g = Graph(name)
    o = xyz(g)
    tc = g.n("TexCoord")
    nz = g.n("SeparateXYZ")
    g.t.links.new(tc.outputs["Normal"], nz.inputs[0])
    top = g.math("GREATER_THAN", g.math("ABSOLUTE", nz.outputs[2]), 0.7)
    u1 = g.math("MULTIPLY", g.math("ARCTAN2", o[1], o[0]), (cyl or 0.05) / w) if cyl else g.math("DIVIDE", g.math("ADD", o[0], o[1]), w)
    v1 = g.math("DIVIDE", o[2], h)
    u2, v2 = g.math("DIVIDE", o[0], w), g.math("DIVIDE", o[1], h)
    if flat:
        u, v = u2, v2
    else:
        mx = lambda a, b: g.math("ADD", g.math("MULTIPLY", a, g.math("SUBTRACT", 1.0, top)), g.math("MULTIPLY", b, top))
        u, v = mx(u1, u2), mx(v1, v2)
    vec = comb(g, g.math("ADD", u, offs[0]), g.math("ADD", v, offs[1]))
    c, r = img(g, "onyx_col.png", vec, ext="MIRROR"), img(g, "onyx_rough.png", vec, True, "MIRROR")
    col = c.outputs[0]
    if mul:
        col = g.mix(1.0, col, mul, "MULTIPLY")
    if tint:
        col = g.mix(k, col, tint)
    fine = g.noise(g.coords((1, 1, 1)), 420, 3, 0.6)
    col = g.mix(0.10, col, g.ramp(fine, [(0.35, "8C948E"), (0.65, "FFFFFF")]), "SOFT_LIGHT")
    b = P(
        g,
        Base_Color=col,
        Roughness=g.math("ADD", rough, g.math("MULTIPLY", r.outputs[0], 0.25)),
        Specular_IOR_Level=0.55,
        Subsurface_Weight=0.22,
        Subsurface_Scale=0.004,
    )
    b.inputs["Subsurface Radius"].default_value = (0.7, 1.0, 0.8)
    return g.done(b)


STONE = {
    5: dict(tint="F1F2EC", k=0.80, offs=(0.33, 0.62)),
    4: dict(tint="CFE0D2", k=0.55, offs=(0.71, 0.40)),
    3: dict(offs=(0.18, 0.86)),
    2: dict(mul="7FA894", offs=(0.52, 0.23)),
    1: dict(mul="2F5A4A", offs=(0.05, 0.55)),
}


def cap_mat(n, R=0.019):
    return m_stone(f"Cap {n}", w=0.13, h=0.30, cyl=R, **STONE[n])


def limestone(name="Limestone", c="EEEDE5", rough=0.40):
    g = Graph(name)
    p = g.coords()
    a, b2 = g.noise(p, 14, 7, 0.62, 0.5), g.noise(g.coords((1, 3.5, 1)), 7, 5, 0.6, 0.8)
    v = g.n("TexVoronoi", Scale=130.0)
    g.t.links.new(p, v.inputs[0])
    pit = g.math("MULTIPLY", g.ramp(v.outputs[0], [(0.0, 1.0), (0.13, 0.0)]), g.ramp(g.noise(p, 22, 3, 0.6), [(0.50, 0.0), (0.62, 1.0)]))
    sp = g.noise(p, 260, 3, 0.7)
    col = g.mix(0.5, g.mix(0.55, c, g.ramp(a, [(0.3, "C9CABF"), (0.7, "FBFBF6")])), g.ramp(b2, [(0.35, "D9DACF"), (0.65, "F6F6F0")]))
    col = g.mix(g.math("MULTIPLY", pit, 0.55), col, "9A978A")
    col = g.mix(0.12, col, g.ramp(sp, [(0.35, "7F827A"), (0.65, "FFFFFF")]), "SOFT_LIGHT")
    return g.done(
        P(
            g,
            Base_Color=col,
            Roughness=g.math("ADD", rough - 0.08, g.math("MULTIPLY", a, 0.22)),
            Specular_IOR_Level=0.4,
            Normal=g.bump(g.math("SUBTRACT", g.math("MULTIPLY", sp, 0.16), pit), 0.30, 0.0012),
        )
    )


def stage(top="lime", back="E9EDE6", by=0.62, key=1.0, sunk=1.0, leaves=True, zt=0.0, wallmat=None, thick=0.03, dim=1.0, edge=-0.30):
    s = bpy.context.scene
    mats = {
        "lime": limestone,
        "onyx": lambda: m_stone("Top onyx", flat=True, offs=(0.42, 0.30), rough=0.05),
        "deep": lambda: m_stone("Top deep", flat=True, mul="4F7F6A", offs=(0.12, 0.72), rough=0.05),
        "terr": m_terrazzo,
        "linen": lambda: m_linen("Top linen", crease=0.7),
        "wool": lambda: m_wool("Top wool"),
    }
    box("Top", (2.8, 2.8, thick), (0, edge + 1.4, zt - thick / 2), mats[top]() if isinstance(top, str) else top, bevel=0.0018)
    box("Wall", (4, 0.1, 3), (0, by + 0.05 + 0.35, 0.6), wallmat or m_plaster("Backdrop", "XZ", back, 0.5, 1.6), bevel=0.001)
    box("Side card", (0.02, 3, 2), (1.25, 0, 0.6), m_paint("Card", "E9EAE4", 0.8), bevel=0.001)
    box("Ceil", (4, 4, 0.02), (0, 0, 2.0), m_paint("Ceil", "ECEDE7", 0.8), bevel=0.001)
    area("Window", (-1.05, 0.05, 0.72), (0, 0.08, 0.05), 0.95, 13.5 * key, "F6F8FF", 1.05)
    f = m_paint("Bars", "20302A", 0.5)
    for y in (-0.24, 0.10, 0.43):
        box("Bar", (0.012, 0.016, 1.3), (-0.96, y, 0.75), f, bevel=0.001)
    box("BarH", (0.012, 1.4, 0.016), (-0.96, 0.1, 0.92), f, bevel=0.001)
    area("Back sky", (0.3, -1.5, 1.3), (0, 0.1, 0.1), 1.4, 3.4 * dim, "FFFFFF")
    if sunk:
        sun("Late sun", (0.72, 0.42, -0.52), 4.2 * sunk, angle=0.55, col="FFEED6")
        if leaves:
            lm = m_paint("Outside leaf", "22382C", 0.8)
            me = [leaf_mesh(1.0, s2 + 40) for s2 in range(3)]
            [m.materials.append(lm) for m in me]
            r2 = random.Random(17)
            for i in range(46):
                o = LINK(bpy.data.objects.new("Outside", r2.choice(me)))
                d = 1.15 + r2.random() * 0.5
                px, py, pz = r2.uniform(-0.55, 0.75), r2.uniform(-0.45, 0.75), r2.uniform(-0.05, 0.55)
                o.location = (px - 0.72 * d * 1.2, py - 0.42 * d * 1.2, pz + 0.52 * d * 1.2)
                o.rotation_euler = (r2.uniform(-0.9, 0.9), r2.uniform(-0.9, 0.9), r2.uniform(0, 6.28))
                k = r2.uniform(0.05, 0.13)
                o.scale = (k * 0.5, k * 1.6, k)
    w = bpy.data.worlds.new("Sky")
    s.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = srgb("DDE6E2")
    bg.inputs[1].default_value = 0.22 * dim


def shot(loc, target, lens=85, f=5.6, focus=None, shift=(0, 0)):
    return cam(loc, target, lens, f, focus, shift)


def lay(o, a, b, roll=0.0):
    """Lie a thing down: its foot at a, its working end towards b."""
    a, b = Vector(a), Vector(b)
    o.location = a
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (b - a).to_track_quat("Z", "Y") @ mathutils.Quaternion((0, 0, 1), roll)
    return o


def put(o, loc, rot=(0, 0, 0)):
    o.location, o.rotation_euler = loc, rot
    return o


def hairs(name, mat, strands, r0=0.00006, r1=0.00002):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth, cu.bevel_resolution, cu.resolution_u = 1.0, 1, 3
    for st in strands:
        sp = cu.splines.new("POLY")
        sp.points.add(len(st) - 1)
        for i, p in enumerate(st):
            sp.points[i].co = (*p, 1)
            sp.points[i].radius = r0 + (r1 - r0) * i / (len(st) - 1)
    o = LINK(bpy.data.objects.new(name, cu))
    cu.materials.append(mat)
    return o


def folded_towel(name, mat, loc, size=(0.30, 0.20), layers=3, t=0.013, rot=0, seed=0):
    r2 = np.random.default_rng(seed)
    w, d = size
    out = []
    for k in range(layers):
        n, m = 190, 150
        a = np.linspace(-1, 1, n)
        b = np.linspace(0, 2 * math.pi, m, endpoint=False)
        X = np.repeat((a * w / 2)[:, None], m, 1)
        dd, hh = d / 2 - 0.002 * k, t / 2 * 1.06
        e = 0.28
        Y = np.sign(np.cos(b)) * np.abs(np.cos(b)) ** e * dd
        Z = np.sign(np.sin(b)) * np.abs(np.sin(b)) ** 0.8 * hh
        end = np.clip((1 - np.abs(a)) / 0.035, 0, 1) ** 0.5
        Yb = Y[None] * (1 + 0.006 * np.sin(a * 9 + k))[:, None]
        Zb = (
            Z[None] * (0.35 + 0.65 * end)[:, None]
            + 0.0016 * fbm(X * 22 + k * 3, np.repeat(Y[None], n, 0) * 22, 3, seed + k)
            + 0.0010 * np.sin(X * 60 + k)
        )
        v = np.stack([X + 0.004 * (k % 2) * np.sign(X) * (1 - end)[:, None], Yb, Zb + t * (k + 0.5)], -1).reshape(-1, 3)
        i = np.arange(n * m).reshape(n, m)
        f = np.stack([i[:-1], np.roll(i, -1, 1)[:-1], np.roll(i, -1, 1)[1:], i[1:]], -1).reshape(-1, 4)[:, ::-1]
        uv = np.stack([X, np.repeat((b / 6.283 * (2 * d + 2 * t))[None], n, 0)], -1).reshape(-1, 2)
        me = bpy.data.meshes.new(name)
        me.from_pydata(v.tolist(), [], f.tolist() + [tuple(i[0]), tuple(i[-1][::-1])])
        me.update()
        l = me.uv_layers.new(name="UV")
        idx = np.empty(len(me.loops), "int32")
        me.loops.foreach_get("vertex_index", idx)
        l.data.foreach_set("uv", uv[idx].astype("float32").ravel())
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        o = LINK(bpy.data.objects.new(name, me))
        me.materials.append(mat)
        o.location, o.rotation_euler = loc, (0, 0, rot + 0.02 * math.sin(k * 2 + seed))
        su = o.modifiers.new("Sub", "SUBSURF")
        su.levels = su.render_levels = 2
        tx = bpy.data.textures.get("Pile2") or bpy.data.textures.new("Pile2", "CLOUDS")
        tx.noise_scale, tx.noise_depth = 0.0028, 2
        dm = o.modifiers.new("Pile", "DISPLACE")
        dm.texture, dm.strength, dm.mid_level = tx, 0.0030, 0.5
        out.append(o)
    return out


def pile(mat, seeds):
    """Loops standing off a towel, for the ones the lens is close to."""
    return hairs("Pile", mat, seeds, 0.00016, 0.00010)


def m_ceramic(name="Ceramic", c="EFEFE8", rough=0.18):
    g = Graph(name)
    p = g.coords()
    sp = g.n("TexVoronoi", Scale=210.0)
    g.t.links.new(p, sp.inputs[0])
    fl = g.math("MULTIPLY", g.ramp(sp.outputs[0], [(0.05, 1.0), (0.11, 0.0)]), g.ramp(g.noise(p, 90, 2, 0.5), [(0.56, 0.0), (0.60, 1.0)]))
    n = g.noise(p, 26, 4, 0.6)
    return g.done(
        P(
            g,
            Base_Color=g.mix(g.math("MULTIPLY", fl, 0.7), g.mix(0.2, c, g.ramp(n, [(0.3, "D3D6CB"), (0.7, "FFFFFF")])), "6B5A40"),
            Roughness=g.math("ADD", rough, g.math("MULTIPLY", n, 0.12)),
            Coat_Weight=0.5,
            Coat_Roughness=0.06,
            Normal=g.bump(n, 0.06, 0.002),
        )
    )


def m_clay(name="Clay mask", c="A9BFA6"):
    g = Graph(name)
    p = g.coords()
    n = g.noise(p, 180, 4, 0.65)
    b2 = g.noise(p, 45, 4, 0.6)
    return g.done(
        P(
            g,
            Base_Color=g.mix(0.35, c, g.ramp(b2, [(0.3, "8EA88D"), (0.7, "C6D4C0")])),
            Roughness=g.math("ADD", 0.24, g.math("MULTIPLY", n, 0.22)),
            Specular_IOR_Level=0.5,
            Subsurface_Weight=0.25,
            Subsurface_Scale=0.003,
            Normal=g.bump(n, 0.16, 0.0006),
        )
    )


def m_oil(name="Oil", c="E9C875", ior=1.47, dens=26):
    g = Graph(name)
    a = g.n("BsdfGlass", Color=(1, 1, 1, 1), Roughness=0.0, IOR=ior)
    t = g.n("BsdfTransparent", Color=srgb(c))
    lp = g.n("LightPath")
    mx = g.n("MixShader", Fac=lp.outputs["Is Shadow Ray"])
    g.t.links.new(a.outputs[0], mx.inputs[1])
    g.t.links.new(t.outputs[0], mx.inputs[2])
    va = g.n("VolumeAbsorption", Color=srgb(c), Density=dens)
    g.t.links.new(va.outputs[0], g.out.inputs["Volume"])
    return g.done(mx)


def m_water(name="Water", rip=0.12, sc=30):
    g = Graph(name)
    w = g.n("BsdfGlass", Color=srgb("EAF4EE"), IOR=1.33, Normal=g.bump(g.noise(g.coords((1, 1, 1)), sc, 2, 0.5), rip, 0.004))
    t = g.n("BsdfTransparent", Color=srgb("F2F8F4"))
    lp = g.n("LightPath")
    mx = g.n("MixShader", Fac=lp.outputs["Is Shadow Ray"])
    g.t.links.new(w.outputs[0], mx.inputs[1])
    g.t.links.new(t.outputs[0], mx.inputs[2])
    return g.done(mx)


def bowl(mat, R, H, wall=0.003, foot=0.45, loc=(0, 0, 0), lip=0.0012):
    o = [(0, 0), (R * foot, 0), (R * foot + 0.001, 0.001), (R * foot + 0.001, 0.004)]
    n = 14
    a = [
        (R * foot + (R - R * foot) * math.sin(math.radians(90 * i / n)) ** 0.85, 0.004 + (H - 0.004) * (1 - math.cos(math.radians(90 * i / n))))
        for i in range(1, n + 1)
    ]
    inner = [(max(r - wall, 0), z + wall * 0.55 * (1 - i / n)) for i, (r, z) in enumerate(a, 1)][::-1]
    return put(
        lathe("Bowl", o + a + [(R - wall * 0.5, H + lip)] + inner + [(R * foot - wall, 0.0045 + wall * 0.6), (0, 0.0045 + wall * 0.6)], mat, 200), loc
    )


def drops(mat, n, x, y, z, r=(0.0008, 0.003), avoid=(), seed=1):
    r2 = random.Random(seed)
    from stonelab_kit import drop

    for _ in range(n):
        a, b, R = r2.uniform(*x), r2.uniform(*y), r2.uniform(*r) * r2.random() ** 0.6
        if any((a - c[0]) ** 2 + (b - c[1]) ** 2 < c[2] ** 2 for c in avoid):
            continue
        drop("Bead", max(R, r[0]), 0.52, mat, (a, b, z), seg=40)


def twig(base, tip, mat, stem, n=9, leaf=0.030, seed=1, flat=False):
    r2 = random.Random(seed)
    ms = [leaf_mesh(1.0, s2 + 70) for s2 in range(4)]
    [m.materials.append(mat) for m in ms]
    b, t = Vector(base), Vector(tip)
    d = t - b
    side = d.cross(Vector((0, 0, 1))).normalized()
    pts = [b + d * (i / 8) + side * 0.10 * d.length * math.sin(i / 8 * 3.0) for i in range(9)]
    tube("Twig", stem, [tuple(p) for p in pts], 0.0012)
    for i in range(n):
        u = (i + 0.8) / n * 8
        k = min(int(u), 7)
        p = pts[k].lerp(pts[k + 1], u - k)
        dd = (pts[k + 1] - pts[k]).normalized()
        for sg in (-1, 1):
            out = (side * sg + dd * r2.uniform(0.2, 0.8) + Vector((0, 0, r2.uniform(0.05, 0.30) if flat else r2.uniform(-0.3, 0.5)))).normalized()
            zv = (Vector((0, 0, 1)) - out * out.z).normalized()
            xv = out.cross(zv)
            M = mathutils.Matrix((xv, out, zv)).transposed().to_4x4()
            o = LINK(bpy.data.objects.new("Leaf", r2.choice(ms)))
            o.matrix_world = (
                mathutils.Matrix.Translation(p)
                @ M
                @ mathutils.Matrix.Rotation(r2.uniform(-0.4, 0.4), 4, "Y")
                @ mathutils.Matrix.Scale(leaf * r2.uniform(0.75, 1.15) * (1.15 - 0.5 * i / n), 4)
            )


# ------------------------------------------------------------------ nine treatments
def brush(loc, rot, clay=True):
    wood, br = m_paint("Handle", "0F4236", 0.22), m_brass("Ferrule", rough=0.16)
    parts = [
        lathe("Handle", [(0, 0), (0.0030, 0.0006), (0.0048, 0.010), (0.0056, 0.035), (0.0046, 0.075), (0.0040, 0.100), (0, 0.100)], wood, 64),
        lathe(
            "Ferrule",
            [
                (0.0042, 0.099),
                (0.0050, 0.100),
                (0.0053, 0.104),
                (0.0049, 0.106),
                (0.0053, 0.108),
                (0.0049, 0.110),
                (0.0056, 0.126),
                (0.0052, 0.127),
                (0, 0.127),
            ],
            br,
            64,
        ),
    ]
    r2 = random.Random(5)
    st = []
    for _ in range(2600):
        a, q = r2.uniform(0, 6.283), math.sqrt(r2.random())
        x, y = 0.0050 * q * math.cos(a), 0.0040 * q * math.sin(a)
        L = 0.034 * (1 - 0.10 * q * q) * r2.uniform(0.94, 1.0)
        sx, sy = x * 1.45 + r2.gauss(0, 0.0003), y * 0.62 + r2.gauss(0, 0.0002)
        st.append([(x + (sx - x) * t, y + (sy - y) * t, 0.124 + L * t) for t in (0, 0.5, 1)])
    parts.append(hairs("Bristle", m_paint("Bristle", "D9CDB4", 0.5), st, 0.00007, 0.00003))
    if clay:
        n = 90
        th = np.linspace(0, 2 * math.pi, n, endpoint=False)
        z = np.linspace(0, 1, 46)
        Z, T = np.meshgrid(z, th, indexing="ij")
        rr = np.sin(np.pi * np.clip(Z * 0.92 + 0.06, 0, 1)) ** 0.55
        X = 0.0086 * rr * np.cos(T) * (1 + 0.10 * np.sin(T * 9 + Z * 4) + 0.05 * np.sin(T * 23))
        Y = 0.0040 * rr * np.sin(T) * (1 + 0.12 * np.sin(T * 7 + 2))
        V = np.stack([X, Y, 0.141 + 0.021 * Z + 0.0012 * np.sin(T * 6 + 1) * Z], -1).reshape(-1, 3)
        i = np.arange(46 * n).reshape(46, n)
        F = np.stack([i[:-1], np.roll(i, -1, 1)[:-1], np.roll(i, -1, 1)[1:], i[1:]], -1).reshape(-1, 4)
        parts.append(mesh("Clay tip", V.tolist(), F.tolist(), bpy.data.materials.get("Clay mask") or m_clay()))
    return join("Brush", parts, loc, rot)


def t_facial():
    stage("lime", sunk=0.9)
    cl = m_clay()
    bowl(m_ceramic(), 0.056, 0.044, 0.0034, 0.48, (0.018, 0.10, 0))
    n = 420
    a = np.linspace(-0.0530, 0.0530, n)
    X, Y = np.meshgrid(a, a, indexing="xy")
    R = np.hypot(X, Y)
    T = np.arctan2(Y, X)
    sw = T + R * 95
    Z = (
        0.0300
        + 0.0030 * np.sin(sw * 2) * np.exp(-(((R - 0.024) / 0.015) ** 2))
        + 0.0062 * np.exp(-((R / 0.0085) ** 2)) * (1 + 0.3 * np.sin(sw))
        + 0.0012 * np.sin(R * 900 + T * 3) * np.exp(-(((R - 0.024) / 0.013) ** 2))
        + 0.0007 * fbm(X * 90, Y * 90, 4, 3)
        + 0.0020 * np.clip((R - 0.040) / 0.012, 0, 1) ** 2
    )
    put(grid_mesh_("Mask", X, Y, Z, cl, R > 0.0525), (0.018, 0.10, 0))
    lay(brush((0, 0, 0), (0, 0, 0)), (0.128, -0.018, 0.0350), (0.006, 0.100, 0.0430), 0.2)
    folded_towel("Towel", m_terry("Terry"), (0.178, 0.272, 0), (0.25, 0.17), 3, 0.014, 0.12)
    twig((-0.028, -0.030, 0.003), (-0.128, 0.052, 0.012), m_leaf("Eucalyptus"), m_paint("Stem", "7A5A48", 0.6), 6, 0.024, 4, True)
    drops(m_water(), 26, (-0.12, 0.10), (-0.13, 0.02), 0, (0.0008, 0.0026), ((0.018, 0.10, 0.062),), 4)
    shot((-0.045, -0.56, 0.355), (0.020, 0.078, 0.020), 90, 5.0, (0.0, 0.058, 0.035))


def grid_mesh_(name, X, Y, Z, mat, mask=None):
    from stonelab_kit import grid_mesh

    return grid_mesh(name, X, Y, Z, mat, mask=mask) if mask is not None else grid_mesh(name, X, Y, Z, mat)


def ampoule(loc, rot, liq, gl, k=1.0, name="Ampoule"):
    s = 0.001 * k
    o = [(0, 0), (6.6, 0), (7.4, 0.8), (7.4, 38), (6.8, 41), (3.4, 46.5), (2.7, 49), (3.3, 52.5), (4.0, 56), (3.4, 63), (1.6, 69), (0, 70.5)]
    i = [(0, 69.4), (1.0, 68.2), (2.7, 62.5), (3.3, 56), (2.6, 52.5), (2.0, 49), (2.7, 46.9), (6.0, 41), (6.6, 38), (6.6, 1.2), (6.0, 0.8), (0, 0.8)]
    f = [(0, 0.9), (5.95, 0.9), (6.5, 1.3), (6.5, 33.5), (6.6, 34.2), (0, 33.6)]
    return join(
        name,
        [
            lathe("Amp glass", [(r * s, z * s) for r, z in o + i], gl, 96),
            lathe("Amp fill", [(r * s, z * s) for r, z in f], liq, 96),
            lathe(
                "Amp band",
                [(2.75 * s, 49.6 * s), (2.95 * s, 49.7 * s), (2.95 * s, 50.4 * s), (2.75 * s, 50.5 * s)],
                m_paint("Band", "1F6A4C", 0.4),
                48,
                closed=True,
            ),
        ],
        loc,
        rot,
    )


def t_skin():
    stage("deep", back="E4EAE3", sunk=1.0)
    gl = m_glass("Clear", "F6FBF8", 1.5)
    a, b2 = m_oil("Amber", "E8B95C", 1.36, 40), m_oil("Clear fill", "EFF3E2", 1.34, 14)
    br = m_brass("Tray", rough=0.22)
    lathe(
        "Tray", [(0, 0), (0.0900, 0), (0.0930, 0.0015), (0.0945, 0.0100), (0.0935, 0.0108), (0.0925, 0.0100), (0.0912, 0.0030), (0, 0.0024)], br, 200
    ).location = (0.010, 0.085, 0)
    for i, (x, y, q, h) in enumerate(((-0.036, 0.100, a, 0), (-0.012, 0.116, b2, 0), (0.014, 0.106, a, 0), (0.040, 0.118, b2, 0))):
        ampoule((x, y, 0.0026), (0, 0, i), q, gl, 1.0)
    ampoule((0.055, 0.040, 0.0026 + 0.0074), (math.radians(90), 0, math.radians(62)), a, gl, 1.0, "Lying")
    pip = [
        (0, 0),
        (0.0008, 0),
        (0.0016, 0.006),
        (0.0030, 0.016),
        (0.0032, 0.060),
        (0.0032, 0.064),
        (0.0024, 0.064),
        (0.0024, 0.016),
        (0.0010, 0.006),
        (0.0004, 0.001),
        (0, 0.001),
    ]
    bulb = [
        (0, 0.062),
        (0.0050, 0.062),
        (0.0056, 0.064),
        (0.0056, 0.068),
        (0.0048, 0.070),
        (0.0056, 0.078),
        (0.0054, 0.092),
        (0.0036, 0.100),
        (0, 0.102),
    ]
    join(
        "Dropper",
        [
            lathe("Pipette", pip, gl, 64),
            lathe("Pip fill", [(0, 0.002), (0.0007, 0.004), (0.0022, 0.016), (0.0022, 0.034), (0, 0.0336)], a, 48),
            lathe("Bulb", bulb, m_paint("Bulb", "EDEEE8", 0.45), 64),
            lathe(
                "Collar", [(0.0034, 0.055), (0.0062, 0.055), (0.0066, 0.056), (0.0066, 0.066), (0.0062, 0.067), (0.0034, 0.067)], br, 96, closed=True
            ),
        ],
        (0, 0, 0),
    )
    lay(bpy.data.objects["Dropper"], (-0.074, -0.030, 0.0010), (0.030, -0.052, 0.0062))
    from stonelab_kit import drop

    drop("Serum", 0.0068, 0.55, a, (-0.083, -0.028, 0), seg=96)
    drop("Serum", 0.0032, 0.55, a, (-0.070, -0.052, 0), seg=72)
    drop("Serum", 0.0019, 0.6, a, (-0.098, -0.046, 0), seg=48)
    drop("Serum", 0.0013, 0.6, a, (-0.058, -0.062, 0), seg=48)
    shot((-0.02, -0.55, 0.250), (-0.004, 0.040, 0.022), 85, 5.6, (0.0, 0.085, 0.03))


def t_spa():
    stage("onyx", back="E9EDE6", sunk=0.8)
    bowl(m_brass("Bowl brass", "B58B45", 0.22), 0.098, 0.050, 0.0022, 0.42, (-0.012, 0.10, 0))
    n = 500
    a = np.linspace(-0.093, 0.093, n)
    X, Y = np.meshgrid(a, a, indexing="xy")
    r = np.hypot(X + 0.022, Y + 0.018)
    Z = 0.0400 + 0.00105 * np.sin(r * 640) * np.exp(-r * 30) * np.clip(r / 0.006, 0, 1)
    put(grid_mesh_("Water", X, Y, Z, m_water("Ripple", 0.03, 24), np.hypot(X, Y) > 0.0925), (-0.012, 0.10, 0))
    lf, st = m_leaf("Eucalyptus"), m_paint("Stem", "7A5A48", 0.6)
    wet = m_leaf("Floating leaf", "86A98F")
    b = next(q for q in wet.node_tree.nodes if q.type == "BSDF_PRINCIPLED")
    b.inputs["Specular IOR Level"].default_value, b.inputs["Roughness"].default_value = 0.05, 0.92
    ms = [leaf_mesh(1.0, k + 20) for k in range(4)]
    [m.materials.append(wet) for m in ms]
    for x, y, rz, k in ((0.030, 0.132, 0.5, 0.042), (0.058, 0.094, 2.0, 0.034), (-0.058, 0.140, 3.8, 0.037), (0.010, 0.050, 5.0, 0.028)):
        o = LINK(bpy.data.objects.new("Float", ms[int(k * 1000) % 4]))
        o.location, o.rotation_euler, o.scale = (x, y, 0.0416), (0.10, -0.07, rz), (k, k, k * 0.6)
    cg = m_glass("Candle glass", "DDEBE2", 1.5)
    wax = m_paint("Wax", "F5F0E2", 0.5)
    g = Graph("Wax2")
    wx = g.done(
        P(
            g,
            Base_Color=srgb("F6EFDD"),
            Roughness=0.42,
            Subsurface_Weight=0.8,
            Subsurface_Scale=0.02,
            Emission_Color=srgb("FFB765"),
            Emission_Strength=0.35,
        )
    )
    cx, cy = 0.128, 0.205
    put(
        lathe(
            "Tumbler", [(0, 0), (0.034, 0), (0.036, 0.002), (0.037, 0.078), (0.0362, 0.0788), (0.0352, 0.078), (0.0342, 0.007), (0, 0.006)], cg, 160
        ),
        (cx, cy, 0),
    )
    put(lathe("Wax", [(0, 0.0065), (0.0338, 0.0068), (0.0346, 0.044), (0.030, 0.0425), (0.012, 0.0415), (0, 0.0415)], wx, 120), (cx, cy, 0))
    tube("Wick", m_paint("Wick", "1A1512", 0.9), [(cx, cy, 0.041), (cx + 0.0006, cy, 0.047), (cx + 0.0018, cy, 0.0515)], 0.0007)
    fg = Graph("Flame")
    lw = xyz(fg)
    e = fg.n(
        "Emission",
        Color=fg.ramp(fg.math("DIVIDE", lw[2], 0.022), [(0.0, "3A5BFF"), (0.12, "FF9A3C"), (0.5, "FFD27A"), (1.0, "FFB04A")]),
        Strength=26.0,
    )
    put(
        lathe("Flame", [(0, 0), (0.0017, 0.0024), (0.0030, 0.0070), (0.0026, 0.0120), (0.0013, 0.0170), (0, 0.0220)], fg.done(e), 48),
        (cx + 0.0018, cy, 0.0490),
    )
    area("Flame light", (cx, cy, 0.062), (cx, cy - 0.1, 0), 0.012, 0.22, "FFB566")
    twig((-0.150, 0.000, 0.004), (-0.040, -0.062, 0.006), lf, st, 7, 0.026, 9, True)
    from stonelab_kit import drop

    drops(m_water(), 22, (-0.10, 0.13), (-0.09, 0.01), 0, (0.0008, 0.0030), ((-0.09, -0.03, 0.05),), 8)
    shot((-0.05, -0.55, 0.315), (0.006, 0.062, 0.030), 78, 4.5, (0.0, 0.08, 0.042))


def t_massage():
    stage("lime", sunk=1.0)
    [
        setattr(o, "location", (0.02, 0.09, 0))
        for o in folded_towel("Emerald towel", m_terry("Emerald terry", "14604D", "0A2C22"), (0.02, 0.09, 0), (0.40, 0.24), 2, 0.017, -0.16, 3)
    ]
    bs = m_basalt()
    z = 0.0345
    for i, (x, y, r, k, rz) in enumerate(
        ((-0.088, 0.050, 0.030, 0.46, 0.4), (-0.022, 0.062, 0.036, 0.44, 1.9), (0.050, 0.080, 0.033, 0.45, 0.9), (0.112, 0.100, 0.026, 0.48, 2.6))
    ):
        stone(bs, (x, y, z + r * k * 0.90), r, 1.12, 0.86, k, seed=i + 21, rot=rz, tilt=0.02 * (i - 1))
    stone(bs, (-0.026, 0.064, z + 0.036 * 0.44 * 1.86 + 0.024 * 0.46), 0.025, 1.1, 0.88, 0.46, seed=31, rot=0.6)
    gg = m_glass("Green glass", "5E9A7C", 1.5)
    gg2 = m_glass("Green glass thick", "7FB294", 1.5)
    x, y = 0.128, 0.225
    o = [
        (0, 0),
        (0.0290, 0),
        (0.0310, 0.002),
        (0.0310, 0.092),
        (0.0290, 0.100),
        (0.0150, 0.112),
        (0.0120, 0.118),
        (0.0120, 0.128),
        (0.0098, 0.128),
        (0.0098, 0.118),
        (0.0125, 0.111),
        (0.0265, 0.099),
        (0.0285, 0.091),
        (0.0285, 0.006),
        (0.0265, 0.0042),
        (0, 0.0042),
    ]
    put(lathe("Oil bottle", o, gg2, 160), (x, y, 0))
    put(
        lathe("Oil", [(0, 0.0044), (0.0264, 0.0044), (0.0284, 0.0062), (0.0284, 0.074), (0, 0.0735)], m_oil("Oil fill", "E7C160", 1.47, 18), 160),
        (x, y, 0),
    )
    br = m_brass("Pump", rough=0.18)
    put(lathe("Collar", [(0, 0.124), (0.0136, 0.124), (0.0140, 0.125), (0.0140, 0.140), (0.0130, 0.1415), (0, 0.1415)], br, 96), (x, y, 0))
    put(
        lathe(
            "Pump stem",
            [(0, 0.1415), (0.0032, 0.1415), (0.0032, 0.156), (0.0088, 0.1565), (0.0094, 0.1575), (0.0094, 0.1640), (0.0085, 0.1655), (0, 0.1655)],
            br,
            64,
        ),
        (x, y, 0),
    )
    tube("Spout", br, [(x, y, 0.1610), (x - 0.018, y - 0.012, 0.1612), (x - 0.034, y - 0.023, 0.1590), (x - 0.039, y - 0.0265, 0.1530)], 0.0027)
    from stonelab_kit import drop

    drop("Oil drop", 0.0085, 0.42, m_oil("Oil bead", "E7C160", 1.47, 60), (-0.135, -0.060, 0), seg=96)
    drop("Oil drop", 0.0040, 0.5, bpy.data.materials["Oil bead"], (-0.112, -0.074, 0), seg=72)
    drop("Oil drop", 0.0022, 0.5, bpy.data.materials["Oil bead"], (-0.146, -0.082, 0), seg=48)
    shot((-0.06, -0.60, 0.285), (0.002, 0.050, 0.050), 82, 5.0, (-0.01, 0.040, 0.06))


def t_lash():
    stage("lime", sunk=0.8, back="DCE7DF")
    cd = m_paint("Card", "F5F6F1", 0.5)
    blk = m_paint("Lash", "050505", 0.45)
    box("Tray", (0.112, 0.068, 0.0030), (0.012, 0.055, 0.0015), m_glass("Acrylic", "F4FAF6", 1.49), bevel=0.0012, rot=0.10)
    box("Card", (0.100, 0.058, 0.0006), (0.012, 0.055, 0.0033), cd, bevel=0.0002, rot=0.10)
    st = []
    r2 = random.Random(4)
    ca, sa = math.cos(0.10), math.sin(0.10)
    for row in range(7):
        y0 = -0.0225 + row * 0.0072
        L = (0.0078, 0.0084, 0.0090, 0.0098, 0.0104, 0.0110, 0.0116)[row]
        for i in range(440):
            x = -0.0465 + 0.093 * i / 439 + r2.gauss(0, 0.00006)
            q = L * r2.uniform(0.985, 1.0)
            c = 1.35 + r2.gauss(0, 0.03)
            pts = []
            for t in (0, 0.25, 0.5, 0.75, 1):
                a = c * t
                px, py, pz = x + r2.gauss(0, 0.00002) * t, y0 + q * math.sin(a) / c * 0.72, 0.0040 + q * (1 - math.cos(a)) / c
                X, Y = 0.012 + px * ca - py * sa, 0.055 + px * sa + py * ca
                pts.append((X, Y, pz))
            st.append(pts)
        box(
            "Strip",
            (0.0955, 0.0017, 0.0011),
            (0.012 - (y0 - 0.0004) * sa, 0.055 + (y0 - 0.0004) * ca, 0.0041),
            m_paint("Foam", "DDE6DF", 0.8) if row == 0 else bpy.data.materials["Foam"],
            bevel=0.0004,
            rot=0.10,
        )
    hairs("Lashes", blk, st, 0.000105, 0.000030)
    steel = m_brass("Tweezer brass", "B9985E", 0.13)
    for sg in (-1, 1):
        n1 = 120
        t = np.linspace(0, 1, n1)
        xx = t * 0.118
        wdt = 0.0044 * np.clip(1 - t, 0, 1) ** 0.55 * (1 + 0.25 * np.exp(-(((t - 0.25) / 0.2) ** 2))) + 0.00012
        gap = sg * (0.0004 + 0.0042 * np.sin(np.pi * np.clip(t * 0.98, 0, 1)) ** 1.1 + 0.0002 * t)
        tk = 0.00135 * (1 - 0.80 * np.clip((t - 0.30) / 0.70, 0, 1) ** 1.5)
        dz = -0.010 * np.clip((t - 0.74) / 0.26, 0, 1) ** 1.6
        V = []
        for i in range(n1):
            for a, b2 in ((-1, 0), (-0.9, 0.5), (0.9, 0.5), (1, 0), (0.9, -0.5), (-0.9, -0.5)):
                V.append((xx[i], gap[i] + (b2 + sg * 0.5) * tk[i], wdt[i] * a + dz[i]))
        F = [(i * 6 + k, i * 6 + (k + 1) % 6, i * 6 + 6 + (k + 1) % 6, i * 6 + 6 + k) for i in range(n1 - 1) for k in range(6)]
        o = mesh("Tweezer", V, F, steel)
        o.location, o.rotation_euler = (-0.092, -0.030, 0.0052), (math.radians(80), 0.0, math.radians(17))
        bv = o.modifiers.new("Bevel", "BEVEL")
        bv.width, bv.segments = 0.00025, 2
    fan = []
    bx, by = 0.0145, 0.0035
    for i in range(9):
        a = math.radians(68 + 5.6 * i)
        fan.append([(bx + math.cos(a) * 0.0112 * t, by + math.sin(a) * 0.0112 * t * 0.9, 0.0012 + 0.0052 * t * t) for t in (0, 0.3, 0.6, 1)])
    hairs("Fan", blk, fan, 0.00010, 0.000014)
    cup = m_glass("Jade", "9CC9AE", 1.5)
    lathe(
        "Glue stone",
        [(0, 0), (0.0170, 0), (0.0180, 0.001), (0.0180, 0.0062), (0.0170, 0.0070), (0.0120, 0.0070), (0.0090, 0.0052), (0, 0.0046)],
        m_stone("Jade stone", cyl=0.018, w=0.10, h=0.2, offs=(0.18, 0.86)),
        128,
    ).location = (-0.074, 0.098, 0)
    shot((-0.030, -0.165, 0.108), (-0.004, 0.020, 0.000), 76, 16, (0.010, 0.006, 0.005))


def spoolie(loc, rot):
    h, br = m_paint("Handle", "0F4236", 0.22), m_brass("Ferrule", rough=0.16)
    wire = m_paint("Wire", "8B8F8D", 0.3)
    r2 = random.Random(6)
    st = []
    for i in range(1500):
        t = i / 1500
        a = t * 2 * math.pi * 11 + r2.gauss(0, 0.10) + (math.pi if i % 2 else 0)
        z = 0.118 + 0.026 * t
        L = 0.0030 * (0.55 + 0.45 * math.sin(math.pi * min(t * 1.1 + 0.1, 1)))
        st.append([(0, 0, z), (math.cos(a) * L * 0.5, math.sin(a) * L * 0.5, z + 0.0002), (math.cos(a) * L, math.sin(a) * L, z + 0.0006)])
    return join(
        "Spoolie",
        [
            lathe("Handle", [(0, 0), (0.0020, 0.0004), (0.0029, 0.006), (0.0033, 0.045), (0.0028, 0.092), (0, 0.092)], h, 64),
            lathe("Ferrule", [(0, 0.090), (0.0030, 0.090), (0.0032, 0.092), (0.0028, 0.108), (0.0016, 0.114), (0, 0.114)], br, 64),
            lathe("Wire", [(0, 0.11), (0.0006, 0.11), (0.0006, 0.1450), (0, 0.1452)], wire, 16),
            hairs("Nylon", m_paint("Nylon", "141414", 0.35), st, 0.00005, 0.00004),
        ],
        loc,
        rot,
    )


def angled(loc, rot):
    h, br = m_paint("Handle", "0F4236", 0.22), m_brass("Ferrule", rough=0.16)
    r2 = random.Random(7)
    st = []
    for _ in range(1500):
        x, y = r2.uniform(-0.0034, 0.0034), r2.uniform(-0.0008, 0.0008)
        L = 0.0088 + 0.0030 * (x / 0.0034) + r2.gauss(0, 0.0002)
        st.append([(x * 0.9, y, 0.112), (x, y * 0.8, 0.112 + L * 0.5), (x * 1.04, y * 0.35, 0.112 + L)])
    f = lathe("Ferrule", [(0, 0.090), (0.0030, 0.090), (0.0032, 0.092), (0.0030, 0.104), (0.0034, 0.114), (0, 0.114)], br, 64)
    return join(
        "Angled",
        [
            lathe("Handle", [(0, 0), (0.0020, 0.0004), (0.0029, 0.006), (0.0033, 0.045), (0.0028, 0.092), (0, 0.092)], h, 64),
            f,
            hairs("Taklon", m_paint("Taklon", "3A241A", 0.4), st, 0.00006, 0.00003),
        ],
        loc,
        rot,
    )


def t_brow():
    stage("terr", sunk=0.9, back="E9EDE6")
    bowl(m_stone("Tint cup", cyl=0.02, w=0.10, h=0.2, **STONE[4]), 0.021, 0.013, 0.0016, 0.6, (0.030, 0.060, 0))
    g = Graph("Tint")
    tn = g.done(
        P(g, Base_Color=srgb("2A1A12"), Roughness=0.22, Specular_IOR_Level=0.5, Normal=g.bump(g.noise(g.coords(), 160, 3, 0.6), 0.15, 0.0005))
    )
    n = 160
    a = np.linspace(-0.0188, 0.0188, n)
    X, Y = np.meshgrid(a, a, indexing="xy")
    R = np.hypot(X, Y)
    put(
        grid_mesh_(
            "Tint",
            X,
            Y,
            0.0084 + 0.0007 * np.sin(np.arctan2(Y, X) * 2 + R * 420) * np.exp(-(((R - 0.008) / 0.006) ** 2)) + 0.0010 * (R / 0.018) ** 4,
            tn,
            R > 0.0184,
        ),
        (0.030, 0.060, 0),
    )
    lay(spoolie((0, 0, 0), (0, 0, 0)), (0.060, -0.046, 0.0036), (-0.070, 0.018, 0.0036))
    lay(angled((0, 0, 0), (0, 0, 0)), (0.070, -0.022, 0.0036), (-0.050, 0.030, 0.0036))
    sp = m_paint("Spool wood", "E3D9C2", 0.5)
    wx, wy = -0.052, 0.098
    put(
        lathe(
            "Spool",
            [
                (0, 0),
                (0.0135, 0),
                (0.0140, 0.0006),
                (0.0140, 0.0028),
                (0.0075, 0.0060),
                (0.0075, 0.0240),
                (0.0140, 0.0272),
                (0.0140, 0.0294),
                (0.0135, 0.0300),
                (0, 0.0300),
            ],
            sp,
            96,
        ),
        (wx, wy, 0),
    )
    th = Graph("Thread")
    q = xyz(th)
    w = th.n("TexWave", Scale=620.0, Distortion=0.4, Detail=1)
    w.bands_direction = "Z"
    th.t.links.new(th.coords(), w.inputs[0])
    tm = th.done(
        P(th, Base_Color=th.mix(w.outputs[1], "B9C9BC", "F6F7F2"), Roughness=0.7, Normal=th.bump(w.outputs[1], 0.8, 0.0004), Sheen_Weight=0.3)
    )
    put(
        lathe(
            "Thread",
            [(0.0070, 0.0062), (0.0112, 0.0068), (0.0116, 0.0110), (0.0117, 0.0150), (0.0115, 0.0196), (0.0110, 0.0234), (0.0070, 0.0240)],
            tm,
            128,
            closed=True,
        ),
        (wx, wy, 0),
    )
    tube(
        "Loose",
        m_paint("Cotton", "F1F2EC", 0.8),
        [
            (wx + 0.0114, wy - 0.004, 0.012),
            (wx + 0.024, wy - 0.024, 0.003),
            (wx + 0.010, wy - 0.042, 0.0004),
            (wx + 0.030, wy - 0.052, 0.0004),
            (wx + 0.046, wy - 0.040, 0.0004),
            (wx + 0.056, wy - 0.050, 0.0004),
        ],
        0.00020,
    )
    folded_towel("Towel", m_terry("Terry"), (0.120, 0.200, 0), (0.20, 0.14), 2, 0.012, 0.2, 5)
    from stonelab_kit import drop

    drops(m_water(), 8, (0.0, 0.09), (-0.05, 0.02), 0, (0.0008, 0.002), (), 9)
    shot((-0.035, -0.275, 0.205), (-0.006, 0.034, 0.004), 80, 7.1, (-0.004, 0.026, 0.006))


def t_pedicure():
    stage("terr", sunk=0.9, by=0.8, back="E9EDE6", edge=-0.6)
    R = 0.175
    m = limestone("Basin", "E9EAE2", 0.5)
    bowl(m, R, 0.092, 0.012, 0.62, (0.02, 0.16, 0), 0.003)
    n = 520
    a = np.linspace(-R, R, n)
    X, Y = np.meshgrid(a, a, indexing="xy")
    r = np.hypot(X - 0.045, Y + 0.035)
    put(
        grid_mesh_(
            "Water",
            X,
            Y,
            0.0720 + 0.0011 * np.sin(r * 330) * np.exp(-r * 17) * np.clip(r / 0.01, 0, 1),
            m_water("Bath", 0.05, 16),
            np.hypot(X, Y) > R - 0.0150,
        ),
        (0.02, 0.16, 0),
    )
    lf = m_leaf("Eucalyptus")
    ms = [leaf_mesh(1.0, k + 20) for k in range(4)]
    [q.materials.append(lf) for q in ms]
    r2 = random.Random(3)
    for i in range(9):
        t, q = r2.uniform(0, 6.28), R * 0.72 * math.sqrt(r2.random())
        o = LINK(bpy.data.objects.new("Float", r2.choice(ms)))
        k = r2.uniform(0.028, 0.042)
        o.location, o.rotation_euler, o.scale = (
            (0.02 + q * math.cos(t), 0.16 + q * math.sin(t), 0.0735),
            (r2.uniform(-0.05, 0.05), r2.uniform(-0.05, 0.05), r2.uniform(0, 6.28)),
            (k, k, k * 0.5),
        )
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1)
    o = bpy.context.object
    v = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get("co", v)
    v = v.reshape(-1, 3)
    e = 0.72
    p = np.sign(v) * np.abs(v) ** e * np.array([0.040, 0.027, 0.018])

    def cells(P0, f, seed):
        q = P0 * f
        b = np.floor(q)
        best = np.full(len(q), 9.0)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for dz in (-1, 0, 1):
                    c = b + (dx, dy, dz)
                    hsh = np.sin(c @ np.array([[12.98, 39.34, 73.15], [78.23, 11.13, 52.23], [37.71, 83.15, 9.15]]) + seed) * 43758.54
                    jt = hsh - np.floor(hsh)
                    best = np.minimum(best, np.linalg.norm(q - c - jt, axis=1))
        return best

    d = (
        -0.0030 * np.clip(1 - cells(p, 190, 1) / 0.55, 0, 1)
        - 0.0016 * np.clip(1 - cells(p, 420, 2) / 0.6, 0, 1)
        - 0.0007 * np.clip(1 - cells(p, 900, 3) / 0.6, 0, 1)
    )
    nr = v / np.linalg.norm(v, axis=1)[:, None]
    o.data.vertices.foreach_set("co", (p + nr * d[:, None]).ravel())
    o.data.update()
    [setattr(f, "use_smooth", True) for f in o.data.polygons]
    g = Graph("Pumice")
    o.data.materials.append(
        g.done(P(g, Base_Color=g.mix(g.noise(g.coords(), 60, 5, 0.6), "A9A79C", "D8D6CB"), Roughness=0.95, Specular_IOR_Level=0.2))
    )
    o.location, o.rotation_euler = (-0.128, -0.075, 0.0175), (0, 0, 0.35)
    wd = Graph("Wood")
    q = wd.coords((1, 14, 1))
    nn = wd.noise(q, 22, 5, 0.6, 1.4)
    wood = wd.done(P(wd, Base_Color=wd.mix(nn, "BFA37C", "D8C3A0"), Roughness=0.5, Normal=wd.bump(nn, 0.12, 0.0006)))
    grit = Graph("Grit")
    gn = grit.noise(grit.coords(), 1500, 2, 0.8)
    gm = grit.done(P(grit, Base_Color=grit.mix(gn, "2E5C4B", "0F3D33"), Roughness=0.9, Normal=grit.bump(gn, 1.0, 0.0006)))
    o2 = box("File", (0.190, 0.026, 0.0050), (-0.020, -0.140, 0.0036), wood, bevel=0.0022, rot=0.20, seg=5)
    box("Grit", (0.092, 0.0235, 0.0014), (-0.020 + 0.046 * math.cos(0.20), -0.140 + 0.046 * math.sin(0.20), 0.0066), gm, bevel=0.0005, rot=0.20)
    ter = m_terry("Terry")
    [towel_roll(f"Roll{i}", ter, (x, y, z), 0.040, 0.22, rz, i + 4, 3.0) for i, (x, y, z, rz) in enumerate(((0.245, 0.120, 0.040, 0.5),))]
    from stonelab_kit import drop

    drops(m_water(), 20, (-0.10, 0.20), (-0.17, -0.05), 0, (0.001, 0.0035), ((-0.128, -0.075, 0.05), (-0.02, -0.14, 0.05), (0.05, -0.12, 0.05)), 12)
    shot((-0.06, -0.86, 0.520), (0.008, 0.055, 0.022), 74, 5.6, (0.0, 0.06, 0.06))


def t_laser():
    stage("deep", sunk=0.55, back="DCE7DF", key=1.05)
    wh = m_paint("Shell", "F1F3EE", 0.24)
    gn, br = m_paint("Band", "0F4A3B", 0.3), m_brass("Neck", rough=0.18)
    L = [
        (0, 0),
        (0.0105, 0),
        (0.0122, 0.002),
        (0.0128, 0.010),
        (0.0126, 0.060),
        (0.0135, 0.090),
        (0.0165, 0.112),
        (0.0170, 0.122),
        (0.0160, 0.126),
        (0, 0.126),
    ]
    win = Graph("Window")
    wm = win.done(
        P(
            win,
            Base_Color=srgb("0B3C46"),
            Roughness=0.02,
            Specular_IOR_Level=1.0,
            Coat_Weight=1.0,
            Emission_Color=srgb("8FF0D6"),
            Emission_Strength=0.55,
        )
    )
    parts = [
        lathe("Shell", L, wh, 160),
        lathe("Seam", [(0.01285, 0.0300), (0.01320, 0.0302), (0.01320, 0.0330), (0.01285, 0.0332)], gn, 128, closed=True),
        lathe(
            "Neck", [(0.0100, 0.125), (0.0148, 0.125), (0.0152, 0.1262), (0.0146, 0.1360), (0.0136, 0.1376), (0.0100, 0.1376)], br, 160, closed=True
        ),
        lathe("Glass", [(0, 0.1366), (0.0100, 0.1366), (0.0104, 0.1370), (0.0104, 0.1384), (0.0098, 0.1390), (0, 0.1390)], wm, 128),
        lathe(
            "Strain",
            [
                (0, -0.030),
                (0.0045, -0.030),
                (0.0048, -0.028),
                (0.0052, -0.026),
                (0.0050, -0.022),
                (0.0060, -0.020),
                (0.0058, -0.016),
                (0.0070, -0.014),
                (0.0068, -0.010),
                (0.0082, -0.008),
                (0.0082, 0.001),
                (0, 0.001),
            ],
            gn,
            64,
        ),
    ]
    b2 = box("Button", (0.0075, 0.0030, 0.0160), (0, -0.0126, 0.072), gn, bevel=0.0014, seg=4)
    parts.append(b2)
    parts.append(lathe("Ring light", [(0.0060, 0), (0.0068, 0), (0.0068, 0.0005), (0.0060, 0.0005)], m_emit("Status", "9AF2D0", 5), 48, closed=True))
    parts[-1].location, parts[-1].rotation_euler = (0, -0.0131, 0.050), (math.radians(90), 0, 0)
    st = [(0, 0, 0.0), (0.0, 0, 0.0)]
    o = join("Handpiece", parts, (0, 0, 0))
    HA, HB = Vector((0.052, -0.012, 0.0330)), Vector((-0.060, 0.060, 0.0330))
    lay(o, HA, HB, 2.4)
    stand = m_stone("Rest", cyl=0.03, w=0.2, h=0.4, **STONE[5])
    d = (HB - HA).normalized()
    ang = math.atan2(d.y, d.x)
    for q in (0.022, 0.100):
        p = HA + d * q
        box("Rest", (0.020, 0.036, 0.0205 if q < 0.05 else 0.0185), (p.x, p.y, 0.01025 if q < 0.05 else 0.00925), stand, bevel=0.003, rot=ang, seg=5)
    e = HA - d * 0.030
    tube(
        "Cable",
        m_paint("Cable", "DDE3DD", 0.4),
        [
            tuple(e),
            tuple(e - d * 0.030 + Vector((0, 0, -0.016))),
            tuple(e - d * 0.060 + Vector((0.002, -0.010, -0.0292))),
            tuple(e - d * 0.070 + Vector((-0.030, -0.042, -0.0292))),
            tuple(e + Vector((-0.060, -0.062, -0.0292))),
            tuple(e + Vector((-0.170, -0.036, -0.0292))),
        ],
        0.0036,
    )
    folded_towel("Towel", m_terry("Terry"), (0.115, 0.230, 0), (0.24, 0.16), 3, 0.013, 0.15, 6)
    shot((-0.03, -0.50, 0.240), (0.000, 0.050, 0.026), 82, 5.6, (0.02, 0.055, 0.035))


# ------------------------------------------------------------------ products
def vessel2(n, loc=(0, 0, 0), rz=0.0, lift=0.0, cream=False):
    """The five bottles at true size. Glass and cap share one diameter, so a closed bottle reads as a drilled core."""
    u = 0.1
    br = bpy.data.materials.get("Ring brass") or m_brass("Ring brass", rough=0.18)
    lab = {1: "cleanser", 2: "essence", 3: "serum", 4: "cream", 5: "protect"}[n]
    R, body, cap = {
        1: (0.025, 0.108, 0.036),
        2: (0.0215, 0.116, 0.036),
        3: (0.019, 0.090, 0.036),
        4: (0.034, 0.030, 0.019),
        5: (0.020, 0.094, 0.036),
    }[n]
    w, b, rb = (0.0050 if n == 4 else 0.0028), (0.007 if n == 4 else 0.010), 0.0013
    Ri = R - w
    gl = {1: lambda: m_glass("Frost", "EAF3EC", 1.5, 0.28), 5: lambda: m_ceramic("Porcelain", "F2F2EC", 0.20)}.get(
        n, lambda: bpy.data.materials.get("Bottle glass") or m_glass("Bottle glass", "F3FAF6", 1.5)
    )()
    parts = []
    if n == 5:
        parts.append(lathe("Body", cylinder_profile(R, 0, body, 0.0012), gl, 200))
    else:
        prof = (
            [(0, 0)]
            + arc(R - rb, rb, rb, -90, 0)
            + arc(R - rb, body - rb, rb, 0, 90)
            + [(Ri + 0.0006, body), (Ri, body - 0.0006), (Ri, b + 0.0035)]
            + arc(Ri - 0.0035, b + 0.0035, 0.0035, 0, -90)[1:]
            + [(0, b)]
        )
        parts.append(lathe("Glass", prof, gl, 200))
        lq = {
            1: lambda: m_paint("Gel", "E4ECE0", 0.4),
            2: lambda: m_oil("Essence fill", "E3EFE4", 1.34, 9),
            3: lambda: m_oil("Serum fill", "EBCB83", 1.38, 24),
            4: lambda: m_cream(),
        }[n]()
        lv = body - 0.003 if n == 4 else b + (body - b) * (0.90 if n == 1 else 0.80)
        e = 0.00012
        parts.append(
            lathe(
                "Fill",
                [(0, b - e)] + arc(Ri - 0.0035, b + 0.0035, 0.0035 + e, -90, 0) + [(Ri + e, lv), (Ri - 0.0010, lv - 0.0004), (0, lv - 0.0004)],
                lq,
                200,
            )
        )
    parts.append(
        lathe(
            "Ring",
            [
                (0, body + 0.0001),
                (R - 0.0010, body + 0.0001),
                (R - 0.0006, body + 0.0005),
                (R - 0.0006, body + 0.0013),
                (R - 0.0010, body + 0.0016),
                (0, body + 0.0016),
            ],
            br,
            200,
        )
    )
    c = lathe("Cap", cylinder_profile(R, 0, cap, 0.0009), cap_mat(n, R), 200)
    c.location.z = body + 0.0018 + lift
    parts.append(c)
    if n == 3 and lift:
        t = lathe(
            "Pipette",
            [
                (0, b + 0.010),
                (0.0006, b + 0.010),
                (0.0013, b + 0.016),
                (0.0017, b + 0.024),
                (0.0017, body),
                (0.0012, body),
                (0.0012, b + 0.024),
                (0, b + 0.012),
            ],
            bpy.data.materials.get("Tube") or m_paint("Tube", "F1F4EE", 0.30),
            64,
        )
        t.location.z = lift
        parts.append(t)
    lw, lh, lz = {1: (0.042, 0.048, 0.029), 2: (0.038, 0.046, 0.033), 3: (0.035, 0.042, 0.026), 4: (0.046, 0.018, 0.007), 5: (0.036, 0.042, 0.027)}[n]
    parts.append(label_shell("Label", R, lz, lz + lh, lw, mat_label("Label " + lab, f"label_{lab}.png"), eps=0.00014))
    return join(f"P{n}", parts, loc, (0, 0, rz))


def m_cream(c="F6F3EA"):
    g = Graph("Cream")
    return g.done(
        P(
            g,
            Base_Color=srgb(c),
            Roughness=0.36,
            Subsurface_Weight=0.5,
            Subsurface_Scale=0.006,
            Specular_IOR_Level=0.45,
            Normal=g.bump(g.noise(g.coords(), 60, 3, 0.5), 0.08, 0.0008),
        )
    )


def rock(top=0.0, R=0.085, seed=1, h=0.05, mat=None):
    """A rough-sawn offcut to stand things on: flat cut on top, broken round the side."""
    r2 = np.random.default_rng(seed)
    n, m = 260, 60
    th = np.linspace(0, 2 * math.pi, n, endpoint=False)
    z = np.linspace(0, 1, m)
    T, Zz = np.meshgrid(th, z, indexing="ij")
    cx, cy = np.cos(T), np.sin(T)
    poly = 1 / np.max([np.cos(T - a) for a in np.sort(r2.uniform(0, 6.283, 9))], 0).clip(0.62, 1)
    rr = (
        R
        * np.minimum(poly, 1.28)
        * (
            1
            + 0.05 * fbm(cx * 3 + seed, cy * 3 + Zz * 2.4, 4, seed)
            + 0.035 * np.floor(3 * fbm(cx * 2.2 + Zz, Zz * 5 + seed, 3, seed + 3)) / 3
            + 0.012 * fbm(cx * 14, cy * 14 + Zz * 12, 3, 5)
        )
    )
    V = np.stack([rr * cx * 1.25, rr * cy, top - h * (1 - Zz)], -1).reshape(-1, 3)
    i = np.arange(n * m).reshape(n, m)
    F = np.stack([i[:, :-1], np.roll(i, -1, 0)[:, :-1], np.roll(i, -1, 0)[:, 1:], i[:, 1:]], -1).reshape(-1, 4).tolist() + [tuple(i[:, -1].tolist())]
    o = mesh("Rock", V.tolist(), F, mat, smooth=False)
    b = o.modifiers.new("Bevel", "BEVEL")
    b.width, b.segments, b.limit_method, b.angle_limit = 0.0008, 2, "ANGLE", math.radians(50)
    return o


def product(n, top="lime", back="E9EDE6", lift=0.0, wide=False):
    stage(top, back=back, sunk=1.05)
    R = {1: 0.025, 2: 0.0215, 3: 0.019, 4: 0.034, 5: 0.020}[n]
    tot = {1: 0.146, 2: 0.154, 3: 0.128, 4: 0.051, 5: 0.132}[n]
    mat = m_stone("Offcut", flat=False, w=0.30, h=0.62, rough=0.30, **STONE[{1: 4, 2: 5, 3: 5, 4: 2, 5: 3}[n]])
    zt = 0.034
    rock(zt, 0.062, n + 2, 0.034, mat).location = (0.0, 0.060, 0)
    vessel2(n, (0.0, 0.050, zt + 0.0002), 0, lift)
    lf, st = m_leaf("Eucalyptus"), m_paint("Stem", "7A5A48", 0.6)
    twig((0.060, 0.150, 0.006), (0.175, 0.040, 0.030), lf, st, 7, 0.030, n + 3, True)
    drops(m_water(), 14, (-0.15, 0.06), (-0.10, 0.02), 0, (0.0008, 0.0028), ((0, 0.06, 0.10),), n)
    c = zt + (tot + lift) * 0.47
    shot((-0.05, -0.66, c + 0.070), (0, 0.05, c), 92 if n != 4 else 100, 6.3, (-0.004, 0.05 - R, zt + tot * 0.5))


def plate(n=3):
    """The serum picture without the serum: its shadow and its light stay. The live 3D bottle is drawn over this."""
    product(n)
    for o in bpy.data.objects:
        if o.parent and o.parent.name.startswith(f"P{n}"):
            o.visible_camera = False


def order(m=0):
    stage("lime", back="E9EDE6", sunk=1.1, by=0.75, edge=-0.95 if m else -0.30)
    xs = (-0.150, -0.082, -0.018, 0.060, 0.138)
    ys = (0.150, 0.110, 0.070, 0.035, 0.010)
    hs = (0.074, 0.056, 0.038, 0.022, 0.0)
    for n, (x, y, h) in enumerate(zip(xs, ys, hs), 1):
        if h:
            put(
                lathe("Plinth", cylinder_profile(0.040, 0, h, 0.0010), m_stone(f"Plinth {n}", cyl=0.04, w=0.30, h=0.62, rough=0.18, **STONE[n]), 200),
                (x, y, 0),
            )
        vessel2(n, (x, y, h + 0.0001))
    twig((0.150, 0.190, 0.006), (0.300, 0.090, 0.030), m_leaf("Eucalyptus"), m_paint("Stem", "7A5A48", 0.6), 9, 0.032, 8, True)
    if m:
        shot((0.0, -1.02, 0.215), (0.0, 0.060, 0.172), 48, 8, (0.0, 0.06, 0.09))
    else:
        shot((-0.085, -0.95, 0.205), (-0.092, 0.060, 0.128), 58, 8, (0.0, 0.06, 0.09))


def corestack():
    stage("lime", back="E9EDE6", sunk=1.1)
    z = 0.0
    for n in range(1, 6):
        put(
            lathe("Disc", cylinder_profile(0.036, 0, 0.0245, 0.0009), m_stone(f"Disc {n}", cyl=0.036, w=0.24, h=0.5, rough=0.05, **STONE[n]), 220),
            (0, 0.05, z + 0.0001),
            (0, 0, n * 1.3),
        )
        z += 0.0247
    twig((0.050, 0.160, 0.006), (0.170, 0.050, 0.026), m_leaf("Eucalyptus"), m_paint("Stem", "7A5A48", 0.6), 7, 0.030, 12, True)
    shot((-0.05, -0.66, 0.150), (0, 0.05, 0.062), 95, 6.3, (0, 0.015, 0.065))


def disc(n):
    """One stone of the five on nothing, for the page to stack."""
    s = bpy.context.scene
    s.render.film_transparent = True
    put(
        lathe("Disc", cylinder_profile(0.050, 0, 0.031, 0.0012), m_stone(f"Disc {n}", cyl=0.050, w=0.30, h=0.62, rough=0.05, **STONE[n]), 260),
        (0, 0, 0),
        (0, 0, n * 1.3),
    )
    area("Window", (-0.75, -0.42, 0.42), (0, 0, 0.015), 0.5, 6.4, "F6F8FF", 0.7)
    area("Fill", (0.8, -0.7, 0.5), (0, 0, 0.01), 0.8, 1.7, "FFF4E2")
    area("Top", (0, 0.3, 0.9), (0, 0, 0), 0.7, 2.4, "FFFFFF")
    w = bpy.data.worlds.new("Sky")
    s.world = w
    w.use_nodes = True
    bg = next(q for q in w.node_tree.nodes if q.type == "BACKGROUND")
    bg.inputs[0].default_value = srgb("E9EEEA")
    bg.inputs[1].default_value = 0.45
    shot((0, -1.0, 0.225), (0, 0, 0.013), 268, 32, (0, -0.05, 0.015))


def slab(rough):
    """Before and after, on stone: the same face sawn, then polished."""
    s = bpy.context.scene
    stage("lime", back="E9EDE6", sunk=0.9)
    g = Graph("Sawn" if rough else "Polished")
    o = xyz(g)
    vec = comb(g, g.math("ADD", g.math("DIVIDE", o[0], 0.62), 0.20), g.math("ADD", g.math("DIVIDE", o[2], 1.50), 0.36))
    c, r = img(g, "onyx_col.png", vec, ext="MIRROR"), img(g, "onyx_rough.png", vec, True, "MIRROR")
    n = g.noise(g.coords(), 60, 6, 0.65)
    f2 = g.noise(g.coords((1, 1, 9)), 55, 4, 0.6)
    ar = g.n("TexWave", Scale=34.0, Distortion=1.0, Detail=3)
    ar.wave_type = "RINGS"
    ar.rings_direction = "Y"
    g.t.links.new(g.coords(loc=(-0.35, 0, 0.62)), ar.inputs[0])
    if rough:
        h = g.math("ADD", g.math("ADD", g.math("MULTIPLY", n, 0.5), g.math("MULTIPLY", ar.outputs[1], 0.5)), g.math("MULTIPLY", f2, 0.35))
        col = g.mix(0.62, c.outputs[0], g.ramp(n, [(0.3, "B9BFB4"), (0.7, "E6E8E0")]))
        m = g.done(P(g, Base_Color=col, Roughness=0.95, Specular_IOR_Level=0.2, Normal=g.bump(h, 0.75, 0.0022)))
    else:
        m = g.done(
            P(
                g,
                Base_Color=c.outputs[0],
                Roughness=g.math("ADD", 0.035, g.math("MULTIPLY", r.outputs[0], 0.22)),
                Specular_IOR_Level=0.6,
                Subsurface_Weight=0.2,
                Subsurface_Scale=0.004,
            )
        )
    box("Slab", (0.46, 0.05, 0.285), (0, 0.16, 0.1425), m, bevel=0.0012)
    shot((-0.03, -0.62, 0.175), (0, 0.13, 0.140), 52, 9, (0, 0.135, 0.14))


T = {
    "t_facial": t_facial,
    "t_skin": t_skin,
    "t_spa": t_spa,
    "t_massage": t_massage,
    "t_lash": t_lash,
    "t_brow": t_brow,
    "t_pedicure": t_pedicure,
    "t_laser": t_laser,
    "t_full": lambda: order(1),
}
S2 = {k: (960, 1200, f) for k, f in T.items()}
S2.update({f"p{n}": (960, 1200, (lambda q: lambda: product(q))(n)) for n in range(1, 6)})
S2.update(
    {
        "p3_open": (960, 1200, lambda: product(3, "onyx", "E4EAE3", 0.052)),
        "p3_plate": (960, 1200, plate),
        "core": (960, 1200, corestack),
        "order": (1920, 1080, order),
        "order_m": (1080, 1620, lambda: order(1)),
        "slab_rough": (1440, 960, lambda: slab(1)),
        "slab_polished": (1440, 960, lambda: slab(0)),
    }
)
S2.update({f"disc_{n}": (900, 600, (lambda q: lambda: disc(q))(n)) for n in range(1, 6)})
if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--shot", default="t_facial")
    ap.add_argument("--pct", type=int, default=40)
    ap.add_argument("--spp", type=int, default=32)
    ap.add_argument("--th", type=float, default=0.05)
    ap.add_argument("--exp", type=float, default=0.0)
    ap.add_argument("--out", default="out")
    ap.add_argument("--crop", default="")
    ap.add_argument("--save", default="", help="a folder: write each scene to a .blend there, and do not render")
    a = ap.parse_args(ARGV)
    for n in a.shot.split(","):
        t = time.time()
        w, h, fn = S2[n]
        reset()
        s = setup(w, h, a.pct, a.spp, a.th)
        s.view_settings.exposure = a.exp
        fn()
        if a.save:
            keep_scene(f"{a.save}/{n}.blend")
            continue
        s.render.filepath = os.path.abspath(a.out + "/" + n + ".png")
        if a.crop:
            x0, y0, x1, y1 = map(float, a.crop.split(","))
            s.render.use_border = s.render.use_crop_to_border = True
            s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0, x1, 1 - y1, 1 - y0
            s.render.filepath = os.path.abspath(a.out + "/crop_" + n + ".png")
        if s.render.film_transparent:
            s.render.image_settings.color_mode = "RGBA"
        os.makedirs(os.path.dirname(s.render.filepath), exist_ok=True)
        bpy.ops.render.render(write_still=True)
        print(f"DONE {n} {time.time() - t:.0f}s", flush=True)
