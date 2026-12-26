// The trailer, drawn by the page's own engine.   node ../../../motion/motion-graphics-film/kit/render.cjs film <frames> --sub 1
(function (root) {
  const W = 1920, H = 1080, FPS = 24, SECONDS = 15;
  // moments the sound shares: stop, drain, pour, close the door, top heat, open the door, last picture
  const T = { stop: 3, drain: 3.5, brush: 4.25, pour: 5.75, shut: 7.25, top: 10.6, open: 11, wide: 12.5, end: 15 };
  root.KILN_FILM = { T, SECONDS };
  if (typeof document === 'undefined') return;
  const S = root.Scene, { cl, soft, mix } = S, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const pot = root.Pot.create(cv); pot.paint('river', root.Paint.river);
  const CAM = [[0, 960, 800, 730, .08], [3, 960, 770, 690, .09], [3.9, 960, 1010, 960, .06], [5.6, 960, 1030, 1000, .06], [6.4, 960, 640, 455, .14], [7.2, 960, 640, 455, .14], [7.9, 960, 800, 300, .10], [10.6, 960, 800, 330, .10], [10.98, 960, 800, 332, .10], [11, 960, 1010, 960, .03], [12.5, 960, 900, 860, .05], [13.3, 960, 548, 400, .14], [15, 960, 548, 408, .14]];
  const cam = (t) => { let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[i + 1], u = cl((t - a[0]) / (b[0] - a[0])), e = b[0] - a[0] > 1.45 ? u : u * u * (3 - 2 * u), m = a.map((v, j) => mix(v, b[j], e)); return { x: m[1], y: m[2], r: m[3], pitch: m[4] }; };
  // the words are painted on the pot, so they are wiped, buried and fired with it
  const SAY = [[0, S.WORDS[0]], [T.drain + .5, S.WORDS[2]], [T.shut + .3, S.WORDS[5]], [T.wide + .25, ['Twelve', 'Eighty']]]; let said = -1;
  function draw(g, t) {
    const R = S.ROOM, f12 = Math.floor(t * 12 + 1e-4);
    let turn, smear = 0; if (t < T.stop) turn = f12 / 12; else if (t < T.drain) { const u = (t - T.stop) / .5; turn = 3 + .5 * (u - u * u / 2); smear = .10 * (1 - u); } else if (t < T.shut) turn = 3.25 + (t - T.drain) * .012; else if (t < T.open) turn = 3.295; else turn = Math.floor((t - T.open) * 12 + 1e-4) / 12;
    const q = cl((t - T.shut - .25) / (T.top - T.shut - .25)), hot = t >= T.shut && t < T.open, heat = hot ? 20 + 1260 * Math.pow(q, .8) : 20, drain = soft(T.drain, T.drain + .55, t), open = t >= T.open;
    const blue = open ? 1 : t < T.drain ? 1 : t < T.shut ? 1 - drain : soft(1100, 1275, heat), coat = open || t < T.drain ? 1 : t < T.pour ? 1 - drain : soft(T.pour + .05, T.pour + 1.15, t), paint = t < T.drain + .3 || t > T.pour - .05 || open ? 1 : t < T.brush ? 1 - soft(T.drain + .3, T.brush, t) : soft(T.brush, T.pour - .1, t), light = hot ? mix(1, .04, soft(T.shut, T.shut + .5, t)) : 1;
    let bg = open || t < T.drain ? R.cobalt : t < T.pour ? S.mixc(R.cobalt, R.work, drain) : t < T.shut ? S.mixc(R.work, R.flour, soft(T.pour - .1, T.pour + .6, t)) : S.mixc(R.flour, S.kiln(heat), soft(T.shut, T.shut + .35, t));
    const c = cam(t), glow = S.mixc(bg, hot ? [255, 226, 160] : [255, 255, 255], hot ? .2 : S.lum(bg) > .4 ? .3 : .11), k = g.createRadialGradient(c.x, c.y - c.r * .1, 0, c.x, c.y, 1050); k.addColorStop(0, S.rgb(glow)); k.addColorStop(1, S.rgb(bg)); g.fillStyle = k; g.fillRect(0, 0, W, H);
    const text = 1.05 / (S.lum(bg) + .05) >= (S.lum(bg) + .05) / .0545 ? '#fff' : '#0a0e1f';
    if (hot && t > T.shut + .25) { g.save(); g.font = '520px Fondamento'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = text; g.globalAlpha = soft(T.shut + .25, T.shut + .5, t); const n = String(Math.round(heat)), wide = g.measureText(n).width; g.textAlign = 'left'; g.fillText(n, W / 2 - wide / 2 - 50, 415); g.font = '215px Fondamento'; g.fillText('o', W / 2 + wide / 2 - 34, 200); g.restore(); }
    let n = 0; while (n < SAY.length - 1 && SAY[n + 1][0] <= t) n++; if (n !== said) { pot.words(SAY[n][1]); said = n; }
    const word = n === 0 ? 1 - drain : n === 1 ? soft(T.brush - .15, T.pour - .35, t) : n === 3 ? soft(T.wide + .25, T.wide + 1, t) : t > T.wide ? 1 - soft(T.wide, T.wide + .22, t) : 1, wordAt = n === 1 ? -(t - 4.9) * .012 : 0;
    pot.draw({ word, wordAt,  ...c, turn: turn % 1, smear, paint, coat, blue, heat, light, crack: 0, room: S.unit(bg), wheel: 1 }, W, H); g.drawImage(cv, 0, 0);
    g.font = '104px Fondamento'; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; for (const [w, x, side, d] of [['Pots that', 490, 'right', 13.7], ['are films.', 1430, 'left', 14.0]]) { const u = cl((t - d) / .3); if (u <= 0) continue; g.textAlign = side; g.globalAlpha = u; g.fillText(w, x, 590); g.globalAlpha = 1; }
  }
  root.film = { w: W, h: H, fps: FPS, seconds: SECONDS, draw, fonts: ['100px Fondamento'] };
})(typeof window === 'undefined' ? globalThis : window);
