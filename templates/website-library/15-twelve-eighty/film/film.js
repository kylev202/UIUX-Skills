// The trailer, drawn by the page's own engine.   node ../../../motion/motion-graphics-film/kit/render.cjs film <frames> --sub 1
(function (root) {
  const W = 1920, H = 1080, FPS = 24, SECONDS = 15;
  // moments the sound shares: stop, drain, pour, close the door, top heat, open the door, last picture
  const T = { stop: 3, drain: 3.5, brush: 4.25, pour: 5.75, shut: 7.25, top: 10.6, open: 11, wide: 12.5, end: 15 };
  root.KILN_FILM = { T, SECONDS };
  if (typeof document === 'undefined') return;
  const S = root.Scene, { cl, soft, mix } = S, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const pot = root.Pot.create(cv); pot.paint('river', root.Paint.river);
  const CAM = [[0, 1510, 640, 760, .06], [3, 1520, 600, 690, .09], [3.9, 1690, 470, 1010, .05], [5.6, 1710, 380, 1030, .05], [6.3, 560, 545, 455, .16], [7.2, 560, 545, 455, .16], [7.9, 960, 668, 330, .10], [10.6, 960, 655, 372, .10], [10.98, 960, 655, 374, .10], [11, 1370, 560, 1090, .02], [12.5, 1330, 580, 980, .04], [13.4, 1375, 515, 372, .22], [15, 1375, 515, 382, .22]];
  const cam = (t) => { let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[i + 1], u = cl((t - a[0]) / (b[0] - a[0])), e = b[0] - a[0] > 1.45 ? u : u * u * (3 - 2 * u), m = a.map((v, j) => mix(v, b[j], e)); return { x: m[1], y: m[2], r: m[3], pitch: m[4] }; };
  function words(g, t, a, b, lines, x, y, size, color) { if (t < a || t >= b) return; g.font = `${size}px "Dela Gothic One"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = color; lines.forEach(([w, d], i) => { const u = cl((t - a - d) / .25), o = cl((b - t) / .17); if (u <= 0) return; g.save(); g.beginPath(); g.rect(0, y + i * size * 1.03 - size * .95, W, size * 1.25); g.clip(); g.globalAlpha = o; g.fillText(w, x, y + i * size * 1.03 + (1 - u) ** 3 * size * 1.1); g.restore(); }); }
  function draw(g, t) {
    const R = S.ROOM, f12 = Math.floor(t * 12 + 1e-4);
    let turn, smear = 0; if (t < T.stop) turn = f12 / 12; else if (t < T.drain) { const u = (t - T.stop) / .5; turn = 3 + .5 * (u - u * u / 2); smear = .10 * (1 - u); } else if (t < T.shut) turn = 3.25 + (t - T.drain) * .07; else if (t < T.open) turn = 3.5125; else turn = Math.floor((t - T.open) * 12 + 1e-4) / 12;
    const q = cl((t - T.shut - .25) / (T.top - T.shut - .25)), hot = t >= T.shut && t < T.open, heat = hot ? 20 + 1260 * Math.pow(q, .8) : 20, drain = soft(T.drain, T.drain + .55, t), open = t >= T.open;
    const blue = open ? 1 : t < T.drain ? 1 : t < T.shut ? 1 - drain : soft(1100, 1275, heat), coat = open || t < T.drain ? 1 : t < T.pour ? 1 - drain : soft(T.pour + .05, T.pour + 1.15, t), paint = t < T.drain + .3 || t > T.pour - .05 || open ? 1 : t < T.brush ? 1 - soft(T.drain + .3, T.brush, t) : soft(T.brush, T.pour - .1, t), light = hot ? mix(1, .04, soft(T.shut, T.shut + .5, t)) : 1;
    let bg = open || t < T.drain ? R.cobalt : t < T.pour ? S.mixc(R.cobalt, R.work, drain) : t < T.shut ? S.mixc(R.work, R.flour, soft(T.pour - .1, T.pour + .6, t)) : S.mixc(R.flour, S.kiln(heat), soft(T.shut, T.shut + .35, t));
    const c = cam(t), glow = S.mixc(bg, hot ? [255, 226, 160] : [255, 255, 255], hot ? .2 : S.lum(bg) > .4 ? .3 : .11), k = g.createRadialGradient(c.x, c.y - c.r * .1, 0, c.x, c.y, 1050); k.addColorStop(0, S.rgb(glow)); k.addColorStop(1, S.rgb(bg)); g.fillStyle = k; g.fillRect(0, 0, W, H);
    const text = 1.05 / (S.lum(bg) + .05) >= (S.lum(bg) + .05) / .0545 ? '#fff' : '#0a0e1f';
    if (hot && t > T.shut + .25) { g.save(); g.font = '470px "Dela Gothic One"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = text; g.globalAlpha = soft(T.shut + .25, T.shut + .5, t); g.fillText(Math.round(heat) + '°', W / 2 + 24, 490); g.restore(); }
    pot.draw({ ...c, turn: turn % 1, smear, paint, coat, blue, heat, light, crack: 0, room: S.unit(bg), wheel: 1 }, W, H); g.drawImage(cv, 0, 0);
    words(g, t, .5, T.stop + .25, [['This pot', 0], ['is a film.', .5]], 96, 520, 116, '#fff'); words(g, t, 4.1, T.pour, [['It doesn’t', 0], ['go on blue.', .25]], 96, 520, 86, '#0a0e1f'); words(g, t, 6.1, T.shut + .1, [['Then we', 0], ['bury it.', .25]], 1130, 520, 118, '#0a0e1f');
    words(g, t, 13.25, 99, [['Twelve', 0], ['Eighty', .25]], 96, 520, 170, '#fff'); words(g, t, 13.85, 99, [['Pots that are films.', 0]], 102, 800, 54, '#fff');
  }
  root.film = { w: W, h: H, fps: FPS, seconds: SECONDS, draw, fonts: ['100px "Dela Gothic One"'] };
})(typeof window === 'undefined' ? globalThis : window);
