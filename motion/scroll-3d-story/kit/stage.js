// stage.js: one live 3D scene behind a page, posed by scroll. Product-agnostic; needs three 0.18x.
//
//   const stage = await createStage({ canvas, glb, materials, poses, frame, setup });
//
// The page has one <section data-s="name"> per pose. Each section has a hold (while it is taller than the
// screen) and then travels to the next one.
//   stage.at('name')    0..1  how present a scene is (1 during its hold, crossfading while travelling)
//   stage.hold('name')  0..1  progress through its hold; stays 1 afterwards
//   stage.want.x = 1          set a value declared in `values`; stage.now.x eases toward it
//   stage.parts.lens          the part's Group: move, turn or hide it in `frame(stage, dt)`
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => ((t = clamp(t)), t * t * t * (t * (6 * t - 15) + 10));

export async function createStage({
  canvas, glb, materials, poses, values = {}, frame = () => {}, setup = () => {}, render = null,
  sections = 'section[data-s]', isNarrow = (w, h) => w <= 760 || h > w * 1.1, maxDpr = 1.75, lockQuality = false,
}) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); // throws without WebGL: catch it and show a picture
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NeutralToneMapping;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), scene = new T.Scene(), cam = new T.PerspectiveCamera();
  const els = [...document.querySelectorAll(sections)], names = els.map((e) => e.dataset.s);
  for (const n of names) if (!poses[n]) throw new Error(`no pose for section "${n}"`);

  // parts: export_glb.py writes one node per part (with its pivot and parent) holding meshes named "part|material"
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const buf = glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength);
  const model = (await loader.parseAsync(buf, '')).scene, parts = {}, missing = new Set();
  model.traverse((o) => {
    const [p, m] = o.name.split('|');
    if (!m) { if (o.name && !o.isMesh) parts[p] = o; return; }
    const mat = materials[m.replace(/_\d+$/, '')];
    o.traverse((c) => { if (c.isMesh) { if (mat) c.material = mat; else missing.add(m); c.castShadow = c.receiveShadow = !mat?.transparent; } });
  });
  if (missing.size) console.warn('no material given for', [...missing].join(', '));
  scene.add(model);
  const home = Object.fromEntries(Object.entries(parts).map(([k, o]) => [k, o.position.clone()]));

  const now = { pos: 0 }, want = { pos: 0 }, rate = { pos: 9 };
  for (const [k, v] of Object.entries(values)) { const [start, r = 10] = [].concat(v); now[k] = want[k] = start; rate[k] = r; }
  let W = 1, H = 1, narrow = false, quality = 1, slow = 0, last = 0, running = false, ready = false, tops = [], unit = 1;
  let i = 0, fr = 0, go = 0;

  const stage = {
    T, gl, scene, cam, parts, home, now, want, still, names,
    get width() { return W; }, get height() { return H; }, get narrow() { return narrow; }, get unit() { return unit; }, // unit = css px per world unit at the target
    at(n) { const j = names.indexOf(n); return i === j ? 1 - go : i === j - 1 ? go : 0; },
    hold(n) { const j = names.indexOf(n); return i > j ? 1 : i === j ? clamp(fr * 2) : 0; },
    wake() { if (!running && ready) { running = true; last = performance.now(); requestAnimationFrame(tick); } },
    /** Screen position in css px of a world point. */
    project(v) { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H]; },
    /** Pull parts apart. offsets = {part:[x,y,z]}, u = 0..1; parts leave one after another. */
    explode(offsets, u, stagger = 0.1) {
      Object.entries(offsets).forEach(([p, d], j) => { const k = ease(clamp(u * 1.5 - (j % 6) * stagger)); parts[p].position.set(home[p].x + d[0] * k, home[p].y + d[1] * k, home[p].z + d[2] * k); });
      gl.shadowMap.needsUpdate = true;
    },
  };

  function size() {
    W = innerWidth; H = canvas.clientHeight || innerHeight; narrow = isNarrow(W, H);
    gl.setPixelRatio(clamp(devicePixelRatio || 1, 1, W * H > 2.2e6 ? 1.25 : maxDpr) * quality); gl.setSize(W, H, false);
    tops = els.map((e) => { const y = e.getBoundingClientRect().top + scrollY; return { a: y, b: y + e.offsetHeight - innerHeight }; });
    read();
  }
  function read() {
    const y = scrollY; let k = tops.findIndex((s, j) => y < (tops[j + 1]?.a ?? Infinity)); k = Math.max(k, 0);
    const s = tops[k], n = tops[k + 1], hold = Math.max(1, s.b - s.a);
    want.pos = k + (y <= s.b || !n ? 0.5 * clamp((y - s.a) / hold) : 0.5 + 0.5 * clamp((y - s.b) / (n.a - s.b)));
    if (still.matches) want.pos = clamp(Math.round(want.pos - 0.25), 0, names.length - 1) + 0.5; // settled scenes, no travel
    stage.wake();
  }
  // r = [left, top, right, bottom] as fractions of the screen; n = the same on narrow screens
  const region = (p) => (narrow ? p.n ?? p.r : p.r), tgt = new T.Vector3(), dir = new T.Vector3();

  function tick(t) {
    const raw = t - last, dt = clamp(raw / 1000, 0, 0.1); last = t;   // never negative: a frame's time can predate performance.now()
    if (!lockQuality && raw > 0 && raw < 400) { slow = raw > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && quality > 0.55) { quality *= 0.82; slow = 0; size(); } }
    let busy = false; const f = (r) => (still.matches ? 1 : 1 - Math.exp(-dt * r));
    for (const k in want) { const d = want[k] - now[k]; if (Math.abs(d) < 3e-4) now[k] = want[k]; else { now[k] += d * f(rate[k]); busy = true; } }
    i = Math.min(names.length - 1, Math.floor(now.pos)); fr = now.pos - i; go = names[i + 1] ? ease((fr - 0.5) * 2) : 0;
    const A = poses[names[i]], B = poses[names[Math.min(i + 1, names.length - 1)]], L = (a, b) => mix(a, b, go), ra = region(A), rb = region(B);
    const r = ra.map((v, j) => L(v, rb[j])), D = L(A.d, B.d), az = L(A.az, B.az) * Math.PI / 180, el = L(A.el, B.el) * Math.PI / 180;
    tgt.set(...A.t.map((v, j) => L(v, B.t[j]))); dir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    cam.position.copy(tgt).addScaledVector(dir, D); cam.lookAt(tgt);
    unit = Math.min((r[2] - r[0]) * W / L(A.box[0], B.box[0]), (r[3] - r[1]) * H / L(A.box[1], B.box[1]));
    cam.aspect = W / H; cam.fov = 2 * Math.atan(H / unit / 2 / D) * 180 / Math.PI; cam.near = Math.max(0.1, D * 0.2); cam.far = D * 4;
    cam.setViewOffset(W, H, (0.5 - (r[0] + r[2]) / 2) * W, (0.5 - (r[1] + r[3]) / 2) * H, W, H); cam.updateMatrixWorld();
    if (frame(stage, dt)) busy = true;                                  // return true to keep running
    render ? render(stage) : gl.render(scene, cam);
    if (busy) requestAnimationFrame(tick); else running = false;
  }

  await setup(stage);
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', size); still.addEventListener('change', read);
  size(); now.pos = want.pos; gl.compile(scene, cam); ready = true; stage.wake();
  document.fonts?.ready.then(size);
  document.documentElement.classList.add('ready');
  return stage;
}
