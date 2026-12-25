"""Walks the home page from top to bottom and back at three sizes, and looks at the canvas alone at every step: never black, never bare at an edge, never a picture far from the camera.
python3 walkcheck.py [steps]"""

import os, http.server, threading, functools, sys, io, numpy as np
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
N = int(sys.argv[1]) if len(sys.argv) > 1 else 60
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(
        args=[
            "--no-sandbox",
            "--hide-scrollbars",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist",
        ]
    )
    for w, h in ((1440, 810), (834, 1112), (390, 844)):
        c = b.new_context(viewport={"width": w, "height": h}, has_touch=w < 700, is_mobile=w < 700)
        g = c.new_page()
        err = []
        g.on("pageerror", lambda e: err.append(str(e)[:200]))
        g.goto(page("index"))
        g.wait_for_function("() => document.body.classList.contains('is-live')", timeout=60000)
        g.add_style_tag(
            content="main>*:not(.jour),.head,.dock,.coreix,.bar,.jour__hold,.stop__in>*,.hero>*,.strip-m,.foot{opacity:0!important;transition:none!important}.jour__stage{z-index:99!important}"
        )
        T = g.evaluate("() => document.querySelector('.jour').getBoundingClientRect().bottom + scrollY - innerHeight * 1.05")
        dark, bare, far = [], [], 0
        ys = [T * i / N for i in range(N + 1)]
        for y in ys + ys[::-3]:
            g.evaluate("y => scrollTo(0, y)", y)
            g.evaluate(
                """async () => { const j = SLS.journey, t0 = performance.now(); while (performance.now() - t0 < 9000) { await new Promise(r => setTimeout(r, 40)); if (Math.abs(j.cur - j.want) < .02) break; } await new Promise(r => setTimeout(r, 60)); }"""
            )
            im = np.asarray(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=70))).convert("RGB")).astype(int)
            s = g.evaluate("() => [SLS.journey.cur, SLS.journey.want]")
            m = im.mean()
            far += abs(s[0] - s[1]) > 0.5
            e = np.concatenate([im[4], im[-5], im[:, 4], im[:, -5]])
            grey = (np.abs(e - np.array([204, 214, 204])).max(1) < 3).mean()
            if m < 7:
                dark.append((round(y), round(m, 1), round(s[0], 1)))
            if grey > 0.5:
                bare.append((round(y), round(float(grey), 2), round(s[0], 1)))
        print(
            f"{w}x{h}: {len(ys) + len(ys[::-3])} places, too dark {len(dark)} {dark[:4]}, bare edge {len(bare)} {bare[:4]}, still waiting for a picture {far}, errors {err[:2]}"
        )
        bad += len(dark) + len(bare) + len(err)
        c.close()
    b.close()
print("walk", "clean" if not bad else f"{bad} to look at")
