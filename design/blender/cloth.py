"""Real cloth: the sheet, the throw and the pillow are simulated, then saved in mesh/, so no fold is drawn by hand.
Blender -b -P cloth.py -- sheet,throw,pillow        (only needed when you change the couch)
"""

import bpy, numpy as np, math, sys, os, time

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + "/mesh/"
rng = np.random.default_rng(4)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.frame_start, s.frame_end = 1, 400
    s.render.fps = 24
    return s


def add(name, v, f, uv=None):
    m = bpy.data.meshes.new(name)
    m.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f])
    m.update()
    if uv is not None:
        l = m.uv_layers.new(name="UV")
        idx = np.empty(len(m.loops), "int32")
        m.loops.foreach_get("vertex_index", idx)
        l.data.foreach_set("uv", np.asarray(uv, "float32")[idx].ravel())
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def grid(nx, ny, w, h):
    x, y = np.meshgrid(np.linspace(-w / 2, w / 2, nx), np.linspace(-h / 2, h / 2, ny), indexing="xy")
    v = np.stack([x, y, x * 0], -1).reshape(-1, 3)
    i = np.arange(nx * ny).reshape(ny, nx)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    uv = np.stack([x + w / 2, y + h / 2], -1).reshape(-1, 2)
    return v, f, uv


def rbox(name, size, loc, r=0.03, seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("b", "BEVEL")
    b.width, b.segments = r, seg
    bpy.ops.object.modifier_apply(modifier="b")
    return o


def collide(o, thick=0.004, fric=18):
    o.modifiers.new("Collision", "COLLISION")
    c = o.collision
    c.thickness_outer, c.thickness_inner, c.cloth_friction, c.damping = thick, 0.02, fric, 0.6


def cloth(o, mass=0.3, tension=18, comp=18, shear=8, bend=0.6, air=1.0, q=9, selfc=True, dist=0.005, damp=8, pressure=None, shrink=0):
    m = o.modifiers.new("Cloth", "CLOTH")
    s, c = m.settings, m.collision_settings
    s.quality, s.mass, s.air_damping = q, mass, air
    s.tension_stiffness, s.compression_stiffness, s.shear_stiffness, s.bending_stiffness = tension, comp, shear, bend
    s.tension_damping = s.compression_damping = s.shear_damping = damp
    s.bending_damping = 0.6
    c.use_self_collision = selfc
    c.self_distance_min = dist * 0.8
    c.distance_min = dist
    c.collision_quality = 3
    c.self_friction = 8
    s.shrink_min = shrink
    if pressure:
        s.use_pressure = True
        s.uniform_pressure_force = pressure
    m.point_cache.frame_end = 400
    return m


def run(n, s, cb=None):
    for f in range(1, n + 1):
        if cb:
            cb(f)
        s.frame_set(f)


def grab(o):
    dg = bpy.context.evaluated_depsgraph_get()
    me = o.evaluated_get(dg).to_mesh()
    v = np.empty(len(me.vertices) * 3, "float32")
    me.vertices.foreach_get("co", v)
    return v.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3()).T + np.array(o.matrix_world.translation)


def keep(name, v, f, uv):
    np.savez(OUT + name + ".npz", v=v.astype("float32"), f=np.asarray(f, "int32"), uv=np.asarray(uv, "float32"))


TOP = 0.765


def bed():
    a = rbox("Mattress", (2.04, 0.84, 0.15), (0, 0, TOP - 0.075), 0.045, 8)
    collide(a)
    b = rbox("Base", (2.00, 0.76, 0.60), (0, 0, 0.32), 0.008)
    collide(b)
    return a


def sheet():
    s = reset()
    bed()
    v, f, uv = grid(232, 124, 2.52, 1.34)
    v = v + np.array([0.0, -0.010, TOP + 0.06])
    v[:, 2] += 0.020 * np.sin(v[:, 0] * 5 + 1) * np.sin(v[:, 1] * 6 + 0.4) + 0.008 * np.sin(v[:, 0] * 17 + v[:, 1] * 9)
    th = 0.012
    x, y = v[:, 0].copy(), v[:, 1].copy()
    v[:, 0], v[:, 1] = x * math.cos(th) - y * math.sin(th), x * math.sin(th) + y * math.cos(th)
    o = add("Sheet", v, f, uv)
    cloth(o, mass=0.22, tension=14, comp=14, shear=5, bend=0.22, q=8, dist=0.0045)
    run(78, s)
    keep("sheet", grab(o), f, uv)


def couch():
    """The made bed as one simple solid, a little fuller where the sheet hangs."""
    a = rbox("Couch", (2.075, 0.872, 0.20), (0, 0, TOP + 0.006 - 0.10), 0.048, 7)
    collide(a, 0.003, 26)
    b = rbox("CouchB", (2.05, 0.83, 0.60), (0, 0, 0.34), 0.01, 2)
    collide(b, 0.003, 26)


def throw():
    s = reset()
    couch()
    v, f, uv = grid(86, 158, 1.02, 1.86)
    th = -0.045
    x, y = v[:, 0].copy(), v[:, 1].copy()
    v[:, 0], v[:, 1] = x * math.cos(th) - y * math.sin(th) + 0.50, x * math.sin(th) + y * math.cos(th) - 0.10
    v[:, 2] = TOP + 0.060 + 0.022 * np.sin(x * 7 + 1.4 * np.sin(y * 1.6)) + 0.006 * np.sin(y * 5 + x * 3)
    v[:, 0] += 0.030 * np.sin(y * 3.0 + 0.5)
    o = add("Throw", v, f, uv)
    cloth(o, mass=0.62, tension=24, comp=24, shear=12, bend=26.0, q=6, dist=0.008, damp=9)
    run(80, s)
    keep("throw", grab(o), f, uv)


def pillow(n=112, m=78, press=190.0, grow=-0.035, frames=(46, 70, 112), name="pillow"):
    s = reset()
    w, h = 0.60, 0.40
    g1, f1, uv = grid(n, m, w, h)
    edge = np.zeros((m, n), bool)
    edge[0] = edge[-1] = True
    edge[:, 0] = edge[:, -1] = True
    X, Y = g1[:, 0] / (w / 2), g1[:, 1] / (h / 2)
    q = np.clip(1 - np.maximum(np.abs(X), np.abs(Y)) ** 2, 0, 1)
    nz = 0.0012 * rng.normal(size=len(q)) * q
    top = g1 + np.stack([0 * q, 0 * q, 0.012 * q + nz], 1)
    inner = ~edge.ravel()
    idx2 = np.arange(n * m)
    idx2[inner] = n * m + np.arange(inner.sum())
    bot = (g1 - np.stack([0 * q, 0 * q, 0.012 * q + nz], 1))[inner]
    v = np.concatenate([top, bot])
    f = np.concatenate([f1, idx2[f1][:, ::-1]])
    uv2 = np.concatenate([uv, uv[inner] + 2])
    th = 0.10
    R = np.array([[math.cos(th), -math.sin(th), 0], [math.sin(th), math.cos(th), 0], [0, 0, 1]])
    v = v @ R.T + np.array([-0.68, 0.02, TOP + 0.16])
    couch()
    o = add("Pillow", v, f, uv2)
    mod = cloth(o, mass=0.15, tension=30, comp=8, shear=6, bend=0.12, q=6, selfc=False, dist=0.004, pressure=press, shrink=grow)
    s.gravity = (0, 0, 0)

    def cb(k):
        if k == frames[0]:
            s.gravity = (0, 0, -9.81)
        if k == frames[1]:
            mod.settings.uniform_pressure_force = press * 0.55

    run(frames[2], s, cb)
    p = grab(o)
    print("size", name, press, (p.max(0) - p.min(0)).round(3), flush=True)
    keep(name, p, f, uv2)


if __name__ == "__main__":
    for n in sys.argv[-1].split(","):
        t = time.time()
        globals()[n]()
        print("CLOTH", n, f"{time.time() - t:.0f}s", flush=True)
