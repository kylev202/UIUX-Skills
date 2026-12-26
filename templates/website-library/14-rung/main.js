(async () => {
  const { stage, sections, follow, glide, soft, clamp } = PageFilm, S = RungSound, $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
  const secs = all('section'), words = secs.map((s) => s.querySelector('.words')), pick = $('#pick'), boxes = all('input[name=n]');
  // which of the strings at each level carries the words: [wide, narrow]
  const CARRY = [[19, 20], [11, 11], [0, 0], [1, 1], [7, 7], [11, 11]];
  const trail = follow(), even = (u) => glide(u, .3); let waves = [], queue = [], on = [1, 1, 1, 1], show = [...on], at = 0, letters = null, made = -1, now = 0, solved = null, scene = null, intro = null; const met = [];
  await Promise.race([document.fonts.load('640 100px Anybody'), new Promise((r) => setTimeout(r, 2500))]);

  /* ---- the picture reads the page, and the page follows the picture ---- */
  const film = stage($('#strings'), (g, v) => {
    const { w, h } = v, slim = w < 700, dt = Math.min(.05, Math.max(0, v.t - now)); now = v.t; intro ??= v.still ? -9 : v.t + .15;
    const behind = trail(v.t, v.still), { level, open } = sections(secs, v.still, behind); at = Math.round(level);
    if (made !== v.size) { made = v.size; const b = v.box(words[0], 0), tall = w / h < .8, top = tall ? 92 : 74; letters = Rung.word(tall ? ['RU', 'NG'] : ['RUNG'], { x: w * .03, y: top, w: w * .94, h: b.y - top - h * (tall && w < 700 ? .015 : .06) }, w, h, '640 300px Anybody'); }
    while (queue.length && queue[0].t <= v.t) { const q = queue.shift(); if (!v.still) touch(q.id, q.x, q.v, q.t); }
    for (let i = 1; i < 5; i++) { if (open[i] > .5 && !met[i]) { met[i] = 1; if (!v.still && !queue.length) queue.push(...(i === 1 ? [0] : i === 2 ? [1, 0] : i === 3 ? [3, 2, 0] : [12, 10, 5, 3]).map((n, k) => ({ t: v.t + .15 + k * .09, id: `${i - 1}:${n}`, x: .7, v: .8 }))); } else if (!open[i]) met[i] = 0; }   // a night opens with one quiet touch
    waves = waves.filter((q) => v.t - q.t < 2.6); let busy = behind !== 0 || waves.length || queue.length;
    show = show.map((s, i) => { const n = v.still ? on[i] : s + (on[i] - s) * (1 - Math.exp(-dt * 9)); if (Math.abs(n - on[i]) > .002) busy = 1; else return on[i]; return n; });
    const grown = v.still ? 1 : soft((v.t - intro) / 1.1); if (grown < 1) busy = 1;
    const holds = words.map((el, i) => { const b = v.box(el, 0), p = slim ? 18 : 40, py = slim ? 22 : i ? 34 : 18, n = CARRY[i][+slim]; return { i, x: b.x - p, y: b.y - py, w: b.w + p * 2, h: b.h + py * 2, k: open[i], n, bow: slim ? (i ? Math.min(64, b.y * .4) : 26) : 0 }; }).filter((o) => o.k > 0);
    scene = { w, h, t: v.t, level, even, holds, waves, on: show, word: level < 1 ? { at: letters, k: grown * (1 - soft(level * 2.2)) } : null };
    solved = Rung.solve(scene); Rung.draw(g, scene, solved);
    words.forEach((el, i) => { const o = holds.find((q) => q.i === i), k = o ? o.k : 0; if (!k && el.dataset.k === '0') return; el.dataset.k = k ? '1' : '0';
      if (o && k < 1) { const m = o.x + o.w / 2, [a, c] = solved.edges(solved.out[Math.min(solved.out.length - 1, o.n)], m), t = o.y + (slim ? 22 : 34); el.style.clipPath = `inset(${Math.max(0, a - t + 4)}px -40px ${Math.max(0, t + el.offsetHeight - c + 4)}px)`; } else el.style.clipPath = k ? 'none' : 'inset(50%)';
      el.style.transform = o && !v.still ? `translateY(${solved.ride(o).toFixed(2)}px)` : 'none'; });
    return busy;
  });
  addEventListener('scroll', film.wake, { passive: true });

  /* ---- touching a string ---- */
  const touch = (id, x, v = 1, t = performance.now() / 1000) => { waves = waves.filter((q) => q.id !== id || t - q.t > .5).slice(-40); waves.push({ id, x: clamp(x, .08, .92), t, v }); film.wake(); };
  const pitch = (id) => id.split(':').map(Number);
  function under(x, y) { return solved ? solved.out.find((b) => { const [a, c] = solved.edges(b, x); return y >= a && y <= c && b.b > b.a; }) : null; }
  let px = 0, py = null, last = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch' || !solved || film.view.still) return; const y0 = py, x0 = px; px = e.clientX; py = e.clientY; if (y0 === null || y0 === py) return; const s = performance.now(), v = clamp(Math.abs(py - y0) / Math.max(8, s - last) * .9, .3, 1); last = s;
    for (const b of solved.out) { const [a, c] = solved.edges(b, x0), m = (a + c) / 2; if ((m - y0) * (m - py) < 0 && b.b > b.a) { touch(b.id, px / film.view.w, v); ring(b.id, v * .6); } } }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.target.closest('button, label, a, input, footer')) return; const b = under(e.clientX, e.clientY); if (b) { touch(b.id, e.clientX / film.view.w, 1); ring(b.id, 1); } });

  /* ---- sound: made here, silent until asked ---- */
  let ac = null, out = null, loud = false; const kept = new Map(), playing = new Set(), knob = $('#sound');
  function boot() { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); const wet = ac.createConvolver(), wg = ac.createGain(), lim = ac.createDynamicsCompressor(), r = S.room(), b = ac.createBuffer(2, r[0].length, S.R); r.forEach((d, i) => b.copyToChannel(d, i)); wet.normalize = false; wet.buffer = b; wg.gain.value = .5; out.connect(lim); out.connect(wet).connect(wg).connect(lim); lim.connect(ac.destination); }
  function sing(g, i, o = {}, when = 0, vol = 1) { if (!loud || !ac) return; const key = JSON.stringify([g, i, o]); let b = kept.get(key); if (!b) { const d = S.note(g, i, o); b = ac.createBuffer(1, d.length, S.R); b.copyToChannel(d, 0); kept.set(key, b); } const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; v.gain.value = S.GAIN[g] * vol; s.connect(v).connect(out); s.start(ac.currentTime + when); playing.add(s); s.onended = () => playing.delete(s); }
  const ring = (id, v) => { const [g, i] = pitch(id); sing(g, i, g === 1 ? { d: .35 } : {}, 0, v); };
  const hush = () => { for (const s of playing) try { s.stop(); } catch {} playing.clear(); queue = []; };
  async function sound(want) { if (!ac) boot(); loud = want; if (want) await ac.resume(); else hush(); out.gain.setTargetAtTime(want ? .8 : 0, ac.currentTime, .03); knob.setAttribute('aria-pressed', want); knob.textContent = want ? 'Sound is on' : 'Sound is off'; }
  knob.addEventListener('click', async () => { await sound(!loud); if (loud) strum(); });
  document.addEventListener('visibilitychange', () => { if (ac && loud) document.hidden ? ac.suspend() : ac.resume(); });

  // A phrase: each note moves the string you hear, at the moment you hear it.
  function phrase(notes) { hush(); const t0 = performance.now() / 1000 + .12; for (const [t, g, i, o = {}, vol = 1] of notes) { sing(g, i, o.x ? (({ x, ...r }) => r)(o) : o, .12 + t, vol); queue.push({ t: t0 + t, id: `${g}:${i}`, x: o.x || .3, v: 1 }); } queue.sort((a, b) => a.t - b.t); film.wake(); }
  const strum = () => { const up = solved.out.filter((b) => b.b > 0 && b.a < film.view.h && b.b - b.a > .5 && (b.id.includes(':') && (at !== 5 || on[pitch(b.id)[0]] || pitch(b.id)[0] === 0 && !on.some(Boolean)))); phrase(up.map((b, k) => { const [g, i] = pitch(b.id); return [k * .045, g, i, g === 1 ? { d: .5 } : { x: .2 + k * .02 }, .7]; })); };
  all('[data-hear]').forEach((b) => b.addEventListener('click', async () => { await sound(true); const g = +b.dataset.hear; phrase(S.PHRASE[g].map(([t, i, o]) => [t, g, i, o])); }));

  /* ---- choosing nights ---- */
  const COUNT = [1, 2, 4, 16], total = () => on.reduce((n, v, i) => n + v * COUNT[i], 0), said = $('#said'), hear = $('#hear');
  const tell = () => { on = boxes.map((b) => +b.checked); const n = total(); hear.textContent = n ? `Hear ${n} string${n > 1 ? 's' : ''}` : 'Hear nothing'; hear.disabled = !n; said.textContent = ''; film.wake(); };
  boxes.forEach((b, g) => b.addEventListener('change', () => { tell(); if (b.checked) for (let i = 0; i < COUNT[g]; i++) { touch(`${g}:${i}`, .2, 1); if (i < 5) sing(g, i, g === 1 ? { d: .4 } : {}, i * .05, .7); } }));
  hear.addEventListener('click', async () => { await sound(true); strum(); });
  pick.addEventListener('submit', (e) => { e.preventDefault(); const n = on.filter(Boolean).length + 1; said.textContent = `Kept on this page only: ${n} night${n > 1 ? 's' : ''} with night five. This series is invented, so nothing was booked.`; film.wake(); });
  tell();

  // Tabbing to something in a closed string scrolls to where that string is open.
  addEventListener('focusin', (e) => { const s = e.target.closest?.('section'); if (!s) return; const i = secs.indexOf(s), r = s.getBoundingClientRect(), room = r.height - innerHeight, q = -r.top / room; if (q < .2 && i || q > .8 && i < secs.length - 1) scrollTo({ top: scrollY + r.top + room * (i === 5 ? .7 : .5), behavior: 'instant' }); });
  if (!film.view.still) { const t = performance.now() / 1000 + .5; for (let i = 0; i < 23; i++) { const p = Rung.PLACE[i]; queue.push({ t: t + i * .045, id: p.id, x: .2 + i * .02, v: .9 }); } film.wake(); }
  window.rung = { get state() { return { at, waves: waves.length, loud, playing: playing.size, scene, solved }; } };
  document.documentElement.classList.add('ready');
})();
