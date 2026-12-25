"""Films the landing page from top to bottom, one frame at a time, so the film is smooth however slow this machine is.
python3 film_page.py d out_folder [from_frame to_frame [every]]     then: python3 film_page.py join out_folder film.mp4"""

import http.server, threading, functools, sys, os, base64, time, subprocess, math, json

FPS = 30
if sys.argv[1] == "join":
    d, o = sys.argv[2], sys.argv[3]
    crf = sys.argv[4] if len(sys.argv) > 4 else "20"
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-framerate",
            str(FPS),
            "-i",
            f"{d}/%05d.jpg",
            "-c:v",
            "libx264",
            "-preset",
            "slow",
            "-crf",
            crf,
            "-pix_fmt",
            "yuv420p",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-colorspace",
            "bt709",
            "-vf",
            "scale=in_range=pc:out_range=tv:out_color_matrix=bt709",
            "-movflags",
            "+faststart",
            o,
        ],
        check=True,
    )
    print(o, os.path.getsize(o) // 1000, "KB")
    sys.exit()
from playwright.sync_api import sync_playwright

CLOCK = r"""(() => {
  const now = performance.now.bind(performance), later = window.setTimeout.bind(window), F = window.__film = { t: now(), on: false, raf: new Map(), tm: new Map(), id: 1, seen: new Map(), last: now() };
  performance.now = () => F.t; window.requestAnimationFrame = f => { F.raf.set(++F.id, f); return F.id; }; window.cancelAnimationFrame = i => F.raf.delete(i);
  window.setTimeout = (f, ms = 0, ...a) => { F.tm.set(++F.id, { t: F.t + (+ms || 0), f, a }); return F.id; }; window.setInterval = (f, ms = 0, ...a) => { F.tm.set(++F.id, { t: F.t + (+ms || 0), f, a, every: Math.max(+ms || 0, 4) }); return F.id; }; window.clearTimeout = window.clearInterval = i => { F.tm.delete(i); };
  F.moves = dt => { for (const a of document.getAnimations()) { let s = F.seen.get(a); if (!s) { a.pause(); s = { t: F.t - dt, c: +a.currentTime || 0 }; F.seen.set(a, s); } const c = s.c + F.t - s.t, end = a.effect ? a.effect.getComputedTiming().endTime : 0; if (c >= end) { a.finish(); F.seen.delete(a); } else a.currentTime = c; } };
  F.step = dt => { F.t += dt; for (let n = 0; n < 500; n++) { let b = null, k; for (const [i, t] of F.tm) if (t.t <= F.t && (!b || t.t < b.t)) b = t, k = i; if (!b) break; if (b.every) b.t += b.every; else F.tm.delete(k); if (typeof b.f === 'function') b.f(...b.a); } const q = [...F.raf.values()]; F.raf.clear(); for (const f of q) f(F.t); if (F.on) F.moves(dt); };
  const pump = () => { if (F.on) return; const n = now(); F.step(Math.max(n - F.last, 0)); F.last = n; later(pump, 16); }; later(pump, 16);
})();"""
# where the page rests and for how long, and how long the way there takes: (section, share of its own length, seconds under way, seconds of rest)
WIDE = [
    ("top", 0, 0, 2.4),
    ("treatments", 0.03, 4.4, 1.5),
    ("treatments", 0.47, 1.9, 1.2),
    ("treatments", 0.95, 1.9, 1.2),
    ("depth", 0.04, 2.2, 1.0),
    ("depth", 0.92, 2.6, 1.8),
    ("arrive", 0.45, 2.4, 1.4),
    ("hour", 0.45, 2.2, 1.6),
    ("look", 0.2, 2.4, 1.2),
    ("look", 1, 2.2, 1.0),
    ("spa", 0.45, 2.4, 1.5),
    ("results", 0.4, 2.4, 1.8),
    ("reviews", 0.4, 2.0, 1.4),
    ("founder", 0.45, 4.0, 1.5),
    ("social", 0.45, 1.8, 1.2),
    ("shelf", 0.45, 1.8, 1.5),
    ("story", 0.12, 3.8, 0.5),
    ("story", 0.8, 3.2, 1.3),
    ("book", 0.45, 2.2, 1.5),
    ("visit", 0.6, 2.0, 1.2),
    ("end", 0, 2.0, 1.3),
]
TALL = (
    [("top", 0, 0, 2.2)]
    + [("treatments", i / 8, 4.0 if i == 0 else 1.15, 0.75 if i in (0, 8) else 0.45) for i in range(9)]
    + [x for x in WIDE[4:]]
)
kind, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
VW, VH, DP = (1600, 900, 1) if kind == "d" else (390, 844, 2)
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
soft = lambda t: t * t * t * (t * (6 * t - 15) + 10)
ease = lambda t: 0.62 * soft(t) + 0.38 * (t * t * (3 - 2 * t))
with sync_playwright() as p:
    b = p.chromium.launch(
        args=[
            "--no-sandbox",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist",
            "--hide-scrollbars",
            "--disable-component-update",
            "--disable-background-networking",
        ]
    )
    c = b.new_context(
        viewport={"width": VW, "height": VH}, device_scale_factor=DP, **({"is_mobile": True, "has_touch": True} if kind == "m" else {})
    )
    c.add_init_script(CLOCK)
    g = c.new_page()
    g.on("pageerror", lambda e: print("error", str(e)[:200]))
    g.goto(page("index"))
    g.wait_for_function("() => document.body.classList.contains('is-live')", timeout=120000)
    g.wait_for_timeout(3000)
    T = g.evaluate(
        """() => { const o = {}; for (const e of document.querySelectorAll('[data-road]')) { const r = e.getBoundingClientRect(); o[e.id || e.className] = [r.top + scrollY, r.height - innerHeight]; } o.end = [document.documentElement.scrollHeight - innerHeight, 0]; return o; }"""
    )
    T["top"] = [0, 0]
    pts = [(0.0, 0.0)]
    t = 0.0
    for name, share, way, rest in (WIDE if kind == "d" else TALL):
        y = T[name][0] + share * T[name][1]
        t += way
        pts.append((t, y))
        t += rest
        pts.append((t, y))
    total = int(t * FPS)
    a, z, ev = (int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 1) if len(sys.argv) > 4 else (0, total, 1)
    z = min(z, total)

    def where(s):
        for (t0, y0), (t1, y1) in zip(pts, pts[1:]):
            if t0 <= s <= t1:
                return y0 if t1 == t0 else y0 + (y1 - y0) * ease((s - t0) / (t1 - t0))
        return pts[-1][1]

    cdp = c.new_cdp_session(g)
    g.evaluate("() => { __film.on = true; }")
    print(total, "frames,", f"{t:.1f} s", flush=True)
    t0 = time.time()
    n = 0
    GO = """async ([y, dt, px, py, jump]) => { const F = __film, J = SLS.journey; if (Math.abs(scrollY - y) > .01) { scrollTo({ top: y, behavior: 'instant' }); dispatchEvent(new Event('scroll')); } if (jump) J.jump(J.at(scrollY));
      if (px !== null) dispatchEvent(new PointerEvent('pointermove', { clientX: (px * .5 + .5) * innerWidth, clientY: (py * .5 + .5) * innerHeight })); F.step(dt);
      const i = Math.floor(J.cur), need = [i, Math.min(i + 1, J.keys.length - 1)]; let w = 0; while (!need.every(k => J.M.tex.has(k)) && w++ < 200) { await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); if (w % 20 === 0) F.step(0); await new Promise(r => fetch('favicon.svg').then(r, r)); } return [J.cur, w]; }"""
    first = True
    for f in range(a, z, ev):
        s = f / FPS
        ptr = [0.6 * math.sin(s * 2 * math.pi / 9), 0.4 * math.sin(s * 2 * math.pi / 7 + 1)] if kind == "d" else [None, None]
        if first or ev > 1:  # settle at a place that was not reached by scrolling
            for _ in range(24 if f or ev > 1 else 3):
                g.evaluate(GO, [where(s), 60, *ptr, True])
            first = False
        cur, w = g.evaluate(GO, [where(s), 29.9, *ptr, False])
        r = cdp.send(
            "Page.captureScreenshot",
            {
                "format": "jpeg",
                "quality": 94,
                "optimizeForSpeed": True,
                **({"clip": {"x": 0, "y": g.evaluate("scrollY"), "width": VW, "height": VH, "scale": DP}} if DP > 1 else {}),
            },
        )
        open(f"{out}/{f:05d}.jpg", "wb").write(base64.b64decode(r["data"]))
        n += 1
        if n % 50 == 0 or ev > 1:
            print(f"{f} {cur:.2f} {w} {(time.time() - t0) / n:.2f}s a frame", flush=True)
    b.close()
