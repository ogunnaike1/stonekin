"""Finished pictures + depth -> what the browser loads: one colour picture and one small depth picture per key, and a list of cameras.
Depth picture: R = nearness inside this picture's own range, G = object number, B = how far to trust it (edges are not trusted)."""

import sys, json, os, numpy as np, cv2
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grade import grade


def small_depth(z, idx, dw, dh, grow=1):
    H, W = z.shape
    iz = 1.0 / np.maximum(z, 1e-3)
    kx, ky = W // dw, H // dh
    # the nearest thing in each cell wins, so a soft edge travels with the object it belongs to
    b = iz[: dh * ky, : dw * kx].reshape(dh, ky, dw, kx).transpose(0, 2, 1, 3).reshape(dh, dw, -1)
    ib = idx[: dh * ky, : dw * kx].reshape(dh, ky, dw, kx).transpose(0, 2, 1, 3).reshape(dh, dw, -1)
    mid = b[..., b.shape[2] // 2]
    top = b.max(-1)
    arg = b.argmax(-1)
    jump = top - b.min(-1) > 0.035 * top + 0.004
    d = np.where(jump, top, mid).astype("float32")
    i2 = np.where(jump, np.take_along_axis(ib, arg[..., None], 2)[..., 0], ib[..., b.shape[2] // 2])
    ker = np.ones((3, 3), "uint8")
    for _ in range(grow):
        up = cv2.dilate(d, ker)
        lap = np.abs(cv2.Laplacian(d, cv2.CV_32F, ksize=1, borderType=cv2.BORDER_REPLICATE))
        edge = cv2.dilate((lap > 0.035 * d + 0.004).astype("uint8"), ker) > 0
        take = edge & (up - d > 0.035 * d + 0.004)
        # carry the object number along with the depth that was spread
        pad = np.pad(d, 1, mode="edge")
        pi = np.pad(i2, 1, mode="edge")
        S = np.stack([pad[1 + a : 1 + a + dh, 1 + c : 1 + c + dw] for a in (-1, 0, 1) for c in (-1, 0, 1)], -1)
        SI = np.stack([pi[1 + a : 1 + a + dh, 1 + c : 1 + c + dw] for a in (-1, 0, 1) for c in (-1, 0, 1)], -1)
        w = S.argmax(-1)[..., None]
        i2 = np.where(take, np.take_along_axis(SI, w, 2)[..., 0], i2)
        d = np.where(take, up, d)
    lap = np.abs(cv2.Laplacian(d, cv2.CV_32F, ksize=1, borderType=cv2.BORDER_REPLICATE))
    bad = lap > 0.035 * d + 0.004
    far = bad & (cv2.dilate(d, ker) - d > 0.02 * d + 0.003)
    trust = np.where(far, 0, 255).astype("uint8")
    st = (i2 >= 1) & (i2 <= 5)
    joint = np.zeros_like(st)
    joint[1:] = st[1:] & st[:-1] & (i2[1:] != i2[:-1])
    joint[:-1] |= joint[1:]
    trust[joint] = 0  # where one stone rests on the next: this seam opens, and must not stretch like rubber
    return d, i2.astype("uint8"), trust


def window(im, over):
    """The part of a picture that the window shows. Final pictures are a little larger than that on every side."""
    if over == 1:
        return im
    H, W = im.shape[:2]
    h, w = round(H / over), round(W / over)
    y, x = (H - h) // 2, (W - w) // 2
    return im[y : y + h, x : x + w]


def pack(src, npz, out, name, W, dw, dh, q=80, grow=0, graded=True):
    im = cv2.imread(src)[..., :3]
    im = grade(im, 0, 0) if graded else im
    h = round(im.shape[0] * W / im.shape[1])
    im = im if im.shape[1] == W else cv2.resize(im, (W, h), interpolation=cv2.INTER_AREA)
    Image.fromarray(im[..., ::-1]).save(f"{out}/{name}.webp", quality=q, method=5)
    d = np.load(npz)
    iz, idx, tr = small_depth(d["z"], d["i"], dw, dh, grow)
    lo, hi = float(iz.min()), float(iz.max())
    v = np.round((iz - lo) / max(hi - lo, 1e-6) * 255).astype("uint8")
    Image.fromarray(np.dstack([v, idx, tr])).save(f"{out}/{name}d.webp", lossless=True, quality=70, method=4)
    return [round(lo, 5), round(hi - lo, 5)]


if __name__ == "__main__":
    k, W, dw, dh, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    grow = int(sys.argv[6]) if len(sys.argv) > 6 else 0
    os.makedirs(out, exist_ok=True)
    cams = json.load(open(f"../keys/{k}_cams.json"))
    keys = []
    for f in sorted(cams, key=int):
        n = f"{k}_{int(f):03d}"
        if not os.path.exists(f"../film/{n}.png"):
            continue
        r = pack(f"../film/{n}.png", f"../keys/{n}.npz", out, n, W, dw, dh, 80, grow)
        c = cams[f]
        keys.append(dict(n=n, f=int(f), p=c["p"], q=c["q"], l=round(c["lens"] / 36, 6), r=r))
    json.dump(dict(w=W, h=round(W * 9 / 16), dw=dw, dh=dh, keys=keys), open(f"{out}/keys.json", "w"), separators=(",", ":"))
    print(len(keys), "keys")
