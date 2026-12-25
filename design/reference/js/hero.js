/* The shear carousel. The next picture arrives as five uneven beds that slide in from alternate sides,
   the way rock moves along a fault. Transform only, so it stays on the compositor. */
(() => {
  const { $, $$, calm } = SLS,
    hero = $(".hero");
  if (!hero) return;
  const stage = $(".hero__stage"),
    slides = $$(".slide", stage),
    tabs = $$(".rail button", hero),
    head = $(".head"),
    foot = $(".railbox", hero);
  const CUTS = [0, 17, 33, 61, 79, 100],
    HOLD = 7000;
  let i = 0,
    busy = false,
    held = calm.matches,
    t0 = performance.now(),
    hover = false;
  const tone = () => {
    const dark = slides[i].dataset.tone === "on-dark";
    head.classList.toggle("is-dark", dark);
    foot.style.color = dark ? "var(--on-dark)" : "var(--ink)";
  };
  const mark = () => {
    tabs.forEach((b, k) => b.setAttribute("aria-selected", k === i));
    t0 = performance.now();
  };
  const src = (s) => {
    const im = $("img", s);
    im.loading = "eager";
    return im.currentSrc || im.src;
  };
  const go = async (n, dir = 1) => {
    n = (n + slides.length) % slides.length;
    if (busy || n === i) return;
    busy = true;
    const next = slides[n],
      im = $("img", next);
    im.loading = "eager";
    try {
      await im.decode();
    } catch {}
    const swap = () => {
      slides[i].classList.remove("is-on");
      next.classList.add("is-on");
      i = n;
      tone();
    };
    if (calm.matches) {
      swap();
      mark();
      busy = false;
      return;
    }
    const H = stage.offsetHeight,
      box = document.createElement("div"),
      pos = getComputedStyle(im).objectPosition;
    box.className = "shear";
    const runs = CUTS.slice(0, -1).map((a, k) => {
      const d = document.createElement("div"),
        c = new Image();
      c.src = src(next);
      d.style.cssText = `top:${a}%;height:calc(${CUTS[k + 1] - a}% + 1px)`;
      c.style.cssText = `top:${im.offsetTop - (a / 100) * H}px;height:${im.offsetHeight}px;object-position:${pos}`;
      d.append(c);
      box.append(d);
      const side = (k % 2 ? 1 : -1) * dir;
      return d.animate([{ transform: `translateX(${side * 101}%)` }, { transform: "none" }], {
        duration: 880 + [0, 140, 60, 220, 100][k],
        delay: [120, 0, 200, 60, 260][k],
        easing: "cubic-bezier(.72,0,.16,1)",
        fill: "backwards",
      }).finished;
    });
    stage.append(box);
    setTimeout(() => {
      i = n;
      mark();
      i = slides.indexOf($(".slide.is-on", stage));
    }, 420);
    await Promise.all(runs);
    swap();
    box.remove();
    mark();
    [...$(".slide__copy", next).children].forEach((el, k) =>
      el.animate(
        [
          { opacity: 0, transform: `translateX(${k % 2 ? 26 : -26}px)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 620, delay: k * 70, easing: "cubic-bezier(.16,.84,.28,1)", fill: "backwards" },
      ),
    );
    busy = false;
  };
  tabs.forEach((b, k) => {
    b.addEventListener("click", () => go(k, k > i ? 1 : -1));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) {
        e.preventDefault();
        const m = (k + d + tabs.length) % tabs.length;
        tabs[m].focus();
        go(m, d);
      }
    });
  });
  $("[data-next]", hero).onclick = () => go(i + 1, 1);
  $("[data-prev]", hero).onclick = () => go(i - 1, -1);
  const pb = $("[data-pause]", hero);
  const setHeld = (v) => {
    held = v;
    pb.dataset.held = v;
    pb.setAttribute("aria-label", v ? "Play pictures" : "Pause pictures");
    pb.querySelector("path").setAttribute("d", v ? "M7 4l9 6-9 6z" : "M7 4v12M13 4v12");
    t0 = performance.now();
  };
  pb.onclick = () => setHeld(!held);
  setHeld(held);
  let x0 = null;
  stage.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("a,button")) x0 = e.clientX;
  });
  addEventListener("pointerup", (e) => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    x0 = null;
    if (Math.abs(d) > 48) go(i + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
  });
  hero.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) hover = true;
  });
  hero.addEventListener("focusout", () => (hover = false));
  let seen = true;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(hero);
  let acc = 0,
    prev = performance.now();
  const tick = (now) => {
    const dt = Math.min(now - prev, 100);
    prev = now;
    if (t0 > now - 60) acc = 0;
    if (!held && !hover && !busy && seen && !document.hidden && scrollY < 24) {
      acc += dt;
      if (acc > HOLD) {
        acc = 0;
        go(i + 1, 1);
      }
    }
    hero.style.setProperty("--prog", held ? 1 : Math.min(acc / HOLD, 1));
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  /* depth: the picture leaves a little slower than the page */
  if (!calm.matches)
    addEventListener(
      "scroll",
      () => {
        if (document.body.classList.contains("is-live")) {
          stage.style.transform = "";
          if (scrollY > 24 && i !== 0) go(0, -1);
          return;
        }
        if (scrollY < innerHeight * 1.3) stage.style.transform = `translateY(${scrollY * 0.16}px)`;
      },
      { passive: true },
    ); /* once the page moves, the first picture is the road itself */
  tone();
  mark();
})();
