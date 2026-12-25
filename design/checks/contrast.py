"""How readable text is over pictures. Hides the words, looks at the picture behind each one, and reports the worst tenth."""

import os, http.server, threading, functools, io, sys, re
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

SITE = os.environ.get("SITE", "")  # SITE=http://localhost:3000/ checks the built site; without it, the reference pages next door
if not SITE:
    ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reference"))

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    SITE = f"http://127.0.0.1:{srv.server_address[1]}/"
U = SITE
BUILT = bool(os.environ.get("SITE"))
TREATMENT, PRODUCT = os.environ.get("TREATMENT", "advanced-facials"), os.environ.get("PRODUCT", "serum")
# the reference pages are files, the built site has addresses (document B, section 1). TREATMENT and PRODUCT name one of yours
ROUTES = {
    "index": "",
    "404": "no-such-page",
    "treatment": "treatments/" + TREATMENT,
    "product": "shop/" + PRODUCT,
    "book-treatment": "book",
    "book": "book?t=" + TREATMENT,
}
page = lambda name: U.rstrip("/") + "/" + (ROUTES.get(name, name) if BUILT else name + ".html")
here = lambda g, name: g.url.split("?")[0].rstrip("/") == page(name).split("?")[0].rstrip("/")


def lum(a):
    a = a / 255.0
    a = np.where(a <= 0.03928, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return a @ np.array([0.2126, 0.7152, 0.0722])


def ratio(a, b):
    hi, lo = np.maximum(a, b), np.minimum(a, b)
    return (hi + 0.05) / (lo + 0.05)


JS = """(sel) => [...document.querySelectorAll(sel)].flatMap(e => { const c = getComputedStyle(e); if (c.visibility === 'hidden' || !e.offsetParent) return []; const r = document.createRange(), out = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { r.selectNodeContents(w.currentNode); for (const q of r.getClientRects()) if (q.width > 6 && q.top >= 0 && q.bottom <= innerHeight) out.push([q.left, q.top, q.width, q.height]); } return out.length ? [{ t: e.textContent.trim().slice(0, 26), size: parseFloat(c.fontSize), weight: +c.fontWeight, color: c.color, boxes: out }] : []; })"""
bad = 0


def check(g, name, sel):
    global bad
    items = g.evaluate(JS, sel)
    if not items:
        return
    g.add_style_tag(
        content="#cx{} "
        + sel
        + "{color:transparent!important;text-shadow:none!important} *,*::before,*::after{text-decoration-color:transparent!important} .tbd,.under,.lnk{border-color:transparent!important;background-image:none!important} .lnk::before,.lnk::after{opacity:0!important}"
    )
    g.evaluate("() => new Promise(r => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(r)), 250))")
    im = np.asarray(Image.open(io.BytesIO(g.screenshot(type="png"))).convert("RGB")).astype(float)
    for i in items:
        c = np.array([float(x) for x in re.findall(r"[\d.]+", i["color"])[:3]])
        v = []
        for x, y, w, h in i["boxes"]:
            v.append(im[int(y) : int(y + h), int(max(x, 0)) : int(x + w)].reshape(-1, 3))
        v = np.concatenate(v)
        r = ratio(lum(c), lum(v))
        need = 3 if i["size"] >= 24 or (i["size"] >= 18.6 and i["weight"] >= 700) else 4.5
        p = float(np.percentile(r, 10))
        ok = p >= need
        bad += not ok
        print(
            ("ok   " if ok else "LOW  ")
            + f"{name:26s} {i['t']:28s} {i['size']:.0f}px worst tenth {p:.1f}, middle {np.median(r):.1f}, needs {need}"
        )


with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--force-color-profile=srgb", "--hide-scrollbars"])
    for w, h in ((1440, 810), (1920, 1080), (1280, 720), (834, 1112), (390, 844), (360, 700)):
        for k in range(4):
            c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            g = c.new_page()
            g.goto(page("index"))
            g.evaluate("k => { const x = document.querySelectorAll('.rail button')[k]; x && x.click(); }", k)
            g.wait_for_timeout(500)
            check(
                g,
                f"hero {k + 1} at {w}",
                ".slide.is-on .slide__copy .d-xl, .slide.is-on .slide__copy .e-l, .slide.is-on .slide__copy .lnk"
                + (", .rail button" if w > 1240 else ""),
            )
            c.close()
        for sec, sel in (
            ("open", ".open__h .d-l, .level .d-s, .level .small, .open__n"),
            ("spa", ".say .d-l, .say .e-l, .say__l .d-s, .say__l .small, .say .lnk"),
            ("results", ".res__t .d-m, .res__t p, .res__t .lnk"),
            ("reviews", ".say .d-l, .say>.small"),
            ("founder", ".say .d-l, .say .e-m, .cred dt, .cred dd, .rules p, .rules .d-s, .say .small"),
            ("social", ".say .d-l, .say .e-m, .say .lnk"),
            ("shelf", ".say .d-l, .say .e-m, .say .lnk, .bottle .d-s, .bottle .small, .bottle .price"),
            ("story", ".say .d-m, .three dd, .three dt, .say .small, .say .lnk"),
            ("visit", ".say .d-l, .facts dt, .facts dd"),
        ):
            c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            g = c.new_page()
            g.goto(page("index"))
            g.evaluate(
                "async k => { const a = document.querySelector('.stop--' + k), i = a.querySelector('.stop__pic img'); i.loading = 'eager'; await i.decode().catch(() => 0); scrollTo(0, a.getBoundingClientRect().top + scrollY - (innerHeight - a.offsetHeight) / 2); }",
                sec,
            )
            g.wait_for_timeout(500)
            check(g, f"{sec} at {w}", ", ".join(f".stop--{sec} {q.strip()}" for q in sel.split(",")))
            c.close()
    for f, sel in (("404", "main h1, main p, main .lnk"), ("treatment", ".on-dark h1, .on-dark p")):
        for w, h in ((1440, 810), (390, 844)):
            c = b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
            g = c.new_page()
            g.goto(page(f))
            g.wait_for_timeout(400)
            g.evaluate(
                "async () => { await Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => 0); })); await new Promise(r => setTimeout(r, 300)); }"
            )
            g.add_style_tag(content=".dock{visibility:hidden!important}")
            check(g, f"{f} at {w}", sel)
            c.close()
    b.close()
print(bad, "below the line")
