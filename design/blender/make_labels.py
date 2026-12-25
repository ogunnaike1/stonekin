"""Draws the vessel labels as transparent PNGs. Needs Pillow and the Belleza and Commissioner TTFs."""

import os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "fonts", "source")
OUT = os.path.join(HERE, "textures")
os.makedirs(OUT, exist_ok=True)
S = 2400  # px per blender unit


def font(name, px, wght=None):
    f = ImageFont.truetype(os.path.join(FONTS, name), px)
    if wght is not None:
        f.set_variation_by_axes([wght, 0, 0, 0])
    return f


def tracked(d, xy, text, f, fill, track=0, anchor="mm"):
    w = sum(d.textlength(c, font=f) + track for c in text) - track
    x = xy[0] - w / 2 if anchor[0] == "m" else xy[0]
    for c in text:
        d.text((x, xy[1]), c, font=f, fill=fill, anchor="l" + anchor[1])
        x += d.textlength(c, font=f) + track
    return w


def glyph(d, x, y, w, active, col, gap, thin, thick):
    """Five layers, the active one thick: where the product sits in the routine. 1 is closest to the skin."""
    yy = y
    for i in range(5, 0, -1):
        t = thick if i == active else thin
        d.rectangle([x - w / 2, yy, x + w / 2, yy + t], fill=col)
        yy += t + gap
    return yy


def label(name, w, h, kind, size, layer, ink=(23, 33, 28), word=0.036, low=False):
    W, H = int(w * S), int(h * S)
    im = Image.new("RGBA", (W, H), ink + (0,))
    d = ImageDraw.Draw(im)
    col = ink + (255,)
    tracked(d, (W / 2, H * 0.13), "STONELABSKIN", font("Belleza.ttf", int(word * S)), col, track=word * S * 0.05)
    if low:
        glyph(
            d, W / 2, int(H * 0.325), W * 0.128, layer, col, int(0.0054 * S), 4, int(0.0090 * S)
        )  # a jar label is short: smaller mark, words closer
    else:
        glyph(d, W / 2, int(H * 0.40), W * 0.20, layer, col, int(0.0085 * S), max(4, int(0.0030 * S)), int(0.0140 * S))
    tracked(d, (W / 2, H * (0.705 if low else 0.74)), kind, font("Commissioner.ttf", int(0.022 * S), 400), col, track=1)
    tracked(d, (W / 2, H * (0.875 if low else 0.90)), size, font("Commissioner.ttf", int(0.0165 * S), 400), col, track=1)
    im.save(os.path.join(OUT, name + ".png"))
    print(name, im.size)


if __name__ == "__main__":
    INK, WHITE = (23, 33, 28), (240, 239, 233)
    label("label_serum", 0.35, 0.42, "Serum", "Layer 3 of 5", 3, INK, 0.043)
    label("label_serum_white", 0.35, 0.42, "Serum", "Layer 3 of 5", 3, WHITE, 0.043)
    label("label_cleanser", 0.42, 0.48, "Cleanser", "Layer 1 of 5", 1, INK, 0.050)
    label("label_essence", 0.38, 0.46, "Essence", "Layer 2 of 5", 2, INK, 0.046)
    label("label_cream", 0.46, 0.19, "Cream", "Layer 4 of 5", 4, INK, 0.036, low=True)
    label("label_protect", 0.36, 0.42, "Day cream", "Layer 5 of 5", 5, INK, 0.044)
