/* The journey: one camera from the top of the page to the bottom.

   Finished Blender pictures stand along a road through the clinic. Every picture comes with a small second picture that says how far away each point is.
   Between two pictures the browser moves the camera itself: both neighbours are bent to the exact place the visitor has scrolled to and laid over each other.
   At a stop the picture is the untouched render. WebGL2, no library.

   Without WebGL2, with reduced motion, data saver, a slow link, or opened straight from a folder, none of this runs:
   every section then shows the still picture that is already in the markup, with its words in the same places. */
(() => {
  const { $, $$, calm } = SLS,
    root = $(".jour");
  if (!root) return;

  /* ------------------------------------------------------------------ the picture machine */
  const BEND = `#version 300 es
  precision highp float; precision highp int; precision highp sampler2D;
  uniform sampler2D D; uniform ivec2 N; uniform vec2 rng, Fk; uniform mat3 Rk; uniform vec3 Ck, off[8]; uniform mat4 VP; uniform float skirt; out vec2 uv; out float tr, wet, rim; out vec3 at;
  int what(ivec2 p) { return min(int(texelFetch(D, clamp(p, ivec2(0), N - 1), 0).g * 255. + .5), 7); }
  void main() {
    ivec2 c = ivec2(gl_VertexID % N.x, gl_VertexID / N.x); vec3 t = texelFetch(D, c, 0).rgb; float z = 1. / (rng.x + t.r * rng.y);
    uv = (vec2(c) + .5) / vec2(N); vec2 e = vec2(float(c.x == N.x - 1) - float(c.x == 0), float(c.y == N.y - 1) - float(c.y == 0)); uv += e * .5 / vec2(N);
    vec2 n = vec2(uv.x * 2. - 1., 1. - uv.y * 2.) + vec2(e.x, -e.y) * skirt;                       /* the rim is pulled outwards, so a quick turn never shows a bare edge */
    int id = what(c); vec3 P = Ck + Rk * vec3(n / Fk * z, -z) + off[id]; at = P;       /* stones that move carry their own shift */
    wet = 0.; if (id == 6) { wet = 1.; for (int k = 4; k > 0; k--) if (what(c + ivec2(k * 2, 0)) != 6 || what(c - ivec2(k * 2, 0)) != 6 || what(c + ivec2(0, k * 2)) != 6 || what(c - ivec2(0, k * 2)) != 6) wet = float(k - 1) * .25; }      /* water lies still where it meets the bowl */
    rim = step(.5, abs(e.x) + abs(e.y)); tr = t.b * (1. - rim); gl_Position = VP * vec4(P, 1.);
  }`;
  const SKIN = `#version 300 es
  precision highp float; precision highp int; uniform sampler2D C, E; uniform float T; uniform int life; in vec2 uv; in float tr, wet, rim; in vec3 at; out vec4 o;
  void main() { float good = step(.995, tr); gl_FragDepth = good > .5 ? gl_FragCoord.z * .5 : .5 + gl_FragCoord.z * .5; vec2 w = uv;       /* what an edge hides is a guess: it only shows where nothing better is there */
    if (wet > 0. && T > 0.) { vec2 q = at.xy * 74.; w += wet * vec2(.0007, .0021) * (sin(q.x * 1.3 + T * 1.7) + sin(q.y * 1.7 - T * 1.3) + sin((q.x - q.y) * .8 + T * 2.1)); }      /* water: what it mirrors trembles */
    vec3 c = texture(C, w).rgb;
    if (life > 0) { float k = life == 1 ? .5 - .5 * cos(T * .85 - uv.x * 2.4 + 1.2 * sin(T * .31)) : clamp(.42 + .34 * sin(T * 5.7 + uv.x * 9.) * sin(T * 2.3 + uv.x * 5. + 1.3) + .24 * sin(T * 11.9 - uv.x * 6.) * sin(T * 1.1), 0., 1.); c = mix(c, texture(E, w).rgb, k); }     /* a second picture of the same place: 1 the leaves have moved, 2 the flames are lower */
    if (rim > .001) { vec2 q = clamp(uv, .04, .96); vec3 b = vec3(0.); for (int i = 0; i < 20; i++) b += texture(C, q + (vec2(float(i % 5), float(i / 5)) - vec2(2., 1.5)) * vec2(.013, .016)).rgb; c = mix(c, b / 20., smoothstep(0., .12, rim)); }      /* past the rim there is nothing to see: a plain tone, not a streak */
    vec2 m = min(uv, 1. - uv); o = vec4(c, good > .5 ? mix(.06, 1., smoothstep(0., .09, min(m.x, m.y))) : .02); }`;
  const FULL = `#version 300 es
  void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;
  const JOIN = `#version 300 es
  precision highp float; uniform sampler2D A, B; uniform float f, g; uniform vec2 px; uniform vec3 go; out vec4 o;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 pick(vec2 u) { vec4 a = texture(A, u), b = texture(B, u); float wa = a.a * (1. - f) + 1e-5 * a.a, wb = b.a * f + 1e-5 * b.a, s = wa + wb; return s > 0. ? (a.rgb * wa + b.rgb * wb) / s : vec3(.8, .84, .8); }
  void main() { vec2 u = gl_FragCoord.xy * px; vec3 c = pick(u);
    if (dot(go, go) > 4e-6) { for (int i = 1; i < 5; i++) { vec2 d = (go.xy + (u - .5) * go.z) * float(i) * .125; c += pick(u + d) + pick(u - d); } c /= 9.; }                /* half of what one frame moves is drawn as blur, as a film camera would */
    vec2 v = (u * 2. - 1.) * vec2(1., min(px.x / px.y, 1.)); c *= 1. - .115 * pow(min(dot(v, v), 2.), 1.25);                      /* the falloff of a lens stays on the glass */
    c += (h(gl_FragCoord.xy) + h(gl_FragCoord.xy + 71.) - 1.) * g; o = vec4(c, 1.); }`;
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    mix = (a, b, t) => a + (b - a) * t,
    clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b),
    soft = (t) => t * t * (3 - 2 * t);
  const axes = ([w, x, y, z]) => [
    1 - 2 * (y * y + z * z),
    2 * (x * y + z * w),
    2 * (x * z - y * w),
    2 * (x * y - z * w),
    1 - 2 * (x * x + z * z),
    2 * (y * z + x * w),
    2 * (x * z + y * w),
    2 * (y * z - x * w),
    1 - 2 * (x * x + y * y),
  ];

  class Machine {
    constructor(cv, set) {
      this.cv = cv;
      this.set = set;
      const g = (this.g = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }));
      if (!g) throw Error("WebGL2");
      const sh = (t, s) => {
        const o = g.createShader(t);
        g.shaderSource(o, s);
        g.compileShader(o);
        if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o));
        return o;
      };
      const pr = (v, f) => {
        const p = g.createProgram();
        g.attachShader(p, sh(g.VERTEX_SHADER, v));
        g.attachShader(p, sh(g.FRAGMENT_SHADER, f));
        g.linkProgram(p);
        if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
        const u = {};
        for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) {
          const n = g.getActiveUniform(p, i).name.replace("[0]", "");
          u[n] = g.getUniformLocation(p, n);
        }
        return { p, u };
      };
      this.bendP = pr(BEND, SKIN);
      this.joinP = pr(FULL, JOIN);
      this.vao = g.createVertexArray();
      g.bindVertexArray(this.vao);
      const { dw, dh } = set,
        ix = new Uint32Array((dw - 1) * (dh - 1) * 6);
      let k = 0;
      for (let y = 0; y < dh - 1; y++)
        for (let x = 0; x < dw - 1; x++) {
          const a = y * dw + x,
            b = a + 1,
            c = a + dw,
            d = c + 1;
          ix.set((x + y) & 1 ? [a, c, b, b, c, d] : [a, c, d, a, d, b], k);
          k += 6;
        }
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW);
      this.count = k;
      this.tex = new Map();
      this.fb = [0, 1].map(() => ({ f: g.createFramebuffer(), t: g.createTexture(), d: g.createRenderbuffer() }));
    }
    size(w, h) {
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
    sheet(t, m) {
      const g = this.g;
      g.bindTexture(g.TEXTURE_2D, t);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, m);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, m);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      return t;
    }
    take(i, colour, depth, other) {
      const g = this.g,
        up = (im, m) => {
          const t = this.sheet(g.createTexture(), m);
          g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
          g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, g.UNSIGNED_BYTE, im);
          return t;
        };
      this.drop(i);
      this.tex.set(i, { c: up(colour, g.LINEAR), d: up(depth, g.NEAREST), e: other && up(other, g.LINEAR) });
    }
    drop(i) {
      const t = this.tex.get(i);
      if (t) {
        this.g.deleteTexture(t.c);
        this.g.deleteTexture(t.d);
        t.e && this.g.deleteTexture(t.e);
        this.tex.delete(i);
      }
    }
    /* the picture covers the canvas the way object-fit: cover does, centred */
    lens(c) {
      const { w, h } = this.set,
        W = this.cv.width,
        H = this.cv.height,
        s = Math.max(W / w, H / h) * Math.max(w, h) * c.l * 2;
      return [s / W, s / H];
    }
    eye(c) {
      const [fx, fy] = this.lens(c),
        r = axes(c.q),
        n = 0.02,
        f = 80,
        A = (f + n) / (n - f),
        B = (2 * f * n) / (n - f),
        X = r.slice(0, 3),
        Y = r.slice(3, 6),
        Z = r.slice(6, 9),
        m = new Float32Array(16),
        rows = [
          [...X, -dot(X, c.p)].map((v) => v * fx),
          [...Y, -dot(Y, c.p)].map((v) => v * fy),
          [...Z, -dot(Z, c.p)].map((v, i) => v * A + (i === 3 ? B : 0)),
          [...Z, -dot(Z, c.p)].map((v) => -v),
        ];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) m[j * 4 + i] = rows[i][j];
      return m;
    }
    /* where a point of the room stands on the screen, 0 to 1 */
    spot(P, c) {
      const [fx, fy] = this.lens(c),
        r = axes(c.q),
        d = [P[0] - c.p[0], P[1] - c.p[1], P[2] - c.p[2]],
        z = -dot(r.slice(6, 9), d);
      return z < 0.02 ? null : [0.5 + (fx * dot(r.slice(0, 3), d)) / z / 2, 0.5 - (fy * dot(r.slice(3, 6), d)) / z / 2, z];
    }
    bend(slot, i, VP, open, T0) {
      const g = this.g,
        k = this.set.keys[i],
        T = this.tex.get(i),
        { p, u } = this.bendP,
        { dw, dh, w, h } = this.set,
        L = (Math.max(w, h) * k.l * 2) / (this.set.over || 1),
        sh = new Float32Array(24); /* final pictures show a little more than the window does */
      g.bindFramebuffer(g.FRAMEBUFFER, this.fb[slot].f);
      g.viewport(0, 0, this.cv.width, this.cv.height);
      g.clearColor(0, 0, 0, 0);
      g.clearDepth(1);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      if (!T) return;
      if (open !== (k.o || 0))
        for (let n = 1; n < 6; n++) sh[n * 3 + 2] = lift(n, open, this.set.gap) - lift(n, k.o || 0, this.set.gap);
      g.useProgram(p);
      g.enable(g.DEPTH_TEST);
      g.depthFunc(g.LESS);
      g.disable(g.BLEND);
      g.bindVertexArray(this.vao);
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, T.c);
      g.uniform1i(u.C, 0);
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, T.d);
      g.uniform1i(u.D, 1);
      g.activeTexture(g.TEXTURE2);
      g.bindTexture(g.TEXTURE_2D, T.e || T.c);
      g.uniform1i(u.E, 2);
      g.uniform1i(u.life, T.e && T0 ? { leaf: 1, flame: 2 }[k.a] || 0 : 0);
      g.uniform1f(u.T, T0);
      g.uniform2i(u.N, dw, dh);
      g.uniform2f(u.rng, k.r[0], k.r[1]);
      g.uniformMatrix3fv(u.Rk, false, axes(k.q));
      g.uniform3fv(u.Ck, k.p);
      g.uniform2f(u.Fk, L / w, L / h);
      g.uniformMatrix4fv(u.VP, false, VP);
      g.uniform3fv(u.off, sh);
      g.uniform1f(u.skirt, 0.4);
      g.drawElements(g.TRIANGLES, this.count, g.UNSIGNED_INT, 0);
    }
    draw(i, j, f, cam, T = 0) {
      const g = this.g,
        VP = this.eye(cam),
        { p, u } = this.joinP;
      this.bend(0, i, VP, cam.o, T);
      this.bend(1, j, VP, cam.o, T);
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.viewport(0, 0, this.cv.width, this.cv.height);
      g.disable(g.DEPTH_TEST);
      g.useProgram(p);
      g.activeTexture(g.TEXTURE0);
      g.bindTexture(g.TEXTURE_2D, this.fb[0].t);
      g.uniform1i(u.A, 0);
      g.activeTexture(g.TEXTURE1);
      g.bindTexture(g.TEXTURE_2D, this.fb[1].t);
      g.uniform1i(u.B, 1);
      g.uniform1f(u.f, f);
      g.uniform1f(u.g, 0.016);
      g.uniform3f(u.go, ...(cam.go || [0, 0, 0]));
      g.uniform2f(u.px, 1 / this.cv.width, 1 / this.cv.height);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
  }
  /* the core opens from the top, one joint for every whole number: disc 1 is the lowest */
  const lift = (n, k, gap) => {
    let s = 0;
    for (let j = 1; j < n; j++) s += clamp(k - (4 - j));
    return s * gap;
  };

  /* ------------------------------------------------------------------ the page */
  const net = navigator.connection || {},
    thin = net.saveData || /2g|3g/.test(net.effectiveType || "");
  if (calm.matches || thin || location.protocol === "file:" || !window.createImageBitmap) return;
  const kind = innerWidth <= innerHeight ? "m" : "d",
    base = `journey/${kind}/`,
    stage = $(".jour__stage", root),
    pad = (i) => String(i).padStart(3, "0");
  fetch(`journey/${kind}.json`)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then(start)
    .catch(() => {});

  function start(set) {
    const keys = set.keys,
      cv = document.createElement("canvas");
    let M;
    cv.className = "jour__cv";
    stage.append(cv);
    try {
      M = new Machine(cv, set);
    } catch {
      cv.remove();
      return;
    }
    /* the list can offer a second, smaller set of colour pictures for screens that would not show the difference */
    const near =
      set.second && Math.max(innerWidth, (innerHeight * set.w) / set.h) * Math.min(devicePixelRatio || 1, 1.5) <= set.second * 1.2
        ? base.replace(/\/$/, "2/")
        : base;
    const no = {};
    keys.forEach((k, i) => {
      if (k.s) no[k.s] = i;
    });

    /* a few stops live while you stand there: leaves outside the window, candles, water. On large screens only, and there is a button to stop it */
    const living = kind === "d" && matchMedia("(min-width:1101px)").matches && keys.some((k) => k.a || k.w);
    let held = false,
      clock = 0;
    const lives = (i) => living && !held && M.tex.has(i) && (M.tex.get(i).e || keys[i].w);

    /* pictures arrive nearest first, then ahead in the direction of travel. Twelve stay on the graphics card, the rest wait as small files */
    const file = new Map(),
      busy = new Set();
    let cur = 0,
      want = 0,
      dir = 1,
      live = false,
      leap = false;
    const get = async (i) => {
      const d = { colorSpaceConversion: "none", premultiplyAlpha: "none" },
        load = async (u) => {
          const r = await fetch(u);
          if (!r.ok) throw 0;
          return r.blob();
        };
      let b = file.get(i);
      if (!b) {
        b = await Promise.all([
          load(`${near}${pad(i)}.webp`),
          load(`${base}${pad(i)}z.webp`),
          living && keys[i].a ? load(`${near}${pad(i)}b.webp`).catch(() => null) : null,
        ]);
        file.set(i, b);
      }
      if (Math.abs(i - cur) > 7) return;
      const [c, z, e] = await Promise.all(b.map((x) => x && createImageBitmap(x, d)));
      M.take(i, c, z, e);
      c.close?.();
      z.close?.();
      e?.close?.();
      again();
    };
    const cost = (i) => {
      const d = i - cur;
      return Math.abs(d) * (d * dir >= 0 ? 1 : 1.8) + (i % 4 ? 0 : -1.2);
    };
    const feed = () => {
      for (const i of M.tex.keys()) if (Math.abs(i - cur) > 7.5) M.drop(i);
      while (busy.size < 5) {
        let best = -1,
          c = 1e9;
        for (let i = 0; i < keys.length; i++) {
          if (busy.has(i) || M.tex.has(i) || (file.has(i) && Math.abs(i - cur) > 6)) continue;
          if (!moved && i > 3) continue;
          const v = cost(i) + (file.has(i) ? -2 : 0);
          if (v < c) ((c = v), (best = i));
        }
        if (best < 0) return;
        const i = best;
        busy.add(i);
        get(i)
          .catch(() => file.set(i, null))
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
        { once: true, passive: true },
      );

    /* the camera at any place between two pictures: position runs through its neighbours on a curve, the view turns evenly */
    const eyeAt = (s) => {
      const i = clamp(Math.floor(s), 0, keys.length - 2),
        t = s - i,
        a = keys[i],
        b = keys[i + 1],
        z = keys[Math.max(i - 1, 0)],
        y = keys[Math.min(i + 2, keys.length - 1)],
        jump = Math.hypot(...a.p.map((v, n) => v - b.p[n])) < 1e-3;
      const h = (n) => {
        if (jump) return a.p[n];
        const m1 = (b.p[n] - z.p[n]) / 2,
          m2 = (y.p[n] - a.p[n]) / 2,
          d = b.p[n] - a.p[n],
          lim = (v) => (d === 0 ? 0 : Math.sign(d) * Math.min(Math.max(v * Math.sign(d), 0), Math.abs(d) * 2.4)),
          t2 = t * t,
          t3 = t2 * t;
        return a.p[n] * (2 * t3 - 3 * t2 + 1) + lim(m1) * (t3 - 2 * t2 + t) + b.p[n] * (3 * t2 - 2 * t3) + lim(m2) * (t3 - t2);
      };
      const sg = a.q.reduce((k, v, n) => k + v * b.q[n], 0) < 0 ? -1 : 1,
        q = a.q.map((v, n) => mix(v, sg * b.q[n], t)),
        L = Math.hypot(...q);
      return {
        p: [h(0), h(1), h(2)],
        q: q.map((v) => v / L),
        l: mix(a.l, b.l, t),
        o: mix(a.o || 0, b.o || 0, t),
        f: mix(a.f, b.f, t),
      };
    };
    /* the pointer leans the camera a little round whatever is in focus: a centimetre or two, enough to feel the depth */
    let lx = 0,
      ly = 0,
      gx = 0,
      gy = 0;
    if (matchMedia("(hover:hover) and (pointer:fine)").matches)
      addEventListener(
        "pointermove",
        (e) => {
          gx = (e.clientX / innerWidth) * 2 - 1;
          gy = (e.clientY / innerHeight) * 2 - 1;
          again();
        },
        { passive: true },
      );
    const lean = (c) => {
      const r = axes(c.q),
        d = c.f * 0.011,
        x = lx * d,
        y = -ly * d * 0.7,
        p = c.p.map((v, n) => v + r[n] * x + r[3 + n] * y),
        a = x / c.f / 2,
        b = -y / c.f / 2,
        [w, i, j, k] = c.q,
        q = [w - i * b - j * a, i + w * b - k * a, j + w * a + k * b, k + i * a - j * b],
        L = Math.hypot(...q);
      return { ...c, p, q: q.map((v) => v / L) };
    };

    /* scroll to road. A section holds its stop while it is pinned; between two sections the camera travels */
    let road = [];
    const inner = () => innerHeight;
    let gone = false;
    const measure = () => {
      if (gone) return;
      const d = Math.min(devicePixelRatio || 1, kind === "m" ? 1.6 : 1.5) * grain,
        W = cv.clientWidth,
        H = cv.clientHeight,
        cap = Math.min(1, Math.sqrt(2.8e6 / (W * H * d * d)));
      M.size(Math.round(W * d * cap), Math.round(H * d * cap));
      road = [];
      const vh = inner();
      for (const el of $$("[data-road]", root)) {
        const r = el.getBoundingClientRect(),
          top = r.top + scrollY,
          len = Math.max(r.height - vh, 1);
        for (const part of ((kind === "m" && el.dataset.roadM) || el.dataset.road).split(",")) {
          const [n, f] = part.trim().split(" ");
          if (n in no) road.push([top + (+f || 0) * len, no[n]]);
        }
      }
      road.sort((a, b) => a[0] - b[0]);
      read(true);
    };
    const at = (y) => {
      if (!road.length) return 0;
      if (y <= road[0][0]) return road[0][1];
      for (let i = 1; i < road.length; i++)
        if (y <= road[i][0]) {
          const [a, x] = road[i - 1],
            [b, z] = road[i],
            t = b > a ? (y - a) / (b - a) : 1;
          return x === z ? x : mix(x, z, mix(t, soft(t), 0.55));
        }
      return road[road.length - 1][1];
    };

    /* words that belong to a thing in the room follow it */
    const pins = $$("[data-pin]", root)
        .map((el) => ({
          el,
          P: set.at[el.dataset.pin],
          lvl: +(el.dataset.pin.match(/^level-(\d)/) || [])[1] || 0,
          box: el.closest(".stop__in"),
          card: el.hasAttribute("data-card"),
          label: el.matches(".bottle"),
        }))
        .filter((p) => p.P && !(kind === "m" && p.el.matches(".bottle"))),
      quads = $$("[data-quad]", root)
        .map((el) => ({ el, P: set.at[el.dataset.quad], box: el.closest(".stop__in") }))
        .filter((p) => p.P);
    const square = (el, q, w, h) => {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = q.flat(),
        dx1 = x1 - x2,
        dx2 = x3 - x2,
        dy1 = y1 - y2,
        dy2 = y3 - y2,
        sx = x0 - x1 + x2 - x3,
        sy = y0 - y1 + y2 - y3,
        D = dx1 * dy2 - dx2 * dy1,
        g = (sx * dy2 - dx2 * sy) / D,
        k = (dx1 * sy - sx * dy1) / D,
        a = x1 - x0 + g * x1,
        b = x3 - x0 + k * x3,
        d = y1 - y0 + g * y1,
        e = y3 - y0 + k * y3;
      el.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
    };
    const opens = $(".stop--open", root),
      tie = (c) => {
        const W = cv.clientWidth,
          H = cv.clientHeight,
          tops = new Map(),
          top = (b) => {
            if (!tops.has(b)) tops.set(b, b.getBoundingClientRect().top);
            return tops.get(b);
          };
        for (const { el, P, lvl, box, card, label } of pins) {
          const ty = top(box),
            out = clamp(1 - Math.abs(ty) / (inner() * 0.42));
          let s = null;
          if (out > 0) {
            const z = lvl ? P[2] + lift(6 - lvl, c.o, set.gap) : P[2];
            s = M.spot([P[0], P[1], z], c);
            if (s && card && kind === "d") s[1] = (M.spot([P[0], c.p[1], z], c) || s)[1];
          }
          const seen = lvl ? clamp((c.o - (lvl === 1 ? 0.15 : lvl - 1.5)) * 2.4) : 1;
          const o = s
            ? out * seen * clamp((0.5 - Math.abs(s[0] - 0.5) + (card ? 0.16 : label ? 0.18 : 0.02)) * (card || label ? 5 : 9))
            : 0;
          el.style.opacity = o.toFixed(3);
          el.style.pointerEvents = o > 0.5 ? "" : "none"; /* faded, never hidden: the Tab key still has to find it */
          if (o > 0.02 && (card || label) && kind === "d") {
            const half = el.firstElementChild.offsetWidth / 2,
              x = s[0] * W,
              most = label ? half * 1.4 : half * 0.8,
              edge = label ? clamp(W * 0.036, 20, 56) : 22,
              dx = clamp(half + edge - x, 0, most) - clamp(x + half + (label ? 48 : 52) - W, 0, most);
            el.style.setProperty("--dx", dx.toFixed(1) + "px");
          }
          if (o > 0.02)
            el.style.transform =
              card && kind === "m"
                ? `translate3d(${((s[0] - 0.5) * W * 1.22).toFixed(1)}px,0,0)`
                : `translate3d(${(s[0] * W).toFixed(1)}px,${(s[1] * H - ty).toFixed(1)}px,0)`;
        }
        if (opens) opens.style.setProperty("--open", (c.o / 4).toFixed(3));
        for (const { el, P, box } of quads) {
          const ty = top(box),
            near = Math.abs(ty) < inner() * 1.1,
            q = near ? P.map((p) => M.spot(p, c)) : [];
          const ok = near && q.every(Boolean) && q.some((p) => p[0] > -0.3 && p[0] < 1.3);
          el.style.opacity = ok ? 1 : 0;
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

    let was = null;
    const rush = (c, dt) => {
      const r = axes(c.q),
        P = c.p.map((v, n) => v - r[6 + n] * c.f),
        a = was && M.spot(P, was),
        z = was && Math.hypot(...P.map((v, n) => v - was.p[n]));
      was = c;
      if (!a || kind === "m") return [0, 0, 0];
      const k = clamp(16 / dt, 0.3, 1),
        m = (v) => (!(Math.abs(v) >= 0.0016) ? 0 : clamp(v * k, -0.045, 0.045));
      return [m(a[0] - 0.5), m(0.5 - a[1]), m(1 - c.f / z)];
    };
    let last = 0,
      on = false,
      settled = false,
      smaller = false,
      pace = 0,
      grain = 1,
      slow = 0,
      calmT = 0;
    const again = () => {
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
    const read = (force) => {
      if (gone) return;
      const w = at(scrollY);
      if (w !== want) dir = w > want ? 1 : -1;
      want = w;
      if (force && Math.abs(want - cur) > 12) cur = want;
      else if (live && !leap && Math.abs(want - cur) > 13) {
        leap = true;
        cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170, fill: "forwards" }).onfinish = () => {
          cur = want;
          was = null;
          again();
          const t0 = performance.now(),
            back = () => {
              const i = Math.floor(cur);
              if (((M.tex.has(i) || M.tex.has(i + 1)) && Math.abs(want - cur) < 3) || performance.now() - t0 > 1500) {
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
    const loop = (now) => {
      if (gone) return;
      const dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      if (smaller) {
        smaller = false;
        measure();
      } /* before the drawing, never after it: a canvas that changes size is black until it is drawn again */
      if (!leap) cur = mix(cur, want, 1 - Math.exp(-dt / 105));
      if (Math.abs(want - cur) < 0.0015) cur = want;
      lx = mix(lx, gx, 1 - Math.exp(-dt / 220));
      ly = mix(ly, gy, 1 - Math.exp(-dt / 220));
      if (Math.abs(lx - gx) + Math.abs(ly - gy) < 0.002) {
        lx = gx;
        ly = gy;
      }
      feed();
      let i = Math.floor(cur),
        j = Math.min(i + 1, keys.length - 1);
      while (i > 0 && !M.tex.has(i)) i--;
      while (j < keys.length - 1 && !M.tex.has(j)) j++;
      if (!M.tex.has(i)) i = j;
      if (!M.tex.has(j)) j = i;
      /* pictures that are still on their way are not guessed over a long stretch: the camera waits close to the nearest one it has */
      const reach = 2.7,
        here =
          i !== j && cur - i > reach && j - cur > reach
            ? cur - i < j - cur
              ? i + reach
              : j - reach
            : i === j
              ? clamp(cur, i - reach, i + reach)
              : cur,
        c = lean(eyeAt(clamp(here, 0, keys.length - 1)));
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
      /* a machine that cannot keep up gets fewer pixels, not fewer pictures */
      if (dt > 30 && last && !rest) {
        if (++slow > 24 && grain > 0.55) {
          grain *= 0.8;
          slow = 0;
          smaller = true;
        }
      } else slow = Math.max(slow - 0.5, 0);
      if (rest) {
        if (!breathe) {
          on = false;
          was = null;
          return;
        }
        pace = setTimeout(() => {
          pace = 0;
          requestAnimationFrame(loop);
        }, 20);
        return;
      }
      requestAnimationFrame(loop);
    };
    addEventListener("scroll", () => read(), { passive: true });
    addEventListener("resize", () => {
      clearTimeout(calmT);
      calmT = setTimeout(measure, 120);
    });
    new ResizeObserver(() => {
      clearTimeout(calmT);
      calmT = setTimeout(measure, 120);
    }).observe(root);
    /* the visitor asks for less motion while the page is open, or the graphics card is taken away: back to the still page, words and all */
    const off = () => {
      if (gone) return;
      gone = true;
      clearTimeout(pace);
      cv.remove();
      $(".jour__hold", root)?.remove();
      for (const e of [root, document.body]) e.classList.remove("is-live");
      for (const { el } of [...pins, ...quads]) for (const k of ["transform", "opacity", "pointerEvents"]) el.style[k] = "";
    };
    calm.addEventListener("change", (e) => e.matches && off());
    cv.addEventListener("webglcontextlost", off);

    if (living) {
      const b = document.createElement("button"),
        rail = $("[data-pause]", root),
        say = (v) => {
          held = v;
          b.dataset.held = v;
          b.setAttribute("aria-label", v ? "Let the pictures move" : "Hold the pictures still");
          b.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${v ? "M7 4l9 6-9 6z" : "M7 4v12M13 4v12"}"/></svg>`;
          again();
        };
      b.type = "button";
      b.className = "jour__hold";
      b.onclick = () => (rail && (rail.dataset.held === "true") === held ? rail.click() : say(!held));
      say(rail?.dataset.held === "true");
      root.append(b);
      rail?.addEventListener("click", () =>
        say(rail.dataset.held === "true"),
      ); /* one wish, both buttons: the carousel stops too */
    }
    /* a thing reached with the keyboard brings its part of the road with it */
    root.addEventListener("focusin", (e) => {
      const p = e.target.closest("[data-on]");
      if (!p || !e.target.matches(":focus-visible")) return;
      const k = no[(kind === "m" && p.dataset.onM) || p.dataset.on];
      const hit = road.find((r) => r[1] === k);
      if (hit && Math.abs(at(scrollY) - k) > 0.6) requestAnimationFrame(() => scrollTo({ top: hit[0] + 2 }));
    });
    SLS.journey = {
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
      jump: (s) => {
        cur = want = s;
        again();
      },
      M,
      eyeAt,
      tie,
      measure,
    };
    measure();
    feed();
  }
})();
