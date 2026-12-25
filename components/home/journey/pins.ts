import type { Machine } from "./machine";
import { clamp, lift } from "./maths";
import type { Eye, Road, Vec3 } from "./types";

type Pin = {
  el: HTMLElement;
  P: Vec3;
  /** 1 to 5 for the words beside a stone, else 0. */
  lvl: number;
  box: Element;
  card: boolean;
  label: boolean;
};
type Quad = { el: HTMLElement; P: Vec3[]; box: Element };

/** Bends an element of w by h pixels into four points on the screen. */
function square(el: HTMLElement, q: [number, number][], w: number, h: number) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q as [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
  ];
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3;
  const sy = y0 - y1 + y2 - y3;
  const D = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / D;
  const k = (dx1 * sy - sx * dy1) / D;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + k * y3;
  el.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}

/** Words and pictures that belong to a thing in the room follow it. */
export function createPins(root: HTMLElement, set: Road, M: Machine, upright: boolean) {
  const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
  const pins: Pin[] = all("[data-pin]").flatMap((el) => {
    const name = el.dataset.pin!;
    const P = set.at[name] as Vec3 | undefined;
    const box = el.closest(".stop__in");
    const label = el.matches(".bottle");
    // on the upright road the five products stay put in a list, so nobody has to chase a button
    if (!P || !box || (upright && label)) return [];
    const lvl = +(name.match(/^level-(\d)/)?.[1] ?? 0);
    return [{ el, P, lvl, box, card: el.hasAttribute("data-card"), label }];
  });
  const quads: Quad[] = all("[data-quad]").flatMap((el) => {
    const P = set.at[el.dataset.quad!] as Vec3[] | undefined;
    const box = el.closest(".stop__in");
    return P && box ? [{ el, P, box }] : [];
  });
  const opens = root.querySelector<HTMLElement>(".stop--open");

  const tie = (c: Eye) => {
    const W = M.cv.clientWidth;
    const H = M.cv.clientHeight;
    const tops = new Map<Element, number>();
    const top = (b: Element) => {
      let t = tops.get(b);
      if (t === undefined) tops.set(b, (t = b.getBoundingClientRect().top));
      return t;
    };
    for (const { el, P, lvl, box, card, label } of pins) {
      const ty = top(box);
      const out = clamp(1 - Math.abs(ty) / (innerHeight * 0.42));
      let s: Vec3 | null = null;
      if (out > 0) {
        const z = lvl ? P[2] + lift(6 - lvl, c.o, set.gap) : P[2];
        s = M.spot([P[0], P[1], z], c);
        if (s && card && !upright) s[1] = (M.spot([P[0], c.p[1], z], c) || s)[1];
      }
      const seen = lvl ? clamp((c.o - (lvl === 1 ? 0.15 : lvl - 1.5)) * 2.4) : 1;
      const o = s
        ? out *
          seen *
          clamp(
            (0.5 - Math.abs(s[0] - 0.5) + (card ? 0.16 : label ? 0.18 : 0.02)) *
              (card || label ? 5 : 9),
          )
        : 0;
      el.style.opacity = o.toFixed(3);
      el.style.pointerEvents = o > 0.5 ? "" : "none"; // faded, never hidden: the Tab key still has to find it
      if (!s || o <= 0.02) continue;
      if ((card || label) && !upright) {
        const half = (el.firstElementChild as HTMLElement).offsetWidth / 2;
        const x = s[0] * W;
        const most = label ? half * 1.4 : half * 0.8;
        const edge = label ? clamp(W * 0.036, 20, 56) : 22;
        const dx =
          clamp(half + edge - x, 0, most) - clamp(x + half + (label ? 48 : 52) - W, 0, most);
        el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      }
      el.style.transform =
        card && upright
          ? `translate3d(${((s[0] - 0.5) * W * 1.22).toFixed(1)}px,0,0)`
          : `translate3d(${(s[0] * W).toFixed(1)}px,${(s[1] * H - ty).toFixed(1)}px,0)`;
    }
    opens?.style.setProperty("--open", (c.o / 4).toFixed(3));
    for (const { el, P, box } of quads) {
      const ty = top(box);
      const near = Math.abs(ty) < innerHeight * 1.1;
      const q = near ? P.map((p) => M.spot(p, c)).filter((p) => p !== null) : [];
      const ok = near && q.length === P.length && q.some((p) => p[0] > -0.3 && p[0] < 1.3);
      el.style.opacity = ok ? "1" : "0";
      el.style.pointerEvents = ok ? "" : "none";
      if (ok)
        square(
          el,
          q.map((p) => [p[0] * W, p[1] * H - ty]),
          el.offsetWidth,
          el.offsetHeight,
        );
    }
  };

  /** Back to where the still page has them. */
  const free = () => {
    for (const { el } of [...pins, ...quads]) {
      el.style.transform = el.style.opacity = el.style.pointerEvents = "";
      el.style.removeProperty("--dx");
    }
    opens?.style.removeProperty("--open");
  };

  return { tie, free };
}
