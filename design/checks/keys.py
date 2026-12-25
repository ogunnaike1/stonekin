"""keyboard, mouse and touch behaviour of the reference pages"""

import os, http.server, threading, functools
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
ok = bad = 0


def t(n, c):
    global ok, bad
    if c:
        ok += 1
        print("pass ", n)
    else:
        bad += 1
        print("FAIL ", n)


with sync_playwright() as p:
    b = p.chromium.launch(
        args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
    )
    c = b.new_context(viewport={"width": 1440, "height": 900})
    g = c.new_page()
    er = []
    g.on("pageerror", lambda e: er.append(str(e)))
    act = lambda: g.evaluate(
        "(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent||'').trim().slice(0,40)"
    )
    has = lambda s: g.evaluate("s=>!!document.querySelector(s)", s)
    g.goto(page("index"))
    g.wait_for_timeout(500)
    g.keyboard.press("Tab")
    t("first Tab lands on the skip link", act() == "Skip to content")
    g.focus(".rail button")
    g.keyboard.press("ArrowRight")
    g.wait_for_timeout(2600)
    t("arrow key moves the hero to the lamp", has(".slide--lamp.is-on"))
    g.keyboard.press("ArrowRight")
    g.wait_for_timeout(2600)
    t("and on to the spa, where the header turns light", has(".slide--spa.is-on") and has(".head.is-dark"))
    t("no shear boxes left behind", not has(".shear"))
    g.click("[data-pause]")
    t("pause button says Play when paused", g.get_attribute("[data-pause]", "aria-label") == "Play pictures")
    g.focus(".nav [data-mega=treat]")
    g.keyboard.press("ArrowDown")
    g.wait_for_timeout(500)
    t(
        "arrow down opens the treatments menu and moves into it",
        g.evaluate("!!document.querySelector('.mega') && document.querySelector('.mega').contains(document.activeElement)"),
    )
    g.keyboard.press("Escape")
    g.wait_for_timeout(200)
    t("Escape closes it", not has(".head>.head__in>.mega"))
    g.focus("[data-open=search]")
    g.keyboard.press("Enter")
    g.wait_for_timeout(600)
    t("search opens with the field focused", g.evaluate("document.activeElement.id==='q'"))
    for _ in range(14):
        g.keyboard.press("Tab")
    t("Tab stays inside the overlay", g.evaluate("document.querySelector('.overlay').contains(document.activeElement)"))
    g.keyboard.press("Escape")
    g.wait_for_timeout(1100)
    t("Escape closes it and focus returns", not has(".overlay") and act() == "Search")
    # the journey
    g.evaluate("scrollTo(0,0)")
    g.wait_for_function("() => document.body.classList.contains('is-live')", timeout=60000)
    t("the camera takes over from the still pictures", True)
    settle = """async () => { const j = SLS.journey; await new Promise(r => setTimeout(r, 300)); const t0 = performance.now(); while (performance.now() - t0 < 30000) { if (Math.abs(j.cur - j.want) < .002 && j.M.tex.has(Math.floor(j.cur))) break; await new Promise(r => setTimeout(r, 80)); } await new Promise(r => setTimeout(r, 300)); return j.cur; }"""
    go = lambda sel, f=0: (
        g.evaluate(
            "([s,f]) => { const e = document.querySelector(s); scrollTo(0, e.getBoundingClientRect().top + scrollY + f * innerHeight); }",
            [sel, f],
        ),
        g.evaluate(settle),
    )[1]
    seen = lambda sel: g.evaluate(
        "s => { const e = document.querySelector(s), c = getComputedStyle(e), r = e.getBoundingClientRect(); return +c.opacity > .9 && r.left > -40 && r.left < innerWidth && r.top < innerHeight; }",
        sel,
    )
    t("it moves with the first bit of scroll", g.evaluate("(() => { const j = SLS.journey; return j.at(0) === 0 && j.at(160) > .02; })()"))
    go("#treatments", 0.1)
    t(
        "at the counter three cards hang under three trays",
        seen(".bay:nth-child(2)") and seen(".bay:nth-child(3)") and not seen(".bay:nth-child(6)"),
    )
    g.focus(".bay:nth-child(3) .lnk")
    g.keyboard.press("Tab")
    g.wait_for_timeout(300)
    g.evaluate(settle)
    t(
        "Tab goes from the third card to the fourth, and the camera follows",
        seen(".bay:nth-child(4)") and g.evaluate("document.querySelector('.bay:nth-child(4)').contains(document.activeElement)"),
    )
    g.evaluate("document.querySelectorAll('.bay .btn')[7].focus()")
    g.wait_for_timeout(200)
    g.evaluate(settle)
    t("a card reached by keyboard brings its tray", seen(".bay:nth-child(8)"))
    go("#depth", 1.7)
    t(
        "the stone is open and all five levels stand beside it",
        g.evaluate("SLS.journey.eyeAt(SLS.journey.cur).o > 3.9") and all(seen(f".level:nth-child({n})") for n in range(1, 6)),
    )
    go("#founder", 0.4)
    t("the portrait hangs in its frame", "matrix3d" in g.evaluate("document.querySelector('[data-quad=frame]').style.transform"))
    g.evaluate("scrollTo(0,0)")
    g.evaluate(settle)
    g.evaluate("document.querySelector('.coreix a[href=\"#shelf\"]').click()")
    g.wait_for_timeout(900)
    g.evaluate(settle)
    g.wait_for_timeout(500)
    t(
        "a long jump ends in the right place, in full view",
        g.evaluate(
            "Math.abs(SLS.journey.cur - SLS.journey.no.shelf) < 1.2 && getComputedStyle(document.querySelector('.jour__cv')).opacity === '1'"
        ),
    )
    # what moves by itself can be stopped, and one button stops everything
    go("#arrive", 0.2)
    g.wait_for_timeout(600)
    held = lambda: (g.get_attribute(".jour__hold", "data-held"), g.get_attribute("[data-pause]", "data-held"))
    v = held()[0]
    g.click(".jour__hold")
    w = held()
    t("one button holds the living pictures and the carousel together", w[0] != v and w[0] == w[1])
    g.click(".jour__hold") if w[0] == "true" else None
    clock = lambda: g.evaluate("SLS.journey.clock")
    x = clock()
    g.wait_for_timeout(900)
    y = clock()
    t("water moves while you stand beside it", y > x)
    g.click(".jour__hold")
    g.wait_for_timeout(500)
    x = clock()
    g.wait_for_timeout(700)
    t("and stops when it is told to", clock() == x)
    g.emulate_media(reduced_motion="reduce")
    g.wait_for_timeout(500)
    t(
        "less motion asked for while the page is open: the still page comes back",
        g.evaluate(
            "!document.querySelector('canvas') && !document.body.classList.contains('is-live') && document.querySelector('.stop--arrive .stop__pic').offsetHeight > 400"
        ),
    )
    g.emulate_media(reduced_motion="no-preference")
    g.reload()
    g.wait_for_function("() => document.body.classList.contains('is-live')", timeout=60000)
    c3 = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    g3 = c3.new_page()
    g3.goto(page("index"))
    g3.wait_for_timeout(900)
    t(
        "reduced motion: no canvas, every section has its still picture, nine cards in a grid",
        g3.evaluate(
            "!document.querySelector('canvas') && [...document.querySelectorAll('.stop:not(.stop--walk) .stop__pic')].every(p => p.offsetHeight > 400) && [...document.querySelectorAll('.bay')].every(b => b.offsetWidth > 300)"
        ),
    )
    c3.close()
    g.focus(".slab input")
    g.keyboard.press("ArrowRight")
    t("arrow keys move the before and after slider", g.evaluate("document.querySelector('.slab').style.getPropertyValue('--x')") == "47%")
    n0 = g.inner_text(".count b")
    g.evaluate("document.querySelector('.bottle [data-add]').click()")
    g.wait_for_timeout(700)
    t("adding a product raises the count and opens the bag", int(g.inner_text(".count b")) == int(n0) + 1 and has(".drawer"))
    g.keyboard.press("Escape")
    g.wait_for_timeout(400)
    g.evaluate("scrollTo(0,0)")
    g.wait_for_timeout(1200)
    g.click(".hero .strip button")
    g.wait_for_timeout(400)
    t("the booking strip leads to free times", here(g, "book"))
    g.goto(page("treatments"))
    g.wait_for_timeout(300)
    vis = lambda: g.evaluate("[...document.querySelectorAll('.mcat')].filter(e=>!e.hidden).map(e=>e.id).join(' ')")
    g.fill("[data-tfind]", "lash")
    t("search leaves the treatments that match", vis() == "lashes")
    g.fill("[data-tfind]", "zzz")
    t("no match says so", vis() == "" and g.is_visible(".mnone"))
    g.fill("[data-tfind]", "")
    g.click('[data-level="1"]')
    t("depth filter leaves the surface treatments, and the plan for every depth", vis() == "lashes brows pedicure full")
    g.click('[data-level="0"]')
    g.click("#facials .addt >> nth=0")
    g.click("#massage .addt >> nth=0")
    g.wait_for_timeout(500)
    t("two treatments added: the tray counts them", g.is_visible(".tray") and g.inner_text("[data-trayn]") == "2 treatments")
    g.click("#massage .addt >> nth=0")
    t("taking one away counts down", g.inner_text("[data-trayn]") == "1 treatment")
    t(
        "laser cannot be added directly, only its skin check",
        g.evaluate("[...document.querySelectorAll('#laser .mrow .addt')].length") == 0
        and "Skin check" in g.get_attribute("#laser .addt", "data-addt"),
    )
    g.goto(page("book-treatment"))
    g.wait_for_timeout(200)
    g.click(".pickt__i >> nth=5")
    t(
        "booking takes several treatments",
        "Advanced facials, Spa therapy" in g.inner_text(".bk__sum dd >> nth=0") or "," in g.inner_text(".bk__sum dd >> nth=0"),
    )
    g.click(".pickt__i--w")
    t('"Not sure yet" clears the others', g.inner_text(".bk__sum dd >> nth=0") == "Skin check")
    g.click(".pickt__i--w")
    g.evaluate("document.querySelector('.bk__nav .btn').click()")
    t(
        "nothing chosen: Next explains instead of moving on",
        here(g, "book-treatment") and "Pick a treatment" in g.inner_text(".bk__nav .btn"),
    )
    g.click("[data-check]")
    t("laser in the booking brings up the skin check note", g.is_visible(".pickt__n"))
    g.goto(page("book"))
    g.click(".cal__g button:not([disabled]) >> nth=0")
    g.click(".slots button:not([disabled]) >> nth=0")
    s = g.inner_text(".bk__sum")
    t("calendar and time fill the summary", "Tuesday 5 January" in s and "10:00" in s)
    g.goto(page("spa"))
    g.wait_for_timeout(200)
    g.click(".aft__b >> nth=2")
    t("the spa afternoon adds up", g.inner_text("[data-aft]") == "2 hours 25 minutes")
    g.click(".aft__b >> nth=0")
    g.click(".aft__b >> nth=1")
    t("and comes down again", g.inner_text("[data-aft]") == "40 minutes")
    g.goto(page("gallery"))
    g.click('[data-gkind="The spa"]')
    t(
        "gallery shows one kind",
        g.evaluate("[...document.querySelectorAll('.masonry figure')].filter(f=>!f.hidden).every(f=>f.dataset.kind==='The spa')"),
    )
    g.click('[data-gkind=""]')
    g.click("[data-lightbox] >> nth=2")
    g.wait_for_timeout(400)
    a = g.get_attribute("[data-lookimg]", "src")
    g.keyboard.press("ArrowRight")
    t("gallery viewer moves with arrow keys", a != g.get_attribute("[data-lookimg]", "src"))
    g.keyboard.press("Escape")
    g.goto(page("shop"))
    g.wait_for_timeout(200)
    g.evaluate("document.querySelector('.lay[data-layer=\"3\"] .hole').click()")
    t(
        "leaving out a step updates the sentence and the button",
        "3 of 5" in g.inner_text(".order__sum") and "Add 3" in g.inner_text(".order__sum"),
    )
    g.goto(page("product"))
    g.click('.qty [data-d="+"]')
    t("quantity goes up", g.inner_text(".qty output") == "2")
    t("no script errors on desktop", not er)
    print(er[:3])
    c2 = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
    g = c2.new_page()
    er2 = []
    g.on("pageerror", lambda e: er2.append(str(e)))
    g.goto(page("index"))
    g.wait_for_timeout(400)
    t("phone: the strip stands under the picture", g.is_visible(".strip-m") and not g.is_visible(".hero .strip"))
    t("phone: dock on clinic pages", g.inner_text(".dock").split() == ["Menu", "Treatments", "Book", "WhatsApp"])
    g.wait_for_function("() => document.body.classList.contains('is-live')", timeout=60000)
    go("#treatments", 0.02)
    t("phone: one treatment at a time", seen(".bay:nth-child(1)") and not seen(".bay:nth-child(3)"))
    go("#treatments", 2.48)
    t("phone: and the ninth at the end", seen(".bay:nth-child(9)"))
    go("#shelf", 0.05)
    x = g.evaluate("SLS.journey.cur")
    go("#shelf", 0.68)
    t(
        "phone: the shelf slides past while the list of five stays",
        g.evaluate("SLS.journey.cur") > x
        and g.evaluate(
            "[...document.querySelectorAll('.bottle')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top > 0 && r.bottom < innerHeight; })"
        ),
    )
    t("phone: nothing moves by itself", not has(".jour__hold"))
    g.evaluate("scrollTo(0,0)")
    g.wait_for_timeout(300)
    g.tap(".dock [data-open=menu]")
    g.wait_for_timeout(1000)
    t("phone: menu opens as eight beds", g.evaluate("document.querySelectorAll('.overlay .beds>a').length") == 8)
    g.tap(".overlay [data-close]")
    g.wait_for_timeout(500)
    g.goto(page("treatments"))
    g.wait_for_timeout(300)
    g.tap("#facials .addt >> nth=0")
    g.wait_for_timeout(600)
    t(
        "phone: the tray takes the place of the dock",
        g.is_visible(".tray")
        and g.evaluate(
            "(()=>{const a=document.querySelector('.tray').getBoundingClientRect(),d=document.querySelector('.dock').getBoundingClientRect();return d.top>=innerHeight-1||getComputedStyle(document.querySelector('.dock')).visibility==='hidden'||a.bottom<=d.top+1})()"
        ),
    )
    g.goto(page("product"))
    g.wait_for_timeout(300)
    t("phone: dock on shop pages", g.inner_text(".dock").replace(",", "").split() == ["Menu", "Shop", "Book", "Bag", "2"])
    t("phone: buy bar waits", g.evaluate("!document.body.classList.contains('buy-on')"))
    g.evaluate("scrollTo(0,2600)")
    g.wait_for_timeout(700)
    t("phone: buy bar replaces the dock after the main button", g.evaluate("document.body.classList.contains('buy-on')"))
    g.goto(page("shop"))
    g.tap("[data-open=filter]")
    g.wait_for_timeout(600)
    t("phone: filter sheet opens", g.evaluate("!!document.querySelector('.overlay .sheet')"))
    t("no script errors on phone", not er2)
    print(er2[:3])
    b.close()
print(ok, "passed", bad, "failed")
