export type Vec3 = [number, number, number];
export type Quat = [number, number, number, number];

/** One picture on the road: where the camera stood and what is in it. */
export type Key = {
  /** Position, metres. */
  p: Vec3;
  /** Which way it looks. */
  q: Quat;
  /** Lens. */
  l: number;
  /** How the depth picture is packed. */
  r: [number, number];
  /** Distance to what is in focus. */
  f: number;
  /** The name of the stop, when the camera waits here. */
  s?: string;
  /** How far the stone is open, 0 to 4. */
  o?: number;
  /** There is a second picture: the leaves have moved, or the flames are lower. */
  a?: "leaf" | "flame";
  /** There is water in it. */
  w?: number;
};

/** public/journey/d.json and m.json. The final render brings new ones; nothing here counts pictures. */
export type Road = {
  w: number;
  h: number;
  /** Size of the depth pictures. */
  dw: number;
  dh: number;
  /** How far one stone lifts, metres. */
  gap: number;
  /** How much wider the pictures are than the window. */
  over?: number;
  /** Width of a second, smaller set of colour pictures, if there is one. */
  second?: number;
  keys: Key[];
  /** Points in the room that words and pictures are tied to: one point, or the four corners of a frame. */
  at: Record<string, Vec3 | Vec3[]>;
};

/** A camera at any place on the road. `go` is what one frame moves, for the blur. */
export type Eye = { p: Vec3; q: Quat; l: number; o: number; f: number; go?: Vec3 };
