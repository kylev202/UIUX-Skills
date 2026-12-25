// All artwork is drawn here, in flat print colour, when the page loads. Units are book units; y = 0 is the pavement and up is minus.
const D = Math.PI / 180, SKIN = ['#e9a677', '#c47a4e', '#d98f62'], PAPER = '#f7f3ea';
export const HOURS = [
  { id: '0540', at: '5:40', table: '#2444a8', cover: '#e4572e', board: '#1a1f4d', wall: ['#6f93f0', '#1b2f80', '#9dbbfa', '#3b5ccb'], trim: ['#dfe8ff', '#6f93f0', '#1b2f80', '#9dbbfa'], sign: ['#ffcf5c', '#ff7a3d', '#f7f3ea', '#ffcf5c'], signInk: '#131b4d', dark: '#131b4d', ink: '#0d1338', glow: '#ffcf5c', hot: '#ff7a3d', leaf: '#16367a', floor: '#b9ccff', floor2: '#9db7fa', view: { az: -9, el: 21, z: 1, x: 0, y: 2.5 }, light: { key: 1.7, amb: 2.5, color: '#e6ecff', sky: '#dfe6ff', lamp: 0, shadow: 0.34 } },
  { id: '1210', at: '12:10', table: '#ffbe0b', wall: ['#ffd75e', '#f0803c', '#fff0bf', '#e2552b'], trim: ['#f0803c', '#fff0bf', '#e2552b', '#ffd75e'], sign: ['#0f766e', '#fff7e0', '#0f766e', '#fff7e0'], signInk: '#fff7e0', dark: '#6d2413', ink: '#4a170c', glow: '#fff7e0', hot: '#0f766e', leaf: '#0f766e', floor: '#ffe9a6', floor2: '#ffdc7d', view: { az: 13, el: 36, z: 0.95, x: -1.1, y: 1.9 }, light: { key: 2.4, amb: 2.2, color: '#fff3d2', sky: '#fff6e2', lamp: 0, shadow: 0.42 } },
  { id: '1620', at: '16:20', table: '#14704f', wall: ['#5cbf93', '#0f5742', '#bfe8cf', '#2b9270'], trim: ['#dff5e6', '#5cbf93', '#0f5742', '#bfe8cf'], sign: ['#f7f3ea', '#bfe8cf', '#0f5742', '#f7f3ea'], signInk: '#0a3d2f', dark: '#0a3d2f', ink: '#062a20', glow: '#ffe08a', hot: '#ff6a3d', leaf: '#0b4a38', floor: '#a7dcc0', floor2: '#8fcfae', view: { az: -5, el: 12, z: 0.9, x: -0.9, y: 2.9 }, light: { key: 1.4, amb: 2.6, color: '#eefcf4', sky: '#e6f7ee', lamp: 0, shadow: 0.26 } },
  { id: '1930', at: '19:30', table: '#c9152f', wall: ['#8a0f3c', '#f0484f', '#5a0a35', '#ff8357'], trim: ['#f0484f', '#5a0a35', '#ff8357', '#8a0f3c'], sign: ['#ffd23f', '#5a0a35', '#ffd23f', '#5a0a35'], signInk: '#4a0730', dark: '#ffd23f', ink: '#36051f', glow: '#ffd23f', hot: '#ffd23f', leaf: '#4a0730', floor: '#f8927a', floor2: '#f47d68', view: { az: 16, el: 17, z: 0.8, x: -1.5, y: 2.5 }, light: { key: 1.45, amb: 2.45, color: '#ffe2c4', sky: '#ffd9d2', lamp: 10, shadow: 0.36 } },
  { id: '2350', at: '23:50', table: '#0c1130', wall: ['#2b3884', '#1a2358', '#3a489b', '#202b6a'], trim: ['#4b5bb4', '#2b3884', '#1a2358', '#3a489b'], sign: ['#3a489b', '#2b3884', '#1a2358', '#3a489b'], signInk: '#aebcff', dark: '#0b0f2c', ink: '#080b22', glow: '#ffd36b', hot: '#ffd36b', leaf: '#0f1642', floor: '#35428f', floor2: '#2d397f', view: { az: -15, el: 9, z: 0.7, x: -1.75, y: 2.75 }, light: { key: 0.9, amb: 1.7, color: '#b9c8ff', sky: '#bfcbff', lamp: 55, shadow: 0.5 } },
];
export const fontsReady = () => Promise.all([document.fonts.load('800 40px Phudu', 'PHỞ ẺĐÊ'), document.fonts.load('900 40px Phudu', '0123456789:'), document.fonts.load('600 20px "Be Vietnam Pro"', 'aạ')]).catch(() => {});
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; };
const rnd = (s) => () => ((s = (s * 48271 + 7) % 2147483647) / 2147483647);

// A die-cut piece: the drawing, a white border where the knife followed it, and a few specks where the ink missed.
const cut = (w, h, base, fn, edge = 0.075) => (P, H) => {
  const W = w * P, HH = (h + base) * P, [a, x] = canvas(W, HH); x.scale(P, P); x.translate(0, h); x.lineCap = x.lineJoin = 'round'; fn(pen(x), H, w, h);
  x.setTransform(P, 0, 0, P, 0, 0); x.globalCompositeOperation = 'source-atop'; const r = rnd(Math.round(w * 977 + h * 131)); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < w * h * 5; i++) { const s = 0.006 + r() * 0.014; x.fillRect(r() * w, r() * (h + base), s, s); }
  const [m, y] = canvas(W, HH); y.drawImage(a, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = PAPER; y.fillRect(0, 0, W, HH);
  const [out, z] = canvas(W, HH); for (let i = 0; i < 20; i++) z.drawImage(m, Math.cos(i / 20 * 6.283) * edge * P, Math.sin(i / 20 * 6.283) * edge * P); z.drawImage(a, 0, 0); return { canvas: out };
};

function pen(x) {
  const p = {
    x, r: (a, b, w, h, c, q = 0) => { x.fillStyle = c; x.beginPath(); q ? x.roundRect(a, b, w, h, q) : x.rect(a, b, w, h); x.fill(); }, o: (a, b, r, c, ry = r) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, r, ry, 0, 0, 7); x.fill(); },
    f: (c, ...pts) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.fill(); }, l: (c, w, ...pts) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); },
    c: (c, w, d) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(new Path2D(d)); }, s: (c, d) => { x.fillStyle = c; x.fill(new Path2D(d)); },
    t: (s, a, b, size, c, max, font = '800 100px Phudu', al = 'center') => { x.save(); x.translate(a, b); x.scale(size / 100, size / 100); x.font = font; x.textAlign = al; x.fillStyle = c; const w = x.measureText(s).width, k = max ? Math.min(1, max / (w * size / 100)) : 1; x.scale(k, k); x.fillText(s, 0, 0); x.restore(); },
  };
  p.louvre = (a, b, w, h, c, d) => { p.r(a, b, w, h, c); for (let i = 0.1; i < h - 0.06; i += 0.13) p.r(a + 0.07, b + i, w - 0.14, 0.05, d); };
  p.plant = (a, b, c, k = 1) => { for (const [u, v, r] of [[-0.24, -0.16, 0.2], [0.02, -0.34, 0.25], [0.27, -0.14, 0.19], [0.05, -0.06, 0.2]]) p.o(a + u * k, b + v * k, r * k, c); };
  p.spike = (a, b, c, k = 1) => { for (let i = -3; i <= 3; i++) p.f(c, [a - 0.06 * k, b], [a + i * 0.17 * k, b - (0.85 - Math.abs(i) * 0.13) * k], [a + 0.06 * k, b]); };
  p.pot = (a, b, c, k = 1) => p.f(c, [a - 0.2 * k, b - 0.32 * k], [a + 0.2 * k, b - 0.32 * k], [a + 0.14 * k, b], [a - 0.14 * k, b]);
  p.stool = (a, c, k = 1) => { p.r(a - 0.27 * k, -0.42 * k, 0.54 * k, 0.12 * k, c, 0.04); p.f(c, [a - 0.23 * k, -0.34 * k], [a - 0.11 * k, -0.34 * k], [a - 0.2 * k, 0], [a - 0.32 * k, 0]); p.f(c, [a + 0.23 * k, -0.34 * k], [a + 0.11 * k, -0.34 * k], [a + 0.2 * k, 0], [a + 0.32 * k, 0]); };
  p.head = (a, b, k, skin, hair, look, kind) => {
    p.l(skin, 0.19 * k, [a, b + 0.3 * k], [a, b]); p.o(a, b, 0.27 * k, skin, 0.3 * k); x.save(); x.translate(a, b); x.scale(k * look, k); p.o(0.27, 0.05, 0.05, skin);
    if (kind === 'cap') { p.s(hair, 'M-.29 -.05A.29 .3 0 0 1 .29 -.05L.5 -.02L.5 .05L-.29 .03Z'); } else if (kind === 'bun') { p.o(-0.27, -0.25, 0.16, hair); p.s(hair, 'M-.3 .1A.3 .33 0 1 1 .26 -.13C.05 -.16 -.08 -.02 -.12 .16Z'); } else if (kind === 'long') { p.s(hair, 'M-.36 .5C-.42 -.1 -.34 -.36 0 -.36C.2 -.36 .29 -.22 .27 -.12C.06 -.14 -.05 0 -.05 .5Z'); } else { p.s(hair, 'M-.29 .1A.3 .33 0 1 1 .28 -.1C.08 -.1 -.1 -.08 -.14 .08Z'); }
    x.restore();
  };
  // joints: hip, shoulder, head, then two legs [knee, foot] and two arms [elbow, hand]; far limbs first
  p.man = (a, b, k, j, o) => {
    const q = ([u, v]) => [a + u * k * (o.look ?? 1), b + v * k], sh = q(j.sh), hip = q(j.hip), skin = o.skin ?? SKIN[0];
    const leg = ([n, f], c) => { p.l(c, 0.27 * k, hip, q(n), q([mix(n[0], f[0], 0.72), mix(n[1], f[1], 0.72)])); p.l(skin, 0.15 * k, q([mix(n[0], f[0], 0.72), mix(n[1], f[1], 0.72)]), q(f)); p.l(o.shoe ?? o.hair, 0.13 * k, q(f), q([f[0] + 0.17, f[1]])); }, arm = ([e, h], c) => { p.l(skin, 0.14 * k, q(e), q(h)); p.l(c, 0.21 * k, sh, q([mix(j.sh[0], e[0], 0.85), mix(j.sh[1], e[1], 0.85)])); p.o(...q(h), 0.1 * k, skin); };
    arm(j.arms[1], o.shirt2 ?? o.shirt); leg(j.legs[1], o.pants2 ?? o.pants); leg(j.legs[0], o.pants); p.l(o.shirt, 0.56 * k, q([j.hip[0], j.hip[1] - 0.08]), q([j.sh[0], j.sh[1] + 0.16])); p.head(...q(j.head), k, skin, o.hair, o.look ?? 1, o.kind); arm(j.arms[0], o.shirt);
  };
  return p;
}
const mix = (a, b, t) => a + (b - a) * t;
const SIT = { hip: [0, -0.5], sh: [0.1, -1.2], head: [0.24, -1.62], legs: [[[0.55, -0.62], [0.5, -0.07]], [[0.45, -0.55], [0.3, -0.07]]], arms: [[[0.38, -0.86], [0.72, -1.02]], [[0.4, -0.95], [0.66, -0.86]]] };
const EAT = { ...SIT, sh: [0.18, -1.14], head: [0.42, -1.5], arms: [[[0.4, -0.84], [0.66, -1.3]], [[0.5, -0.9], [0.78, -0.92]]] };
const STAND = { hip: [0, -1.05], sh: [0, -1.78], head: [0.06, -2.24], legs: [[[0.06, -0.55], [0.06, -0.07]], [[-0.1, -0.55], [-0.16, -0.07]]], arms: [[[0.3, -1.42], [0.62, -1.5]], [[0.34, -1.5], [0.6, -1.3]]] };
const JUMP = { hip: [0, -1.3], sh: [0.08, -1.98], head: [0.14, -2.42], legs: [[[0.45, -1.15], [0.2, -0.72]], [[-0.36, -0.95], [-0.72, -0.62]]], arms: [[[0.44, -2.25], [0.62, -2.72]], [[-0.36, -2.2], [-0.62, -2.62]]] };
const SING = { ...STAND, sh: [0.02, -1.8], head: [0.12, -2.28], arms: [[[0.36, -1.52], [0.42, -2.06]], [[-0.5, -2.0], [-0.95, -2.42]]] };

// ---------- the four house fronts, the same in every hour ----------
const HOUSE = [{ x: 0.15, w: 3.75, h: 5.3, name: 'CÀ PHÊ' }, { x: 3.95, w: 3.78, h: 6.75, name: 'MAY ĐO' }, { x: 7.87, w: 3.75, h: 6.1, name: 'HỚT TÓC' }, { x: 11.67, w: 3.75, h: 4.9, name: 'TẠP HÓA' }], DOOR = 2.35;
function walls(p, H, i) {
  const night = i === 4, eve = i === 3;
  HOUSE.forEach(({ x, w, h, name }, n) => {
    const c = H.wall[n], tr = H.trim[n], cx = x + w / 2;
    if (n === 1) { p.r(x + 2.2, -h - 0.75, 1.1, 0.62, H.trim[2]); p.o(x + 2.75, -h - 0.75, 0.55, H.trim[0], 0.14); p.l(H.ink, 0.07, [x + 2.3, -h - 0.15], [x + 2.3, -h + 0.05]); p.l(H.ink, 0.07, [x + 3.2, -h - 0.15], [x + 3.2, -h + 0.05]); p.l(H.ink, 0.06, [x + 0.8, -h], [x + 0.8, -h - 0.8]); [0, 0.2, 0.4].forEach((d) => p.l(H.ink, 0.045, [x + 0.45 + d / 3, -h - 0.8 + d], [x + 1.15 - d / 3, -h - 0.8 + d])); }
    if (n === 2) { p.plant(x + 0.7, -h - 0.02, H.leaf, 1.25); p.spike(x + 1.7, -h, H.leaf, 0.9); p.plant(x + 2.8, -h, H.leaf, 1.4); }
    p.r(x, -h, w, h + 0.2, c); p.f(H.ink + '26', [x + w * 0.62, -h], [x + w, -h], [x + w, 0], [x + w * 0.3, 0]); p.r(x - 0.04, -h, w + 0.08, 0.22, tr); p.r(x, -3.28, w, 0.1, tr);
    // upstairs
    if (n === 0) { for (const a of [0.45, 2.1]) { p.r(x + a, -4.85, 1.2, 1.3, eve || (i === 0 && a < 1) ? H.glow : H.dark); p.louvre(x + a - 0.02, -4.85, 0.46, 1.3, tr, H.wall[1]); p.louvre(x + a + 0.78, -4.85, 0.46, 1.3, tr, H.wall[1]); } }
    if (n === 1) { p.r(x + 0.4, -6.2, 3, 1.25, H.dark); for (const a of [0.4, 1.42, 2.44]) p.r(x + a + 0.06, -6.14, 0.84, 1.13, eve ? H.glow : a > 2 && night ? '#ffd36b' : tr); p.r(x + 0.35, -4.82, 3.1, 1.5, H.dark); if (eve) p.r(x + 0.5, -4.7, 2.8, 1.3, H.glow); p.r(x + 0.15, -4.05, w - 0.3, 0.1, tr); for (let a = 0.22; a < w - 0.2; a += 0.21) p.r(x + a, -4.05, 0.06, 0.76, tr); if (i !== 4) { p.r(x + 0.7, -4.62, 0.5, 0.72, H.hot); p.r(x + 1.35, -4.62, 0.62, 0.52, PAPER); p.r(x + 2.15, -4.62, 0.42, 0.85, H.sign[0]); p.l(H.ink, 0.03, [x + 0.4, -4.62], [x + 3.3, -4.62]); } }
    if (n === 2) { for (let a = 0; a < 7; a++) for (let b = 0; b < 4; b++) { const u = x + 0.42 + a * 0.42, v = -5.65 + b * 0.42; p.r(u, v, 0.38, 0.38, tr); p.o(u + 0.19, v + 0.19, 0.13, eve ? H.glow : c); p.r(u + 0.165, v, 0.05, 0.38, tr); p.r(u, v + 0.165, 0.38, 0.05, tr); } p.r(x + 0.35, -3.72, w - 0.7, 0.12, H.dark); p.pot(x + 0.75, -3.72, H.hot, 0.9); p.plant(x + 0.75, -4.0, H.leaf, 0.7); p.pot(x + 1.6, -3.72, H.hot, 0.9); p.spike(x + 1.6, -3.95, H.leaf, 0.5); p.r(x + 2.35, -3.88 - 0.34, 0.95, 0.56, PAPER, 0.05); p.o(x + 2.66, -3.94, 0.2, tr); p.l(H.ink, 0.03, [x + 2.95, -4.06], [x + 3.2, -4.06]); }
    if (n === 3) { p.r(x + 0.4, -4.55, 1.65, 1.05, eve || i === 2 ? H.glow : H.dark); p.r(x + 1.19, -4.55, 0.07, 1.05, tr); p.r(x + 0.4, -4.06, 1.65, 0.07, tr); for (let a = 0.5; a < 2; a += 0.2) p.l(H.ink, 0.03, [x + a, -4.55], [x + a, -3.5]); p.t('KHOAN CẮT', x + 2.88, -4.02, 0.3, tr, 1.2); p.t('BÊ TÔNG', x + 2.88, -3.7, 0.3, tr, 1.2); }
    // sign and door
    p.r(x + 0.22, -3.08, w - 0.44, 0.62, H.sign[n]); p.t(name, cx, -2.6, 0.54, H.sign[n] === H.signInk || (n % 2 && i === 1) ? H.ink : i === 3 && n % 2 ? H.glow : i === 2 && n === 2 ? '#dff5e6' : i === 0 && n === 1 ? H.ink : H.signInk, w - 0.8);
    const open = [[0], [0, 1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3], []][i].includes(n); p.r(x + 0.3, -DOOR, w - 0.6, DOOR + 0.2, open ? (eve ? H.glow : i === 0 ? H.glow : H.dark) : tr);
    if (!open) { for (let a = 0.34; a < w - 0.36; a += 0.22) { p.r(x + a, -DOOR + 0.06, 0.17, DOOR + 0.2, tr); p.r(x + a + 0.17, -DOOR + 0.06, 0.04, DOOR + 0.2, H.ink + '66'); } p.r(cx - 0.12, -1.25, 0.24, 0.3, H.ink); } else inside(p, H, i, n, x, w);
  });
  p.r(7.35, -5.9, 0.16, 5.9, H.ink); p.r(7.12, -4.75, 0.62, 0.8, PAPER); p.r(7.2, -4.65, 0.46, 0.28, H.ink); // electric pole in the corner
  for (const [a, b, d] of [[-5.7, -4.6, 0.9], [-5.55, -4.4, 1.1], [-5.4, -4.35, 0.8]]) { p.c(H.ink, 0.045, `M7.4 ${a}Q3.5 ${a + d} 0.2 ${b}`); p.c(H.ink, 0.045, `M7.4 ${a}Q11.5 ${a + d} 15.4 ${b + 0.05}`); }
}
function inside(p, H, i, n, x, w) {
  const a = x + 0.3, b = i === 3 ? H.wall[0] : i === 0 ? H.hot : H.trim[n];
  if (n === 0) { p.r(a + 0.2, -1.0, 1.7, 1.0, b); [0.4, 0.8, 1.2, 1.6].forEach((d) => p.r(a + d - 0.09, -1.35, 0.18, 0.35, i === 0 ? H.wall[1] : PAPER)); p.r(a + 0.15, -1.95, 1.9, 0.07, b); [0.35, 0.7, 1.05, 1.4, 1.75].forEach((d) => p.r(a + d - 0.1, -2.18, 0.2, 0.23, i === 0 ? H.wall[1] : H.wall[3])); if (i !== 1) p.man(a + 2.5, 0, 0.82, STAND, { shirt: i === 0 ? H.wall[1] : H.wall[3], pants: H.ink, hair: H.ink, skin: SKIN[1], look: -1, kind: 'bun' }); }
  if (n === 1) { p.r(a + 0.35, -1.15, 1.6, 0.1, b); p.r(a + 0.45, -1.05, 0.1, 1.05, b); p.r(a + 1.75, -1.05, 0.1, 1.05, b); p.s(PAPER, `M${a + 0.7} -1.15v-.42h.2v.2h.5v-.25h.22v.47z`); p.r(a + 2.3, -1.75, 0.55, 1.1, H.hot); p.o(a + 2.57, -1.9, 0.13, b); p.r(a + 2.54, -0.7, 0.07, 0.7, b); }
  if (n === 2) { p.r(a + 0.25, -1.95, 1.05, 1.05, PAPER); p.r(a + 0.33, -1.87, 0.89, 0.89, H.wall[1]); p.r(a + 1.75, -0.98, 0.8, 0.2, H.hot, 0.05); p.r(a + 2.4, -1.75, 0.2, 0.95, H.hot, 0.05); p.r(a + 2.08, -0.8, 0.14, 0.7, b); p.r(a + 1.85, -0.12, 0.6, 0.12, b); }
  if (n === 3) for (let r = 0; r < 3; r++) { p.r(a + 0.15, -0.55 - r * 0.62, 2.85, 0.07, b); for (let c = 0; c < 7; c++) p.r(a + 0.24 + c * 0.39, -0.55 - r * 0.62 - 0.24 - ((c * 7 + r * 3) % 4) * 0.06, 0.27, 0.24 + ((c * 7 + r * 3) % 4) * 0.06, [H.hot, PAPER, H.wall[0], H.sign[0]][(c + r * 2) % 4]); }
}
const WALLS = (i, kids = []) => ({ w: 15.6, h: 7.7, alpha: 50 * D, z: -4.5, s: 1, kids, draw: cut(15.6, 7.7, 0.14, (p, H) => walls(p, H, i)) });

// ---------- moving pieces ----------
const doors = HOUSE.flatMap((q, n) => [0, 1].map((side) => { const w = (q.w - 0.6) / 2, hx = q.x - 7.8 + 0.3 + side * w * 2; return { x: hx, y: 0.02, z: 0.06, x0: side ? -w : 0, x1: side ? 0 : w, y0: 0, y1: DOOR, ink: '#c9401f', draw: cut(w, DOOR, 0, (p, H) => { p.r(0.04, -DOOR + 0.04, w - 0.08, DOOR - 0.08, n % 2 ? H.wall[(n + 3) % 4] : H.hot); p.louvre(0.14, -DOOR + 0.16, w - 0.28, 1.15, n % 2 ? H.trim[(n + 3) % 4] : '#1c958b', H.ink + '88'); p.r(0.14, -0.85, w - 0.28, 0.66, n % 2 ? H.trim[(n + 3) % 4] : '#1c958b'); p.o(side ? 0.2 : w - 0.2, -0.98, 0.05, PAPER); }, 0.05), move(g, u, t, o) { g.rotation.y = (side ? 1 : -1) * mix(1.95, 0.04, u) * o * o; } }; }));
const awnings = HOUSE.map((q, n) => ({ x: q.x - 7.8 + q.w / 2, y: 2.5, z: 0.09, x0: -q.w / 2 + 0.08, x1: q.w / 2 - 0.08, y0: -2.15, y1: 0, draw: cut(q.w - 0.16, 2.15, 0, (p, H, w) => { const c = n % 2 ? '#ffd166' : H.hot; for (let k = 0; k < 9; k++) { const s = w / 9; p.r(k * s, -2.1, s + 0.01, 1.85, k % 2 ? PAPER : c); p.o((k + 0.5) * s, -0.26, s / 2, k % 2 ? PAPER : c, 0.2); } }, 0.03), move(g, u, t, o) { g.rotation.x = -mix(0.05, 1.12 + Math.sin(t * 2.3 + n) * 0.03, u) * o; return u > 0.01; } }));
const steam = [-0.62, -0.05, 0.5].map((a, n) => ({ x: -1.2 + a * 0.85, y: 2.3, z: -0.1 - n * 0.05, x0: -0.45, x1: 0.45, y0: 0, y1: 2.7, draw: cut(0.9, 2.7, 0, (p) => p.c(n === 1 ? '#ffffff' : '#dbe6ff', 0.27, 'M.45 -.2C.05 -.65 .85 -.95 .45 -1.4S.1 -2.05 .5 -2.45'), 0.03), move(g, u, t, o) { const s = u * o; g.scale.set(Math.max(0.01, s), Math.max(0.01, s * (1 + Math.sin(t * 1.4 + n * 2) * 0.07)), 1); g.rotation.z = Math.sin(t * 1.1 + n * 1.7) * 0.07; g.visible = s > 0.02; return s > 0.02; } }));
const lid = { x: -1.2, y: 2.2, z: 0.07, x0: -1, x1: 1, y0: -0.05, y1: 0.62, draw: cut(2, 0.67, 0, (p, H) => { p.s('#dfe8ff', 'M.12 -.08A.88 .5 0 0 1 1.88 -.08Z'); p.r(0.86, -0.63, 0.28, 0.14, H.ink, 0.05); p.r(0.08, -0.13, 1.84, 0.1, '#9dbbfa'); }, 0.03), move(g, u, t, o) { g.position.y = 2.2 + u * 0.35; g.position.x = -1.2 - u * 1.62; g.rotation.z = u * 1.15; } };
const waves = [0, 1, 2].map((n) => ({ x: 1.25, y: 2.5, z: 0.12 + n * 0.02, x0: -0.6, x1: 2.9, y0: -1.9, y1: 1.9, draw: cut(3.5, 3.8, 0, (p, H) => { const r = 0.95 + n * 0.62; p.x.strokeStyle = ['#ffd23f', '#f7f3ea', '#ff8357'][n]; p.x.lineWidth = 0.3; p.x.beginPath(); p.x.arc(0.6, -1.9, r, -0.72, 0.72); p.x.stroke(); }, 0.05), move(g, u, t, o) { const s = Math.max(0.01, u * o * (1 + Math.sin(t * 8 - n * 1.1) * 0.07)); g.scale.set(s, s, 1); g.visible = s > 0.05; return u > 0.01; } }));
const sway = (o) => ({ ...o, move(g, u, t, op) { g.rotation.z = Math.sin(t * 4 + o.x) * (0.02 + u * 0.1); g.position.y = o.y + Math.abs(Math.sin(t * 4 + o.x)) * u * 0.12; return true; } });

const CART = { w: 6.8, h: 3.6, alpha: 74 * D, z: -0.05, s: 1, kids: [...steam, lid], draw: cut(6.8, 3.6, 0.14, (p, H) => {
  p.r(0.75, -1.55, 5.3, 1.2, H.hot); p.r(0.75, -1.65, 5.3, 0.17, PAPER); for (let a = 0; a < 9; a++) p.f('#ffcf5c', [0.75 + a * 0.589, -0.35], [1.045 + a * 0.589, -0.68], [1.339 + a * 0.589, -0.35]); p.o(1.75, -0.32, 0.36, H.ink); p.o(1.75, -0.32, 0.13, PAPER); p.o(5.05, -0.32, 0.36, H.ink); p.o(5.05, -0.32, 0.13, PAPER);
  p.r(1.3, -2.25, 1.8, 0.62, '#9dbbfa', 0.06); p.r(1.3, -2.25, 1.8, 0.13, '#dfe8ff'); // the pot: centre is x = -1.2 on the fold
  p.r(3.65, -2.72, 2.3, 1.12, '#dfe8ff'); p.r(3.77, -2.62, 2.06, 0.94, '#6f93f0'); p.r(3.77, -2.12, 2.06, 0.06, '#dfe8ff'); [4.05, 4.5, 4.95, 5.45].forEach((a, k) => { p.o(a, -1.85, 0.19, PAPER, 0.12); p.s(k % 2 ? H.hot : '#ffcf5c', `M${a - 0.13} -2.62h.26v.26a.13 .13 0 0 1 -.26 0z`); });
  p.r(3.45, -3.4, 2.7, 0.7, '#ffcf5c'); p.t('PHỞ', 4.8, -2.83, 0.56, H.ink, 2.4); p.t('SÁNG', 3.36, -0.72, 0.62, '#fff', 3);
}) };
const EATERS = { w: 9.6, h: 2.3, alpha: 78 * D, z: 2.1, s: -1, draw: cut(9.6, 2.3, 0.14, (p, H) => {
  p.stool(1.1, '#ff7a3d'); p.man(1.05, 0, 0.98, EAT, { shirt: '#ffcf5c', pants: '#1b2f80', hair: H.ink, skin: SKIN[0], kind: 'cap' }); p.r(1.95, -0.72, 1.15, 0.13, '#dfe8ff'); p.r(2.1, -0.62, 0.13, 0.62, '#dfe8ff'); p.r(2.82, -0.62, 0.13, 0.62, '#dfe8ff'); p.f(PAPER, [2.05, -0.98], [2.6, -0.98], [2.48, -0.72], [2.17, -0.72]);
  p.stool(3.75, '#ff7a3d'); p.man(3.8, 0, 0.98, EAT, { shirt: '#f7f3ea', pants: '#3b5ccb', hair: H.ink, skin: SKIN[1], look: -1, kind: 'bun' });
  p.stool(7.2, '#ffcf5c'); p.man(7.15, 0, 0.88, SIT, { shirt: '#ff7a3d', pants: '#131b4d', hair: H.ink, skin: SKIN[2], look: 1, kind: 'long' }); p.r(8.0, -0.66, 0.95, 0.12, '#dfe8ff'); p.r(8.12, -0.6, 0.12, 0.6, '#dfe8ff'); p.r(8.7, -0.6, 0.12, 0.6, '#dfe8ff'); p.f(PAPER, [8.18, -0.9], [8.68, -0.9], [8.57, -0.66], [8.29, -0.66]);
}) };
const HAMMOCK = { w: 9.4, h: 4, alpha: 76 * D, z: -0.4, s: 1, draw: cut(9.4, 4, 0.14, (p, H) => {
  p.r(0.35, -3.3, 0.22, 3.3, '#4a170c'); p.r(8.83, -3.3, 0.22, 3.3, '#4a170c'); p.f('#4a170c', [0.05, 0], [0.88, 0], [0.57, -0.5], [0.35, -0.5]); p.f('#4a170c', [8.53, 0], [9.36, 0], [9.05, -0.5], [8.83, -0.5]);
  p.c('#4a170c', 0.09, 'M.46 -3.2L1.6 -2.35M8.94 -3.2L7.8 -2.35'); p.s('#0f766e', 'M1.4 -2.5C2.6 -.35 6.8 -.35 8 -2.5C7.4 -.05 2 -.05 1.4 -2.5Z');
  p.l('#e2552b', 0.4, [4.9, -1.5], [5.75, -2.35], [6.5, -1.7]); p.l('#e2552b', 0.4, [4.9, -1.5], [6.3, -1.75], [7.1, -2.2]); p.l(SKIN[1], 0.19, [7.1, -2.2], [7.55, -2.5]); p.l('#4a170c', 0.13, [7.5, -2.62], [7.66, -2.36]); p.l(PAPER, 0.7, [3.45, -1.72], [4.85, -1.42]); p.l(SKIN[1], 0.22, [3.3, -1.86], [2.85, -2.05]); p.o(2.62, -2.1, 0.36, SKIN[1], 0.33); p.s('#4a170c', 'M2.3 -1.9C2.05 -2.35 2.45 -2.62 2.78 -2.46C2.6 -2.3 2.52 -2.1 2.5 -1.86Z'); p.l('#4a170c', 0.05, [2.66, -2.2], [2.82, -2.24]); p.l(PAPER, 0.25, [3.6, -1.85], [4.1, -2.35]); p.l(SKIN[1], 0.16, [4.1, -2.35], [3.5, -2.62], [2.7, -2.5]);
  p.s('#0f766e', 'M1.4 -2.5C2.5 -.6 6.8 -.6 8 -2.5C7.6 .3 1.9 .3 1.4 -2.5Z'); for (let a = 0; a < 6; a++) p.c('#1c958b', 0.07, `M${2.4 + a * 0.2} ${-1.42 + a * 0.13}C${3.3 + a * 0.1} ${-0.62 + a * 0.12} ${6.1 - a * 0.1} ${-0.62 + a * 0.12} ${7.0 - a * 0.2} ${-1.42 + a * 0.13}`);
}) };
const DOG = { w: 9, h: 1.75, alpha: 80 * D, z: 2.3, s: -1, draw: cut(9, 1.75, 0.14, (p, H) => {
  p.s('#e2552b', 'M.75 0C.45 -.5 .95 -.98 1.75 -.92C2.5 -.9 2.95 -.72 3.15 -.35L3.2 0Z'); p.o(3.2, -0.42, 0.42, '#e2552b', 0.34); p.o(3.58, -0.3, 0.24, '#e2552b', 0.18); p.f('#4a170c', [2.98, -0.68], [2.82, -0.2], [3.18, -0.42]); p.o(3.79, -0.34, 0.07, '#4a170c'); p.l('#4a170c', 0.05, [3.3, -0.46], [3.44, -0.42]); p.c('#e2552b', 0.18, 'M.85 -.15C.4 -.1 .3 -.35 .45 -.5'); p.r(3.0, -0.13, 0.75, 0.15, '#f0803c', 0.07);
  p.stool(6.3, '#0f766e', 1.25); p.f('#fff7e0', [6.05, -1.12], [6.5, -1.12], [6.42, -0.53], [6.13, -0.53]); p.f('#f0803c', [6.08, -0.95], [6.48, -0.95], [6.42, -0.53], [6.13, -0.53]); p.l('#e2552b', 0.06, [6.3, -0.85], [6.48, -1.45]); p.s('#4a170c', 'M7.5 0L7.45 -.13L8.05 -.2L8.1 0ZM8.2 0L8.2 -.15L8.78 -.13L8.78 0Z');
}) };
const KIDS = { w: 9.2, h: 3.9, alpha: 76 * D, z: -0.3, s: 1, draw: cut(9.2, 3.9, 0.14, (p, H) => {
  const jump = (a, b, k, o) => { p.o(a, -0.02, 0.85 * k, '#dff5e6', 0.16); p.man(a, b, k, JUMP, o); p.l('#dff5e6', 0.12, [a - 0.5, -0.12], [a - 0.75, -0.55]); p.l('#dff5e6', 0.12, [a + 0.5, -0.12], [a + 0.8, -0.5]); p.l('#dff5e6', 0.1, [a, -0.12], [a, b - 0.62 * k]); };
  jump(1.75, -0.15, 1.05, { shirt: '#ff6a3d', pants: '#0a3d2f', hair: H.ink, skin: SKIN[1], kind: 'short' }); jump(4.25, -0.55, 0.98, { shirt: '#ffd166', pants: '#0f5742', hair: H.ink, skin: SKIN[0], look: -1, kind: 'long' }); jump(7.1, -0.1, 1.12, { shirt: '#f7f3ea', pants: '#ff6a3d', hair: H.ink, skin: SKIN[2], kind: 'short' });
}) };
const BOATS = { w: 9.4, h: 1.35, alpha: 80 * D, z: 2.4, s: -1, draw: cut(9.4, 1.35, 0.14, (p) => {
  p.s('#dff5e6', 'M.15 0C1 -.32 3.6 -.3 4.35 -.14C5 -.32 8.3 -.32 9.25 0Z'); const boat = (a, k, c, d) => { p.f(c, [a - 0.75 * k, -0.5 * k], [a + 0.75 * k, -0.5 * k], [a + 0.45 * k, -0.08], [a - 0.45 * k, -0.08]); p.f(d, [a - 0.34 * k, -0.5 * k], [a, -1.15 * k], [a + 0.34 * k, -0.5 * k]); }; boat(1.55, 1.1, '#ff6a3d', '#f7f3ea'); boat(3.35, 0.75, '#ffd166', '#fff'); boat(7.6, 0.95, '#f7f3ea', '#ffd166');
}) };
const SINGER = { w: 9.4, h: 4.6, alpha: 76 * D, z: -0.6, s: 1, kids: waves, draw: cut(9.4, 4.6, 0.14, (p, H) => {
  p.r(0.5, -0.45, 8.4, 0.5, '#5a0a35'); for (let a = 0; a < 14; a++) p.o(0.85 + a * 0.6, -0.2, 0.09, H.glow); p.r(5.5, -2.95, 1.35, 2.5, '#36051f', 0.1); p.o(6.17, -1.15, 0.52, '#ff8357'); p.o(6.17, -1.15, 0.2, '#36051f'); p.o(6.17, -2.25, 0.35, '#ffd23f'); p.o(6.17, -2.25, 0.13, '#36051f');
  p.man(3.1, -0.5, 1.28, SING, { shirt: '#f7f3ea', pants: '#36051f', hair: '#36051f', skin: SKIN[1], kind: 'short' }); p.l('#36051f', 0.13, [3.62, -3.05], [3.42, -3.32]); p.o(3.4, -3.36, 0.14, '#ffd23f'); p.c('#36051f', 0.05, 'M3.62 -3.05C4.2 -1.7 4.2 -.55 5.55 -.55');
}) };
const table = (p, a, H, who) => { p.r(a - 0.95, -0.82, 1.9, 0.14, '#ffd23f'); p.r(a - 0.72, -0.7, 0.13, 0.7, '#ffd23f'); p.r(a + 0.6, -0.7, 0.13, 0.7, '#ffd23f'); for (const d of [-0.62, 0.5]) { p.r(a + d, -1.32, 0.17, 0.5, '#0f766e', 0.03); p.r(a + d + 0.045, -1.5, 0.08, 0.2, '#0f766e'); } p.f(PAPER, [a - 0.32, -1.08], [a + 0.32, -1.08], [a + 0.18, -0.82], [a - 0.18, -0.82]); };
const party = (n, a, opts) => sway({ x: a, y: 0, z: 0.08 + n * 0.03, x0: -1, x1: 1, y0: 0, y1: 2.35, draw: cut(2, 2.35, 0, (p, H) => { p.stool(opts.look > 0 ? 0.8 : 1.2, '#ff8357'); p.man(opts.look > 0 ? 0.75 : 1.25, 0, 1.0, n % 2 ? { ...SIT, arms: [[[0.3, -1.55], [0.52, -2.1]], [[0.45, -0.95], [0.7, -0.95]]] } : SIT, opts); }, 0.06) });
const FEAST = { w: 11, h: 2.6, alpha: 78 * D, z: 2.0, s: -1, kids: [party(0, -4.35, { shirt: '#ffd23f', pants: '#36051f', hair: '#36051f', skin: SKIN[0], look: 1, kind: 'bun' }), party(1, -1.55, { shirt: '#5a0a35', pants: '#36051f', hair: '#36051f', skin: SKIN[2], look: -1, kind: 'short' }), party(3, 1.7, { shirt: '#f7f3ea', pants: '#5a0a35', hair: '#36051f', skin: SKIN[1], look: 1, kind: 'cap' }), party(4, 4.45, { shirt: '#ff8357', pants: '#36051f', hair: '#36051f', skin: SKIN[0], look: -1, kind: 'long' })], draw: cut(11, 2.6, 0.14, (p, H) => { table(p, 2.5, H); table(p, 8.55, H); }) };
const bulb = { x: 1.6, y: 5.33, z: 0.03, glow: true, x0: -0.75, x1: 0.75, y0: -0.4, y1: 0.7, draw: cut(1.5, 0.7, 0.4, (p) => { p.s('#ffd36b', 'M.2 -.02A.55 .5 0 0 1 1.3 -.02Z'); p.o(0.75, 0, 0.36, '#fff6da', 0.2); }, 0.01), move(g, u) { g.visible = u < 0.4; } };
const eye = (a, wide) => ({ x: a, y: 2.22, z: 0.03, glow: true, x0: -0.2, x1: 0.2, y0: -0.2, y1: 0.2, draw: cut(0.4, 0.2, 0.2, (p) => { p.o(0.2, 0, wide ? 0.17 : 0.13, '#ffd36b', wide ? 0.19 : 0.16); wide ? p.o(0.2, 0, 0.105, '#060818', 0.13) : p.r(0.178, -0.13, 0.045, 0.26, '#060818'); }, 0.001), move(g, u) { g.visible = wide ? u > 0.4 : u <= 0.4; } });
const LAMP = { w: 7.4, h: 6.3, alpha: 78 * D, z: -0.2, s: 1, kids: [bulb], draw: cut(7.4, 6.3, 0.14, (p, H) => {
  p.r(6.15, -5.6, 0.18, 5.6, '#4b5bb4'); p.f('#4b5bb4', [5.95, 0], [6.53, 0], [6.4, -0.6], [6.08, -0.6]); p.c('#4b5bb4', 0.17, 'M6.24 -5.5C6.2 -6.1 5.6 -6.1 5.3 -5.8'); p.s('#4b5bb4', 'M4.75 -5.35A.55 .5 0 0 1 5.85 -5.35Z'); p.o(5.3, -5.33, 0.32, '#1a2358', 0.16);
  for (let k = 0; k < 5; k++) { p.stool(1.35, ['#ff7a3d', '#4b5bb4'][k % 2], 1.1); p.x.translate(0.03 * (k % 2 ? -1 : 1), -0.33); } p.x.translate(-0.03, 1.65);
}) };
const CAT = { w: 9.6, h: 3.1, alpha: 80 * D, z: 1.9, s: -1, kids: [eye(-0.78, 0), eye(-0.22, 0), eye(-0.78, 1), eye(-0.22, 1), { x: 0.72, y: 0.55, z: -0.05, x0: -0.2, x1: 1.8, y0: -0.2, y1: 2.1, draw: cut(2, 2.3, 0, (p) => p.c('#060818', 0.27, 'M.22 -.25C1 -.2 1.45 -.6 1.35 -1.2S1.05 -1.85 1.5 -2.05'), 0.05), move(g, u, t) { g.rotation.z = Math.sin(t * 1.3) * 0.13; return true; } }], draw: cut(9.6, 3.1, 0.14, (p, H) => {
  p.s('#060818', 'M3.35 0C3.2 -.9 3.35 -1.55 3.75 -1.85C3.45 -2.1 3.4 -2.4 3.45 -2.95L3.95 -2.6Q4.3 -2.7 4.62 -2.58L5.1 -2.92C5.2 -2.3 5.05 -2 4.82 -1.82C5.5 -1.45 5.95 -.8 5.75 0Z'); p.f('#ff7a3d', [4.23, -2.02], [4.37, -2.02], [4.3, -1.93]); for (const s of [-1, 1]) { p.l('#aebcff', 0.025, [4.3 + s * 0.2, -1.95], [4.3 + s * 0.75, -2.05]); p.l('#aebcff', 0.025, [4.3 + s * 0.2, -1.9], [4.3 + s * 0.75, -1.85]); } p.l('#2b3884', 0.035, [4.1, 0], [4.1, -0.75]); p.l('#2b3884', 0.035, [4.6, 0], [4.6, -0.75]);
}) };
export const PIECES = [[WALLS(0), CART, EATERS], [WALLS(1, doors), HAMMOCK, DOG], [WALLS(2, awnings), KIDS, BOATS], [WALLS(3), SINGER, FEAST], [WALLS(4), LAMP, CAT]];

// ---------- pavement and cover ----------
export function ground(i, P) {
  const H = HOURS[i], W = 18.8, D2 = 10.6, [c, x] = canvas(W * P, D2 * P), p = pen(x); x.scale(P, P); p.r(0, 0, W, D2, H.floor); x.lineCap = 'round';
  for (let a = 0; a < 25; a++) for (let b = 0; b < 15; b++) if ((a + b) % 2) p.r(a * 0.76, b * 0.76, 0.76, 0.76, H.floor2);
  if (i === 0) { p.o(9.4, 4.7, 4.4, '#ffcf5c', 1.9); p.o(9.4, 4.7, 3.2, '#ffe19a', 1.3); }
  if (i === 1) { p.f('#e2552b', [2.2, 10.6], [16.6, 10.6], [14.6, 7.9], [4.2, 7.9]); for (let a = 0; a < 7; a++) p.l('#ffe9a6', 0.1, [3.2 + a * 2.05, 10.4], [4.9 + a * 1.55, 8.1]); }
  if (i === 2) { for (const [a, b, r, s] of [[5, 6.2, 3.1, 1.1], [12.6, 5.4, 3.6, 1.25], [9, 9, 3.4, 0.9]]) { p.o(a, b, r, '#dff5e6', s); x.strokeStyle = '#5cbf93'; x.lineWidth = 0.07; for (const k of [0.3, 0.55, 0.8]) { x.beginPath(); x.ellipse(a, b, r * k, s * k, 0, 0, 7); x.stroke(); } } }
  if (i === 3) { p.o(9.4, 6.2, 7.4, '#ffb15c', 3.1); p.o(9.4, 6.2, 5.2, '#ffd23f', 2.1); }
  
  p.r(9.12, 0, 0.56, D2, H.ink + 'aa'); for (let b = 0.2; b < D2; b += 0.42) p.r(9.2, b, 0.4, 0.16, H.floor); return c;
}
/** Only the lamp's light on the pavement, used as an emissive map so it goes out with the lamp. */
export function pool(P) { const W = 18.8, D2 = 10.6, [c, x] = canvas(W * P, D2 * P), p = pen(x); x.scale(P, P); p.r(0, 0, W, D2, '#000'); p.o(10.7, 6.2, 5.2, '#5c4600', 3.2); p.o(10.7, 6.2, 3.7, '#ffc400', 2.3); p.r(9.12, 0, 0.56, D2, 'rgba(0,0,0,.55)'); return c; }
export function coverArt(P) {
  const w = 9.7, h = 11.1, [c, x] = canvas(w * P, h * P), p = pen(x); x.scale(P, P); p.r(0, 0, w, h, '#1a1f4d'); const C = ['#2444a8', '#ffbe0b', '#14704f', '#c9152f', '#f7f3ea'];
  C.forEach((k, i) => p.f(k, [0, 2.2 + i * 1.12], [w / 2, 4.5 + i * 1.12], [w, 2.2 + i * 1.12], [w, 3.4 + i * 1.12], [w / 2, 5.7 + i * 1.12], [0, 3.4 + i * 1.12])); p.f('#1a1f4d', [0, 7.88], [w / 2, 10.18], [w, 7.88], [w, h], [0, h]);
  p.t('HẺM', w / 2, 3.05, 3.3, '#f7f3ea', 8.6, '900 100px Phudu'); p.t('5:40 → 23:50', w / 2, 10.75, 0.55, '#f7f3ea', 8); return c;
}
export const cartArt = (P) => CART.draw(P, HOURS[0]).canvas, CART_SPEC = { w: CART.w, h: CART.h, alpha: 74 };
