/* The journey: one camera from the top of the page to the bottom.

   Finished Blender pictures stand along a road through the clinic. Every picture comes with a small second picture that says how far away each point is.
   Between two pictures the browser moves the camera itself: both neighbours are bent to the exact place the visitor has scrolled to and laid over each other.
   At a stop the picture is the untouched render.

   Without WebGL2, with reduced motion, data saver or a 2g connection, none of this runs:
   every section then shows the still picture that is already in the markup, with its words in the same places.
   In development the console says which of them it was. */
import { Machine } from "./machine";
import { axes, clamp, mix } from "./maths";
import { createPins } from "./pins";
import { eyeAt, lean, placeAt, readRoad, type Mark } from "./road";
import type { Eye, Road, Vec3 } from "./types";
import { tell, tooThin, type Connection } from "./why";

type Files = [Blob, Blob, Blob | null];

const PLAY = "M7 4l9 6-9 6z";
const PAUSE = "M7 4v12M13 4v12";
const pad = (i: number) => String(i).padStart(3, "0");

/** Starts the camera behind `root`. Returns what stops it and gives everything back. */
export function startJourney(root: HTMLElement): () => void {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const net = (navigator as Navigator & { connection?: Connection }).connection;
  const stage = root.querySelector<HTMLElement>(".jour__stage");
  const still = (reason: string, error?: unknown) => {
    tell(`The 3D camera did not start: ${reason}.`, error);
    return () => {};
  };
  if (calm.matches) return still("the system asks for reduced motion");
  const thin = tooThin(net, location.hostname);
  if (thin) return still(thin);
  if (!stage) return still("there is no .jour__stage inside .jour");
  if (!("createImageBitmap" in window)) return still("this browser has no createImageBitmap");

  const upright = innerWidth <= innerHeight;
  const kind = upright ? "m" : "d";
  const ending = new AbortController();
  let stop = () => {};
  const list = `/journey/${kind}.json`;
  fetch(list, { signal: ending.signal })
    .then((r) => {
      if (!r.ok) throw Error(`${list} answered ${r.status}`);
      return r.json() as Promise<Road>;
    })
    .then((set) => {
      if (!ending.signal.aborted) stop = run(root, stage, set, upright, calm);
    })
    .catch((error: unknown) => {
      // the still page stays, and it is a finished page
      if (!ending.signal.aborted) still(`${list} did not load, or the start failed`, error);
    });
  return () => {
    ending.abort();
    stop();
  };
}

function run(
  root: HTMLElement,
  stage: HTMLElement,
  set: Road,
  upright: boolean,
  calm: MediaQueryList,
): () => void {
  const keys = set.keys;
  const cv = document.createElement("canvas");
  cv.className = "jour__cv";
  stage.append(cv);
  let M: Machine;
  try {
    M = new Machine(cv, set);
  } catch (error) {
    cv.remove();
    tell("The 3D camera did not start: WebGL2 is not available or its shaders failed.", error);
    return () => {};
  }
  const ending = new AbortController();
  const { signal } = ending;
  let gone = false;

  // the list can offer a second, smaller set of colour pictures for screens that would not show the difference
  const base = `/journey/${upright ? "m" : "d"}`;
  const wide = Math.max(innerWidth, (innerHeight * set.w) / set.h);
  const near =
    set.second && wide * Math.min(devicePixelRatio || 1, 1.5) <= set.second * 1.2
      ? `${base}2`
      : base;
  const no: Record<string, number> = {};
  keys.forEach((k, i) => {
    if (k.s) no[k.s] = i;
  });

  // a few stops live while you stand there: leaves outside the window, candles, water. On large screens only, and there is a button to stop it
  const living =
    !upright && matchMedia("(min-width:1101px)").matches && keys.some((k) => k.a || k.w);
  let held = false;
  let clock = 0;
  const lives = (i: number) =>
    living && !held && !!(M.tex.get(i)?.e || (M.tex.has(i) && keys[i]!.w));

  // pictures arrive nearest first, then ahead in the direction of travel. Fifteen stay on the graphics card, the rest wait as small files
  const file = new Map<number, Files | null>();
  const busy = new Set<number>();
  let cur = 0;
  let want = 0;
  let dir = 1;
  let live = false;
  let leap = false;
  const load = async (u: string) => {
    const r = await fetch(u, { signal });
    if (!r.ok) throw Error(`${u} answered ${r.status}`);
    return r.blob();
  };
  // a picture that cannot be had is asked for again; the console hears about it once
  const missed = new Set<number>();
  const miss = (i: number, error: unknown) => {
    if (!signal.aborted && !missed.has(i))
      tell(`Picture ${pad(i)} of the camera's road did not load.`, error);
    missed.add(i);
  };
  const get = async (i: number) => {
    let b = file.get(i);
    if (!b) {
      b = await Promise.all([
        load(`${near}/${pad(i)}.webp`),
        load(`${base}/${pad(i)}z.webp`),
        living && keys[i]!.a
          ? load(`${near}/${pad(i)}b.webp`).catch((error: unknown) => (miss(i, error), null))
          : null,
      ]);
      file.set(i, b);
    }
    if (Math.abs(i - cur) > 7) return;
    const as: ImageBitmapOptions = { colorSpaceConversion: "none", premultiplyAlpha: "none" };
    const [c, z, e] = await Promise.all([
      createImageBitmap(b[0], as),
      createImageBitmap(b[1], as),
      b[2] && createImageBitmap(b[2], as),
    ]);
    if (!gone) M.take(i, c, z, e);
    c.close();
    z.close();
    e?.close();
    again();
  };
  const cost = (i: number) => {
    const d = i - cur;
    return Math.abs(d) * (d * dir >= 0 ? 1 : 1.8) + (i % 4 ? 0 : -1.2);
  };
  const feed = () => {
    if (gone) return;
    for (const i of [...M.tex.keys()]) if (Math.abs(i - cur) > 7.5) M.drop(i);
    while (busy.size < 5) {
      let best = -1;
      let c = 1e9;
      for (let i = 0; i < keys.length; i++) {
        if (busy.has(i) || M.tex.has(i) || (file.has(i) && Math.abs(i - cur) > 6)) continue;
        if (!moved && i > 3) continue;
        const v = cost(i) + (file.has(i) ? -2 : 0);
        if (v < c) {
          c = v;
          best = i;
        }
      }
      if (best < 0) return;
      const i = best;
      busy.add(i);
      get(i)
        .catch((error: unknown) => {
          miss(i, error);
          file.set(i, null);
        })
        .finally(() => {
          busy.delete(i);
          feed();
        });
    }
  };
  let moved = scrollY > 40;
  if (!moved)
    addEventListener(
      "scroll",
      () => {
        moved = true;
        feed();
      },
      { once: true, passive: true, signal },
    );

  let lx = 0;
  let ly = 0;
  let gx = 0;
  let gy = 0;
  if (matchMedia("(hover:hover) and (pointer:fine)").matches)
    addEventListener(
      "pointermove",
      (e) => {
        gx = (e.clientX / innerWidth) * 2 - 1;
        gy = (e.clientY / innerHeight) * 2 - 1;
        again();
      },
      { passive: true, signal },
    );

  // a section holds its stop while it is pinned; between two sections the camera travels
  let road: Mark[] = [];
  let grain = 1;
  const measure = () => {
    if (gone) return;
    const d = Math.min(devicePixelRatio || 1, upright ? 1.6 : 1.5) * grain;
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    const cap = Math.min(1, Math.sqrt(2.8e6 / (W * H * d * d)));
    M.size(Math.round(W * d * cap), Math.round(H * d * cap));
    road = readRoad(root, upright, no, innerHeight);
    read(true);
  };
  const at = (y: number) => placeAt(road, y);
  const { tie, free } = createPins(root, set, M, upright);

  // what one frame moves, seen from the frame before
  let was: Eye | null = null;
  const rush = (c: Eye, dt: number): Vec3 => {
    const Z = axes(c.q)[2];
    const P = c.p.map((v, n) => v - Z[n]! * c.f) as Vec3;
    const before = was;
    was = c;
    const a = before && M.spot(P, before);
    if (!before || !a || upright) return [0, 0, 0];
    const z = Math.hypot(P[0] - before.p[0], P[1] - before.p[1], P[2] - before.p[2]);
    const k = clamp(16 / dt, 0.3, 1);
    const m = (v: number) => (!(Math.abs(v) >= 0.0016) ? 0 : clamp(v * k, -0.045, 0.045));
    return [m(a[0] - 0.5), m(0.5 - a[1]), m(1 - c.f / z)];
  };

  let last = 0;
  let on = false;
  let settled = false;
  let smaller = false;
  let pace: ReturnType<typeof setTimeout> | 0 = 0;
  let slow = 0;
  let calmT: ReturnType<typeof setTimeout>;
  const late = setTimeout(() => {
    if (!live)
      tell(
        `The 3D camera has not drawn anything after 10 seconds: ${M.tex.size} pictures ready, ${busy.size} on their way.`,
      );
  }, 10_000);
  const again = () => {
    if (gone) return;
    if (pace) {
      clearTimeout(pace);
      pace = 0;
      requestAnimationFrame(loop);
    } else if (!on) {
      on = true;
      last = 0;
      requestAnimationFrame(loop);
    }
  };
  const read = (force = false) => {
    if (gone) return;
    const w = at(scrollY);
    if (w !== want) dir = w > want ? 1 : -1;
    want = w;
    if (force && Math.abs(want - cur) > 12) cur = want;
    else if (live && !leap && Math.abs(want - cur) > 13) {
      // a long jump: a short dissolve, not a flight through every room
      leap = true;
      cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: "forwards" }).onfinish =
        () => {
          cur = want;
          was = null;
          again();
          const t0 = performance.now();
          const back = () => {
            if (gone) return;
            const i = Math.floor(cur);
            const there = (M.tex.has(i) || M.tex.has(i + 1)) && Math.abs(want - cur) < 3;
            if (there || performance.now() - t0 > 1500) {
              cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: "forwards" });
              leap = false;
            } else {
              if (Math.abs(want - cur) > 3) cur = want;
              again();
              setTimeout(back, 50);
            }
          };
          back();
        };
    }
    again();
  };
  const loop = (now: number) => {
    if (gone) return;
    const dt = last ? Math.min(now - last, 60) : 16;
    last = now;
    if (smaller) {
      smaller = false;
      measure();
    } // before the drawing, never after it: a canvas that changes size is black until it is drawn again
    if (!leap) cur = mix(cur, want, 1 - Math.exp(-dt / 105));
    if (Math.abs(want - cur) < 0.0015) cur = want;
    lx = mix(lx, gx, 1 - Math.exp(-dt / 220));
    ly = mix(ly, gy, 1 - Math.exp(-dt / 220));
    if (Math.abs(lx - gx) + Math.abs(ly - gy) < 0.002) {
      lx = gx;
      ly = gy;
    }
    feed();
    let i = Math.floor(cur);
    let j = Math.min(i + 1, keys.length - 1);
    while (i > 0 && !M.tex.has(i)) i--;
    while (j < keys.length - 1 && !M.tex.has(j)) j++;
    if (!M.tex.has(i)) i = j;
    if (!M.tex.has(j)) j = i;
    // pictures that are still on their way are not guessed over a long stretch: the camera waits close to the nearest one it has
    const reach = 2.7;
    const here =
      i !== j && cur - i > reach && j - cur > reach
        ? cur - i < j - cur
          ? i + reach
          : j - reach
        : i === j
          ? clamp(cur, i - reach, i + reach)
          : cur;
    const c = lean(eyeAt(keys, clamp(here, 0, keys.length - 1)), lx, ly);
    c.go = rush(c, dt);
    const breathe = live && (lives(i) || lives(j));
    if (breathe) clock += dt / 1000;
    if (M.tex.has(i)) {
      M.draw(i, j, i === j ? 0 : clamp((here - i) / (j - i)), c, clock);
      if (!live) {
        live = true;
        root.classList.add("is-live");
        document.body.classList.add("is-live");
        measure();
      }
    }
    const rest = cur === want && lx === gx && ly === gy && busy.size === 0 && !c.go.some(Boolean);
    if (live && !(rest && breathe && settled)) tie(c);
    settled = rest;
    // a machine that cannot keep up gets fewer pixels, not fewer pictures
    if (dt > 30 && last && !rest) {
      if (++slow > 24 && grain > 0.55) {
        grain *= 0.8;
        slow = 0;
        smaller = true;
      }
    } else slow = Math.max(slow - 0.5, 0);
    if (!rest) {
      requestAnimationFrame(loop);
    } else if (breathe) {
      pace = setTimeout(() => {
        pace = 0;
        requestAnimationFrame(loop);
      }, 20);
    } else {
      on = false;
      was = null;
    }
  };
  addEventListener("scroll", () => read(), { passive: true, signal });
  const later = () => {
    clearTimeout(calmT);
    calmT = setTimeout(measure, 120);
  };
  addEventListener("resize", later, { signal });
  const sizes = new ResizeObserver(later);
  sizes.observe(root);

  if (living) {
    const b = document.createElement("button");
    const rail = root.querySelector<HTMLButtonElement>("[data-pause]");
    const say = (v: boolean) => {
      held = v;
      b.dataset.held = String(v);
      b.setAttribute("aria-label", v ? "Let the pictures move" : "Hold the pictures still");
      b.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${v ? PLAY : PAUSE}"/></svg>`;
      again();
    };
    b.type = "button";
    b.className = "jour__hold";
    b.onclick = () => (rail && (rail.dataset.held === "true") === held ? rail.click() : say(!held));
    say(rail?.dataset.held === "true");
    root.append(b);
    // one wish, both buttons: the carousel stops too
    rail?.addEventListener("click", () => say(rail.dataset.held === "true"), { signal });
  }
  // a thing reached with the keyboard brings its part of the road with it
  root.addEventListener(
    "focusin",
    (e) => {
      const el = e.target as HTMLElement;
      const p = el.closest<HTMLElement>("[data-on]");
      if (!p || !el.matches(":focus-visible")) return;
      const k = no[(upright && p.dataset.onM) || p.dataset.on!];
      const hit = k === undefined ? undefined : road.find((r) => r[1] === k);
      if (hit && Math.abs(at(scrollY) - k!) > 0.6)
        requestAnimationFrame(() => scrollTo({ top: hit[0] + 2 }));
    },
    { signal },
  );

  // the visitor asks for less motion while the page is open, the graphics card is taken away, or the page is left:
  // back to the still page, words and all
  const off = () => {
    if (gone) return;
    gone = true;
    clearTimeout(pace);
    clearTimeout(calmT);
    clearTimeout(late);
    ending.abort();
    sizes.disconnect();
    cv.remove();
    root.querySelector(".jour__hold")?.remove();
    for (const e of [root, document.body]) e.classList.remove("is-live");
    free();
    M.dispose();
    file.clear();
    delete window.SLS;
  };
  const halt = (reason: string) => {
    tell(`The 3D camera stopped: ${reason}.`);
    off();
  };
  calm.addEventListener(
    "change",
    (e) => e.matches && halt("the system now asks for reduced motion"),
    { signal },
  );
  cv.addEventListener("webglcontextlost", () => halt("the browser took the graphics card away"), {
    signal,
  });

  // the scripts in design/checks reach the camera through this. Never on the public site
  if (location.hostname === "localhost" || process.env.NEXT_PUBLIC_CHECKS === "1")
    window.SLS = {
      journey: {
        set,
        keys,
        no,
        at,
        get cur() {
          return cur;
        },
        get want() {
          return want;
        },
        get clock() {
          return clock;
        },
        jump: (s: number) => {
          cur = want = s;
          again();
        },
        M,
        eyeAt: (s: number) => eyeAt(keys, s),
        tie,
        measure,
      },
    };
  measure();
  feed();
  return off;
}

declare global {
  interface Window {
    SLS?: { journey: Record<string, unknown> };
  }
}
