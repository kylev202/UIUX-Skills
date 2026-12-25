/* You never looked away, abstract version. One cast of shapes, no cuts: two masses, two beams, a bar, ticks and a dot
   climb, drop, get thrown, pressed and spun, and turn out to be the parts of an eye. Beat = 0.5 s (120 BPM), 60 fps. audio.py reads the same times. */
(function () {
  const { clamp, lerp, ease, prog, spring, hash } = M, W = 1920, H = 1080, TAU = Math.PI * 2, RD = 56, HR = Math.PI / 2;
  const INK = '#14122b', LILAC = '#ede6f2', BLUE = '#2f55f0', PINK = '#ff9dc0', YEL = '#ffc61a', RED = '#ff4f38', SKY = '#9fd8f5', GRN = '#12a07a', PLUM = '#7a1450', DOT = '#ff4b1f';
  const EYE = [1000, 545];
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, u) => `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], u)))})`;
  // a value that moves between poses: [start, [t0, t1, next, ease], ...]. Every t1 is a hit.
  const track = (v, ...ks) => (t) => { let c = v; for (const [a, b, n, e = ease.inOut] of ks) { if (t <= a) break; const p = prog(t, a, b, e); c = c.map((x, i) => lerp(x, n[i], p)); } return c; };

  /* ---- the two masses: [x, y, r] ---- */
  const beat = (t, a, d = .16) => t < a ? 0 : Math.exp(-(t - a) / d);
  const open = (t) => t < 9 ? 0 : (.22 + .78 * spring(t, 9.42, .5, .3)) * (1 - prog(t, 12.2, 12.29, ease.soft) + prog(t, 12.33, 12.52, ease.soft));
  const climb = track([700, 1700, 1000], [.55, 1, [930, 1205, 800], ease.fall], [4, 4.45, [930, 2150, 800], ease.in]);
  const inner = track([930, 2000, 200], [.9, 1, [930, 1205, 430], ease.out], [1.9, 2, [930, 1205, 560], ease.out], [2.9, 3, [930, 1205, 640], ease.out], [4, 4.4, [930, 2150, 640], ease.in]);
  const px = (t) => lerp(1500, EYE[0], prog(t, 5, 6, ease.soft)), PY = 489;                           // where the rollers pinch
  const squeeze = (t) => -RD * (1 - .0) + (t < 5 ? 0 : 74 * beat(t, 5.25, .1) + 96 * beat(t, 5.5, .1) + 128 * beat(t, 5.75, .1));
  const A = (t) => { if (t < 4.5) return climb(t); if (t < 6) { const y = PY + squeeze(t) - 1090; return [px(t) - 30, lerp(-1700, y, prog(t, 4.8, 5, ease.fall)), 1090]; }
    if (t < 8.75) { const p = prog(t, 6, 6.22, ease.out), k = Math.floor((t - 6) * 2) / 2 + 6; return [EYE[0] - 30 - 10 * p, lerp(PY - RD - 1090, 225 - 1090 + 46 * beat(t, k), p), 1090]; } return [960, EYE[1] + 290 * open(t) - 1090, 1090]; };
  const B = (t) => { if (t < 4.5) return inner(t); if (t < 6) { const y = PY - squeeze(t) + 1110; return [px(t) + 40, lerp(2700, y, prog(t, 4.8, 5, ease.fall)), 1110]; }
    if (t < 8.75) { const p = prog(t, 6, 6.22, ease.out), k = Math.floor((t - 6) * 2) / 2 + 6; return [EYE[0] + 40 - 50 * p, lerp(PY + RD + 1110, 880 + 1110 - 46 * beat(t, k), p), 1110]; } return [900, EYE[1] - 285 * open(t) + 1110, 1110]; };

  /* ---- the bar ---- */
  const D = [.5, .8660254], N = [.8660254, -.5], P0 = [930 - 83 * N[0], 349 - 83 * N[1]], along = (s) => [P0[0] + D[0] * s, P0[1] + D[1] * s];
  function bar(t) {                                                                                     // returns two ends
    if (t < 2.86) return null;
    if (t < 4) { const o = -1700 * (1 - prog(t, 2.86, 3, ease.fall)); return [along(-300 + o), along(1100 + o)]; }
    if (t < 4.62) { const pv = along(330), a = lerp(Math.PI / 3, -.25, prog(t, 4, 4.18, ease.linear)), f = 1500 * prog(t, 4.2, 4.6, ease.in), c = Math.cos(a), s = Math.sin(a); return [[pv[0] - 630 * c, pv[1] - 630 * s + f], [pv[0] + 560 * c, pv[1] + 560 * s + f]]; }
    if (t > 10) { const o = 900 * (1 - spring(t, 9.96, .3, .25)); return [[-60 - o * .66, 1383 + o * .74], [470 - o * .66, 787 + o * .74]]; }
    return null;
  }

  /* ---- the dot ---- */
  const G = 3898, V = 2346, IR = 240;
  const iris = (t) => t < 6 ? 0 : t < 8.75 ? IR * spring(t, 6, .32, .25) : 298 * spring(t, 9.2, .4, .3);
  const turn = (t) => -HR + TAU * .75 * Math.max(0, t - 6) ** 1.4;
  const look = track([0, 0], [10.42, 10.58, [118, -8], ease.inOut], [10.9, 11.1, [-40, 62], ease.inOut], [11.84, 12, [0, 0], ease.inOut]);
  function dot(t) {
    if (t < 3.5) { const [x, y, r] = climb(t), a = t < 1 ? lerp(-1.75 + .012 * Math.sin(t * 5), -2.59, prog(t, .55, 1, ease.fall)) : lerp(-2.59, -HR, 1 - (1 - clamp((t - 1) / 2)) ** 1.8) + (t > 3 ? .012 * Math.sin((t - 3) * 14) * (1 - (t - 3) * 2) : 0); return [x + (r + RD) * Math.cos(a), y + (r + RD) * Math.sin(a)]; }
    if (t < 4) { const s = 620 * ((t - 3.5) * 2) ** 2; return [930 + D[0] * s, 349 + D[1] * s]; }
    if (t < 5) { const u = t - 4; return [1240 + 260 * u, 886 - V * u + G / 2 * u * u]; }
    if (t < 6) return [px(t), PY];
    if (t < 8.5) { const a = turn(t), r = (iris(t) + RD) * (1 - prog(t, 8, 8.5, (u) => u ** 1.5)); return [EYE[0] + r * Math.cos(a), EYE[1] + r * Math.sin(a)]; }
    const l = look(t); return [EYE[0] + l[0] * 1.12, EYE[1] + l[1] * 1.12];
  }
  // ticks on the climb: one every sixteenth. The dot slows, so they crowd together towards the crest.
  const RIDE = Array.from({ length: 17 }, (_, i) => { const t = 1 + i / 8; return [t, lerp(-2.59, -HR, 1 - (1 - clamp((t - 1) / 2)) ** 1.8)]; });

  /* ---- beams ---- */
  const fan = (c, a, w, l) => [[c[0], c[1]], [c[0] + l * Math.cos(a - w), c[1] + l * Math.sin(a - w)], [c[0] + l * Math.cos(a + w), c[1] + l * Math.sin(a + w)]];
  const mixp = (p, q, u) => p.map((a, i) => a.map((v, k) => lerp(v, q[i][k], u)));
  const yellow = (t) => { if (t < 3.5) return null; const a = along(0), b = along(1080), shut = [a, along(500), b, b], fanned = [a, [2060, 560], [2060, 1320], b]; return mixp(mixp(shut, fanned, prog(t, 3.5, 3.74, ease.out)), [[-60, -60], [1980, -60], [1980, 1140], [-60, 1140]], prog(t, 4.05, 4.5, ease.inOut)); };
  const red = (t) => { if (t < 3.5) return null; if (t < 4.6) { const a = along(0), k = prog(t, 3.5, 3.6, ease.out), o = 1500 * prog(t, 4, 4.4, ease.in); return [[a[0], a[1] + o], [a[0] + 700 * k, a[1] + 930 * k + o], [a[0] + 250 * k, a[1] + 930 * k + o]]; }
    if (t >= 7 && t < 8.75) return fan(EYE, turn(t) + Math.PI, .12, 1500 * prog(t, 6.94, 7.06, ease.out)); if (t > 9.9) { const k = prog(t, 9.92, 10, ease.fall); return [[lerp(2100, 1080, k), lerp(330, 560, k)], [2060, 235], [2060, 560]]; } return null; };
  const sky = (t) => { if (t >= 3.7 && t < 5) { const o = -1500 * (1 - prog(t, 3.7, 3.75, ease.out)) + 1700 * prog(t, 4.1, 4.6, ease.in); return [[1190 + o * .43, -60 + o], [1560 + o * .43, -60 + o], [2110 + o * .43, 1180 + o], [1950 + o * .43, 1180 + o]]; }
    if (t >= 6.4 && t < 8.75) return fan(EYE, turn(t), .19, 1500 * prog(t, 6.44, 6.56, ease.out)); if (t > 9.9) { const k = prog(t, 9.92, 10, ease.fall); return [[-60, 110], [lerp(-160, 1080, k), lerp(330, 560, k)], [-60, 640]]; } return null; };

  /* ---- the camera: [scale, x, y] of the point in the middle. It keeps the masses cropped by the frame. ---- */
  const cam = track([1.6, 650, 790], [.55, 1, [1.55, 560, 760], ease.fall], [1, 3, [1.2, 850, 610], ease.soft], [3.5, 3.76, [1, 960, 540], ease.out], [6, 6.3, [1.24, 1000, 545], ease.out], [8.5, 8.9, [1, 960, 540]], [9.5, 14, [1.03, 960, 552], ease.linear]);
  const seen = (t) => { const [k, x, y] = cam(t), d = dot(t); return [(d[0] - x) * k + 960, (d[1] - y) * k + 540]; };
  const shade = track([-.12], [.9, 1, [-.45], ease.out], [1.4, 1.5, [-.7], ease.out], [1.9, 2, [-.95], ease.out], [2.4, 2.5, [-1.2], ease.out], [2.9, 3, [-1.42], ease.out]);   // a plane that closes in on the crest, one beat at a time

  /* ---- drawing: every overlap has its own chosen colour ---- */
  const P = (p) => { const q = new Path2D(); if (p) { p.forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); q.closePath(); } return q; };
  const C = ([x, y, r]) => { const q = new Path2D(); if (r > 0) q.arc(x, y, r, 0, TAU); return q; };
  const fill = (g, c, first, ...clips) => { g.save(); for (const k of clips) g.clip(k); g.fillStyle = c; g.fill(first); g.restore(); };
  const line = (g, w, x1, y1, x2, y2) => { g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  let noise; const grain = (g, t) => { if (!noise) { noise = document.createElement('canvas'); noise.width = noise.height = 512; const n = noise.getContext('2d'), d = n.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = 128 + (hash(i * .137) + hash(i * .731 + 9) - 1) * 120; d.data.set([v, v, v, 255], i * 4); } n.putImageData(d, 0, 0); }
    const f = Math.floor(t * 12), ox = Math.floor(hash(f) * 512), oy = Math.floor(hash(f + 50) * 512); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .1; for (let x = -ox; x < W; x += 512) for (let y = -oy; y < H; y += 512) g.drawImage(noise, x, y); g.restore(); };

  function draw(g, t) {
    const a = C(A(t)), b = C(B(t)), y = yellow(t), Y = P(y), R = P(red(t)), K = P(sky(t)), [dx, dy] = dot(t), l = look(t), ec = [EYE[0] + l[0], EYE[1] + l[1]];
    const early = t < 4.6, end = t > 8.75; g.strokeStyle = INK; g.lineCap = 'butt';
    g.save(); const [ck, cx, cy] = cam(t); g.translate(W / 2, H / 2); g.scale(ck, ck); g.translate(-cx, -cy);
    g.fillStyle = early ? LILAC : YEL; g.fillRect(-W, -H, W * 3, H * 3);
    if (early) {
      fill(g, '#cfc0ea', P([[930, 1205], [930 + 2600 * Math.cos(shade(t)[0]), 1205 + 2600 * Math.sin(shade(t)[0])], [3400, 1205]]));
      fill(g, BLUE, a); fill(g, PINK, b);
      const [ax, ay, ar] = climb(t); RIDE.forEach(([s, q], i) => { const k = prog(t, s, s + .1, ease.out); if (!k) return; const len = (26 + i * 7) * k, c = Math.cos(q), n = Math.sin(q); line(g, 3 + i * .55, ax + (ar - 14) * c, ay + (ar - 14) * n, ax + (ar - 14 - len) * c, ay + (ar - 14 - len) * n); });
      fill(g, YEL, Y); fill(g, SKY, K); if (y) fill(g, GRN, K, Y); fill(g, RED, R); fill(g, PLUM, R, a);
      const f = along(0), away = prog(t, 4.05, 4.3, ease.in); if (t > 3.5) for (let i = 0; i < 12; i++) { const k = prog(t, 3.5 + i * .0417, 3.62 + i * .0417, ease.out), q = -.0 + .19 + i * .062, c = Math.cos(q), s = Math.sin(q); if (k > away) line(g, 2.2, f[0] + 90 * c + 1500 * away * c, f[1] + 90 * s + 1500 * away * s, f[0] + 90 * c + 1500 * k * c, f[1] + 90 * s + 1500 * k * s); }
    } else {
      fill(g, BLUE, a); fill(g, PINK, b); fill(g, SKY, K, a); if (!end) { fill(g, SKY, K); fill(g, RED, R); }
      fill(g, '#fbf7ff', a, b); fill(g, '#ffffff', K, a, b);                                             // where the two masses cross: the white of the eye
      if (end) fill(g, RED, R); fill(g, PLUM, R, a); fill(g, '#ff8fa8', R, a, b);
      const r = iris(t), I = C([...ec, r]); g.save(); if (end) { g.clip(a); g.clip(b); }
      fill(g, GRN, I); fill(g, '#0a3f5c', R, I); if (!end) fill(g, '#5cc9b4', K, I);
      const n = end ? 72 : 48; for (let i = 0; i < n; i++) { const q = -HR + i / n * TAU, when = end ? 9.5 + Math.abs(((i / n + .5) % 1) - .5) * .5 : 6 + (i / n / .75) ** (1 / 1.4), k = prog(t, when, when + .1, ease.out); if (!k || r < 20) continue; const c = Math.cos(q), s = Math.sin(q), v = .5 + .5 * Math.cos(q - 2.4), o = end ? r - 16 : r - 18, len = (end ? 40 + 62 * v : 52 + (i % 4 ? 0 : 46)) * k; line(g, end ? 2 + 4 * v : i % 4 ? 3 : 8, ec[0] + o * c, ec[1] + o * s, ec[0] + (o - len) * c, ec[1] + (o - len) * s); }
      const kr = end ? lerp(1500, 162, prog(t, 9, 9.42, ease.out)) : 96 * spring(t, 7.5, .3, .3) + 1250 * prog(t, 8, 8.5, (u) => u ** 3);
      const pc = [EYE[0] + l[0] * 1.08, EYE[1] + l[1] * 1.08]; if (kr > 0 && !(end && t < 9.42)) fill(g, INK, C([...pc, kr])); g.restore();
      if (end && t < 9.42) fill(g, INK, C([...pc, kr]));
      if (end) for (let i = 0; i < 11; i++) { const k = prog(t, 10 + i * .0227, 10.12 + i * .0227, ease.out), x = 1370 + i * 32; if (k) line(g, 2.2, x, -10, x + (85 + i * 22) * k, -10 + (225 - i * 4) * k); }
    }
    const e = bar(t); if (e) line(g, 54, ...e[0], ...e[1]);
    if (t > 11) { g.font = '700 104px Inter'; g.textAlign = 'center'; g.fillStyle = INK; g.letterSpacing = '-3px'; const q = spring(t, 11, .4, .12); g.save(); g.beginPath(); g.rect(0, 895, W, 160); g.clip(); g.fillText('You never looked away.', 1040, 1006 + 170 * (1 - q)); g.restore(); }
    g.fillStyle = DOT; g.beginPath(); g.arc(dx, dy, RD + (end ? 24 * spring(t, 9.42, .4, .4) : 0), 0, TAU); g.fill(); g.restore(); grain(g, t);
  }
  // sub-frames where big shapes cross the frame in a blink
  const fast = [[2.84, 3.02], [3.48, 3.76], [3.98, 4.6], [4.78, 5.02], [6, 6.2], [8.2, 8.52], [8.98, 9.3], [9.9, 10.05]];
  const film = { w: W, h: H, fps: 60, seconds: 14, draw, dot: seen, sub: (t) => fast.some(([a, b]) => t >= a && t <= b) ? 28 : 8, fonts: ['700 104px Inter'] };
  if (typeof window === 'object') window.film = film; else module.exports = film;
})();
