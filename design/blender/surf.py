"""Trowelled plaster and terrazzo, 4096 px each: colour, height and roughness maps. python3 surf.py"""

import numpy as np, cv2, subprocess
import os

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
if not os.path.exists("surf"):
    subprocess.check_call(["cc", "-O3", "-ffast-math", "-o", "surf", "surf.c", "-lm"])
out = HERE + "/tex/"
hx = lambda h: np.array([int(h[i : i + 2], 16) for i in (0, 2, 4)], "float32")


def fb(N, fr, sd, o=4):
    r = np.random.default_rng(sd)
    z = np.zeros((N, N), "float32")
    a = 1.0
    for _ in range(o):
        n = r.normal(size=(fr, fr)).astype("float32")
        n = np.pad(n, 2, mode="wrap")
        k = N // fr
        b = cv2.resize(n, ((fr + 4) * k, (fr + 4) * k), interpolation=cv2.INTER_CUBIC)[2 * k : 2 * k + N, 2 * k : 2 * k + N]
        z += a * cv2.resize(b, (N, N))
        fr *= 2
        a *= 0.5
    return z / z.std()


# plaster: 4096 px for 3.6 m
N = 4096
subprocess.check_call(["./surf", "p", str(N), "3.6", "/tmp/p.bin"])
H, G, C = np.fromfile("/tmp/p.bin", "float32").reshape(3, N, N)
grain = cv2.GaussianBlur(np.random.default_rng(1).normal(size=(N, N)).astype("float32"), (0, 0), 0.9)
h = H + 0.10 * grain + 0.10 * fb(N, 8, 4)
cv2.imwrite(out + "plaster_h.png", (np.clip(0.5 + h * 0.28, 0, 1) * 65535).astype("uint16"))
cv2.imwrite(out + "plaster_r.png", (np.clip(0.5 + 0.42 * (G - 0.5) - 0.10 * H, 0, 1) * 255).astype("uint8"))
v = 1 + 0.050 * C + 0.018 * fb(N, 4, 7) + 0.020 * H
col = hx("EDEEE7")[None, None] * v[..., None]
cv2.imwrite(out + "plaster_col.png", np.clip(col[..., ::-1], 0, 255).astype("uint8"))
# terrazzo: 4096 px for 2.4 m
subprocess.check_call(["./surf", "t", str(N), "2.4", "/tmp/t.bin"])
I, E, B = np.fromfile("/tmp/t.bin", "float32").reshape(3, N, N)
pal = [
    (0.30, "F4F3EC"),
    (0.20, "E3E5DB"),
    (0.13, "CFD6CA"),
    (0.11, "B3C2B2"),
    (0.08, "8FA693"),
    (0.06, "5F8570"),
    (0.045, "2F6350"),
    (0.03, "174536"),
    (0.03, "D9C9A2"),
    (0.015, "B99A62"),
]
cum = np.cumsum([p[0] for p in pal])
cum /= cum[-1]
k = np.searchsorted(cum, np.clip(I, 0, 0.9999))
chip = np.stack([hx(p[1]) for p in pal])[k] * (0.93 + 0.14 * B)[..., None] * (1 + 0.020 * fb(N, 128, 9, 3))[..., None]
base = hx("E6E8E0")[None, None] * (1 + 0.012 * fb(N, 16, 3) + 0.012 * grain)[..., None]
col = base * (1 - E[..., None]) + chip * E[..., None]
cv2.imwrite(out + "terrazzo_col.png", np.clip(col[..., ::-1], 0, 255).astype("uint8"))
cv2.imwrite(out + "terrazzo_r.png", (np.clip(0.52 - 0.16 * E + 0.05 * fb(N, 8, 5), 0, 1) * 255).astype("uint8"))
