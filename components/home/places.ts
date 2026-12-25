import "server-only";
import wide from "@/public/journey/d.json";
import upright from "@/public/journey/m.json";
import { axes, dot, lift } from "./journey/maths";
import type { Key, Road, Vec3 } from "./journey/types";

const roads = { d: wide as unknown as Road, m: upright as unknown as Road };

/** Where a point of the room stands in the still picture of a stop, in per cent: the same words sit in the same place when nothing moves. */
function seen(road: Road, c: Key, P: Vec3): [number, number] {
  const [X, Y, Z] = axes(c.q);
  const d: Vec3 = [P[0] - c.p[0], P[1] - c.p[1], P[2] - c.p[2]];
  const z = -dot(Z, d);
  const L = Math.max(road.w, road.h) * c.l;
  return [50 + (((100 * L) / road.w) * dot(X, d)) / z, 50 - (((100 * L) / road.h) * dot(Y, d)) / z];
}

const find = (kind: "d" | "m", name: string, stop: string) => {
  const road = roads[kind];
  const camera = road.keys.find((k) => k.s === stop);
  const at = road.at[name];
  if (!camera || !at) throw new Error(`public/journey/${kind}.json has no "${name}" at "${stop}"`);
  return { road, camera, at };
};

function spot(kind: "d" | "m", name: string, stop: string) {
  const { road, camera, at } = find(kind, name, stop);
  const P = at as Vec3;
  const level = Number(name.match(/^level-(\d)/)?.[1] ?? 0);
  // beside the open stone, every disc has its full lift
  const up = level ? lift(6 - level, 4, road.gap) : 0;
  return seen(road, camera, [P[0], P[1], P[2] + up]).map((v) => `${v.toFixed(2)}%`) as [
    string,
    string,
  ];
}

/** Style for words tied to a thing in the room, on the wide and the upright still. */
export function place(name: string, stop: string, stopUpright = stop) {
  const [x, y] = spot("d", name, stop);
  const [xm, ym] = spot("m", name, stopUpright);
  return { "--x": x, "--y": y, "--xm": xm, "--ym": ym };
}

function corners(kind: "d" | "m", name: string, stop: string) {
  const { road, camera, at } = find(kind, name, stop);
  const Q = (at as Vec3[]).map((p) => seen(road, camera, p));
  const X = Q.map((q) => q[0]);
  const Y = Q.map((q) => q[1]);
  const x = Math.min(...X);
  const y = Math.min(...Y);
  const w = Math.max(...X) - x;
  const h = Math.max(...Y) - y;
  const shape = Q.map(
    (q) => `${((100 * (q[0] - x)) / w).toFixed(1)}% ${((100 * (q[1] - y)) / h).toFixed(1)}%`,
  );
  return {
    x: `${x.toFixed(2)}%`,
    y: `${y.toFixed(2)}%`,
    w: `${w.toFixed(2)}%`,
    h: `${h.toFixed(2)}%`,
    c: `polygon(${shape.join(",")})`,
  };
}

/** Style for a picture in a frame on the wall: a box, and the shape to cut it to. */
export function frame(name: string, stop: string) {
  const d = corners("d", name, stop);
  const m = corners("m", name, stop);
  return {
    "--qx": d.x,
    "--qy": d.y,
    "--qw": d.w,
    "--qh": d.h,
    "--qc": d.c,
    "--qxm": m.x,
    "--qym": m.y,
    "--qwm": m.w,
    "--qhm": m.h,
    "--qcm": m.c,
  };
}
