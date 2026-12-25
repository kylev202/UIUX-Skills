/* You never looked away. One dot crosses eight scenes without a jump; the path it took is an eye.
   Beat = 0.5 s (120 BPM), 60 fps, so every beat is frame 0 of 30. Cuts sit on beats; audio.py reads the same times. */
(function () {
  const { clamp, lerp, ease, prog, spring, ring, hash, trail, cut } = M, W = 1920, H = 1080, CX = 960, CY = 540, TAU = Math.PI * 2;
  const INK = '#1b1a2b', DOT = '#ff5a1f', R = 34;
  const COL = { seal: '#f4e9d2', sun: '#0f6d72', hoop: '#c9b6f2', clock: '#f2c230', coaster: '#dfeff2', vinyl: '#f59ab5', orbit: '#1d2a63', drain: '#9fd8c4' };

  /* ---- where the dot is ---- */
  const TH = 791.3, PIV = 880 - TH, A0 = Math.asin(650 / TH), IR = 215;
  function dot(t) {
    if (t < 1) return [310, 540 + 46 * prog(t, .4, .82) - 46 * prog(t, .82, 1, ease.fall)];            // the seal dips, then throws
    if (t < 4) { const x = 310 + 1300 * (t - 1) / 3; return [x, 540 - 340 * (1 - ((x - CX) / 650) ** 2)]; } // one ballistic arc through three scenes
    if (t < 6) { const a = A0 * Math.cos((t - 4) / 2 * Math.PI); return [CX + TH * Math.sin(a), PIV + TH * Math.cos(a)]; }  // a true pendulum
    if (t < 7) { const u = M.lerp((t - 6) ** 2, t - 6, .45), v = 1 - u, b = [[310, 540], [470, 372], [700, CY - IR], [CX, CY - IR]], k = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3]; return [0, 1].map((i) => b.reduce((s, q, j) => s + q[i] * k[j], 0)); }
    if (t < 9) { const a = -Math.PI / 2 + (t - 7) / 2 * TAU; return [CX + IR * Math.cos(a), CY + IR * Math.sin(a)]; }
    if (t < 10) { const u = t - 9, a = -Math.PI / 2 + TAU * (.5 * u + 1.5 * u * u), r = IR * (1 - u ** 1.6); return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }
    return [CX, CY];
  }
  const path = trail(dot, 10);
  const bg = (g, c) => { g.fillStyle = c; g.fillRect(-W * 6, -H * 6, W * 13, H * 13); };
  const line = (g, w, c, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fill(); };
  const loop = (g, x, y, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); };

  /* ---- scenes: each is a whole picture that explains why the dot moves that way ---- */
  const S = {
    seal(g, t) {
      bg(g, COL.seal);
      const ny = (t < 1 ? dot(t)[1] : 540 - 60 * spring(t, 1, .35, .5) * Math.exp(-(t - 1) * 2)) + R, tilt = .1 * prog(t, .4, .82) - .2 * prog(t, .82, 1.05) + .3 * prog(t, 1.1, 1.9);
      g.fillStyle = '#e6d0a2'; g.beginPath(); g.arc(1330, 1010, 430, 0, TAU); g.fill();
      g.fillStyle = INK; g.beginPath(); g.moveTo(196, ny + 150); g.bezierCurveTo(150, ny + 330, 40, 860, -80, 960); g.lineTo(-80, 1140); g.lineTo(760, 1140); g.bezierCurveTo(660, 980, 440, 880, 388, ny + 160); g.fill();
      g.beginPath(); g.moveTo(400, 900); g.bezierCurveTo(520, 900, 640, 960, 690, 1040); g.bezierCurveTo(600, 1050, 470, 1040, 400, 980); g.fill();
      g.save(); g.translate(292, ny + 150); g.rotate(tilt); g.fillStyle = INK;
      g.beginPath(); g.ellipse(0, 0, 104, 112, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-70, -70); g.quadraticCurveTo(-22, -100, -14, -140); g.quadraticCurveTo(18, -160, 50, -140); g.quadraticCurveTo(62, -90, 92, -46); g.fill();
      const shut = Math.abs(t - .3) < .06 ? .1 : 1; g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(34, -34, 17, 19 * shut, 0, 0, TAU); g.fill(); disc(g, 38, -40, 9 * shut, INK);
      for (const k of [-1, 0, 1]) line(g, 5, '#fffaf0', 58, -86 + k * 9, 124, -92 + k * 26 + 4 * Math.sin(t * 20 + k)); g.restore();
      for (let i = 0; i < 3; i++) { const y = 990 + i * 46; g.fillStyle = ['#5aa9c9', '#2f86ad', '#1f6a90'][i]; g.beginPath(); g.moveTo(-60, H + 60); for (let q = -60; q <= W + 60; q += 12) g.lineTo(q, y + 13 * Math.sin(q / 62 + t * (2.4 - i) + i * 2)); g.lineTo(W + 60, H + 60); g.fill(); }
    },
    sun(g, t) {
      bg(g, COL.sun); const [x, y] = dot(t);
      g.save(); g.translate(x, y); for (let i = 0; i < 18; i++) { g.rotate(TAU / 18); const k = 1 + .12 * Math.sin(t * 9 + i * 2.1); line(g, 9, '#ffd27a', 66 * k, 0, (i % 2 ? 104 : 126) * k, 0); } g.restore();
      for (const [c, base, amp, sp, s] of [['#1d8a83', 560, 60, 40, 1], ['#0b5358', 690, 74, 110, 4], ['#083c42', 850, 60, 260, 8]]) { g.fillStyle = c; g.beginPath(); g.moveTo(-60, H + 60); for (let q = -60; q <= W + 60; q += 12) { const u = (q + (t - 2) * sp) / W; g.lineTo(q, base - amp * Math.sin(u * 5 + s) - amp * .4 * Math.sin(u * 13 + s)); } g.lineTo(W + 60, H + 60); g.fill(); }
      for (let i = 0; i < 5; i++) { const bx = 330 + i * 74 + (t - 2) * 150, by = 330 + (i % 2) * 44 + i * 9, f = Math.sin(t * 22 + i) * 13; line(g, 7, '#f4e9d2', bx - 24, by - f, bx, by, bx + 24, by - f); }
    },
    hoop(g, t) {
      bg(g, COL.hoop); const hit = ring(t, 3.93, 4.5, .2);
      g.fillStyle = INK; g.fillRect(1836, 300, 34, 900); g.fillStyle = '#fffaf0'; g.fillRect(1772, 150, 40, 400); g.fillStyle = INK; g.fillRect(1800, 330, 60, 30);
      g.strokeStyle = '#fffaf0'; g.lineWidth = 7; const n = 7, bulge = 22 * prog(t, 3.8, 3.97);
      for (const d of [1, -1]) for (let i = 0; i <= n; i++) { g.beginPath(); for (let k = 0; k <= 10; k++) { const v = k / 10, q = clamp(i / n + d * v * .3), wd = 112 - 44 * v + bulge * Math.sin(v * 3); g.lineTo(1610 + (q - .5) * 2 * wd + hit * 20 * v, 470 + 190 * v - Math.abs(hit) * 24 * v); } g.stroke(); }
      line(g, 18, '#d5304f', 1490, 470 + hit * 5, 1772, 470);
      for (let i = 0; i < 5; i++) line(g, 10, '#fffaf0', 150 + i * 210, 960 + (i % 2) * 24, 250 + i * 210, 960 + (i % 2) * 24);
    },
    clock(g, t) {
      bg(g, COL.clock); const [x, y] = dot(t), k = Math.floor((t - 4) * 2), tick = k + spring(t, 4 + k / 2, .16, .5) - 1;
      disc(g, CX, PIV, 330, INK); disc(g, CX, PIV, 292, '#fffaf0');
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(g, i % 3 ? 8 : 18, INK, CX + 238 * Math.cos(a), PIV + 238 * Math.sin(a), CX + 268 * Math.cos(a), PIV + 268 * Math.sin(a)); }
      for (const [a, l, w] of [[1.15 + tick * .1, 205, 18], [2.05 + tick * .01, 140, 26]]) line(g, w, INK, CX, PIV, CX + l * Math.cos(a), PIV + l * Math.sin(a));
      line(g, 14, INK, CX, PIV, x, y); disc(g, CX, PIV, 26, INK); disc(g, x, y, 70, INK);
    },
    coaster(g, t) {
      bg(g, COL.coaster); const RED = '#d5304f', o = 104, at = (s) => { const a = dot(s), b = dot(s + 1e-4), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, y = (b[1] - a[1]) / l; return [a[0] - y * o, a[1] + x * o, Math.atan2(y, x)]; };
      const P = []; for (let i = 0; i <= 80; i++) P.push(at(6 + i / 80 * .9998)); const [ex, ey] = P[80], [sx, sy, sa] = P[0];
      for (let i = 1; i < 26; i++) P.unshift([sx - i * 24 * Math.cos(sa), sy - i * 24 * Math.sin(sa) + i * i * .3]); for (let i = 1; i < 60; i++) P.push([ex + i * 20, ey + 560 * ease.soft(clamp(i / 60)) ]);
      disc(g, 1500, 300, 120, '#f2c230');
      const H2 = (x) => { let j = 0; while (j < P.length - 1 && P[j][0] < x) j++; return P[j][1]; };
      for (let x = 20; x < W + 80; x += 130) { const y = H2(x), y2 = H2(x + 130); line(g, 9, '#2f6fed', x, y, x, H + 40); line(g, 5, '#2f6fed', x, y + 40, x + 130, y2 + 230); line(g, 5, '#2f6fed', x + 130, y2 + 40, x, y + 230); line(g, 5, '#2f6fed', x, y + 230, x + 130, y2 + 230); }
      for (const w of [[26, RED], [8, COL.coaster]]) { g.strokeStyle = w[1]; g.lineWidth = w[0]; g.lineJoin = 'round'; g.beginPath(); for (const p of P) g.lineTo(p[0], p[1]); g.stroke(); }
      const s6 = clamp(t, 6, 6.9998), a = at(s6), d = dot(s6); g.save(); g.translate(...d); g.rotate(a[2]); g.fillStyle = INK; g.beginPath(); g.moveTo(-86, 14); g.lineTo(-86, 74); g.quadraticCurveTo(-86, 88, -70, 88); g.lineTo(62, 88); g.quadraticCurveTo(112, 84, 116, 40); g.lineTo(60, 34); g.quadraticCurveTo(0, 44, -40, 34); g.lineTo(-52, 0); g.quadraticCurveTo(-84, -14, -86, 14); g.fill(); line(g, 8, '#f2c230', -70, 60, 96, 60); disc(g, -46, 90, 17, '#f2c230'); disc(g, 52, 90, 17, '#f2c230');
      const up = -.5 * prog(t, 6.55, 6.85, ease.out); line(g, 13, INK, 6, 40, 30 + 40 * Math.cos(up), 2 + 120 * up); g.restore();
    },
    vinyl(g, t) {
      bg(g, COL.vinyl); const a = (t - 7) / 2 * TAU; disc(g, CX, CY, 486, INK); for (let r = 300; r < 470; r += 17) loop(g, CX, CY, r, 2, '#3b3954');
      g.save(); g.translate(CX, CY); g.rotate(.5); for (const s of [0, Math.PI]) { g.fillStyle = '#ffffff17'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 478, s - .17, s + .17); g.fill(); } g.restore();
      disc(g, CX, CY, 268, '#f4e9d2'); g.save(); g.translate(CX, CY); g.rotate(a); g.fillStyle = '#2f6fed'; g.beginPath(); g.arc(0, 0, 268, .5, Math.PI - .5); g.fill(); g.restore(); disc(g, CX, CY, 15, INK);
      const w = .012 * Math.sin(t * 14); g.save(); g.translate(1600, 150); g.rotate(.54 + w); disc(g, 0, 0, 66, '#fffaf0'); g.fillStyle = '#fffaf0'; g.fillRect(-13, 0, 26, 470); g.fillStyle = INK; g.fillRect(-27, 455, 54, 92); g.restore();
    },
    orbit(g, t) {
      bg(g, COL.orbit); for (let i = 0; i < 90; i++) disc(g, hash(i) * W, hash(i + 200) * H, 2 + 3 * hash(i + 400) * (.6 + .4 * Math.sin(t * 8 + i)), '#c8d2ff');
      for (const r of [IR, 350, 480]) loop(g, CX, CY, r, 4, '#5566b8'); disc(g, CX, CY, 104 + 5 * Math.sin(t * 12), '#ffd27a'); disc(g, CX, CY, 78, '#fff3cf');
      for (const [r, s, q, c, o] of [[350, 1.9, 40, '#f59ab5', 2.4], [480, 1.1, 58, '#9fd8c4', 5.6]]) { const a = o + (t - 8) * s, x = CX + r * Math.cos(a), y = CY + r * Math.sin(a); disc(g, x, y, q, c); if (r > 400) { g.save(); g.translate(x, y); g.rotate(-.4); g.strokeStyle = '#fffaf0'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, q * 1.65, q * .42, 0, 0, TAU); g.stroke(); g.restore(); } }
    },
    drain(g, t) {
      bg(g, COL.drain); const u = clamp(t - 9), spin = TAU * (.5 * u + 1.5 * u * u);
      g.save(); g.translate(CX, CY); g.rotate(spin * .6); for (let k = 0; k < 7; k++) { g.rotate(TAU / 7); g.fillStyle = k % 2 ? '#2b8f86' : '#57b5a6'; g.beginPath(); for (let i = 0; i <= 40; i++) { const r = 20 + 1200 * (i / 40) ** 1.7, a = -2.6 * Math.log(r / 1200 + .02); g.lineTo(r * Math.cos(a), r * Math.sin(a)); } for (let i = 40; i >= 0; i--) { const r = 20 + 1200 * (i / 40) ** 1.7, a = -2.6 * Math.log(r / 1200 + .02) + .42; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.fill(); } g.restore();
      disc(g, CX, CY, 60 + 40 * u, INK);
    },
  };
  const CUTS = [['seal', 0], ['sun', 2], ['hoop', 3], ['clock', 4], ['coaster', 6], ['vinyl', 7], ['orbit', 8], ['drain', 9]];

  function draw(g, t) {
    if (t < 10) {
      const i = CUTS.findLastIndex(([, s]) => t >= s), now = CUTS[i][0], next = CUTS[i + 1], [x, y] = dot(t), A = () => S[now](g, t), B = () => next && S[next[0]](g, t);
      const p = next ? clamp((t - (next[1] - .2)) / .2) : 0;                                    // moving transitions take 12 frames and finish on the beat
      if (p && next[0] === 'hoop') cut.iris(g, A, B, ease.soft(p) ** 1.5, x, y, W, H);
      else if (p && next[0] === 'coaster') cut.whip(g, A, B, ease.inOut(p), -W, 0, W, H);
      else if (p && next[0] === 'orbit') cut.dive(g, A, B, p, x, y);
      else A();
      disc(g, x, y, R, DOT); return;
    }
    /* the reveal: the dot has stopped, everything else is gone, and then the path is drawn again */
    bg(g, INK); const k = 1 - .14 * prog(t, 11.45, 12.1), blink = 1 - .97 * (prog(t, 12, 12.1, ease.soft) - prog(t, 12.14, 12.36, ease.soft));
    g.save(); g.translate(CX, CY - 60 * (1 - k) / .14); g.scale(k, k * blink);
    g.translate(-CX, -CY); g.lineWidth = 15; g.lineCap = g.lineJoin = 'round'; const to = 10 * prog(t, 10.25, 11.5, (u) => ease.soft(u));
    CUTS.forEach(([n, s], i) => { const e = Math.min(to, CUTS[i + 1]?.[1] ?? 9.86); if (e > s) { g.strokeStyle = { sun: '#23a39f', orbit: '#6f83ff' }[n] || COL[n]; path.draw(g, Math.max(s, n === 'seal' ? 1 : 0), e); } });
    const pupil = R + 38 * spring(t, 11.5, .4, .4) + 14 * spring(t, 12.36, .45, .3); disc(g, CX, CY, pupil, DOT);
    disc(g, CX + 26, CY - 28, 13 * spring(t, 11.62, .3, .3), '#fffaf0'); g.restore();
    g.font = '600 74px Inter'; g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.letterSpacing = '-1.5px';
    const q = prog(t, 12.4, 12.95, ease.out); g.save(); g.beginPath(); g.rect(0, 868, W, 110); g.clip(); g.fillText('You never looked away.', CX, 944 + 110 * (1 - q)); g.restore();
  }
  const film = { w: W, h: H, fps: 60, seconds: 14, draw, dot, sub: (t) => t > 5.83 && t < 5.97 ? 56 : t > 7.79 && t < 8 ? 24 : 8, fonts: ['600 74px Inter'] };
  if (typeof window === 'object') window.film = film; else module.exports = film;
})();
