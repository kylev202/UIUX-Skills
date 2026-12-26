(() => {
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], S = window.Scene, { cl, soft, mix } = S, doc = document.documentElement;
  const canvas = $('#pot'), secs = $$('main > section'), pins = secs.map((s) => s.querySelector('.words')), slots = $$('[data-slot]'), N = Paint.N;
  let pot = null; try { pot = Pot.create(canvas, { tex: Math.min(innerWidth, innerHeight) < 600 ? 2048 : 4096 }); } catch (e) { console.warn(e); }
  if (!pot) doc.classList.add('plain'); else pot.paint('river', Paint.river);

  /* ---------- state the visitor can change ---------- */
  const calm = PageFilm.calm; let spinning = !calm.matches, rpm = 104, wantRpm = 104, byEye = false, wordsOn = -1, sway = 0, how = 'hop', mark = [], shape = 0, form = [1, 0, 0], choice = 'river', wantOwn = 0, own = 0, kilnAt = null, fired = false, dirty = true, inkForm = 1;
  const KILN_TIME = 8.4;

  /* ---------- sound ---------- */
  const K = window.KilnSound; let ac = null, bus, loud = false, hum, rumble, rumbleGain, buf = {};
  const sample = (key, make) => buf[key] ??= (() => { const d = make(), b = ac.createBuffer(1, d.length, K.R); b.copyToChannel(d, 0); return b; })();
  const hit = (b, gain = .5, pan = 0, rate = 1) => { if (!loud) return; const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; p.pan.value = pan; s.connect(g).connect(p).connect(bus); s.start(); };
  function sound(on) { loud = on; if (on && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = ac.createDynamicsCompressor(); const out = ac.createGain(); out.gain.value = .8; bus.connect(out).connect(ac.destination); rumble = ac.createBufferSource(); rumble.buffer = sample('roar', K.roar); rumble.loop = true; rumbleGain = ac.createGain(); rumbleGain.gain.value = 0; rumble.connect(rumbleGain).connect(bus); rumble.start(); }
    if (ac) on ? ac.resume() : ac.suspend(); $('#sound').setAttribute('aria-pressed', on); stage?.wake(); }
  $('#sound').onclick = () => sound(!loud);

  /* ---------- the picture ---------- */
  let turn = 0, tickAt = 0, step = 0, last = 0, spun = 0, was = {}, cracked = 0, laidWas = 0, stage = null;
  const follow = PageFilm.follow(), glide = PageFilm.glide; let drawn = '', shown = [], painted = 0;
  const FIT = [[2.7, 2.95, .06], [2.95, 1.75, -.05], [2.75, 2.2, .03]];       // width, height and middle of each shape, in units
  const slotPose = (i, f) => { const b = slots[i].getBoundingClientRect(), k = [0, 1, 2].map((j) => FIT.reduce((a, v, n) => a + v[j] * f[n], 0)), r = Math.min(b.width / k[0], b.height / k[1]); return { x: b.left + b.width / 2, y: b.top + b.height * .46 + k[2] * r, r, pitch: mix(.2, .3, f[1]) }; };

  function frame(_, v) {
    const now = v.t, gap = Math.min(.4, now - last || 0), dt = Math.min(.05, gap); last = now; const behind = follow(now, v.still), { level, open, through: q } = PageFilm.sections(secs, v.still, behind), at = Math.min(level, secs.length - 1), i = Math.floor(at), f = at - i;
    doc.classList.toggle('late', at > 5.55); $('.feet').classList.toggle('low', $('footer').getBoundingClientRect().top < innerHeight - 60);
    pins.forEach((w, n) => { const o = open[n].toFixed(3); if (w && shown[n] !== o) w.style.setProperty('--open', shown[n] = o); });
    // the visitor's own firing
    let mine = null; if (kilnAt !== null) { const u = (now - kilnAt) / KILN_TIME; if (u >= 1 || v.still) { kilnAt = null; fired = true; done(); } else mine = cl(u); }
    const near = (n) => cl(1 - Math.abs(at - n)), late = at > 5.5;
    // making of the pot, scene by scene
    let paint = 1, coat = 1, blue = 1, heat = 20, light = 1, crack = 0, bg, room;
    if (!late) {
      paint = at < 1.45 ? 1 : at < 2 ? 0 : i === 2 && f === 0 ? soft(.02, .86, q[2]) : at < 3 ? Math.max(soft(.02, .86, q[2]), f) : 1;
      coat = at < 1.45 ? 1 : at < 3 ? 0 : i === 3 && f === 0 ? soft(.02, .72, q[3]) : 1;
      blue = at < 1.45 || at >= 5 ? 1 : 0;
      if (at >= 1 && at < 1.45) { blue = 1 - soft(1.12, 1.42, at); }                                   // rewind: the blue drains away
      if (at >= 1.2 && at < 2) { coat = blue; paint = at < 1.45 ? 1 : 1 - soft(1.45, 1.85, at); }
      const dusk = f > 0 ? mix(.16, 1, glide(f, .3)) : .16 * soft(.72, 1, q[3]); if (at >= 3 && at < 4) light = 1 - dusk * .96; if (at >= 4) { const F = S.fire(at < 5 && f === 0 ? .06 + q[4] * .94 : f > 0 && i === 4 ? 1 : 0); if (i === 4) { heat = F.heat; blue = F.blue; light = Math.min(F.light, .04); } if (i === 4 && f > 0) { const C = S.cool(f); heat = C.heat; light = C.light; blue = 1; } }
      crack = i === 5 ? .06 + .62 * soft(.1, .8, q[5]) : 0;
      const C = S.ROOM, k = (t) => S.kiln(t); bg = at < 1 ? C.cobalt : at < 2 ? S.mixc(C.cobalt, C.work, glide(f, .3)) : at < 3 ? S.mixc(C.work, C.flour, glide(f, .3)) : at < 4 ? S.mixc(C.flour, k(20), dusk) : at < 5 ? (f === 0 ? k(heat) : S.mixc(k(heat), C.deep, glide(f, .3))) : C.deep;
    }
    // the headline: written, wiped, buried and fired along with everything else
    let word = 0, which = -1; if (!late) { which = at < 1 ? 0 : at < 2.5 ? 2 : i === 4 || at >= 4 ? 5 : at < 4 ? 3 : 5; word = at < 1 ? 1 - soft(.12, .5, f) : at < 1.6 ? 0 : i === 2 && f === 0 ? soft(.02, .5, q[2]) : at < 2 ? 0 : at < 2.5 ? 1 - soft(.05, .42, f) : at < 3 ? soft(.55, .97, f) : 1; }
    else { which = 5; word = 1 - soft(5.5, 5.9, at); }
    if (which === 5 && i === 3) which = 3; if (pot && which !== wordsOn && which >= 0 && fontIn) { pot.words(S.WORDS[which]); wordsOn = which; }
    if (late) { bg = S.mixc(S.ROOM.deep, S.ROOM.glaze, glide(at - 6, .3)); crack = .1; if (!wantOwn) { crack = 0; } }
    // the last two scenes show either painting
    const showMine = at > 5.4 && (at < 6.5 ? true : choice === 'mine'); wantOwn = showMine ? 1 : 0; own = v.still ? wantOwn : own + (wantOwn - own) * Math.min(1, dt * 9); if (Math.abs(own - wantOwn) < .01) own = wantOwn;
    if (late && wantOwn) { if (mine !== null) { coat = soft(0, .15, mine); const F = mine < .62 ? S.fire(cl((mine - .15) / .46)) : S.cool((mine - .62) / .38); heat = mine < .15 ? 20 : F.heat; blue = mine < .15 ? 0 : F.blue; light = mine < .15 ? 1 : F.light; const hot = S.kiln(heat); bg = mine < .15 ? bg : mine < .62 ? S.mixc(bg, hot, soft(.15, .22, mine)) : S.mixc(hot, bg, soft(.8, .97, mine)); } else if (!fired) { coat = blue = 0; } }
    // shape
    const wantForm = late ? [0, 1, 2].map((n) => +(n === (at > 6.4 ? shape : 0))) : [1, 0, 0]; let moving = false; form = form.map((x, n) => { const d = wantForm[n] - x; if (Math.abs(d) > .002) moving = true; return v.still || Math.abs(d) <= .002 ? wantForm[n] : x + d * Math.min(1, dt * 7); });
    // place
    const W = v.w, H = v.h, squat = W < 520 && H < 720 ? .72 : 1, place = (n) => n === 4 && squat < 1 ? { ...S.pose(n, W, H), y: H * .40 } : n === 1 && squat < 1 ? { ...S.pose(n, W, H), r: S.pose(n, W, H).r * squat, y: H * .205 } : n < 6 ? S.pose(n, W, H) : slotPose(n - 6, form), P = i + 1 < secs.length && f > 0 ? S.between(place(i), place(i + 1), glide(f)) : place(i);
    if (!v.still && i <= 5) { const near = f > 0 ? mix(1, 0, glide(f)) : q[i]; P.r *= 1 + .05 * near; }      // never quite still: a slow push in while there's something to read
    // the wheel: in some scenes it turns freely, in others the camera catches one drawing at a time
    let smear = 0; rpm += (wantRpm - rpm) * Math.min(1, gap * 5); if (Math.abs(wantRpm - rpm) < .05) rpm = wantRpm;
    const camera = near(1) > .5 ? 24 : 12, go = spinning && kilnAt === null; const free = at > 1.5 && at < 4, dark = at >= 3.99 && at < 5.02, resting = i === 5 && f === 0 && q[5] < .12;
    if (go && !dark && !resting) {
      if (free) { const to = .028 * Math.sin(now * .42); turn += (to - sway) * Math.min(1, dt * 3); sway += (to - sway) * Math.min(1, dt * 3); } else if (near(1) > .5 && byEye) { turn += rpm / 60 * dt; smear = .20 * rpm / 120; }
      else { if (now - tickAt > .3) tickAt = now; while (now >= tickAt) { tickAt += 1 / camera; const each = near(1) > .5 ? rpm / 60 / 24 : 1 / N; turn += each; step++; if (loud && (camera === 12 || step % 2 === 0)) { const n = K.TUNE[(camera === 12 ? step : step / 2) % 12]; hit(sample('tick', K.tick), .16, (step % 2 - .5) * .3); if (n) hit(sample('c' + n, () => K.chime(n)), .13 * (at < 5 ? 1 : 1.3), Math.sin(step) * .4); } } }
    }
    if (!free) sway = 0;
    // sounds that follow the picture
    if (loud) { rumbleGain.gain.setTargetAtTime(cl((heat - 60) / 900) * .75, ac.currentTime, .08); if (paint > laidWas + .07 && at > 1.9 && at < 3) { hit(sample('brush', () => K.brush(.7)), .8, .3, .85 + Math.random() * .4); laidWas = paint; } if (paint < laidWas) laidWas = paint; if (coat > .02 && was.coat <= .02 && at > 2.5 && at < 4) hit(sample('pour', () => K.brush(2.6, .12)), 1.3, -.2); const c = Math.floor(crack * 34); if (i === 5 && c > cracked) hit(sample('p' + c % 9, () => K.ping(c * 5)), .16, Math.sin(c * 2.3) * .7); cracked = c; if (blue === 1 && heat < 700 && was.heat >= 700) hit(sample('bloom', K.bloom), .5); }
    was = { coat, heat };
    // room colour, words, temperature
    const L = S.lum(bg), white = 1.05 / (L + .05), ink = (L + .05) / .0545, text = white >= ink ? '#ffffff' : '#0a0e1f', glow = heat > 200 && light < .9 ? S.mixc(bg, [255, 226, 160], .22) : S.mixc(bg, [255, 255, 255], L > .4 ? .3 : .10), st = { setProperty: (n, x) => { if (set[n] !== x) doc.style.setProperty(n, set[n] = x); } };
    st.setProperty('--room', S.rgb(bg)); st.setProperty('--cut', at < 5 ? 1 : 1 - soft(5, 5.5, at)); st.setProperty('--glow', S.rgb(white >= ink && 1.05 / (S.lum(glow) + .05) < 4.6 ? bg : glow)); st.setProperty('--text', text); st.setProperty('--px', P.x.toFixed(0) + 'px'); st.setProperty('--py', (P.y - P.r * .1).toFixed(0) + 'px');
    const deg = $('#degrees'), show = mine !== null ? soft(.15, .2, mine) * (1 - soft(.62, .72, mine)) : i === 4 ? (f === 0 ? soft(0, .05, q[4]) : 1 - soft(.15, .5, f)) : 0; deg.parentNode.style.opacity = show; if (show) deg.textContent = Math.round(heat);
    if (i === 4 || at < 4) { const n = heat < 560 ? 0 : heat < 860 ? 1 : heat < 1255 ? 2 : 3; if (n !== was2) { $$('#stages li').forEach((li, j) => li.classList.toggle('on', j === n)); was2 = n; } }
    if (pot) { if (dirty) { const m = mark; pot.paint('mine', (c, a) => Paint.own(c, a, m, how), form); dirty = false; painted++; }
      if (i === 4 || i === 3) cones(heat);
      const look = { ...P, form, turn: turn % 1, smear, paint, coat, blue, heat, light, own, word: fontIn ? word : 0, wordAt: -sway, crack: crack * +(own < .5), room: S.unit(bg), wheel: 1 }, key = JSON.stringify([look, W, H, v.scale, v.size, wordsOn, painted]); if (key !== drawn) { drawn = key; pot.draw(look, W, H); } }      // the wheel steps 12 times a second, so most frames need no drawing
    return behind !== 0 || !v.still && (go && !dark || kilnAt !== null || moving || own !== wantOwn || rpm !== wantRpm) || kilnAt !== null || (v.still && moving);
  }
  let was2 = -1, set = {}, fontIn = false; (document.fonts?.load('60px Fondamento') || Promise.resolve()).then(() => { fontIn = true; drawTile(); dabs(); wake(); });
  // three cones made to slump at 1,230, 1,255 and 1,280 degrees
  const conePaths = $$('.cones path:not(.clay)'); let coneHeat = -1;
  function cones(heat) { const h = Math.round(heat); if (h === coneHeat) return; coneHeat = h; conePaths.forEach((el, n) => { const b = soft(1000 + n * 110, 1130 + n * 75, h) * 1.95, x = 62 + n * 82, L = 96, m = 10, l = [], r = []; let px = x, py = 130, a = .1; for (let j = 0; j <= m; j++) { const w = 15 * (1 - j / m) + 2.5, c = Math.cos(a), s = Math.sin(a); l.push([px - c * w, py - s * w * .9]); r.push([px + c * w, py + s * w * .9]); a = .1 + b * Math.pow((j + 1) / m, 1.2); px += Math.sin(a) * L / m; py = Math.min(130, py - Math.cos(a) * L / m); } el.setAttribute('d', 'M' + [...l, ...r.reverse()].map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z'); }); }
  cones(20);
  // notes follow the pot's outline
  const line = Pot.profile([1, 0, 0]).o, hugs = $$('.words[data-side]');
  function hug() { const W = innerWidth, H = innerHeight, wide = W / H >= .95, feet = 76; hugs.forEach((el) => { const n = secs.indexOf(el.closest('section')), st = el.style; if (!wide) { st.cssText = `--open:${st.getPropertyValue('--open')}`; return; } const P = S.pose(n, W, H), left = el.dataset.side === 'left', gap = P.r * .13, edge = Math.max(20, W * .04), full = P.r * 1.02 + gap, room = left ? P.x - edge : W - edge - feet - P.x; st.left = (left ? Math.max(edge, P.x - Math.min(room, full + 560)) : P.x) + 'px'; st.width = Math.min(room, full + 560) + 'px'; st.setProperty('--wide', full + 'px');
    let top = P.y - +el.dataset.from * P.r; for (let k = 0; k < 4; k++) { st.height = 'auto'; const pts = []; for (let y = 0; y <= 1100; y += 12) { const u = (P.y - (top + y)) / P.r; let rad = 0; for (let j = 0; j < line.length - 1; j++) if ((line[j][1] - u) * (line[j + 1][1] - u) <= 0) rad = Math.max(rad, line[j][0]); if (u < -1.1) rad = Math.max(rad, u > -1.4 ? 1.32 : 0); const x = rad * P.r + (rad ? gap : 0); pts.push(`${(left ? full - x : x).toFixed(0)}px ${y}px`); } st.setProperty('--curve', `polygon(${left ? `${full}px 0,` : '0 0,'}${pts.join()},${left ? `${full}px 1100px` : '0 1100px'})`); st.top = top + 'px'; el.style.height = '1100px'; const end = Math.max(...[...el.children].filter((c) => !c.matches('.onpot')).map((c) => c.getBoundingClientRect().bottom)) - el.getBoundingClientRect().top; const over = top + end - (H - (left ? 24 : 96)); if (over <= 1) break; top -= over; } }); }
  if (pot) { hug(); document.fonts?.ready.then(hug); addEventListener('resize', hug); }
  if (pot) stage = PageFilm.stage(canvas, frame, { flat: false, maxPixels: 2.6e6 });
  const wake = () => stage?.wake(); addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);

  /* ---------- the wheel and its speed ---------- */
  const wheelBtn = $('#wheel'), setWheel = (on) => { spinning = on; wheelBtn.setAttribute('aria-pressed', on); wake(); }; wheelBtn.onclick = () => setWheel(!spinning); setWheel(spinning);
  const dabCv = $('#dabs'); function dabs() { const b = dabCv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!b.width) return; dabCv.width = b.width * k; dabCv.height = b.height * k; const g = dabCv.getContext('2d'), M = 21, at = (wantRpm - 90) / 60, pad = 23; g.scale(k, k); g.fillStyle = getComputedStyle(doc).getPropertyValue('--text') || '#fff'; const base = Math.min(b.height * .11, b.width / M * .4); for (let i = 0; i < M; i++) { const u = i / (M - 1), x = pad + u * (b.width - pad * 2), y = b.height * .14 + Math.sqrt(1 - ((u * 2 - 1) * .985) ** 2) * b.height * .66, near = cl(1 - Math.abs(u - at) * 8), s = base * (.55 + 1.9 * near ** 1.5); g.save(); g.translate(x, y); g.rotate(-(u - .5) * 1.5); g.beginPath(); g.moveTo(0, -s * 1.7); g.bezierCurveTo(s * 1.1, -s * .5, s * .9, s, 0, s * 1.1); g.bezierCurveTo(-s * .9, s, -s * .8, -s * .4, 0, -s * 1.7); g.globalAlpha = u <= at + .01 ? 1 : .5; g.fill(); g.restore(); } }
  addEventListener('resize', dabs);
  const rpmIn = $('#rpm'), say = () => { dabs(); const d = wantRpm - 120; $('#rpmOut').textContent = wantRpm; $('#rpmSays').textContent = byEye ? 'By eye it’s only a blur, at any speed.' : !d ? 'That’s it. Every picture catches the next fish in the same place, so it swims.' : d < 0 ? 'Too slow. The next fish isn’t quite there yet, so they all slide to the right.' : 'Too fast. Each fish overshoots, so they all slide to the left.'; };
  rpmIn.oninput = () => { wantRpm = +rpmIn.value; say(); wake(); };
  $('#find').onclick = () => { byEye = false; $('#eye').setAttribute('aria-pressed', false); wantRpm = 120; rpmIn.value = 120; setWheel(true); say(); };
  $('#eye').onclick = (e) => { byEye = !byEye; e.currentTarget.setAttribute('aria-pressed', byEye); say(); wake(); }; say();

  /* ---------- the tile ---------- */
  const tile = $('#tile'), tg = tile.getContext('2d'); let live = null;
  const drawTile = () => { const w = tile.width; tg.clearRect(0, 0, w, w); tg.fillStyle = tg.strokeStyle = '#2b2826'; tg.lineCap = tg.lineJoin = 'round'; for (const s of mark) { tg.lineWidth = w * .07; tg.beginPath(); s.forEach(([x, y], i) => i ? tg.lineTo((x + .5) * w, (y + .5) * w) : tg.moveTo((x + .5) * w, (y + .5) * w)); if (s.length < 2) { tg.beginPath(); tg.arc((s[0][0] + .5) * w, (s[0][1] + .5) * w, w * .05, 0, 7); tg.fill(); } else tg.stroke(); }
    if (!mark.length) { tg.globalAlpha = .8; tg.font = `${w * .1}px Fondamento, cursive`; tg.textAlign = 'center'; tg.fillText('Draw here', w / 2, w / 2); tg.globalAlpha = 1; } };
  const changed = (msg = '') => { Paint.small(dish[1], 'mark', mark); busy(false); fired = false; kilnAt = null; dirty = true; drawTile(); $('#fireIt').textContent = 'Fire it'; $('#fireSays').textContent = msg; wake(); };
  const pos = (e) => { const r = tile.getBoundingClientRect(); return [cl((e.clientX - r.left) / r.width) - .5, cl((e.clientY - r.top) / r.height) - .5]; };
  tile.onpointerdown = (e) => { if (e.button) return; tile.setPointerCapture(e.pointerId); if (mark.length > 11) mark.shift(); live = [pos(e)]; mark = [...mark, live]; changed(); };
  tile.onpointermove = (e) => { if (!live) return; for (const c of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = pos(c), l = live[live.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .028 && live.length < 90) live.push(p); } drawTile(); };
  tile.onpointerup = tile.onpointercancel = () => { if (live) { live = null; changed(); } };
  $('#undo').onclick = () => { mark = mark.slice(0, -1); changed(); }; $('#wipe').onclick = () => { mark = []; changed(); };
  $$('[data-mark]').forEach((b) => b.onclick = () => { mark = Paint.MARKS[b.dataset.mark].map((s) => [...s]); changed(); });
  $$('[name=how]').forEach((r) => r.onchange = () => { how = r.value; const keep = fired; changed(); fired = keep; });
  drawTile();
  // little pictures: shards, the two paintings, and the shelf with every pot at its true size
  $$('[data-mark]').forEach((b) => Paint.small(b.querySelector('canvas'), 'mark', Paint.MARKS[b.dataset.mark])); const dish = $$('[name=paint]').map((r) => r.parentNode.querySelector('canvas')); Paint.small(dish[0], 'fish');
  $$('.shelf svg').forEach((el, n) => { const k = [2, 1, 0][n], o = Pot.profile([0, 1, 2].map((j) => +(j === k))).o, tall = [34, 0, 9][k], ys = o.map((p) => p[1]), h0 = Math.max(...ys) - Math.min(...ys), w0 = Math.max(...o.map((p) => p[0])) * 2, cm = k === 1 ? 24 / w0 : tall / h0, X = (p) => p[0] * cm, Y = (p) => (Math.max(...ys) - p[1]) * cm, w = w0 * cm, h = h0 * cm, d = 'M' + [...o.map((p) => [w / 2 - X(p), Y(p)]), ...[...o].reverse().map((p) => [w / 2 + X(p), Y(p)])].map((p) => p.map((v) => v.toFixed(2)).join(' ')).join('L') + 'Z', wide = (y) => o.reduce((a, p) => Math.abs(Y(p) - y) < Math.abs(a[1] - y) ? [X(p), Y(p)] : a, [0, 99])[0], band = (t, s) => { const y = h * t, r = wide(y); return `<path d="M${w / 2 - r} ${y}q${r} ${r * .2} ${r * 2} 0" fill="none" stroke="currentColor" stroke-width="${s}"/>`; };
    el.setAttribute('viewBox', `0 0 ${w} ${h}`); el.style.width = `calc(${w} * var(--cm))`; el.innerHTML = `<path d="${d}" fill="#f3f6fb" stroke="currentColor" stroke-width=".35"/>${band(.06, .5)}${band(.2, .35)}${band(.86, .4)}${band(.92, .9)}${[-.62, -.2, .24, .64].map((u, j) => { const y = h * .55, r = wide(y), s = Math.sqrt(1 - u * u) * h * .16; return `<path d="M${w / 2 + u * r - s * .5} ${y + s}q${s * .1} ${-s * 2.2} ${s} ${-s * 1.3}q${-s * .7} ${s * .2} ${-s} ${s * 1.3}z" fill="currentColor"/>`; }).join('')}`; });

  const name = () => ({ hop: 'hops', swim: 'swims', spin: 'spins', grow: 'grows and shrinks' })[how];
  function busy(on) { $('#yours').classList.toggle('firing', on); $('.make').querySelectorAll('button,input').forEach((b) => b.disabled = on); }
  function done() { busy(false); $('#fireSays').textContent = `Out of the kiln. Your mark went on dull, came out blue, and it ${name()}.`; $('#fireIt').textContent = 'Fire it again'; $('[name=paint][value=mine]').checked = true; choice = 'mine'; }
  $('#fireIt').onclick = () => { if (!mark.length) { $('#fireSays').textContent = 'The clay is still bare. Draw something, or start from the bird.'; tile.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); return; } if (kilnAt !== null) return; slots[0].scrollIntoView({ block: innerWidth < innerHeight ? 'start' : 'center', behavior: calm.matches ? 'auto' : 'smooth' }); $('#fireSays').textContent = 'White coat on. Door closed. It takes a day; here it takes eight seconds.'; busy(true); fired = false; last = performance.now() / 1000; kilnAt = last; if (!pot) { kilnAt = null; done(); } wake(); };

  /* ---------- the order ---------- */
  const pick = () => { const s = $('[name=shape]:checked'); shape = +s.value; $('#buy').textContent = `Order the ${s.dataset.name}, $${s.dataset.price}`; $('#buySays').textContent = ''; wake(); };
  $$('[name=shape]').forEach((r) => r.onchange = pick); $$('[name=paint]').forEach((r) => r.onchange = () => { choice = r.value; $('#buySays').textContent = choice === 'mine' && !mark.length ? 'You haven’t drawn a mark yet, so the pot is bare. Go up and draw one.' : ''; wake(); }); pick();
  $('#form').onsubmit = (e) => { e.preventDefault(); const s = $('[name=shape]:checked').dataset.name; $('#buySays').textContent = `This pottery is made up, so nothing was ordered and nothing was charged. If it were real, a ${s} with ${choice === 'mine' && mark.length ? `your mark, the one that ${name()},` : 'the twelve fish'} would be in the next firing.`; };
  window.kiln = { get turn() { return turn; }, get loud() { return loud; }, get fired() { return fired; } };
})();
