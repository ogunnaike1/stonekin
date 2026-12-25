/* "Turn it around": the live 3D view on the product page.
   Loaded only when the button is pressed. Same camera as the still, drawn over a clean plate that keeps the real shadow,
   so the switch from photograph to model cannot be seen. Draws a frame only when something moves. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Color, PMREMGenerator, Mesh, PlaneGeometry, BoxGeometry, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, DirectionalLight, TextureLoader, SRGBColorSpace, NeutralToneMapping, BackSide, FrontSide, DoubleSide, MathUtils
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

/* camera of the still, in decimetres from the foot of the bottle: look-at height, distance, height above that point, and how far round it stands */
const CAM = { serum: { T: .602, lens: 92, d: 7.12, up: .70, yaw: .0703 } };

/* a small photo studio for reflections: two tall soft boxes, a top light and black flags. No HDR file to download. */
const studio = r => {
  const s = new Scene(); s.background = new Color(0xd6dad2);
  const card = (c, i, w, h, x, y, z) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, .6, 0); s.add(m); };
  card(0xf8fbff, 8, 1.5, 5, -4.4, 2.0, 1.2); card(0xf8fbff, 7, 1.1, 5, -4.2, 2.0, -.9); card(0xffffff, 3, 3.5, 3.5, .4, 5.2, .4); card(0xf1f3ec, 1.7, 2.4, 5, 4.6, 1.8, 1.0); card(0x24352d, 1, .5, 5, -2.9, 1.6, 3.2); card(0x24352d, 1, .6, 5, 2.8, 1.6, 3.4); card(0xeceee6, 1.5, 12, 12, 0, -2.4, 0);
  const g = new PMREMGenerator(r), t = g.fromScene(s, .015).texture; g.dispose(); return t;
};

/* glass is clear face on and dark at the edge. One line of shader does what a second render pass would. */
const rim = (m, k) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
  float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 3.2); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.10, .18, .14), fr * .72); gl_FragColor.a = clamp(gl_FragColor.a + fr * ${k.toFixed(2)}, 0., 1.);`); }; return m; };

export async function open(host, { id = 'serum', model = 'models/serum.glb', plate = 'img/plate_serum.webp', calm = false, onready } = {}) {
  const k = CAM[id], cv = document.createElement('canvas'); cv.className = 'turn__cv'; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Serum bottle in 3D. Drag, or use the arrow keys, to turn it.');
  const r = new WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(), cam = new PerspectiveCamera(MathUtils.radToDeg(2 * Math.atan(18 / k.lens)), .8, .1, 50);
  scene.environment = studio(r); scene.environmentIntensity = .86;
  const key = new DirectionalLight(0xfff0dc, 2.3); key.position.set(-.72 * 5, .52 * 5, -.42 * 5); scene.add(key);
  const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), [bg, gltf] = await Promise.all([new TextureLoader().loadAsync(plate), model instanceof ArrayBuffer ? gl.parseAsync(model, '') : gl.loadAsync(model)]);   /* an address, or the file's own bytes */
  bg.colorSpace = SRGBColorSpace; const back = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: bg, toneMapped: false, depthWrite: false })); back.renderOrder = -10; scene.add(back);
  const spin = new Group(); spin.add(gltf.scene); scene.add(spin);

  const lift = [];
  gltf.scene.traverse(o => {
    if (!o.isMesh) return; const m = o.material, n = m.name.replace('Web ', '');
    if (n === 'Glass') {
      const pip = /pipette/i.test(o.name) || /pipette/i.test(o.parent?.name || '');
      if (pip) { o.material = new MeshStandardMaterial({ color: 0xeef5f0, roughness: .10, metalness: 0, transparent: true, opacity: .30 }); o.renderOrder = 1; lift.push(o); return; }
      /* walls are drawn twice: far side first, then the near side, each almost clear, so highlights and the thick green base do the work */
      const wall = side => rim(new MeshPhysicalMaterial({ color: 0xe6eee8, roughness: .03, metalness: 0, transparent: true, opacity: side === BackSide ? .05 : .07, side, depthWrite: false, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: .02 }), side === BackSide ? .30 : .62);
      const far = o.clone(); far.material = wall(BackSide); far.renderOrder = 0; o.parent.add(far); o.material = wall(FrontSide); o.renderOrder = 4;
    } else if (n === 'Serum') { o.material = rim(new MeshPhysicalMaterial({ color: 0xd9c37a, roughness: .05, transparent: true, opacity: .34, side: FrontSide, depthWrite: false, envMapIntensity: .55 }), .22); o.renderOrder = 2; o.scale.x *= 1.155; o.scale.z *= 1.155; /* thick glass magnifies what is inside it to the full width */ }
    else if (n === 'Label') { m.transparent = true; m.depthWrite = false; m.roughness = .6; m.polygonOffset = true; m.polygonOffsetFactor = -2; o.renderOrder = 5; if (m.map) m.map.anisotropy = 8; }
    else if (n === 'Cap') { const c = new MeshPhysicalMaterial({ map: m.map, roughness: .16, clearcoat: .7, clearcoatRoughness: .04 }); o.material = c; if (c.map) c.map.anisotropy = 8; o.renderOrder = 3; lift.push(o); }
    else if (n === 'Brass') { m.roughness = .28; m.metalness = 1; m.color.set(0xb99a62); o.renderOrder = 3; }
  });
  const rest = lift.map(o => o.position.y);

  let yaw = 0, pitch = 0, vy = 0, up = 0, goal = 0, live = true, down = null, raf = 0;
  const T = { y: k.T }, base = Math.atan2(k.up + .01, k.d), dist = Math.hypot(k.d, k.up + .01);
  const size = () => { const w = host.clientWidth, d = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(d); r.setSize(w, w * 1.25, false); kick(); };
  const place = () => {
    const p = base + pitch, dd = dist * (1 + up * .24); cam.position.set(0, T.y + up * .20 + Math.sin(p) * dd, Math.cos(p) * dd); cam.lookAt(0, T.y + up * .20, 0); cam.updateMatrixWorld();
    const h = 2 * Math.tan(MathUtils.degToRad(cam.fov / 2)) * (dd + 6); back.scale.set(h * cam.aspect, h, 1); back.position.copy(cam.position).addScaledVector(cam.getWorldDirection(new (cam.position.constructor)()), dd + 6); back.quaternion.copy(cam.quaternion);
    spin.rotation.y = yaw + k.yaw; lift.forEach((o, i) => o.position.y = rest[i] + up * .42);
  };
  const frame = () => { raf = 0; if (!live) return; let move = false; if (!down && Math.abs(vy) > .0004) { yaw += vy; vy *= .94; move = true; } if (!down && Math.abs(pitch) > .0005) { pitch *= .92; move = true; } if (Math.abs(goal - up) > .001) { up += (goal - up) * (calm ? 1 : .11); move = true; } else up = goal; place(); r.render(scene, cam); if (move || down) kick(); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); vy = 0; kick(); });
  cv.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = [e.clientX, e.clientY]; vy = dx * .0075; yaw += vy; pitch = Math.max(-.07, Math.min(.30, pitch + dy * .003)); kick(); });
  const end = () => { down = null; kick(); }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: -.26, ArrowRight: .26 }[e.key]; if (d) { e.preventDefault(); if (calm) yaw += d; else vy = d * .07; kick(); } });
  host.append(cv); new ResizeObserver(size).observe(host); size();
  if (!calm) vy = .0;                                  /* one slow turn on opening shows that it can be turned */
  let intro = calm ? 0 : 1, t0 = performance.now(); const turnIn = now => { if (!intro || down) { intro = 0; return; } const t = Math.min((now - t0) / 2600, 1), q = 1 - Math.pow(1 - t, 3); yaw = q * Math.PI * 2; place(); r.render(scene, cam); if (t < 1) requestAnimationFrame(turnIn); else { yaw = 0; intro = 0; } }; if (intro) requestAnimationFrame(turnIn);
  onready?.();
  return { lift: v => { goal = v ? 1 : 0; kick(); }, set: (y, u = 0, p = 0) => { intro = 0; yaw = y; up = goal = u; pitch = p; place(); r.render(scene, cam); }, close: () => { live = false; cancelAnimationFrame(raf); r.dispose(); scene.traverse(o => { o.geometry?.dispose?.(); }); cv.remove(); }, info: () => r.info.render };
}
