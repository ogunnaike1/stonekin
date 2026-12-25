"""Leaves are too fine for a depth picture. Cut one by one they tear into streaks as soon as the camera moves; as one soft shape they simply move.
So a plant gets one smooth depth, and so does the whole garden behind the glass. The gaps between the leaves show plain wall or blur, and nobody can tell that they travel along.
"""

import math, numpy as np, cv2

PLANTS = [
    (-4.12, 2.82, 0.95, 0.72, 2.4),
    (2.72, 2.78, 0.85, 0.58, 1.9),
    (0.89, -7.34, 0.75, 0.49, 1.6),
]  # x, y, reach, from height, to height: the corner, the couch, the street
GLASS, FAR = -4.74, -11.2  # the window, and the wall at the end of the garden


def soften(z, v):
    """z: metres to every point, v: the camera (x y z yaw pitch lens ...). Returns z with soft plants."""
    H, W = z.shape
    y, p = math.radians(v[3]), math.radians(v[4])
    f = np.array([math.sin(y) * math.cos(p), math.cos(y) * math.cos(p), math.sin(p)])
    r = np.cross(f, [0, 0, 1])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    L = max(W, H) * v[5] / 36
    a, b = np.meshgrid((np.arange(W) + 0.5 - W / 2) / L, -(np.arange(H) + 0.5 - H / 2) / L)
    D = [(f[k] + r[k] * a + u[k] * b).astype("float32") for k in range(3)]
    z = z.astype("float32").copy()
    P = [v[k] + D[k] * z for k in range(3)]
    k = W / 1600 if W > H else H / 1600
    blur = lambda x, s: cv2.GaussianBlur(x, (0, 0), s * k)
    if v[1] > -6.7:  # inside: everything beyond the glass
        out = (P[0] < GLASS) | ((z > 55) & (D[0] < -0.05))
        if out.mean() > 0.002:
            far = np.where(D[0] < -0.05, (FAR - v[0]) / np.minimum(D[0], -0.05), 12.0)
            q = 1 / np.clip(np.where(z > 55, far, np.minimum(z, far + 0.5)), 0.5, 14)
            m = out.astype("float32")
            s = blur(q.astype("float32") * m, 16) / np.maximum(blur(m, 16), 1e-4)
            z = np.where(out, 1 / np.maximum(s, 1e-3), z)
    for x0, y0, reach, h0, h1 in PLANTS:
        leaf = (
            (np.hypot(P[0] - x0, P[1] - y0) < reach)
            & (P[2] > h0)
            & (P[2] < h1)
            & (P[1] < 3.33)
            & (P[0] > -4.62)
            & (P[1] > -7.9)
            & ~((P[1] > -7.02) & (P[1] < -6.4))
            & ~((np.abs(P[0] + 3.15) < 0.2) & (np.abs(P[1] - 2.25) < 0.2))
        )
        if leaf.mean() < 0.0008:
            continue
        m = leaf.astype("float32")
        n = max(3, int(13 * k) | 1)
        near = cv2.morphologyEx(leaf.astype("uint8"), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3 * n, 3 * n))) > 0
        near |= cv2.dilate(leaf.astype("uint8"), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))) > 0
        s = blur(m / z, 22) / np.maximum(blur(m, 22), 1e-4)
        put = near & (1 / z < s * 1.10) & (blur(m, 22) > 0.003)
        z = np.where(put, 1 / np.maximum(s, 1e-3), z)
    return z
