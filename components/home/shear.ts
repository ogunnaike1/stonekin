/* The shear carousel. The next picture arrives as five uneven beds that slide in from alternate sides,
   the way rock moves along a fault. Transform only, so it stays on the compositor. */
import { SETTLE, SHEAR } from "@/lib/motion";

const CUTS = [0, 17, 33, 61, 79, 100];
const LASTS = [880, 1020, 940, 1100, 980];
const WAITS = [120, 0, 200, 60, 260];
const HOLD = 7000;

/** Runs the carousel inside `hero`. `onTone` tells whether the picture now showing is dark. */
export function startHero(hero: HTMLElement, onTone: (dark: boolean) => void): () => void {
  const $ = <T extends HTMLElement>(s: string, r: ParentNode = hero) => r.querySelector<T>(s)!;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const ending = new AbortController();
  const { signal } = ending;
  const stage = $(".hero__stage");
  const slides = [...stage.querySelectorAll<HTMLElement>(".slide")];
  const tabs = [...hero.querySelectorAll<HTMLButtonElement>(".rail button")];
  const foot = $(".railbox");
  const pause = $<HTMLButtonElement>("[data-pause]");

  let i = Math.max(
    slides.findIndex((s) => s.matches(".is-on")),
    0,
  );
  let busy = false;
  let held = calm.matches;
  let t0 = performance.now();
  let inside = false;

  const tone = () => {
    const dark = slides[i]!.dataset.tone === "on-dark";
    onTone(dark);
    foot.style.color = dark ? "var(--color-on-dark)" : "var(--color-ink)";
  };
  const mark = (n: number) => {
    tabs.forEach((b, k) => b.setAttribute("aria-selected", String(k === n)));
    t0 = performance.now();
  };
  const go = async (to: number, dir = 1) => {
    const n = (to + slides.length) % slides.length;
    if (busy || n === i) return;
    busy = true;
    const next = slides[n]!;
    const im = $<HTMLImageElement>("img", next);
    im.loading = "eager";
    try {
      await im.decode(); // decoded first, so no band can arrive empty
    } catch {}
    if (signal.aborted) return;
    const swap = () => {
      slides[i]!.classList.remove("is-on");
      next.classList.add("is-on");
      i = n;
      tone();
    };
    if (calm.matches) {
      swap();
      mark(i);
      busy = false;
      return;
    }
    const H = stage.offsetHeight;
    const pos = getComputedStyle(im).objectPosition;
    const box = document.createElement("div");
    box.className = "shear";
    const runs = CUTS.slice(0, -1).map((a, k) => {
      const d = document.createElement("div");
      const c = new Image();
      c.src = im.currentSrc || im.src;
      c.alt = "";
      d.style.cssText = `top:${a}%;height:calc(${CUTS[k + 1]! - a}% + 1px)`;
      c.style.cssText = `top:${im.offsetTop - (a / 100) * H}px;height:${im.offsetHeight}px;object-position:${pos}`;
      d.append(c);
      box.append(d);
      const side = (k % 2 ? 1 : -1) * dir;
      return d.animate([{ transform: `translateX(${side * 101}%)` }, { transform: "none" }], {
        duration: LASTS[k],
        delay: WAITS[k],
        easing: SHEAR,
        fill: "backwards",
      }).finished;
    });
    stage.append(box);
    // the rail changes when the new picture is mostly on screen
    setTimeout(() => !signal.aborted && mark(n), 420);
    await Promise.allSettled(runs);
    box.remove();
    if (signal.aborted) return;
    swap();
    mark(i);
    [...$(".slide__copy", next).children].forEach((el, k) =>
      el.animate(
        [
          { opacity: 0, transform: `translateX(${k % 2 ? 26 : -26}px)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 620, delay: k * 70, easing: SETTLE, fill: "backwards" },
      ),
    );
    busy = false;
  };

  tabs.forEach((b, k) => {
    b.addEventListener("click", () => void go(k, k > i ? 1 : -1), { signal });
    b.addEventListener(
      "keydown",
      (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const m = (k + d + tabs.length) % tabs.length;
        tabs[m]!.focus();
        void go(m, d);
      },
      { signal },
    );
  });
  $("[data-next]").addEventListener("click", () => void go(i + 1, 1), { signal });
  $("[data-prev]").addEventListener("click", () => void go(i - 1, -1), { signal });

  const setHeld = (v: boolean) => {
    held = v;
    pause.dataset.held = String(v);
    pause.setAttribute("aria-label", v ? "Play pictures" : "Pause pictures");
    pause.querySelector("path")!.setAttribute("d", v ? "M7 4l9 6-9 6z" : "M7 4v12M13 4v12");
    t0 = performance.now();
  };
  pause.addEventListener("click", () => setHeld(!held), { signal });
  setHeld(held);

  // a swipe of more than 48 px
  let x0: number | null = null;
  stage.addEventListener(
    "pointerdown",
    (e) => {
      if (!(e.target as HTMLElement).closest("a,button")) x0 = e.clientX;
    },
    { signal },
  );
  addEventListener(
    "pointerup",
    (e) => {
      if (x0 === null) return;
      const d = e.clientX - x0;
      x0 = null;
      if (Math.abs(d) > 48) void go(i + (d < 0 ? 1 : -1), d < 0 ? 1 : -1);
    },
    { signal },
  );

  hero.addEventListener(
    "focusin",
    (e) => {
      if ((e.target as HTMLElement).matches(":focus-visible")) inside = true;
    },
    { signal },
  );
  hero.addEventListener("focusout", () => (inside = false), { signal });
  let seen = true;
  const watch = new IntersectionObserver(([e]) => (seen = !!e?.isIntersecting));
  watch.observe(hero);

  let acc = 0;
  let prev = performance.now();
  let frame = 0;
  const tick = (now: number) => {
    const dt = Math.min(now - prev, 100);
    prev = now;
    if (t0 > now - 60) acc = 0;
    if (!held && !inside && !busy && seen && !document.hidden && scrollY < 24) {
      acc += dt;
      if (acc > HOLD) {
        acc = 0;
        void go(i + 1, 1);
      }
    }
    hero.style.setProperty("--prog", String(held ? 1 : Math.min(acc / HOLD, 1)));
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  /* depth: the picture leaves a little slower than the page. Once the camera runs, the first picture is the road itself */
  if (!calm.matches)
    addEventListener(
      "scroll",
      () => {
        if (document.body.classList.contains("is-live")) {
          stage.style.transform = "";
          if (scrollY > 24 && i !== 0) void go(0, -1);
        } else if (scrollY < innerHeight * 1.3)
          stage.style.transform = `translateY(${scrollY * 0.16}px)`;
      },
      { passive: true, signal },
    );

  /* round arrows lean towards the pointer, by 6 px at most. Mouse only. */
  if (!calm.matches && matchMedia("(hover:hover) and (pointer:fine)").matches)
    for (const b of hero.querySelectorAll<HTMLElement>("[data-prev],[data-next]")) {
      b.style.transition = `transform 420ms ${SETTLE}, background-color 280ms, color 280ms`;
      b.addEventListener(
        "pointermove",
        (e) => {
          const r = b.getBoundingClientRect();
          b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 12}px,${((e.clientY - r.top) / r.height - 0.5) * 12}px)`;
        },
        { signal },
      );
      b.addEventListener("pointerleave", () => (b.style.transform = ""), { signal });
    }

  tone();
  mark(i);
  return () => {
    ending.abort();
    watch.disconnect();
    cancelAnimationFrame(frame);
    stage.querySelector(".shear")?.remove();
    stage.style.transform = "";
    onTone(false);
  };
}
