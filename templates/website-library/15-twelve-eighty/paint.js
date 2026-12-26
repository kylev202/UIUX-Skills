/* The painting that goes round the pot: brush strokes into the alpha channel of a 2D canvas (alpha = how much cobalt).
   Twelve places round the pot, each one step later than the last, so a turn of the pot is one loop of film. Plain script: window.Paint */
(function (root) {
  const TAU = Math.PI * 2, N = 12, mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  let g, seed = 1;
  // a smooth line through points
  const curve = (p, n = 8) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); } } o.push(p[p.length - 1]); return o; };
  const TIP = (t) => Math.sin(Math.PI * Math.pow(t, .6)) * .9 + .1, TAIL = (t) => (1 - t) * .95 + .05, EVEN = (t) => Math.min(1, t * 9, (1 - t) * 9) * .85 + .15;
  // one loaded brush stroke: swells and thins, edges wobble, and the ink pools at the end
  function stroke(pts, w, a = .9, prof = TIP, smooth = 8) {
    const c = smooth ? curve(pts, smooth) : pts, L = [], R = [], s = seed++; g.globalAlpha = a; g.beginPath();
    c.forEach((p, i) => { const q = c[Math.min(c.length - 1, i + 1)], o = c[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, t = i / (c.length - 1), h = w * prof(t) * (.86 + .28 * rnd(s + i * .37)) / 2; L.push([p[0] - dy / d * h, p[1] + dx / d * h]); R.push([p[0] + dy / d * h, p[1] - dx / d * h]); });
    [...L, ...R.reverse()].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill();
    const e = c[Math.round((c.length - 1) * .8)]; g.globalAlpha = a * .22; g.beginPath(); g.arc(e[0], e[1], w * prof(.8) * .36, 0, TAU); g.fill();
  }
  // a wash that thins out downwards, like a brush running dry
  const fade = (y0, y1, a) => { const f = g.createLinearGradient(0, y0, 0, y1); f.addColorStop(0, `rgba(0,0,0,${a})`); f.addColorStop(.45, `rgba(0,0,0,${a * .5})`); f.addColorStop(1, 'rgba(0,0,0,0)'); return f; };
  const wash = (pts, a) => { const solid = typeof a === 'number', was = g.fillStyle; if (!solid) g.fillStyle = a; g.globalAlpha = solid ? a : 1; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.fillStyle = was; };
  const dab = (x, y, r, a) => { g.globalAlpha = a; g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, TAU); g.fill(); };

  // A fish whose body follows the path it leaps along. p = 0..1 through the leap. One unit = one twelfth of the pot.
  function fish(p) {
    const a = .44, b = 1.62, at = (th) => [-a * Math.cos(th), -b * Math.sin(th)], th = mix(.18, Math.PI + .62, p), len = 1.24;
    let q = th, acc = 0, last = at(th); const sp = [last], M = 26; while (acc < len) { q -= .012; const n = at(q); acc += Math.hypot(n[0] - last[0], n[1] - last[1]); last = n; if (acc > sp.length * len / M) sp.push(n); }
    const nrm = (i) => { const A = sp[Math.max(0, i - 1)], B = sp[Math.min(sp.length - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d, dx / d, dy / d]; };
    const S0 = sp.map((v) => [...v]); S0.forEach((v, i) => { const t = i / M, n = nrm(i), o = Math.sin(t * 5 - p * TAU * 2) * .085 * t * t; sp[i] = [v[0] + n[0] * o, v[1] + n[1] * o]; });
    const W = (t) => t < .3 ? .172 * Math.pow(1 - ((.3 - Math.max(0, t)) / .3) ** 2, .56) : mix(.172, .052, Math.pow((t - .3) / .56, 1.15)), P = (t, o) => { const f = cl(t) * (sp.length - 1), i = Math.min(sp.length - 2, Math.floor(f)), n = nrm(i), k = f - i; return [mix(sp[i][0], sp[i + 1][0], k) + n[0] * o, mix(sp[i][1], sp[i + 1][1], k) + n[1] * o, n]; };
    const T = Array.from({ length: 31 }, (_, i) => (i / 30) ** 1.5), side = (s) => T.map((t) => P(t * .86, W(t) * s));
    g.save(); g.beginPath(); g.moveTo(-1.4, -3); g.lineTo(1.4, -3); for (let i = 0; i <= 28; i++) g.lineTo(1.4 - i * .1, .02 + Math.sin(i * 1.7) * .035); g.closePath(); g.clip();
    // tail: two long lobes, joined to the body
    for (let i = -4; i <= 4; i++) { const r = P(.80, i * .006), n = r[2], f = i / 4, sw = Math.sin(p * TAU * 2 + 1 + i * .12) * .1, l = .30 + .16 * f * f; stroke([[r[0], r[1]], [r[0] + n[2] * l * .5 + n[0] * f * .07, r[1] + n[3] * l * .5 + n[1] * f * .07], [r[0] + n[2] * l + n[0] * (f * .27 + sw), r[1] + n[3] * l + n[1] * (f * .27 + sw)]], .062, i % 2 ? .34 : .66, (t) => Math.min(1, .5 + t * 2) * Math.pow(1 - t, .7) + .04); }
    // body: a pale wash, the back loaded darker, the belly left almost bare
    wash([...side(1), ...side(-1).reverse()], .10); wash([...side(1), ...T.map((t) => P(t * .86, W(t * .86) * (.05 + .1 * Math.sin(t * 7)))).reverse()], .26); wash([...side(1), ...T.map((t) => P(t * .86, W(t * .86) * (.55 + .06 * Math.sin(t * 11)))).reverse()], .46);
    // scales: overlapping round ones, darker towards the back
    for (let r = 0; r < 14; r++) for (let c = -3; c <= 3; c++) { const t = .275 + r * .039, o = (c + (r % 2) * .5) / 3.1; if (Math.abs(o) > .88) continue; const w = W(t), arc = []; for (let j = 0; j <= 6; j++) { const u = j / 6 * Math.PI; arc.push(P(t + .036 * Math.sin(u), w * (o - .163 * Math.cos(u)))); } stroke(arc, .0095, .42 + .42 * cl(o + .6), EVEN, 0); const m = P(t + .012, w * o); dab(m[0], m[1], .008, .16 + .2 * cl(o + .4)); }
    stroke(side(1), .036, .97, (t) => .5 + .5 * Math.sin(Math.PI * cl(t * 1.05)), 0); stroke(side(-1), .021, .85, (t) => .6 + .4 * Math.sin(Math.PI * t), 0);
    // head: cheek, gill cover, eye with a ring, mouth and two whiskers
    wash(T.map((t) => P(.2 * t, W(.2 * t) * .92)).concat(T.map((t) => P(.2 * t, W(.2 * t) * .3)).reverse()), .4);
    stroke([P(.2, W(.2) * .86), P(.245, W(.24) * .35), P(.245, -W(.24) * .3), P(.195, -W(.2) * .86)], .026, .95, TIP); stroke([P(.17, W(.17) * .5), P(.195, 0), P(.165, -W(.16) * .55)], .011, .6, TIP);
    { const e = P(.105, W(.105) * .36); g.globalCompositeOperation = 'destination-out'; dab(e[0], e[1], .032, 1); g.globalCompositeOperation = 'source-over'; dab(e[0], e[1], .033, .14); g.globalAlpha = .9; g.lineWidth = .007; g.beginPath(); g.ellipse(e[0], e[1], .03, .034, 0, 0, TAU); g.stroke(); dab(e[0], e[1], .017, 1); g.globalCompositeOperation = 'destination-out'; dab(e[0] + .006, e[1] - .008, .005, 1); g.globalCompositeOperation = 'source-over'; }
    { const m = P(.012, -W(.012) * .5), n = m[2]; stroke([[m[0], m[1]], P(.05, -W(.05) * .42), P(.075, -W(.07) * .62)], .016, .95, TAIL); for (const [o, l] of [[.05, .15], [.085, .1]]) stroke([[m[0], m[1]], [m[0] - n[2] * .03 - n[0] * o, m[1] - n[3] * .03 - n[1] * o], [m[0] + n[2] * .05 - n[0] * l, m[1] + n[3] * .05 - n[1] * l]], .011, .85, TAIL); }
    // fins: back sail and breast fin
    const fin = (rib, w, a, web) => { const L = rib.map((r) => curve(r, 5)); wash([...L.map((l) => l[0]), ...L[L.length - 1].slice(1), ...L.map((l) => l[l.length - 1]).reverse(), ...L[0].slice().reverse()], web); L.forEach((l) => stroke(l, w, a, TAIL, 0)); };
    fin(Array.from({ length: 10 }, (_, i) => { const t = .28 + i * .04, r = P(t, W(t)), n = r[2], h = .155 * Math.pow(Math.sin(Math.PI * (.2 + i / 12)), .8) + .015, sw = Math.sin(p * TAU * 2 + i * .4) * .02; return [[r[0], r[1]], [r[0] + n[0] * h * .7 + n[2] * .02, r[1] + n[1] * h * .7 + n[3] * .02], [r[0] + n[0] * h + n[2] * (.09 + sw), r[1] + n[1] * h + n[3] * (.09 + sw)]]; }), .017, .85, .2);
    for (const [t0, l, m] of [[.265, .24, 6], [.55, .13, 4]]) fin(Array.from({ length: m }, (_, i) => { const r = P(t0 + i * .008, -W(t0) * .8), n = r[2], f = (.28 + i / m * .62 + Math.sin(p * TAU * 2 + t0 * 9) * .16) * 1.25, ll = l * (1 - .3 * Math.abs(i / (m - 1) - .4)), x = n[2] * Math.cos(f) - n[0] * Math.sin(f), y = n[3] * Math.cos(f) - n[1] * Math.sin(f); return [[r[0], r[1]], [r[0] + x * ll * .5, r[1] + y * ll * .5], [r[0] + x * ll + n[2] * .03, r[1] + y * ll + n[3] * .03]]; }), .016, .85, .22);
    g.restore();
    // drops thrown up on the way out and on the way in
    for (const [t0, x0] of [[.02, -a], [.78, a]]) { const u = (p - t0 + 1) % 1 / .42; if (u > 0 && u < 1) for (let i = 0; i < 9; i++) { const vx = (i - 4) * .085 + (rnd(i + t0 * 90) - .5) * .06, vy = 1.5 + rnd(i * 3 + t0 * 50) * 1.15; dab(x0 + vx * u * 1.2, -vy * u + 2.1 * u * u, .014 * (1 - u * .55) * (.5 + rnd(i * 7)), .85); } }
  }

  function swallow(p) {
    const f = Math.sin(p * TAU), y = -Math.cos(p * TAU) * .07; g.save(); g.translate(0, y); g.rotate(-.2);
    for (const s of [-1, 1]) { const up = f * .3 * (s < 0 ? 1 : .8); for (let i = 0; i < 4; i++) stroke([[.02 + s * .02, 0], [s * .17 - .02 * i, -.1 - up * .75 + i * .028], [s * (.43 - i * .055) - .05 * i, .02 - up * 1.2 + i * .05]], .085 - i * .012, i ? .45 : .92, TAIL); }
    stroke([[.17, -.03], [.06, -.015], [-.12, .03]], .105, .95); for (const s of [-1, 1]) stroke([[-.08, .02], [-.21, .05 + s * .02], [-.38, .1 + s * .09]], .032, .9, TAIL); dab(.165, -.035, .036, .95); g.restore();
  }

  // one breaking wave, about one unit wide
  function wave(k, big) {
    const B = [[-.62, .34], [-.36, .22], [-.16, -.06], [.02, -.33], [.2, -.4], [.33, -.29], [.33, -.14], [.24, -.09]].map(([x, y]) => [x * k, y * k * big]);
    wash(curve([...B.slice(0, 7), [.2 * k, .02 * k * big], [.3 * k, .24 * k * big], [.5 * k, .38 * k * big]], 6), fade(-.4 * k * big, .36 * k * big, .5)); stroke(B, .05 * k, .95, TIP);
    for (let i = 1; i < 6; i++) { const s = i * .062, e = 6 - Math.floor(i * .6); stroke(B.slice(0, e).map(([x, y], j) => [x + s * k * (.35 + j * .13), y + s * k * big * (1.5 - j * .05)]), .026 * k * (1.1 - i * .09), .72 - i * .06, TIP); }
    for (let i = 0; i < 6; i++) { const t = i / 5, x = mix(.06, .35, t) * k, y = (-.41 + .16 * t * t) * k * big; stroke([[x, y], [x + .05 * k, y - .045 * k], [x + .085 * k, y + .012 * k]], .02 * k, .9, TAIL); dab(x + (.07 + .03 * rnd(i)) * k, y - (.05 + .05 * rnd(i + 4)) * k, .011 * k, .8); }
  }

  const ring = (W, y, h, a) => { const p = []; for (let i = 0; i <= 160; i++) p.push([W * i / 160, y + Math.sin(i * TAU / 160 * 3) * h * .12]); stroke(p, h, a, () => 1, 0); };
  // put something at n places round the pot and across the seam
  const round = (W, n, y, ux, uy, fn, off = 0) => { for (let k = 0; k < n; k++) for (const j of [0, k === 0 ? 1 : k === n - 1 ? -1 : 9]) { if (j === 9) continue; g.save(); g.translate(W * ((k + .5 + off) / n + j), y); g.scale(ux, uy); seed = k * 1000 + 7; fn(k); g.restore(); } };

  function river(cv, aspect) {     // aspect: how much taller a unit is than wide on this texture
    const W = cv.width, H = cv.height, U = W / N, V = U * aspect; g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#000';
    ring(W, H * .018, H * .012, .95); ring(W, H * .04, H * .004, .8);
    round(W, 24, H * .055, U / 2, V / 2, (k) => { const p = (k % 12) / 12, l = .62 + .34 * Math.sin(p * TAU); stroke([[0, 0], [.02, l * .5], [0, l]], .34, .5, (t) => Math.sin(Math.PI * (1 - t) ** .75 * .92 + .1)); stroke([[-.3, 0], [-.27, l * .6], [0, l * 1.12], [.27, l * .6], [.3, 0]], .055, .92, EVEN); });
    ring(W, H * .172, H * .005, .85); ring(W, H * .184, H * .011, .95);
    round(W, 12, H * .262, U * 1.0, V * 1.0, (k) => swallow(k / 12));
    round(W, 13, H * .335, U * .9, V * .9, () => { stroke([[-.42, .03], [-.2, -.03], [.02, .02], [.24, -.02], [.4, .02]], .018, .4, TIP); stroke([[-.16, .09], [.04, .05], [.26, .1]], .014, .32, TIP); });
    round(W, 11, H * .70, U * 1.06, V * 1.06, () => wave(.72, .8), .4);
    round(W, 12, H * .72, U, V, (k) => fish(k / 12));
    // a clean gap in front of the fish, then the near waves
    round(W, 13, H * .80, U * 1.02, V * 1.02, () => { g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .82; g.beginPath(); curve([[-.6, .34], [-.36, .22], [-.16, -.06], [.02, -.33], [.2, -.4], [.36, -.26], [.3, .1], [.6, .4]].map(([x, y]) => [x, y * .95]), 6).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); g.globalCompositeOperation = 'source-over'; wave(1, .95); });
    round(W, 23, H * .895, U * .55, V * .55, () => { stroke([[-.55, .1], [-.25, -.12], [.05, .1], [.3, -.08], [.55, .1]], .05, .8, TIP); stroke([[-.4, .28], [-.1, .1], [.2, .28], [.45, .16]], .035, .55, TIP); });
    ring(W, H * .945, H * .006, .85); ring(W, H * .965, H * .016, .95);
  }

  /* One mark, twelve times. mark = list of strokes, each a list of [x, y] in -0.5..0.5; how = hop | swim | spin | grow */
  function own(cv, aspect, mark, how) {
    const W = cv.width, H = cv.height, U = W / N, V = U * aspect; g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = '#000';
    ring(W, H * .018, H * .012, .95); ring(W, H * .04, H * .004, .8);
    round(W, 24, H * .055, U / 2, V / 2, (k) => { const l = .5 + .3 * Math.sin(k % 12 / 12 * TAU); stroke([[0, 0], [.02, l * .5], [0, l]], .3, .7, TAIL); });
    ring(W, H * .172, H * .005, .85);
    for (const [y, o, s] of [[.31, 0, .92], [.545, .5, 1.08], [.78, 0, .92]]) round(W, 12, H * y, U * s, V * s, (k) => { const p = (k + (o ? 6 : 0)) % 12 / 12, T = TAU * p; let f = (x, yy) => [x, yy];
      if (how === 'hop') { const h = Math.abs(Math.sin(T / 2)) ** .8, sq = 1 - .3 * (1 - h) ** 4; f = (x, yy) => [x * .8 / sq, (yy * .8 - .4) * sq + .52 - h * .42]; }
      if (how === 'swim') f = (x, yy) => [x * .86 + .05 * Math.cos(T), yy * .86 + .12 * Math.sin(T - x * 5)];
      if (how === 'spin') f = (x, yy) => [(x * Math.cos(T) - yy * Math.sin(T)) * .82, (x * Math.sin(T) + yy * Math.cos(T)) * .82];
      if (how === 'grow') { const z = .62 + .34 * Math.sin(T); f = (x, yy) => [x * z, yy * z]; }
      for (const s0 of mark) { const q = s0.map(([x, yy]) => f(x, yy)); if (q.length < 2) dab(q[0][0], q[0][1], .05, .92); else stroke(q, .082, .92, EVEN, 3); } });
    ring(W, H * .925, H * .005, .85); ring(W, H * .955, H * .02, .95);
  }
  const MARKS = {
    bird: [[[-.42, -.16], [-.22, -.24], [-.04, .04]], [[.42, -.16], [.22, -.24], [.04, .04]], [[0, -.04], [0, .12], [-.06, .3]], [[0, .1], [.05, .2], [.09, .3]]],
    star: [[[0, -.42], [0, .42]], [[-.4, -.14], [.4, .14]], [[-.36, .24], [.36, -.24]]],
  };
  root.Paint = { river, own, MARKS, N };
})(typeof window === 'undefined' ? globalThis : window);
