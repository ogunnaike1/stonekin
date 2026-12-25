"""
STONELABSKIN asset kit for Blender 4.2 LTS to 5.x (Cycles).

Shapes and material helpers shared by room.py, stills.py and bottles.py. The room and the trays are in metres; the bottles in bottles.py use 1 unit = 100 mm.
"""

import bpy, math, os
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, "textures")

# ---------------------------------------------------------------- colour ----


def srgb(h, a=1.0):
    """HEX to the linear RGBA that Blender's colour sockets expect."""
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)


# ----------------------------------------------------------------- scene ----
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.view_settings.exposure = 0.0
    return s


def world(s, hexcol="F0EFE9", strength=0.6, top=None):
    w = bpy.data.worlds.new("World")
    s.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = srgb(hexcol)
    bg.inputs[1].default_value = strength
    if top:  # vertical two-tone so glass has something to refract
        geo, sep = nt.nodes.new("ShaderNodeNewGeometry"), nt.nodes.new("ShaderNodeSeparateXYZ")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.35, 0.75
        ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = srgb(hexcol), srgb(top)
        m = nt.nodes.new("ShaderNodeMapRange")
        m.inputs[1].default_value, m.inputs[2].default_value = -1, 1
        nt.links.new(geo.outputs["Incoming"], sep.inputs[0])
        nt.links.new(sep.outputs[2], m.inputs[0])
        nt.links.new(m.outputs[0], ramp.inputs[0])
        nt.links.new(ramp.outputs[0], bg.inputs[0])
    return w


def area(name, loc, target, size, power, col="FFFFFF", size_y=None, spread=180, caustics=False, camera=False):
    l = bpy.data.lights.new(name, "AREA")
    l.energy, l.color = power, srgb(col)[:3]
    l.shape, l.size, l.size_y = "RECTANGLE", size, size_y or size
    l.spread = math.radians(spread)
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    o.visible_camera = camera
    if caustics:
        l.cycles.is_caustics_light = True
    return o


def sun(name, direction, power, angle=1.0, col="FFF1DC", caustics=False):
    l = bpy.data.lights.new(name, "SUN")
    l.energy, l.angle, l.color = power, math.radians(angle), srgb(col)[:3]
    o = bpy.data.objects.new(name, l)
    bpy.context.scene.collection.objects.link(o)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector(direction).to_track_quat("-Z", "Y")
    if caustics:
        l.cycles.is_caustics_light = True
    return o


def aim(o, target):
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(target) - Vector(o.location)).to_track_quat("-Z", "Y")


def camera(loc, target, lens=70, fstop=None, focus=None, shift=(0, 0)):
    cam = bpy.data.cameras.new("Camera")
    cam.lens, cam.shift_x, cam.shift_y = lens, *shift
    cam.clip_start = 0.01
    o = bpy.data.objects.new("Camera", cam)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    if fstop:
        cam.dof.use_dof = True
        cam.dof.aperture_fstop = fstop
        cam.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    bpy.context.scene.camera = o
    return o


# ----------------------------------------------------------------- mesh -----
def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mesh(name, verts, faces, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate()
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    o = link(bpy.data.objects.new(name, me))
    if mat:
        me.materials.append(mat)
    return o


def grid_mesh(name, X, Y, Z, mat=None, mask=None):
    """Height-field from numpy grids. mask=True removes a cell."""
    n, m = X.shape
    v = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    i = np.arange(n * m).reshape(n, m)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    if mask is not None:
        k = (mask[:-1, :-1] | mask[:-1, 1:] | mask[1:, 1:] | mask[1:, :-1]).ravel()
        f = f[~k]
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.astype(np.float32).ravel())
    me.loops.add(f.size)
    me.loops.foreach_set("vertex_index", f.astype(np.int32).ravel())
    me.polygons.add(len(f))
    me.polygons.foreach_set("loop_start", np.arange(0, f.size, 4, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    me.update(calc_edges=True)
    o = link(bpy.data.objects.new(name, me))
    if mat:
        me.materials.append(mat)
    return o


def support(profile, d=0.004, longer=0.03):
    """Holding loops at both ends of every long run, so shading normals stay square to the wall.
    Without them a tall glass or liquid wall refracts as if it bulged, and the contents go black."""
    out = [profile[0]]
    for (r0, z0), (r1, z1) in zip(profile, profile[1:]):
        L = math.hypot(r1 - r0, z1 - z0)
        if L > longer:
            k = d / L
            out += [(r0 + (r1 - r0) * k, z0 + (z1 - z0) * k), (r1 - (r1 - r0) * k, z1 - (z1 - z0) * k)]
        out.append((r1, z1))
    return out


def lathe(name, profile, mat=None, seg=128, closed=False):
    """Revolve [(r, z), ...] round Z. r=0 at an end makes a pole."""
    profile = support(profile)
    v, f, rings = [], [], []
    for r, z in profile:
        if r < 1e-6:
            rings.append([len(v)])
            v.append((0, 0, z))
        else:
            rings.append(list(range(len(v), len(v) + seg)))
            v += [(r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z) for k in range(seg)]
    pairs = list(zip(rings, rings[1:])) + ([(rings[-1], rings[0])] if closed else [])
    for a, b in pairs:
        for k in range(seg):
            k2 = (k + 1) % seg
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                f.append((a[0], b[k2], b[k]))
            elif len(b) == 1:
                f.append((a[k], a[k2], b[0]))
            else:
                f.append((a[k], a[k2], b[k2], b[k]))
    o = mesh(name, v, f, mat)
    o.data.set_sharp_from_angle(angle=math.radians(40))
    return o


def arc(cx, cz, r, a0, a1, n=6):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def cylinder_profile(R, z0, z1, bevel):
    return [(0, z0)] + arc(R - bevel, z0 + bevel, bevel, -90, 0) + arc(R - bevel, z1 - bevel, bevel, 0, 90) + [(0, z1)]


def box(name, size, loc, mat=None, bevel=0.01, rot=0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, rot))
    o = bpy.context.object
    o.name, o.scale = name, size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("Bevel", "BEVEL")
    b.width, b.segments = bevel, seg
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.clear()
    if mat:
        o.data.materials.append(mat)
    return o


# --------------------------------------------------------------- noise ------
def _fade(t):
    return t * t * t * (t * (t * 6 - 15) + 10)


def perlin(x, y, seed=0):
    rng = np.random.default_rng(seed)
    p = np.concatenate([rng.permutation(256)] * 2)
    ang = rng.uniform(0, 2 * np.pi, 256)
    gx, gy = np.cos(ang), np.sin(ang)
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    xf, yf = x - xi, y - yi
    xi &= 255
    yi &= 255

    def g(ix, iy, dx, dy):
        h = p[(p[ix & 255] + iy) & 511 & 255 if False else (p[ix & 255] + (iy & 255)) % 256]
        return gx[h] * dx + gy[h] * dy

    u, v = _fade(xf), _fade(yf)
    a = g(xi, yi, xf, yf) * (1 - u) + g(xi + 1, yi, xf - 1, yf) * u
    b = g(xi, yi + 1, xf, yf - 1) * (1 - u) + g(xi + 1, yi + 1, xf - 1, yf - 1) * u
    return (a * (1 - v) + b * v) * 1.5


def fbm(x, y, octaves=5, seed=0, gain=0.5, lac=2.03):
    t, a, n = np.zeros_like(x), 1.0, 0.0
    for o in range(octaves):
        t += a * perlin(x * lac**o, y * lac**o, seed + o)
        n += a
        a *= gain
    return t / n


# ------------------------------------------------------------- materials ----
class Graph:
    """Small helper so node set-ups read top to bottom."""

    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.t.nodes.clear()
        self.out = self.t.nodes.new("ShaderNodeOutputMaterial")

    def n(self, kind, **inp):
        node = self.t.nodes.new("ShaderNode" + kind)
        for k, v in inp.items():
            self.set(node, k, v)
        return node

    def set(self, node, key, v):
        s = node.inputs[key] if isinstance(key, int) else node.inputs[key.replace("_", " ")]
        if hasattr(v, "outputs"):
            v = v.outputs[0]
        if isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, s)
        else:
            s.default_value = v

    def math(self, op, a, b=None, clamp=False):
        node = self.t.nodes.new("ShaderNodeMath")
        node.operation = op
        node.use_clamp = clamp
        self.set(node, 0, a)
        if b is not None:
            self.set(node, 1, b)
        return node.outputs[0]

    def ramp(self, fac, stops, mode="LINEAR"):
        if len(stops) > 32:  # a ramp holds 32 stops, so split and join
            k = len(stops) // 2
            lo, hi, cut = self.ramp(fac, stops[: k + 1], mode), self.ramp(fac, stops[k:], mode), stops[k][0]
            return self.mix(self.math("GREATER_THAN", fac, cut), lo, hi)
        node = self.t.nodes.new("ShaderNodeValToRGB")
        cr = node.color_ramp
        cr.interpolation = mode
        while len(cr.elements) > 1:
            cr.elements.remove(cr.elements[-1])
        cr.elements[0].position, cr.elements[0].color = stops[0][0], self._c(stops[0][1])
        for pos, col in stops[1:]:
            e = cr.elements.new(pos)
            e.color = self._c(col)
        self.set(node, 0, fac)
        return node.outputs[0]

    @staticmethod
    def _c(c):
        return srgb(c) if isinstance(c, str) else ((c,) * 3 + (1,) if isinstance(c, (int, float)) else c)

    def mix(self, fac, a, b, blend="MIX"):
        node = self.t.nodes.new("ShaderNodeMix")
        node.data_type, node.blend_type = "RGBA", blend
        self.set(node, 0, fac)
        for i, v in ((6, a), (7, b)):
            if isinstance(v, str):
                node.inputs[i].default_value = srgb(v)
            elif hasattr(v, "outputs"):
                self.t.links.new(v.outputs[0], node.inputs[i])
            elif isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, node.inputs[i])
            else:
                node.inputs[i].default_value = v
        return node.outputs[2]

    def bump(self, height, strength=0.3, distance=0.01, normal=None):
        node = self.t.nodes.new("ShaderNodeBump")
        node.inputs["Strength"].default_value, node.inputs["Distance"].default_value = strength, distance
        self.set(node, "Height", height)
        if normal:
            self.set(node, "Normal", normal)
        return node.outputs[0]

    def coords(self, scale=(1, 1, 1), space="Object", loc=(0, 0, 0)):
        tc, mp = self.t.nodes.new("ShaderNodeTexCoord"), self.t.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value, mp.inputs["Location"].default_value = scale, loc
        self.t.links.new(tc.outputs[space], mp.inputs[0])
        return mp.outputs[0]

    def noise(self, vec, scale=5, detail=6, rough=0.55, dist=0.0):
        node = self.t.nodes.new("ShaderNodeTexNoise")
        self.set(node, "Vector", vec)
        for k, v in (("Scale", scale), ("Detail", detail), ("Roughness", rough), ("Distortion", dist)):
            node.inputs[k].default_value = v
        return node.outputs[0]

    def voronoi(self, vec, scale=5, feature="F1", rand=1.0, out="Distance"):
        node = self.t.nodes.new("ShaderNodeTexVoronoi")
        node.feature = feature
        self.set(node, "Vector", vec)
        node.inputs["Scale"].default_value, node.inputs["Randomness"].default_value = scale, rand
        return node.outputs[out]

    def done(self, shader, volume=None):
        self.t.links.new(shader.outputs[0] if hasattr(shader, "outputs") else shader, self.out.inputs[0])
        if volume:
            self.t.links.new(volume.outputs[0], self.out.inputs[1])
        return self.m


# The strata. One list drives the rock, the caps, the soap, and the page's own core index.
# It is five zones of 0.2. Each vessel's cap is cut from one zone, so five caps stacked make one full core.
STRATA = [
    # 1  deep emerald, the lowest bed
    (0.000, "0F3A30"),
    (0.040, "164A3C"),
    (0.078, "1F5A4A"),
    (0.107, "3F7A66"),
    (0.110, "E2ECE3"),
    (0.119, "C4D6C9"),
    (0.122, "123F34"),
    (0.165, "1D5546"),
    (0.198, "2C6552"),
    # 2  jade
    (0.215, "4F8A74"),
    (0.250, "6FA08C"),
    (0.280, "8DB6A3"),
    (0.296, "EDF3ED"),
    (0.312, "B9D1C4"),
    (0.3155, "3B7562"),
    (0.334, "5E9781"),
    (0.370, "7DAA96"),
    (0.396, "93BBA8"),
    # 3  eucalyptus
    (0.415, "A9C7B7"),
    (0.440, "C3D8CB"),
    (0.466, "E6EEE7"),
    (0.477, "8FB5A3"),
    (0.485, "5F917B"),
    (0.506, "9CC0AE"),
    (0.513, "C9DCCF"),
    (0.5155, "F6F7F2"),
    (0.525, "EDF2EC"),
    (0.560, "D5E3D9"),
    (0.583, "B5CFC0"),
    (0.597, "A3C2B1"),
    # 4  honey, the one warm bed
    (0.615, "E6D9B8"),
    (0.640, "D4BE8C"),
    (0.668, "EFE7D3"),
    (0.690, "F5F1E5"),
    (0.704, "DCC894"),
    (0.735, "C39A4E"),
    (0.7455, "A67E36"),
    (0.7490, "F1EAD7"),
    (0.775, "E2D2A8"),
    (0.797, "EDE4CB"),
    # 5  pearl, the surface
    (0.815, "E4E7DF"),
    (0.850, "D6DCD3"),
    (0.8745, "B4C6BA"),
    (0.8780, "E9ECE5"),
    (0.905, "A9C7B7"),
    (0.912, "7FA793"),
    (0.921, "E6EAE3"),
    (0.960, "EEF0EA"),
    (1.000, "F4F5F0"),
]


def zone(n):
    """Colour stops for one layer (1 to 5), rescaled to 0..1."""
    lo, hi = (n - 1) / 5, n / 5
    return [((p - lo) / (hi - lo), c) for p, c in STRATA if lo - 1e-6 <= p < hi + (1e-6 if n == 5 else 0)]


def mat_strata(name="Strata", z0=0.0, z1=1.0, wobble=0.05, grain=1.0, polish=0.0, tilt=0.0, bump=1.0, stops=None, size=None):
    """Banded stone. z0..z1 is the height the full ramp covers.
    What keeps it stone and not wood: beds that bend and pinch, clouds and veins that cross them, open pores in patches,
    and no fine parallel lines. Long even streaks are what the eye calls grain."""
    g = Graph(name)
    k = size or min(z1 - z0, 0.8)  # k sets the scale of the detail
    p = g.coords()
    sep = g.n("SeparateXYZ", Vector=p)
    x, y, z = sep.outputs[0], sep.outputs[1], sep.outputs[2]
    sd = sum(ord(c) * (i + 3) for i, c in enumerate(name)) % 97  # every piece is cut from a different part of the rock
    q = g.coords(loc=(sd * 0.37, sd * 0.21, sd * 0.13))
    n01 = lambda s_, d=3, r=0.5, v=q: g.math("SUBTRACT", g.noise(v, s_, d, r), 0.5)
    fold = g.math("ADD", g.math("MULTIPLY", n01(0.9), wobble * 3.0), g.math("MULTIPLY", n01(2.1 / k), wobble * 1.5))
    fray = g.math("ADD", g.math("MULTIPLY", n01(6.5 / k, 4, 0.6), wobble * 0.62), g.math("MULTIPLY", n01(26 / k, 3, 0.65), wobble * 0.16))
    h = g.math("ADD", z, g.math("ADD", fold, fray))
    if tilt:
        h = g.math("ADD", h, g.math("MULTIPLY", x, tilt))
    col = g.ramp(g.math("DIVIDE", g.math("SUBTRACT", h, z0), z1 - z0), stops or STRATA)
    # short lenses of lighter and darker mineral, four times as long as they are thick
    lens = g.noise(
        g.n("CombineXYZ", X=g.math("MULTIPLY", x, 2.4 / k), Y=g.math("MULTIPLY", y, 2.4 / k), Z=g.math("ADD", g.math("MULTIPLY", h, 10 / k), sd)),
        1.0,
        5,
        0.62,
        0.35,
    )
    col = g.mix(0.40, col, g.ramp(lens, [(0.28, "8C857B"), (0.44, "C9C4BA"), (0.58, "F1EEE8"), (0.74, "FFFFFF")]), "MULTIPLY")
    cloud = g.noise(q, 3.4 / k, 6, 0.62, 0.6)
    col = g.mix(0.42, col, g.ramp(cloud, [(0.30, "6B655C"), (0.50, "8C8880"), (0.70, "C4C1BA")]), "SOFT_LIGHT")
    # veins that cut across the beds at an angle: a warped plane each, so they run on and never curl into loops
    warp = n01(1.5 / k, 3, 0.5)
    chip = n01(9 / k, 3, 0.6)

    def vein(ax, ay, az, every, w, amp):
        f = g.math("ADD", g.math("ADD", g.math("MULTIPLY", x, ax), g.math("MULTIPLY", y, ay)), g.math("MULTIPLY", z, az))
        f = g.math("ADD", g.math("DIVIDE", f, every * k), g.math("ADD", g.math("MULTIPLY", warp, amp), g.math("MULTIPLY", chip, 0.09)))
        dist = g.math("ABSOLUTE", g.math("SUBTRACT", g.math("FRACT", g.math("ADD", f, sd * 0.173)), 0.5))
        return g.ramp(dist, [(0.0, 1.0), (w * 0.4, 0.8), (w, 0.0)])

    where = g.ramp(g.noise(q, 1.9 / k, 2, 0.5), [(0.44, 0.0), (0.60, 1.0)])
    white = g.math("MULTIPLY", g.math("MAXIMUM", vein(0.80, 0.35, 0.55, 1.25, 0.011, 0.42), vein(-0.55, 0.60, 0.75, 1.9, 0.006, 0.46)), where)
    dark = g.math("MULTIPLY", vein(0.62, -0.45, 0.70, 1.0, 0.006, 0.40), g.math("SUBTRACT", 1.0, where))
    col = g.mix(g.math("MULTIPLY", white, 0.60), col, "ECE7DC")
    col = g.mix(g.math("MULTIPLY", dark, 0.42), col, "4A433A")
    # crystals: a fine salt-and-pepper that never lines up
    speck = g.noise(q, 150 / max(k, 0.3), 2, 0.7)
    col = g.mix(0.26 * grain, col, g.ramp(speck, [(0.34, "5E584F"), (0.50, "8E8A82"), (0.66, "D8D5CD")]), "SOFT_LIGHT")
    # open pores, small and crisp, in patches along the bedding
    pv = g.n("CombineXYZ", X=g.math("ADD", g.math("MULTIPLY", x, 12 / k), sd), Y=g.math("MULTIPLY", y, 12 / k), Z=g.math("MULTIPLY", h, 26 / k))
    patch = g.ramp(g.noise(g.n("CombineXYZ", X=x, Y=y, Z=g.math("ADD", g.math("MULTIPLY", h, 3.0), sd)), 1.6 / k, 2, 0.5), [(0.50, 0.0), (0.62, 1.0)])
    hole = g.math("MULTIPLY", g.ramp(g.noise(pv, 1.0, 3, 0.62, 0.4), [(0.300, 1.0), (0.335, 0.0)]), patch)
    col = g.mix(g.math("MULTIPLY", hole, 0.72 - 0.22 * polish), col, "2E2822")
    hgt = g.math("ADD", g.math("MULTIPLY", lens, 0.34 * (1 - polish * 0.8)), g.math("MULTIPLY", speck, 0.16 * grain))
    hgt = g.math("ADD", hgt, g.math("MULTIPLY", cloud, 0.30))
    hgt = g.math("SUBTRACT", hgt, g.math("MULTIPLY", hole, 0.9))
    nrm = g.bump(hgt, min((0.62 - 0.42 * polish) * bump, 1.0), 0.016 * k / 0.8)
    rough = g.math(
        "ADD", 0.80 - 0.52 * polish, g.math("MULTIPLY", g.math("ADD", g.math("SUBTRACT", cloud, 0.5), g.math("MULTIPLY", hole, 0.5)), 0.22)
    )
    b = g.n("BsdfPrincipled", Base_Color=col, Roughness=rough, Normal=nrm, Specular_IOR_Level=0.42 + 0.1 * polish)
    if polish > 0.3:
        g.set(b, "Coat Weight", 0.22 * polish)
        g.set(b, "Coat Roughness", 0.16)
        g.set(b, "Subsurface Weight", 0.16)
        g.set(b, "Subsurface Scale", 0.012)
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.85, 0.65)
    return g.done(b)


def mat_glass(name="Glass", tint="DCE8DF", density=1.1, rough=0.0, ior=1.5, glow=0.0, glow_col="9CD8B4"):
    """Clear soda-lime glass. The green comes from absorption, so thick edges go darker, as in real plate glass."""
    g = Graph(name)
    r = rough
    if rough:
        r = g.math("ADD", rough, g.math("MULTIPLY", g.math("SUBTRACT", g.noise(g.coords(), 40, 3), 0.5), rough * 0.3))
    b = g.n("BsdfGlass", IOR=ior, Roughness=r)
    b.inputs[0].default_value = (1, 1, 1, 1)
    vol = g.n("VolumeAbsorption", Density=density)
    vol.inputs[0].default_value = srgb(tint)
    if glow:  # edge-lit plate: a long path through the edge glows, a short path through the face stays clear
        em, ad = g.n("Emission", Strength=glow), g.n("AddShader")
        em.inputs[0].default_value = srgb(glow_col)
        g.t.links.new(vol.outputs[0], ad.inputs[0])
        g.t.links.new(em.outputs[0], ad.inputs[1])
        vol = ad
    lp, tr, mx = g.n("LightPath"), g.n("BsdfTransparent"), g.n("MixShader")
    tr.inputs[0].default_value = (0.955, 0.972, 0.958, 1)
    g.t.links.new(g.math("MAXIMUM", lp.outputs["Is Shadow Ray"], lp.outputs["Is Diffuse Ray"]), mx.inputs[0])
    g.t.links.new(b.outputs[0], mx.inputs[1])
    g.t.links.new(tr.outputs[0], mx.inputs[2])
    return g.done(mx, vol)


def mat_liquid(name="Serum", tint="E9D9A8", density=2.2, ior=1.38):
    g = Graph(name)
    b = g.n("BsdfGlass", IOR=ior, Roughness=0.0)
    b.inputs[0].default_value = (1, 1, 1, 1)
    vol = g.n("VolumeAbsorption", Density=density)
    vol.inputs[0].default_value = srgb(tint)
    lp, tr, mx = g.n("LightPath"), g.n("BsdfTransparent"), g.n("MixShader")
    tr.inputs[0].default_value = (0.985, 0.955, 0.86, 1)
    g.t.links.new(g.math("MAXIMUM", lp.outputs["Is Shadow Ray"], lp.outputs["Is Diffuse Ray"]), mx.inputs[0])
    g.t.links.new(b.outputs[0], mx.inputs[1])
    g.t.links.new(tr.outputs[0], mx.inputs[2])
    return g.done(mx, vol)


def mat_principled(
    name,
    base,
    rough=0.5,
    metal=0.0,
    sss=0.0,
    sss_scale=0.05,
    sss_radius=(1, 0.6, 0.4),
    coat=0.0,
    coat_rough=0.1,
    bump=0.0,
    bump_scale=60,
    spec=0.5,
    sheen=0.0,
):
    g = Graph(name)
    b = g.n("BsdfPrincipled", Roughness=rough, Metallic=metal, Coat_Weight=coat, Coat_Roughness=coat_rough, Specular_IOR_Level=spec)
    b.inputs["Base Color"].default_value = srgb(base)
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Scale"].default_value = sss_scale
    b.inputs["Subsurface Radius"].default_value = sss_radius
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
    if bump:
        g.set(b, "Normal", g.bump(g.noise(g.coords(), bump_scale, 4, 0.6), bump, 0.01))
    return g.done(b)


def mat_brass(name="Brass"):
    return mat_principled(name, "B08F55", rough=0.28, metal=1.0, bump=0.04, bump_scale=140)


def mat_porcelain(name="Porcelain", c="EDEBE4"):
    return mat_principled(name, c, rough=0.32, sss=0.25, sss_scale=0.03, coat=0.25, coat_rough=0.18)


def mat_cream(name="Cream"):
    return mat_principled(name, "F3EEE2", rough=0.38, sss=0.6, sss_scale=0.05, sss_radius=(1, 0.85, 0.6), coat=0.2, coat_rough=0.25)


def mat_label(name, png, ink_rough=0.5):
    """Alpha decal for a shell just outside the vessel. The PNG's alpha is the ink."""
    g = Graph(name)
    img = g.n("TexImage")
    img.image = bpy.data.images.load(os.path.join(TEX, png))
    img.extension = "CLIP"
    uv = g.n("UVMap")
    g.t.links.new(uv.outputs[0], img.inputs[0])
    b = g.n("BsdfPrincipled", Roughness=ink_rough)
    g.t.links.new(img.outputs[0], b.inputs["Base Color"])
    tr, mx = g.n("BsdfTransparent"), g.n("MixShader")
    g.t.links.new(img.outputs[1], mx.inputs[0])
    g.t.links.new(tr.outputs[0], mx.inputs[1])
    g.t.links.new(b.outputs[0], mx.inputs[2])
    return g.done(mx)


def label_shell(name, R, z0, z1, width, mat, facing=-90, seg=64, eps=0.0012):
    """Curved label, `width` units of arc wide, centred on `facing` degrees."""
    a = width / R
    c = math.radians(facing)
    v, f = [], []
    for i in range(seg + 1):
        t = c - a / 2 + a * i / seg
        for z in (z0, z1):
            v.append(((R + eps) * math.cos(t), (R + eps) * math.sin(t), z))
    for i in range(seg):
        f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    o = mesh(name, v, f, mat)
    uv = o.data.uv_layers.new(name="UVMap")
    for poly in o.data.polygons:
        for li in poly.loop_indices:
            vi = o.data.loops[li].vertex_index
            uv.data[li].uv = ((vi // 2) / seg, vi % 2)
    return o


# --------------------------------------------------------------- vessels ----
def join(name, objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = link(bpy.data.objects.new(name, None))
    for o in objs:
        o.parent = e
    e.location, e.rotation_euler = loc, rot
    return e


def vessel(
    name="Vessel",
    R=0.19,
    body=0.90,
    cap=0.38,
    fill=0.72,
    wall=0.028,
    base=0.10,
    glass=None,
    liquid=None,
    stone=None,
    brass=None,
    label=None,
    label_h=0.40,
    label_w=0.30,
    label_z=0.27,
    pipette=True,
    frosted=False,
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    cap_lift=0.0,
    seg=160,
):
    """The core vessel. Glass and cap share one diameter, so the closed bottle reads as a drilled core."""
    parts, Ri, rb = [], R - wall, 0.012
    prof = [(0, 0)] + arc(R - rb, rb, rb, -90, 0) + arc(R - rb, body - rb, rb, 0, 90) + [(Ri + 0.006, body), (Ri, body - 0.006)]
    prof += [(Ri, base + 0.035)] + arc(Ri - 0.035, base + 0.035, 0.035, 0, -90)[1:] + [(0, base)]
    g = lathe(name + " glass", prof, glass, seg)
    parts.append(g)
    if liquid and fill:
        e = 0.0015
        lp = (
            [(0, base - e)]
            + arc(Ri - 0.035, base + 0.035, 0.035 + e, -90, 0)
            + [(Ri + e, base + (body - base) * fill), (Ri - 0.012, base + (body - base) * fill - 0.004), (0, base + (body - base) * fill - 0.004)]
        )
        parts.append(lathe(name + " liquid", lp, liquid, seg))
    ring = lathe(
        name + " ring",
        [
            (0, body + 0.001),
            (R - 0.010, body + 0.001),
            (R - 0.007, body + 0.004),
            (R - 0.007, body + 0.013),
            (R - 0.010, body + 0.016),
            (0, body + 0.016),
        ],
        brass,
        seg,
    )
    z0 = body + 0.018
    c = lathe(name + " cap", [(r, z) for r, z in cylinder_profile(R, 0, cap, 0.010)], stone, seg)
    c.location.z = z0 + cap_lift
    parts += [ring, c]
    if pipette:
        t = lathe(
            name + " pipette",
            [
                (0.0, base + 0.10),
                (0.006, base + 0.10),
                (0.013, base + 0.16),
                (0.017, base + 0.24),
                (0.017, body),
                (0.012, body),
                (0.012, base + 0.24),
                (0.0, base + 0.12),
            ],
            glass,
            48,
        )
        t.location.z = cap_lift
        parts.append(t)
    if label:
        parts.append(label_shell(name + " label", R, label_z, label_z + label_h, label_w, label))
    return join(name, parts, loc, rot)


def jar(
    name="Jar",
    R=0.34,
    body=0.30,
    cap=0.17,
    glass=None,
    cream=None,
    stone=None,
    brass=None,
    label=None,
    label_w=0.42,
    label_h=0.18,
    label_z=0.07,
    loc=(0, 0, 0),
    rot=(0, 0, 0),
    seg=176,
):
    wall, base, rb = 0.05, 0.07, 0.014
    Ri = R - wall
    prof = (
        [(0, 0)]
        + arc(R - rb, rb, rb, -90, 0)
        + arc(R - rb, body - rb, rb, 0, 90)
        + [(Ri + 0.006, body), (Ri, body - 0.006), (Ri, base + 0.06)]
        + arc(Ri - 0.06, base + 0.06, 0.06, 0, -90)[1:]
        + [(0, base)]
    )
    e = 0.0015
    parts = [
        lathe(name + " glass", prof, glass, seg),
        lathe(
            name + " cream", [(0, base - e)] + arc(Ri - 0.06, base + 0.06, 0.06 + e, -90, 0) + [(Ri + e, body - 0.03), (0, body - 0.03)], cream, seg
        ),
        lathe(
            name + " ring",
            [
                (0, body + 0.001),
                (R - 0.010, body + 0.001),
                (R - 0.007, body + 0.004),
                (R - 0.007, body + 0.012),
                (R - 0.010, body + 0.015),
                (0, body + 0.015),
            ],
            brass,
            seg,
        ),
    ]
    c = lathe(name + " cap", cylinder_profile(R, 0, cap, 0.010), stone, seg)
    c.location.z = body + 0.017
    parts.append(c)
    if label:
        parts.append(label_shell(name + " label", R, label_z, label_z + label_h, label_w, label))
    return join(name, parts, loc, rot)


def solid_vessel(
    name, R, body, cap, bodymat, stone, brass, label=None, label_h=0.40, label_w=0.30, label_z=0.27, loc=(0, 0, 0), rot=(0, 0, 0), seg=160
):
    parts = [
        lathe(name + " body", cylinder_profile(R, 0, body, 0.012), bodymat, seg),
        lathe(
            name + " ring",
            [
                (0, body + 0.001),
                (R - 0.010, body + 0.001),
                (R - 0.007, body + 0.004),
                (R - 0.007, body + 0.013),
                (R - 0.010, body + 0.016),
                (0, body + 0.016),
            ],
            brass,
            seg,
        ),
    ]
    c = lathe(name + " cap", cylinder_profile(R, 0, cap, 0.010), stone, seg)
    c.location.z = body + 0.018
    parts.append(c)
    if label:
        parts.append(label_shell(name + " label", R, label_z, label_z + label_h, label_w, label))
    return join(name, parts, loc, rot)


def core(name, R, L, mat, loc, rot=(0, 0, 0), seg=160):
    o = lathe(name, cylinder_profile(R, 0, L, 0.008), mat, seg)
    o.location, o.rotation_euler = loc, rot
    return o


def drop(name, R, flat, mat, loc, seg=64, rot=(0, 0, 0)):
    """A sessile drop: a sphere cap sitting on a surface."""
    prof = [(R * math.sin(math.radians(a)), R * flat * math.cos(math.radians(a))) for a in np.linspace(0, 90, 24)]
    prof = [(max(r, 0), z) for r, z in prof]
    prof[0] = (0, R * flat)
    prof += [(R * 0.985, -R * 0.05), (0, -R * 0.06)]
    o = lathe(name, prof[::-1], mat, seg)
    o.location, o.rotation_euler = loc, rot
    return o


# ------------------------------------------------------------- landscape ----
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def save(path):
    p = os.path.abspath(path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=p, compress=True)
    bpy.ops.file.make_paths_relative()  # so the textures are still found when the folder moves
    bpy.ops.wm.save_as_mainfile(filepath=p, compress=True)


def render(path):
    s = bpy.context.scene
    s.render.filepath = os.path.abspath(path)
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA" if s.render.film_transparent else "RGB"
    s.render.image_settings.compression = 15
    bpy.ops.render.render(write_still=True)
