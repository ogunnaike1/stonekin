"""The camera's part: a little glow round bright things, lens falloff, colour fringing at the corners, fine grain. grade.py in.png out.png [grain]"""

import cv2, numpy as np, sys


def grade(i, grain=0.011, seed=0, lens=True):
    i = i.astype("float32") / (65535 if i.dtype == np.uint16 else 255)
    i = i[..., :3]
    h, w = i.shape[:2]
    k = w / 1920 if w > h else h / 1920
    hi = np.clip(i - 0.86, 0, 1) * 5.5
    s = cv2.resize(hi, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    g = cv2.GaussianBlur(s, (0, 0), 5 * k + 0.1) * 0.30 + cv2.GaussianBlur(s, (0, 0), 22 * k + 0.1) * 0.20
    i = 1 - (1 - i) * (1 - np.clip(cv2.resize(g, (w, h)), 0, 1) * np.array([0.86, 0.95, 1.0], "float32") * 0.55)
    y, x = np.mgrid[0:h, 0:w].astype("float32")
    cx, cy = (x - w / 2) / (w / 2), (y - h / 2) / (h / 2)
    r2 = cx * cx + cy * cy * min(h / w, 1) ** 2
    for c, a in ((0, 0.00042), (2, -0.00042)) if lens else ():
        i[..., c] = cv2.remap(i[..., c], x + (x - w / 2) * a * r2, y + (y - h / 2) * a * r2, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    if lens:
        i = (
            i * (1 - 0.115 * np.clip(r2, 0, 2) ** 1.25)[..., None]
        )  # moving pictures get this from the browser, so it stays on the glass and not in the room
    i = np.clip(i, 0, 1)
    i = i + 0.035 * (i - 0.5) * (1 - np.abs(2 * i - 1))  # a touch more contrast in the middle
    b = cv2.GaussianBlur(i, (0, 0), 1.1 * max(k, 0.6))
    i = i + 0.32 * (i - b)
    n = np.random.default_rng(seed).normal(size=(h, w)).astype("float32")
    n = cv2.GaussianBlur(n, (0, 0), 0.62)
    n /= n.std()
    lum = i @ np.array([0.1, 0.6, 0.3], "float32")
    i = i + (n * grain * (0.45 + 0.75 * np.sqrt(np.clip(lum, 0, 1)) * (1.15 - lum)))[..., None]
    return (np.clip(i, 0, 1) * 255 + 0.5).astype("uint8")


if __name__ == "__main__":
    cv2.imwrite(sys.argv[2], grade(cv2.imread(sys.argv[1], -1), float(sys.argv[3]) if len(sys.argv) > 3 else 0.011))
