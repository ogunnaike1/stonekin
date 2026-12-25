import { axes, clamp, mix, soft } from "./maths";
import type { Eye, Key, Quat, Vec3 } from "./types";

const unit = (q: Quat): Quat => {
  const L = Math.hypot(...q);
  return [q[0] / L, q[1] / L, q[2] / L, q[3] / L];
};

/** The camera at any place between two pictures: position runs through its neighbours on a curve, the view turns evenly. */
export function eyeAt(keys: Key[], s: number): Eye {
  const i = clamp(Math.floor(s), 0, keys.length - 2);
  const t = s - i;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  const z = keys[Math.max(i - 1, 0)]!;
  const y = keys[Math.min(i + 2, keys.length - 1)]!;
  const jump = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) < 1e-3;
  const h = (n: 0 | 1 | 2) => {
    if (jump) return a.p[n];
    const m1 = (b.p[n] - z.p[n]) / 2;
    const m2 = (y.p[n] - a.p[n]) / 2;
    const d = b.p[n] - a.p[n];
    const lim = (v: number) =>
      d === 0 ? 0 : Math.sign(d) * Math.min(Math.max(v * Math.sign(d), 0), Math.abs(d) * 2.4);
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      a.p[n] * (2 * t3 - 3 * t2 + 1) +
      lim(m1) * (t3 - 2 * t2 + t) +
      b.p[n] * (3 * t2 - 2 * t3) +
      lim(m2) * (t3 - t2)
    );
  };
  const sg = a.q[0] * b.q[0] + a.q[1] * b.q[1] + a.q[2] * b.q[2] + a.q[3] * b.q[3] < 0 ? -1 : 1;
  return {
    p: [h(0), h(1), h(2)],
    q: unit([
      mix(a.q[0], sg * b.q[0], t),
      mix(a.q[1], sg * b.q[1], t),
      mix(a.q[2], sg * b.q[2], t),
      mix(a.q[3], sg * b.q[3], t),
    ]),
    l: mix(a.l, b.l, t),
    o: mix(a.o || 0, b.o || 0, t),
    f: mix(a.f, b.f, t),
  };
}

/** The pointer leans the camera a little round whatever is in focus: a centimetre or two, enough to feel the depth. */
export function lean(c: Eye, lx: number, ly: number): Eye {
  const [X, Y] = axes(c.q);
  const d = c.f * 0.011;
  const x = lx * d;
  const y = -ly * d * 0.7;
  const p = c.p.map((v, n) => v + X[n]! * x + Y[n]! * y) as Vec3;
  const a = x / c.f / 2;
  const b = -y / c.f / 2;
  const [w, i, j, k] = c.q;
  return {
    ...c,
    p,
    q: unit([w - i * b - j * a, i + w * b - k * a, j + w * a + k * b, k + i * a - j * b]),
  };
}

/** One place where a section says the camera should be: a scroll distance and a picture number. */
export type Mark = [top: number, key: number];

/**
 * Scroll to road. Every section says in `data-road` where it is: "trays-1 0,trays-1 .10,trays-2 .40".
 * The name is a stop, the number how far through the section's own pinned stretch.
 */
export function readRoad(
  root: HTMLElement,
  upright: boolean,
  stops: Record<string, number>,
  vh: number,
): Mark[] {
  const road: Mark[] = [];
  for (const el of root.querySelectorAll<HTMLElement>("[data-road]")) {
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY;
    const len = Math.max(r.height - vh, 1);
    for (const part of ((upright && el.dataset.roadM) || el.dataset.road!).split(",")) {
      const [name = "", f = "0"] = part.trim().split(" ");
      const key = stops[name];
      if (key !== undefined) road.push([top + (+f || 0) * len, key]);
    }
  }
  return road.sort((a, b) => a[0] - b[0]);
}

/** The place on the road for a scroll distance, eased 55% towards a soft start and stop between two stops. */
export function placeAt(road: Mark[], y: number): number {
  const first = road[0];
  if (!first) return 0;
  if (y <= first[0]) return first[1];
  for (let i = 1; i < road.length; i++) {
    const [b, z] = road[i]!;
    if (y > b) continue;
    const [a, x] = road[i - 1]!;
    const t = b > a ? (y - a) / (b - a) : 1;
    return x === z ? x : mix(x, z, mix(t, soft(t), 0.55));
  }
  return road.at(-1)![1];
}
