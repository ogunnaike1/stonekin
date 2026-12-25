"""How well does the browser bridge the gap between two pictures? Every picture of the road is left out once and drawn from its two neighbours instead, so over twice the real distance,
and compared with the real one. The places at the top of the list are where the road may need one more picture (document E, section 7).
python3 bridge.py [d|m]"""

import os, http.server, threading, functools, sys, json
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
kind = sys.argv[1] if len(sys.argv) > 1 else "d"
JS = """async i => { const j = SLS.journey, M = j.M, g = M.g, K = j.keys, n = [i - 1, i, i + 1], d = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  const load = async (q, s) => createImageBitmap(await (await fetch(`journey/${KIND}/${String(q).padStart(3, '0')}${s}.webp`)).blob(), d), got = await Promise.all(n.map(async q => [q, await load(q, ''), await load(q, 'z')])); for (const [q, c, z] of got) M.take(q, c, z);        /* all three at once, so that none has been dropped again when they are drawn */
  const w = M.cv.width, h = M.cv.height, A = new Uint8Array(w * h * 4), B = new Uint8Array(w * h * 4), k = K[i], cam = { p: k.p, q: k.q, l: k.l, o: k.o || 0, f: k.f }, dist = (a, b) => Math.hypot(...a.p.map((v, x) => v - b.p[x])) + .6 * Math.hypot(...a.q.map((v, x) => v - b.q[x])), a = dist(K[i - 1], k), b = dist(k, K[i + 1]);
  M.draw(i, i, 0, cam); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, A); M.draw(i - 1, i + 1, a / (a + b), cam); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, B);
  let s = 0, m = 0, big = 0; for (let p = 0; p < A.length; p += 4) { const e = (Math.abs(A[p] - B[p]) + Math.abs(A[p + 1] - B[p + 1]) + Math.abs(A[p + 2] - B[p + 2])) / 3; s += e; if (e > 24) big++; m++; } return [s / m, big / m, k.s || '', a + b]; }"""
with sync_playwright() as p:
    b = p.chromium.launch(
        args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
    )
    g = b.new_context(viewport={"width": 960, "height": 540} if kind == "d" else {"width": 390, "height": 693}).new_page()
    g.goto(page("index"))
    g.wait_for_function("() => document.body.classList.contains('is-live')", timeout=60000)
    g.evaluate("SLS.journey.hold = 1")
    N = g.evaluate("SLS.journey.keys.length")
    R = []
    for i in range(1, N - 1):
        e, big, name, d = g.evaluate(JS.replace("${KIND}", kind), i)
        R.append((e, big, i, name, d))
    b.close()
t = [r for r in R if r[4] > 0.02]
t.sort(reverse=True)
print(
    f"{kind}: {len(t)} pictures drawn from their neighbours over twice the real distance: mean difference {sum(r[0] for r in t) / len(t):.1f} of 255, {100 * sum(r[1] for r in t) / len(t):.1f}% of points clearly off"
)
print("hardest:", ", ".join(f"{r[2]} {r[3]} ({r[0]:.1f}, {100 * r[1]:.0f}%)" for r in t[:10]))
