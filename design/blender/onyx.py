"""Green onyx for the arch. Builds the growth-band profile, runs onyx.c, writes colour, glow and roughness maps.
python3 onyx.py 2048 5440 0.0005 23        (width, height, metres per pixel, seed: 23 is the chosen slab)"""

import numpy as np, subprocess, cv2, sys
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
if not os.path.exists("onyx"):
    subprocess.check_call(["cc", "-O3", "-ffast-math", "-o", "onyx", "onyx.c", "-lm"])
W, H, px = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3])
seed = int(sys.argv[4]) if len(sys.argv) > 4 else 11
rng = np.random.default_rng(seed)
T = 65536
SM = 5.2
lin = lambda h: np.array(
    [((int(h[i : i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h[i : i + 2], 16) > 10 else int(h[i : i + 2], 16) / 255 / 12.92 for i in (0, 2, 4)]
)
# colours seen in polished green onyx held to the light: weight, hex
pal = [
    (3.2, "7FA98C"),
    (3.0, "5E9478"),
    (2.6, "3E7D62"),
    (2.2, "24644B"),
    (1.7, "114A37"),
    (1.0, "0B3A2B"),
    (2.4, "A9C6A8"),
    (2.0, "CBD9BF"),
    (1.5, "E6E8D4"),
    (0.9, "F1EEDC"),
    (0.42, "D9C79A"),
    (0.22, "BE9450"),
    (0.05, "8A5C2A"),
]
w = np.array([p[0] for p in pal])
w /= w.sum()
cols = np.array([lin(p[1]) for p in pal])
s = 0
pts = [(0, cols[3])]
prev = 3
while s < SM:
    d = float(np.clip(np.exp(rng.normal(np.log(0.034), 0.95)), 0.0035, 0.24))
    k = int(rng.choice(len(pal), p=w))
    if abs(k - prev) < 1:
        k = (k + 3) % 9
    c = cols[k] * rng.uniform(0.88, 1.12)
    sharp = rng.random() < 0.55
    pts.append((s + d * (0.03 if sharp else 0.45), c))
    pts.append((s + d * rng.uniform(0.6, 0.97), c * rng.uniform(0.82, 1.14)))
    s += d
    prev = k
x = np.linspace(0, SM, T)
ps = np.array([p[0] for p in pts])
o = np.argsort(ps)
tab = np.stack([np.interp(x, ps[o], np.array([p[1][q] for p in pts])[o]) for q in range(3)], 1)


# fine laminae: thin growth lines, sharper on one side, stronger in some beds than others
def n1(freq, sd):
    r = np.random.default_rng(sd).normal(size=int(SM * freq) + 4)
    return np.interp(x * freq, np.arange(len(r)), r)


env = np.clip(0.5 + 0.5 * n1(6, 5), 0, 1.4)
lam = 0.055 * n1(160, 1) + 0.050 * n1(420, 2) + 0.032 * n1(1100, 3)
saw = (x * 95 + 1.4 * n1(9, 7)) % 1
lam += 0.07 * (saw**5) * np.clip(n1(12, 8), 0, 1.5)
tab = np.clip(tab * (1 + (lam * env)[:, None]), 0.004, 1)
tab.astype("float32").tofile("/tmp/tab.bin")
subprocess.check_call(["./onyx", str(W), str(H), str(px), str(SM), "0.62", str(seed), "/tmp/tab.bin", "/tmp/onyx.bin"])
a = np.fromfile("/tmp/onyx.bin", "float32").reshape(H, W, 5)
rgb = np.clip(a[..., :3], 0, 1)
srgb = np.where(rgb < 0.0031308, rgb * 12.92, 1.055 * rgb ** (1 / 2.4) - 0.055)
out = HERE + "/tex/"
cv2.imwrite(out + "onyx_col.png", (srgb[..., ::-1] * 255 + 0.5).astype("uint8"))
cv2.imwrite(out + "onyx_glow.png", (np.clip(a[..., 3], 0, 1.2) / 1.2 * 255).astype("uint8"))
cv2.imwrite(out + "onyx_rough.png", (np.clip(a[..., 4], 0, 1) * 255).astype("uint8"))
