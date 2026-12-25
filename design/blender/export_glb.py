"""
Web models: one optimised GLB per product, plus the five stacked caps.

  Blender -b -P export_glb.py -- --out ../assets/models            then: bash optimise_glb.sh ../assets/models

Each cap carries one 1024 px colour map, cut from the same slab picture as the room and the stills.
Glass, serum, brass and label are exported as plain materials named "Web ...". The viewer sets their final look by name:
Web Glass, Web Frosted, Web Serum, Web Gel, Web Cream, Web Porcelain, Web Brass, Web Cap, Web Label.
"""

import sys, os, math, argparse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stonelab_kit import *
import numpy as np
import stonelab_kit as K
import bottles as S

ap = argparse.ArgumentParser()
ap.add_argument("--out", default="../assets/models")
ap.add_argument("--only", default="")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:])
os.makedirs(a.out, exist_ok=True)
SEG = 72
_lathe = K.lathe
K.lathe = lambda name, profile, mat=None, seg=128, closed=False: _lathe(
    name, profile, mat, min(seg, SEG), closed
)  # fewer sides than the render models


def plain(name, col, rough=0.4, metal=0.0, alpha=1.0, trans=0.0):
    name = "Web " + name  # the render materials already own the short names
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb(col)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Alpha"].default_value = alpha
    b.inputs["Transmission Weight"].default_value = trans
    return m


def cap_uv(o):
    """Side wall fills the top two thirds of the sheet, top and bottom discs sit below it."""
    me = o.data
    uv = me.uv_layers.new(name="UV") if not me.uv_layers else me.uv_layers[0]
    zs = [v.co.z for v in me.vertices]
    z0, z1 = min(zs), max(zs)
    R = max(math.hypot(v.co.x, v.co.y) for v in me.vertices)
    for p in me.polygons:
        side = abs(p.normal.z) < 0.7
        us = []
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            if side:
                us.append(((math.atan2(c.y, c.x) / (2 * math.pi) + 0.5) * 0.96 + 0.01, 0.36 + 0.63 * (c.z - z0) / (z1 - z0)))
            else:
                cx = 0.17 if p.normal.z > 0 else 0.52
                us.append((cx + c.x / R * 0.155, 0.17 + c.y / R * 0.155))
        if side and max(u for u, _ in us) - min(u for u, _ in us) > 0.5:
            us = [(u + 0.96 if u < 0.5 else u, v) for u, v in us]  # the seam faces run on past the join, still inside the sheet
        for li, u in zip(p.loop_indices, us):
            uv.data[li].uv = u


TEXO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tex", "onyx_col.png")
# the same five depths of one stone as in stills.py: lighten towards a tint, or deepen by a colour
STONE = {
    5: dict(tint="F1F2EC", k=0.80, offs=(0.33, 0.62)),
    4: dict(tint="CFE0D2", k=0.55, offs=(0.71, 0.40)),
    3: dict(offs=(0.18, 0.86)),
    2: dict(mul="7FA894", offs=(0.52, 0.23)),
    1: dict(mul="2F5A4A", offs=(0.05, 0.55)),
}
_onyx = None


def onyx(u, v):
    """The slab picture, mirrored at its edges, read at u, v (arrays). Returns 0..255 floats."""
    global _onyx
    if _onyx is None:
        im = bpy.data.images.load(TEXO)
        w, h = im.size
        _onyx = np.array(im.pixels[:], "float32").reshape(h, w, -1)[..., :3] * 255
        bpy.data.images.remove(im)
    h, w = _onyx.shape[:2]
    m = lambda t: 1 - np.abs((t % 2) - 1)
    return _onyx[np.clip((m(v) * h).astype(int), 0, h - 1), np.clip((m(u) * w).astype(int), 0, w - 1)]


def paint(o, n):
    """The cap's sheet is drawn straight from the slab, laid out as cap_uv() lays it out. No baking, no guesswork."""
    N = 1024
    zs = [v.co.z for v in o.data.vertices]
    hgt = (max(zs) - min(zs)) * 0.1
    R = max(math.hypot(v.co.x, v.co.y) for v in o.data.vertices) * 0.1
    d = STONE[n]
    hx = lambda c: np.array([int(c[i : i + 2], 16) for i in (0, 2, 4)], "float32")
    U, V = np.meshgrid((np.arange(N) + 0.5) / N, (np.arange(N) + 0.5) / N, indexing="xy")
    ang = ((U - 0.01) / 0.96 - 0.5) * 2 * math.pi
    z = (V - 0.36) / 0.63 * hgt
    out = onyx(ang * R / 0.13 + d["offs"][0], z / 0.30 + d["offs"][1])
    low = V < 0.35
    cx = np.where(U < 0.345, 0.17, 0.52)
    x, y = (U - cx) / 0.155 * R, (V - 0.17) / 0.155 * R
    out[low] = onyx(x / 0.13 + d["offs"][0], y / 0.30 + d["offs"][1])[low]
    if "mul" in d:
        out = out * hx(d["mul"]) / 255
    if "tint" in d:
        out = out * (1 - d["k"]) + hx(d["tint"]) * d["k"]
    im = bpy.data.images.new(f"cap_{n}_colour", N, N, alpha=False)
    im.pixels = np.concatenate([np.clip(out / 255, 0, 1), np.ones((N, N, 1), "float32")], -1).astype("float32").ravel()
    im.filepath_raw = os.path.join(bpy.app.tempdir, im.name + ".png")
    im.file_format = "PNG"
    im.save()
    im.pack()
    w = bpy.data.materials.new("Web Cap")
    w.use_nodes = True
    t = w.node_tree
    b = next(q for q in t.nodes if q.type == "BSDF_PRINCIPLED")
    c = t.nodes.new("ShaderNodeTexImage")
    c.image = im
    t.links.new(c.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.10
    o.data.materials.clear()
    o.data.materials.append(w)


def swap(o):
    """Replace a render material with its plain web twin."""
    for i, m in enumerate(o.data.materials):
        n = m.name.lower()
        if n.startswith(("cap", "lid")):
            return "cap"
        if n.startswith("label"):
            src = next(x for x in m.node_tree.nodes if x.type == "TEX_IMAGE").image
            w = bpy.data.materials.new("Web Label")
            w.use_nodes = True
            t = w.node_tree
            b = next(x for x in t.nodes if x.type == "BSDF_PRINCIPLED")
            c = t.nodes.new("ShaderNodeTexImage")
            c.image = src
            t.links.new(c.outputs[0], b.inputs["Base Color"])
            t.links.new(c.outputs[1], b.inputs["Alpha"])
            b.inputs["Roughness"].default_value = 0.5
            o.data.materials[i] = w
            continue
        o.data.materials[i] = (
            plain("Brass", "B08F55", 0.28, 1.0)
            if "brass" in n
            else (
                plain("Cream", "F3EEE2", 0.4)
                if "cream" in n
                else (
                    plain("Porcelain", "EDEBE4", 0.34)
                    if "porcelain" in n
                    else (
                        plain("Gel", "E3E8DC", 0.45)
                        if n.startswith("gel")
                        else (
                            plain("Serum", "E9D9A8", 0.05, 0, 0.6)
                            if ("serum" in n or "liquid" in n)
                            else plain("Frosted", "E9EFE9", 0.32, 0, 0.45) if "frost" in n else plain("Glass", "E6EFE8", 0.03, 0, 0.22)
                        )
                    )
                )
            )
        )
    return ""


names = {1: "cleanser", 2: "essence", 3: "serum", 4: "cream", 5: "daycream"}
for n, nm in names.items():
    if a.only and nm not in a.only.split(","):
        continue
    reset()
    k = S.kit()
    root = S.bottle(k, n)
    bpy.context.view_layer.update()
    for o in [x for x in bpy.data.objects if x.type == "MESH"]:
        if swap(o) == "cap":
            cap_uv(o)
            paint(o, n)
    bpy.ops.object.select_all(action="SELECT")
    f = os.path.join(a.out, f"{nm}.raw.glb")
    bpy.ops.export_scene.gltf(
        filepath=f, export_format="GLB", export_apply=True, export_yup=True, export_image_format="AUTO", export_animations=False
    )
    print(
        "DONE",
        nm,
        round(os.path.getsize(f) / 1024),
        "KB",
        sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH"),
        "faces",
        [(o.name, o.data.materials[0].name if o.data.materials else None) for o in bpy.data.objects if o.type == "MESH"],
        flush=True,
    )
