import { axes, dot, lift } from "./maths";
import { BEND, FULL, JOIN, SKIN } from "./shaders";
import type { Eye, Key, Road, Vec3 } from "./types";

type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Sheets = { c: WebGLTexture; d: WebGLTexture; e: WebGLTexture | null };
type Target = { f: WebGLFramebuffer; t: WebGLTexture; d: WebGLRenderbuffer };

const LIFE = { leaf: 1, flame: 2 } as const;

/**
 * The picture machine. Both neighbours of a place on the road are bent to the exact camera of that place
 * and laid over each other. WebGL2, no library.
 */
export class Machine {
  readonly tex = new Map<number, Sheets>();
  private readonly g: WebGL2RenderingContext;
  private readonly bendP: Program;
  private readonly joinP: Program;
  private readonly vao: WebGLVertexArrayObject;
  private readonly count: number;
  private readonly fb: [Target, Target];
  private sized = false;

  constructor(
    readonly cv: HTMLCanvasElement,
    readonly set: Road,
  ) {
    const g = cv.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!g) throw Error("WebGL2");
    this.g = g;
    this.bendP = this.program(BEND, SKIN);
    this.joinP = this.program(FULL, JOIN);
    this.vao = g.createVertexArray();
    g.bindVertexArray(this.vao);
    const { dw, dh } = set;
    const ix = new Uint32Array((dw - 1) * (dh - 1) * 6);
    let k = 0;
    for (let y = 0; y < dh - 1; y++)
      for (let x = 0; x < dw - 1; x++) {
        const a = y * dw + x;
        const b = a + 1;
        const c = a + dw;
        const d = c + 1;
        ix.set((x + y) & 1 ? [a, c, b, b, c, d] : [a, c, d, a, d, b], k);
        k += 6;
      }
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
    this.count = k;
    const target = () => ({
      f: g.createFramebuffer(),
      t: g.createTexture(),
      d: g.createRenderbuffer(),
    });
    this.fb = [target(), target()];
  }

  private program(vertex: string, fragment: string): Program {
    const g = this.g;
    const shader = (type: number, source: string) => {
      const o = g.createShader(type);
      if (!o) throw Error("shader");
      g.shaderSource(o, source);
      g.compileShader(o);
      if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o) ?? "");
      return o;
    };
    const p = g.createProgram();
    g.attachShader(p, shader(g.VERTEX_SHADER, vertex));
    g.attachShader(p, shader(g.FRAGMENT_SHADER, fragment));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p) ?? "");
    const u: Program["u"] = {};
    for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) {
      const n = g.getActiveUniform(p, i)!.name.replace("[0]", "");
      u[n] = g.getUniformLocation(p, n);
    }
    return { p, u };
  }

  size(w: number, h: number) {
    const g = this.g;
    if (this.cv.width === w && this.cv.height === h && this.sized) return;
    this.sized = true;
    this.cv.width = w;
    this.cv.height = h;
    for (const b of this.fb) {
      this.sheet(b.t, g.NEAREST);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      g.bindRenderbuffer(g.RENDERBUFFER, b.d);
      g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h);
      g.bindFramebuffer(g.FRAMEBUFFER, b.f);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, b.t, 0);
      g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, b.d);
    }
  }

  private sheet(t: WebGLTexture, filter: number) {
    const g = this.g;
    g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filter);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filter);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    return t;
  }

  /** Puts a picture, its depth and its second picture on the graphics card. */
  take(i: number, colour: ImageBitmap, depth: ImageBitmap, other: ImageBitmap | null) {
    const g = this.g;
    const up = (im: ImageBitmap, filter: number) => {
      const t = this.sheet(g.createTexture(), filter);
      g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
      g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, g.UNSIGNED_BYTE, im);
      return t;
    };
    this.drop(i);
    this.tex.set(i, {
      c: up(colour, g.LINEAR),
      d: up(depth, g.NEAREST),
      e: other && up(other, g.LINEAR),
    });
  }

  drop(i: number) {
    const t = this.tex.get(i);
    if (!t) return;
    this.g.deleteTexture(t.c);
    this.g.deleteTexture(t.d);
    this.g.deleteTexture(t.e);
    this.tex.delete(i);
  }

  /** Gives everything back: pictures, buffers and the drawing context itself. */
  dispose() {
    for (const i of [...this.tex.keys()]) this.drop(i);
    this.g.getExtension("WEBGL_lose_context")?.loseContext();
  }

  /** The picture covers the canvas the way object-fit: cover does, centred. */
  private lens(l: number): [number, number] {
    const { w, h } = this.set;
    const W = this.cv.width;
    const H = this.cv.height;
    const s = Math.max(W / w, H / h) * Math.max(w, h) * l * 2;
    return [s / W, s / H];
  }

  private eye(c: Eye) {
    const [fx, fy] = this.lens(c.l);
    const [X, Y, Z] = axes(c.q);
    const n = 0.02;
    const f = 80;
    const A = (f + n) / (n - f);
    const B = (2 * f * n) / (n - f);
    const m = new Float32Array(16);
    const rows = [
      [...X, -dot(X, c.p)].map((v) => v * fx),
      [...Y, -dot(Y, c.p)].map((v) => v * fy),
      [...Z, -dot(Z, c.p)].map((v, i) => v * A + (i === 3 ? B : 0)),
      [...Z, -dot(Z, c.p)].map((v) => -v),
    ];
    rows.forEach((row, i) => row.forEach((v, j) => (m[j * 4 + i] = v)));
    return m;
  }

  /** Where a point of the room stands on the screen, 0 to 1, and how far away it is. */
  spot(P: Vec3, c: Pick<Eye, "p" | "q" | "l">): Vec3 | null {
    const [fx, fy] = this.lens(c.l);
    const [X, Y, Z] = axes(c.q);
    const d: Vec3 = [P[0] - c.p[0], P[1] - c.p[1], P[2] - c.p[2]];
    const z = -dot(Z, d);
    return z < 0.02 ? null : [0.5 + (fx * dot(X, d)) / z / 2, 0.5 - (fy * dot(Y, d)) / z / 2, z];
  }

  private bend(target: Target, i: number, VP: Float32Array, open: number, time: number) {
    const g = this.g;
    const k = this.set.keys[i] as Key;
    const T = this.tex.get(i);
    const { p, u } = this.bendP;
    const { dw, dh, w, h, gap } = this.set;
    const L = (Math.max(w, h) * k.l * 2) / (this.set.over || 1); // final pictures show a little more than the window does
    const shift = new Float32Array(24);
    g.bindFramebuffer(g.FRAMEBUFFER, target.f);
    g.viewport(0, 0, this.cv.width, this.cv.height);
    g.clearColor(0, 0, 0, 0);
    g.clearDepth(1);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    if (!T) return;
    if (open !== (k.o || 0))
      for (let n = 1; n < 6; n++) shift[n * 3 + 2] = lift(n, open, gap) - lift(n, k.o || 0, gap);
    g.useProgram(p);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LESS);
    g.disable(g.BLEND);
    g.bindVertexArray(this.vao);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, T.c);
    g.uniform1i(u.C!, 0);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, T.d);
    g.uniform1i(u.D!, 1);
    g.activeTexture(g.TEXTURE2);
    g.bindTexture(g.TEXTURE_2D, T.e || T.c);
    g.uniform1i(u.E!, 2);
    g.uniform1i(u.life!, T.e && time && k.a ? LIFE[k.a] : 0);
    g.uniform1f(u.T!, time);
    g.uniform2i(u.N!, dw, dh);
    g.uniform2f(u.rng!, k.r[0], k.r[1]);
    g.uniformMatrix3fv(u.Rk!, false, axes(k.q).flat());
    g.uniform3fv(u.Ck!, k.p);
    g.uniform2f(u.Fk!, L / w, L / h);
    g.uniformMatrix4fv(u.VP!, false, VP);
    g.uniform3fv(u.off!, shift);
    g.uniform1f(u.skirt!, 0.4);
    g.drawElements(g.TRIANGLES, this.count, g.UNSIGNED_INT, 0);
  }

  /** Draws the place `f` of the way from picture i to picture j. */
  draw(i: number, j: number, f: number, cam: Eye, time = 0) {
    const g = this.g;
    const VP = this.eye(cam);
    const { p, u } = this.joinP;
    this.bend(this.fb[0], i, VP, cam.o, time);
    this.bend(this.fb[1], j, VP, cam.o, time);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(0, 0, this.cv.width, this.cv.height);
    g.disable(g.DEPTH_TEST);
    g.useProgram(p);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, this.fb[0].t);
    g.uniform1i(u.A!, 0);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, this.fb[1].t);
    g.uniform1i(u.B!, 1);
    g.uniform1f(u.f!, f);
    g.uniform1f(u.g!, 0.016);
    const go = cam.go ?? [0, 0, 0];
    g.uniform3f(u.go!, go[0], go[1], go[2]);
    g.uniform2f(u.px!, 1 / this.cv.width, 1 / this.cv.height);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
