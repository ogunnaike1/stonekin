"""Builds the self-hosted web fonts from the original OFL files.
Glyphs: Latin, the naira sign, and the dotted and accented letters used in Yoruba and Igbo names."""
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
import os, sys, logging
logging.disable(logging.CRITICAL)
U = "0020-007E,00A0-00FF,0131,0152-0153,02C6,02DA,02DC,0300,0301,0304,0323,1E44-1E45,1E62-1E63,1EB8-1EB9,1ECA-1ECD,1EE4-1EE5,0143-0144,01F8-01F9,2009,200A,2010-2015,2018-201E,2020-2022,2026,2030,2032-2033,2039-203A,2044,20A6,20AC,2122,2190-2193,2212,2248,2264-2265"
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
def sub(src, out, limits=None):
    f = TTFont(src)
    if limits:
        f = instancer.instantiateVariableFont(f, limits); f.save("/tmp/_i.ttf"); f = TTFont("/tmp/_i.ttf")
    o = subset.Options(); o.layout_features = ["*"]; o.hinting = False; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.glyph_names = False
    s = subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes(U)); s.subset(f)
    f.flavor = "woff2"; p = os.path.join(OUT, out); f.save(p); c = TTFont(p)
    print(out, os.path.getsize(p) // 1024, "KB, naira:", 0x20A6 in c.getBestCmap(), [(a.axisTag, a.minValue, a.maxValue) for a in c["fvar"].axes] if "fvar" in c else "")
sub("Belleza.ttf", "belleza-400.woff2")
sub("Brygada1918.ttf", "brygada1918-var.woff2", {"wght": (400, 400, 600)})
sub("Brygada1918-Italic.ttf", "brygada1918-italic-var.woff2", {"wght": (400, 400, 600)})
sub("Commissioner.ttf", "commissioner-var.woff2", {"wght": (300, 400, 700), "slnt": 0, "FLAR": 0, "VOLM": 0})
