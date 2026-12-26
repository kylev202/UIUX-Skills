/* Rung, the film. 15 s, 60 fps. Same strings.js as the page; every pluck here is a note in SCORE, which film/sound.mjs reads too.
   Render: node motion/motion-graphics-film/kit/render.cjs templates/website-library/14-rung/film <out>   (index.html isn't needed) */
(function (root) {
  const E = (t, a, b) => { const u = Math.min(1, Math.max(0, (t - a) / (b - a))); return u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; };
  // [second, group, string, sound options, x along the string, loudness]
  const SCORE = [[1, 0, 0, { m: 50 }, .3, 1], [1.75, 0, 0, { m: 62, to: 3 }, .7, 1], [2.5, 0, 0, { m: 50 }, .5, 1],
    [4, 1, 1, { d: .3 }, .25, 1], [4.25, 1, 0, { d: .3 }, .75, 1], [4.5, 1, 1, { m: 67, d: .2 }, .3, .9], [4.75, 1, 0, { m: 72, d: .4 }, .7, 1],
    [6, 2, 3, {}, .2, 1], [6.25, 2, 2, {}, .3, 1], [6.5, 2, 1, {}, .6, 1], [6.75, 2, 0, {}, .75, 1], [7, 2, 3, { m: 38 }, .3, 1],
    ...Array.from({ length: 16 }, (_, i) => [8 + i * .0625, 3, i, {}, .12 + i * .05, .55 + i * .02]), [9.25, 3, 10, {}, .3, .8], [9.5, 3, 7, {}, .4, .8], [9.75, 3, 5, {}, .5, .9],
    [10.5, 2, 3, { d: 4 }, .2, 1.2], [10.5, 0, 0, { m: 50, d: 4 }, .5, 1.2], ...Array.from({ length: 23 }, (_, k) => [10.5 + k * .028, 'all', k, {}, .15 + k * .03, .5]),
    [12, 2, 3, {}, .3, .8], [12.5, 3, 12, {}, .3, .6], [12.75, 3, 10, {}, .4, .6], [13, 3, 7, {}, .5, .7], [13.5, 0, 0, { m: 50, d: 3 }, .5, 1], [13.5, 3, 5, { d: 2.5 }, .6, .7]];
  if (typeof window !== 'object') { root.RUNG_SCORE = SCORE; return; }
  const W = 1920, H = 1080, P = Rung.PLACE; let letters;
  const plucks = SCORE.map(([t, g, i, , x, v]) => ({ t, x, v: Math.min(1, v) * (t < 2.4 ? 1.5 : 1), id: g === 'all' ? P[i].id : `${g}:${i}` }));
  const level = (t) => 1 + E(t, 3.45, 4) + E(t, 5.35, 6) + E(t, 7.3, 8) + E(t, 9.95, 10.55);
  // words, when they open and close, and the string that carries them
  const WORDS = [['One string', 2.45, 3.5, 11, 120, 240], ['Two', 4, 5.4, 0, 960, 290], ['Four', 6, 7.35, 1, 120, 290], ['Sixteen', 8, 9.95, 7, 620, 240], ['Five nights. Twenty-three strings.', 11.75, 99, 20, 100, 66]];
  const type = (g, px) => { g.font = `800 ${px}px Anybody`; g.fontStretch = 'ultra-expanded'; g.letterSpacing = `${-px * .024}px`; };
  function draw(g, t) {
    letters ||= Rung.word(['RUNG'], { x: 60, y: 60, w: W - 120, h: 730 }, W, H, '640 300px Anybody');
    const thin = 1 - E(t, 2.35, 2.75), holds = WORDS.map(([s, a, b, n, x, most]) => { const o = E(t, a - .12, a + .34) * (1 - E(t, b - .3, b)), big = most > 100; type(g, 100); const one = g.measureText(s).width, px = Math.min(most, (W - 100 - x) / one * 100), w = one * px / 100; return { s, k: o, n, x: x - 60, w: w + 120, y: big ? 300 : 880, h: big ? 480 : 136, big, px }; }).filter((o) => o.k > 0);
    const scene = { w: W, h: H, t, level: level(t), holds, waves: plucks.filter((q) => t >= q.t && t - q.t < 2.6), on: Array(4).fill(1 - E(t, 10.8, 11.6)), slim: thin, word: t > 10.8 ? { at: letters, k: E(t, 10.9, 11.7) } : null };
    const f = Rung.solve(scene); Rung.draw(g, scene, f);
    for (const o of holds) { const y = f.ride(o), c = o.y + o.h / 2, [a, b] = f.edges(f.out[Math.min(f.out.length - 1, o.n)], o.x + o.w / 2); g.save(); g.beginPath(); g.rect(0, a + 6, W, Math.max(0, b - a - 12)); g.clip(); g.fillStyle = Rung.INK; g.textBaseline = 'middle'; type(g, o.px); g.fillText(o.s, o.x + 60, c + y + (o.big ? 6 : 2)); g.restore(); }
  }
  root.film = { w: W, h: H, fps: 60, seconds: 15, draw, sub: (t) => (t > 1 && t < 1.4) || (t > 9.9 && t < 10.7) ? 12 : 8, fonts: ['640 100px Anybody', '800 100px Anybody'] };
})(typeof window === 'object' ? window : globalThis);
