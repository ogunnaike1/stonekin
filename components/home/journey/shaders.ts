/* The four small programs that run on the graphics card. They are the reference's, character for character:
   design/reference/js/journey.js. */

export const BEND = `#version 300 es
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

export const SKIN = `#version 300 es
  precision highp float; precision highp int; uniform sampler2D C, E; uniform float T; uniform int life; in vec2 uv; in float tr, wet, rim; in vec3 at; out vec4 o;
  void main() { float good = step(.995, tr); gl_FragDepth = good > .5 ? gl_FragCoord.z * .5 : .5 + gl_FragCoord.z * .5; vec2 w = uv;       /* what an edge hides is a guess: it only shows where nothing better is there */
    if (wet > 0. && T > 0.) { vec2 q = at.xy * 74.; w += wet * vec2(.0007, .0021) * (sin(q.x * 1.3 + T * 1.7) + sin(q.y * 1.7 - T * 1.3) + sin((q.x - q.y) * .8 + T * 2.1)); }      /* water: what it mirrors trembles */
    vec3 c = texture(C, w).rgb;
    if (life > 0) { float k = life == 1 ? .5 - .5 * cos(T * .85 - uv.x * 2.4 + 1.2 * sin(T * .31)) : clamp(.42 + .34 * sin(T * 5.7 + uv.x * 9.) * sin(T * 2.3 + uv.x * 5. + 1.3) + .24 * sin(T * 11.9 - uv.x * 6.) * sin(T * 1.1), 0., 1.); c = mix(c, texture(E, w).rgb, k); }     /* a second picture of the same place: 1 the leaves have moved, 2 the flames are lower */
    if (rim > .001) { vec2 q = clamp(uv, .04, .96); vec3 b = vec3(0.); for (int i = 0; i < 20; i++) b += texture(C, q + (vec2(float(i % 5), float(i / 5)) - vec2(2., 1.5)) * vec2(.013, .016)).rgb; c = mix(c, b / 20., smoothstep(0., .12, rim)); }      /* past the rim there is nothing to see: a plain tone, not a streak */
    vec2 m = min(uv, 1. - uv); o = vec4(c, good > .5 ? mix(.06, 1., smoothstep(0., .09, min(m.x, m.y))) : .02); }`;

export const FULL = `#version 300 es
  void main() { gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`;

export const JOIN = `#version 300 es
  precision highp float; uniform sampler2D A, B; uniform float f, g; uniform vec2 px; uniform vec3 go; out vec4 o;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec3 pick(vec2 u) { vec4 a = texture(A, u), b = texture(B, u); float wa = a.a * (1. - f) + 1e-5 * a.a, wb = b.a * f + 1e-5 * b.a, s = wa + wb; return s > 0. ? (a.rgb * wa + b.rgb * wb) / s : vec3(.8, .84, .8); }
  void main() { vec2 u = gl_FragCoord.xy * px; vec3 c = pick(u);
    if (dot(go, go) > 4e-6) { for (int i = 1; i < 5; i++) { vec2 d = (go.xy + (u - .5) * go.z) * float(i) * .125; c += pick(u + d) + pick(u - d); } c /= 9.; }                /* half of what one frame moves is drawn as blur, as a film camera would */
    vec2 v = (u * 2. - 1.) * vec2(1., min(px.x / px.y, 1.)); c *= 1. - .115 * pow(min(dot(v, v), 2.), 1.25);                      /* the falloff of a lens stays on the glass */
    c += (h(gl_FragCoord.xy) + h(gl_FragCoord.xy + 71.) - 1.) * g; o = vec4(c, 1.); }`;
