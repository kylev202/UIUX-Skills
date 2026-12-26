import * as T from 'three';
import { vfold } from './fold.js';
import { HOURS, PIECES, ground, pool, coverArt, fontsReady } from './art.js';
import { createSound } from './sound.js';
import { printSheet } from './sheet.js';
import { timetable } from './day.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t, r = 0.25, v = 1 / (1 - r)) => ((t = clamp(t)), t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) ** 2 / (2 * r) : v * (t - r / 2));   // soft ends, even middle: a page turns at the speed you scroll
const still = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement;
const PW = 9.4, PD = 10.6, TH = 0.05, N = HOURS.length, UP = new T.Vector3(0, 1, 0);
const sound = createSound(), pull = HOURS.map(() => 0), pulled = HOURS.map(() => 0);
let wake = () => {};

// ---------- the page itself works without 3D ----------
$$('[data-pull]').forEach((b) => b.addEventListener('click', () => {
  const i = +b.dataset.pull, on = (pulled[i] = 1 - pulled[i]); b.setAttribute('aria-pressed', String(!!on)); b.querySelector('span').textContent = on ? b.dataset.on : b.dataset.off; sound.tab(i, on); wake();
}));
// the book can be touched too: a click on the scene pulls that page's tab
$$('[data-h]').forEach((s, i) => i && s.addEventListener('click', (e) => { if (!e.target.closest('.copy > *') && getSelection().isCollapsed) $('[data-pull]', s).click(); }));
const mute = $('#sound'); mute.addEventListener('click', async () => { const on = await sound.toggle(); mute.setAttribute('aria-pressed', String(on)); mute.querySelector('span').textContent = on ? 'Sound on' : 'Sound off'; });
$('#print').addEventListener('click', () => print());

const secs = $$('[data-h]'); let tops = [], lean = 0, want = 0, pos = 0, now = -1;
function measure() { tops = secs.map((e) => { const y = e.getBoundingClientRect().top + scrollY; return { a: y, b: y + e.offsetHeight - innerHeight }; }); read(); }
function read() {
  const y = scrollY; let k = 0; tops.forEach((s, j) => { if (y >= s.a) k = j; }); const s = tops[k], n = tops[k + 1], go = k ? 0.5 : 0.1;
  want = still.matches || !n ? (n && y > (s.b + n.a) / 2 ? k + 1 : k) : k + clamp((y - mix(s.a, s.b, go)) / (mix(n.a, n.b, 0.2) - mix(s.a, s.b, go)));
  lean = still.matches ? 0 : clamp((y - s.a) / Math.max(1, s.b - s.a)) - 0.5;   // the camera keeps moving a little while the words are read
  const at = clamp(Math.round(want), 0, N); if (at !== now) { now = at; root.dataset.now = at; root.style.setProperty('--table', at ? HOURS[at - 1].table : HOURS[0].cover); root.style.setProperty('--on', at === 0 || at === 2 ? '#150d2b' : '#fffaf0'); sound.scene(at - 1); }
  secs.forEach((s, i) => s.classList.toggle('away', Math.abs(want - i) > (i > want ? 0.12 : 0.3)));   // words never cross the paper while a page turns
  root.classList.toggle('past', y > tops[N].b + innerHeight * 0.5); wake();
}
addEventListener('scroll', read, { passive: true }); addEventListener('resize', measure); still.addEventListener('change', read);

function start() {
  const canvas = $('#book'), gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(), small = innerWidth < 800, PX = small ? 92 : 150;
  const amb = new T.HemisphereLight(0xffffff, 0xcfd3e6, 1.7), key = new T.DirectionalLight(0xffffff, 2.3); key.position.set(-9, 15, 11); key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -14, right: 14, top: 13, bottom: -9, near: 2, far: 42 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 3;
  const lamp = new T.SpotLight(0xffc24a, 0, 16, 0.75, 0.5, 1.2); scene.add(amb, key, lamp, lamp.target);
  const table = new T.Mesh(new T.PlaneGeometry(90, 60), new T.ShadowMaterial({ opacity: 0.3 })); table.rotation.x = -Math.PI / 2; table.position.y = -0.42; table.receiveShadow = true; scene.add(table);

  const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const card = (map, o = {}, M = T.MeshLambertMaterial) => new M({ map, alphaTest: 0.5, alphaToCoverage: true, ...o });
  const white = (c, ink = '#f7f3ea') => { const d = document.createElement('canvas'); d.width = c.width >> 1; d.height = c.height >> 1; const x = d.getContext('2d'); x.drawImage(c, 0, 0, d.width, d.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = ink; x.fillRect(0, 0, d.width, d.height); return d; };

  // One cut piece of card: printed front, white core behind it so the edge has thickness.
  function sheet(c, x0, x1, y0, y1, u0 = 0, u1 = 1, glow = false) {
    const g = new T.Group(), geo = new T.PlaneGeometry(x1 - x0, y1 - y0); geo.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, mix(u0, u1, uv.getX(i)));
    const front = new T.Mesh(geo, card(c.front, { side: T.FrontSide }, glow ? T.MeshBasicMaterial : T.MeshLambertMaterial)); front.receiveShadow = true; g.add(front); if (glow) return g;
    for (const z of [-0.022, -0.044, -0.066]) { const m = new T.Mesh(geo, card(c.back, { side: T.DoubleSide })); m.position.z = z; m.receiveShadow = true; m.castShadow = z === -0.044; g.add(m); }
    return g;
  }
  const print2 = (c, ink) => ({ front: tex(c), back: tex(white(c, ink)) });
  const basis = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();

  const spreads = HOURS.map((h, i) => {
    const g = new T.Group(); scene.add(g);
    const folds = PIECES[i].map((p) => {
      const art = p.draw(PX, h), c = print2(art.canvas), L = p.w / 2, base = p.base ?? 0.14;
      const left = sheet(c, -L, 0, -base, p.h, 0, 0.5), right = sheet(c, 0, L, -base, p.h, 0.5, 1); left.matrixAutoUpdate = right.matrixAutoUpdate = false; g.add(left, right);
      const kids = (p.kids || []).map((k) => { const a = k.draw(PX, h).canvas, m = sheet(print2(a, k.ink), k.x0, k.x1, k.y0, k.y1, 0, 1, k.glow); const hinge = new T.Group(); hinge.position.set(k.x, k.y, k.z ?? 0.05); hinge.add(m); (k.x < 0 ? left : right).add(hinge); return { k, hinge }; });
      return { p, left, right, kids };
    });
    return { g, folds };
  });
  const leaves = [], pageGeo = new T.BoxGeometry(PW, TH, PD); pageGeo.translate(PW / 2, 0, 0);
  const paper = new T.MeshLambertMaterial({ color: '#f7f3ea' }), half = (c, right, flip) => { const t = tex(c); t.repeat.set(0.5, 1); t.offset.set(right ? 0.5 : 0, 0); if (flip) { t.center.set(0, 0); t.repeat.set(0.5, -1); t.offset.set(0, 1); } return new T.MeshLambertMaterial({ map: t }); };
  const grounds = HOURS.map((h, i) => ground(i, small ? 60 : 96)), cover = coverArt(small ? 60 : 110), light = tex(pool(32)), pools = [];
  const lit = (m, u, v) => { const e = light.clone(); e.wrapS = e.wrapT = T.RepeatWrapping; e.repeat.set(...u); e.offset.set(...v); m.emissiveMap = e; m.emissive.set('#fff'); m.emissiveIntensity = 0; pools.push(m); };
  for (let i = 0; i <= N; i++) {
    const g = new T.Group(), front = i ? half(grounds[i - 1], true) : new T.MeshLambertMaterial({ map: tex(cover) }), back = i < N ? half(grounds[i], false, true) : paper;
    if (i < N) { back.map.repeat.set(-0.5, -1); back.map.offset.set(0.5, 1); back.map.wrapS = back.map.wrapT = T.RepeatWrapping; }
    if (i === N) lit(front, [0.5, 1], [0.5, 0]); if (i === N - 1) lit(back, [-0.5, -1], [0.5, 1]);
    const m = new T.Mesh(pageGeo, [paper, paper, front, back, paper, paper]); m.position.y = (2.5 - i) * TH - TH / 2; m.castShadow = m.receiveShadow = true; g.add(m); scene.add(g); leaves.push(g);
    if (!i || i === N) { const b = new T.Mesh(new T.BoxGeometry(PW + 0.3, 0.1, PD + 0.5), new T.MeshLambertMaterial({ color: HOURS[0].board })); b.position.set((PW + 0.3) / 2, i ? -0.2 : 0.2, 0); b.castShadow = b.receiveShadow = true; if (!i) { b.position.y = 0.24; } g.add(b); if (!i) { const art = new T.Mesh(new T.PlaneGeometry(PW + 0.3, PD + 0.5), front); art.rotation.x = -Math.PI / 2; art.position.set((PW + 0.3) / 2, 0.294, 0); art.receiveShadow = true; g.add(art); } }
  }

  const rain = new T.InstancedMesh(new T.PlaneGeometry(0.035, 0.75), new T.MeshBasicMaterial({ color: '#f4fbf6', side: T.DoubleSide }), 170), rand = ((v) => () => ((v = (v * 48271) % 2147483647) / 2147483647))(41), drops = Array.from({ length: 170 }, () => [(rand() - 0.5) * 16, rand() * 9, rand() * 9.5 - 4.2, 7 + rand() * 3.5]), M = new T.Matrix4(); scene.add(rain);

  const AJAR = 0.4, COVER = { az: -14, el: 33, z: 1, x: 3.1, y: 1.9 }, look = { x: 0, y: 0 }, now2 = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || still.matches) return; look.x = e.clientX / innerWidth - 0.5; look.y = e.clientY / innerHeight - 0.5; wake(); }, { passive: true });
  let W = 1, H = 1, narrow = false, q = 1, slow = 0, last = 0, running = false, clock = 0, turned = -1, leant = 0;
  const cA = new T.Color(), cB = new T.Color(), tgt = new T.Vector3();
  function size() { W = innerWidth; H = innerHeight; narrow = W < 760 || H > W * 1.05; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75) * q); gl.setSize(W, H, false); wake(); }
  function tick(t) {
    const raw = t - last, dt = clamp(raw / 1000, 0, 0.05); last = t; clock += dt;
    if (raw > 0 && raw < 300) { slow = raw > 34 ? slow + 1 : Math.max(0, slow - 1); if (slow > 30 && q > 0.6 && !window.__lock) { q *= 0.8; slow = 0; size(); } }
    let busy = false; const d = want - pos; if (Math.abs(d) < 2e-4) pos = want; else { pos += d * (still.matches ? 1 : 1 - Math.exp(-dt * 10)); busy = true; }
    const dl = lean - leant; if (Math.abs(dl) > 1e-3) { leant += dl * (still.matches ? 1 : 1 - Math.exp(-dt * 5)); busy = true; }
    for (const a of ['x', 'y']) { const e = look[a] - now2[a]; if (Math.abs(e) > 1e-3) { now2[a] += e * (1 - Math.exp(-dt * 4)); busy = true; } }
    pull.forEach((v, i) => { const e = pulled[i] - v; if (Math.abs(e) > 1e-3) { pull[i] += e * (still.matches ? 1 : 1 - Math.exp(-dt * 6)); busy = true; } else pull[i] = pulled[i]; });
    const phi = leaves.map((_, i) => (i === N ? 0 : Math.PI * mix(i ? 0 : AJAR, 1, ease(pos - i)))); leaves.forEach((l, i) => { l.rotation.z = phi[i]; });
    const live = clamp(Math.round(pos) - 1, 0, N - 1), done = Math.floor(pos + 0.03); if (done !== turned) { if (turned >= 0) sound.land(); turned = done; } sound.turn(Math.abs(d));
    spreads.forEach((s, i) => {
      const aL = phi[i], aR = phi[i + 1]; s.g.visible = aL - aR > 0.02 && aL - aR < Math.PI + 1; if (!s.g.visible) return;
      for (const f of s.folds) {
        const v = vfold(aL, aR, f.p.alpha, f.p.s ?? 1); Y.fromArray(v.crease);
        X.fromArray(v.right); Z.crossVectors(X, Y); f.right.matrix.makeBasis(X, Y, Z).setPosition(0, 0, f.p.z);
        X.fromArray(v.left).negate(); Z.crossVectors(X, Y); f.left.matrix.makeBasis(X, Y, Z).setPosition(0, 0, f.p.z);
        for (const { k, hinge } of f.kids) if (k.move(hinge, pull[i], still.matches ? 0.6 : clock, clamp((aL - aR) / Math.PI)) && i === live) busy = true;
      }
    });
    // light and rain
    const a = clamp(Math.floor(pos) - 1, 0, N - 1), b = clamp(Math.floor(pos), 0, N - 1), u = ease(pos - Math.floor(pos)), A = HOURS[a].light, B = HOURS[b].light, off = HOURS[N - 1] && pull[N - 1] * clamp(pos - N + 1);
    key.intensity = mix(A.key, B.key, u) * (1 - off * 0.55); amb.intensity = mix(A.amb, B.amb, u) * (1 - off * 0.62); key.color.copy(cA.set(A.color)).lerp(cB.set(B.color), u); amb.color.copy(cA.set(A.sky)).lerp(cB.set(B.sky), u);
    lamp.intensity = mix(A.lamp, B.lamp, u) * (1 - off); lamp.position.set(1.6, 5.2, 2.4); lamp.target.position.set(1.0, 0, 1.4); pools.forEach((m) => { m.emissiveIntensity = clamp((pos - N + 0.5) * 2) * (1 - (off || 0)); }); table.material.opacity = mix(A.shadow, B.shadow, u);
    const wet = clamp(1 - Math.abs(pos - 3) * 2.2); rain.visible = wet > 0.01; if (rain.visible) { drops.forEach((r, i) => { const y = 9 - ((clock * (still.matches ? 0 : r[3]) + 9 - r[1]) % 9), on = i / drops.length < wet; M.makeScale(on ? 1 : 0, on ? 1 : 0, 1); M.setPosition(r[0], y, r[2]); rain.setMatrixAt(i, M); }); rain.instanceMatrix.needsUpdate = true; if (!still.matches) busy = true; }
    // camera: fit the open book into the free part of the screen
    const o = ease(pos), view = narrow ? { r: [mix(0.02, -0.06, o), mix(0.38, 0.42, o), mix(1, 1.06, o), 0.98], box: [mix(13, 13.8, o), mix(11.5, 9.5, o)] } : { r: [mix(0.36, 0.27, o), 0.1, mix(1.0, 1.03, o), mix(0.98, 1.02, o)], box: [mix(16, 18.6, o), mix(12.5, 11.6, o)] };
    const seat = (k) => (k < 1 ? COVER : HOURS[k - 1].view), k0 = clamp(Math.floor(pos), 0, N), va = seat(k0), vb = seat(Math.min(k0 + 1, N)), e0 = ease(pos - k0), V = (q) => mix(va[q], vb[q], e0), zoom = mix(V('z'), 1, narrow ? 0.55 : 0);
    const az = V('az') + leant * 4 + now2.x * 5, el = V('el') + now2.y * 2.5, D = 34, ra = Math.PI / 180;
    tgt.set(narrow ? V('x') * 0.2 + (pos < 1 ? 2.4 * (1 - e0) : 0) : V('x'), V('y'), 0); cam.position.set(tgt.x + Math.sin(az * ra) * Math.cos(el * ra) * D, tgt.y + Math.sin(el * ra) * D, Math.cos(az * ra) * Math.cos(el * ra) * D); cam.up.copy(UP); cam.lookAt(tgt);
    const [l, tp, r, bt] = view.r, unit = Math.min((r - l) * W / view.box[0], (bt - tp) * H / view.box[1]) / zoom; cam.aspect = W / H; cam.fov = 2 * Math.atan(H / unit / 2 / D) / ra; cam.near = 8; cam.far = 90; cam.setViewOffset(W, H, (0.5 - (l + r) / 2) * W, (0.5 - (tp + bt) / 2) * H, W, H);
    gl.render(scene, cam); if (busy && !document.hidden && !root.classList.contains('past')) requestAnimationFrame(tick); else running = false;
  }
  wake = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  addEventListener('resize', size); document.addEventListener('visibilitychange', () => wake()); pos = want; size();
  window.__book = { sound, gl, scene, get pos() { return pos; }, spreads };
}

fontsReady().then(() => {
  timetable([['#2444a8', '#fffaf0'], ['#ffbe0b', '#150d2b'], ['#14704f', '#fffaf0'], ['#c9152f', '#fffaf0'], ['#0c1130', '#fffaf0']], (p) => { const s = secs[p], y = s.getBoundingClientRect().top + scrollY; scrollTo({ top: y + (s.offsetHeight - innerHeight) * 0.3 }); s.querySelector('h2').setAttribute('tabindex', '-1'); s.querySelector('h2').focus({ preventScroll: true }); });
  measure(); printSheet($('#sheet'));
  try { start(); } catch (e) { console.info('No 3D here, showing pictures instead:', e.message); root.classList.add('no3d'); }
  root.classList.add('ready');
});
