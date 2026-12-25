import type { Quat, Vec3 } from "./types";

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(Math.max(v, a), b);
export const soft = (t: number) => t * t * (3 - 2 * t);

/** The three directions of a camera: right, up, back. */
export const axes = ([w, x, y, z]: Quat): [Vec3, Vec3, Vec3] => [
  [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)],
  [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)],
  [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)],
];

/** The stone opens from the top, one joint for every whole number: disc 1 is the lowest. */
export const lift = (n: number, k: number, gap: number) => {
  let s = 0;
  for (let j = 1; j < n; j++) s += clamp(k - (4 - j));
  return s * gap;
};
