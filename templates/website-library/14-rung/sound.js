/* Every sound, worked out as numbers. The page plays them; film/sound.mjs writes the same ones to a file. No samples. */
(function (root) {
  const R = 44100, hz = (m) => 440 * 2 ** ((m - 69) / 12);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;
  // A plucked string (Karplus-Strong): a burst of noise going round a loop as long as the note. bend(t) shifts it in semitones.
  function pluck(m, { d = 2.4, bright = .5, bend, body = 1 } = {}) {
    const n = Math.floor(d * R), o = new Float32Array(n), P = hz(m), L = Math.ceil(R / P * 1.5) + 4, b = new Float32Array(L); let lp = 0, low = 0; seed = 7 + m * 131;
    const N = R / P; for (let i = 0; i < N; i++) { lp += (rnd() - lp) * bright; b[i] = lp; } let w = Math.ceil(N) % L, z = 0; const loss = .5 ** (1 / (P * d * .32));
    for (let i = 0; i < n; i++) { const len = N / 2 ** ((bend ? bend(i / R) : 0) / 12) - .5; let r = w - len; while (r < 0) r += L; const j = Math.floor(r), f = r - j, v = b[j] * (1 - f) + b[(j + 1) % L] * f; const y = (v + z) / 2 * loss; z = v; b[w] = y; w = (w + 1) % L; low += (y - low) * .08; o[i] = (y + low * .6 * body) * Math.min(1, (n - i) / (R * .08)); }
    return level(o);
  }
  // A bowed string: a bright wave with vibrato that opens and closes, and a little rosin noise.
  function bow(m, { d = 1, cut = 1800, from = 0 } = {}) {
    const n = Math.floor((d + .25) * R), o = new Float32Array(n); let ph = 0, a = 0, b = 0, c = 0; seed = 99 + m;
    for (let i = 0; i < n; i++) { const t = i / R, slide = from * Math.exp(-t / .045), vib = .22 * Math.min(1, t / .35) * Math.sin(2 * Math.PI * 5.4 * t); ph += hz(m + slide + vib) / R; ph -= Math.floor(ph); const x = 2 * ph - 1 + rnd() * .05, k = 1 - Math.exp(-2 * Math.PI * cut / R); a += (x - a) * k; b += (a - b) * k; c += (b - c) * .02; o[i] = (b - c * .7) * Math.min(1, t / .07) * Math.min(1, Math.max(0, (d + .25 - t) / .22)); }
    return level(o);
  }
  const level = (o) => { let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); for (let i = 0; i < o.length; i++) o[i] /= p || 1; return o; };
  function room(s = 1.7) { const n = Math.floor(s * R), c = [0, 1].map((k) => { const o = new Float32Array(n); let l = 0; seed = 31 + k * 77; for (let i = 0; i < n; i++) { l += (rnd() - l) * .34; o[i] = l * Math.exp(-i / R / .42); } let e = 0; for (const v of o) e += v * v; e = Math.sqrt(e); return o.map((v) => v / e); }); return c; }

  // One pitch for each of the 23 strings, highest at the top
  const TUNE = [[50], [69, 62], [57, 50, 43, 36], [86, 84, 81, 79, 77, 74, 72, 69, 67, 65, 62, 60, 57, 55, 53, 50]];
  const make = { 0: (m, o) => pluck(m, { d: 2.6, bright: .35, bend: o.to && ((t) => o.to * Math.min(1, Math.max(0, (t - .16) / .14)) + .18 * Math.sin(t * 36) * Math.min(1, t)), ...o }), 1: (m, o) => bow(m, { d: .6, cut: 2300, from: -1.2, ...o }), 2: (m, o) => o.bow ? bow(m, { d: 1.4, cut: 900, from: -.4, ...o }) : pluck(m, { d: 2.4, bright: .22, body: 1.6, ...o }), 3: (m, o) => pluck(m, { d: 1.9, bright: .72, ...o }) };
  const GAIN = [.5, .2, .55, .3];
  // The phrases: [second, string, extra]. m sets a pitch other than the open string; x is where along the string it's touched.
  const N1 = [[0, 0, { m: 62, x: .5 }], [.5, 0, { m: 65, to: 2, x: .33 }], [1.25, 0, { m: 69, x: .25 }], [1.5, 0, { m: 67, x: .33 }], [2, 0, { m: 65, to: -3, x: .42 }], [3, 0, { m: 62, x: .5 }]];
  const N2 = [[0, 1, { d: .45 }], [.5, 1, { m: 65, d: .2 }], [.75, 1, { m: 67, d: .2 }], [1, 0, { d: .7 }], [1.75, 0, { m: 72, d: .2 }], [2, 0, { d: .45 }], [2.5, 1, { m: 67, d: .2 }], [2.75, 1, { m: 65, d: .2 }], [3, 1, { d: 1 }]];
  const N3 = [[0, 3, { x: .2 }], [.25, 2, { x: .3 }], [.5, 1, { x: .4 }], [.75, 0, { x: .5 }], [1, 1, { m: 52, x: .4 }], [1.25, 0, { m: 60, x: .5 }], [1.5, 3, { m: 41, x: .2 }], [1.75, 2, { m: 48, x: .3 }], [2, 1, { m: 53, x: .4 }], [2.25, 0, { x: .5 }], [2.5, 3, { m: 38, bow: 1, x: .3 }]];
  const N4 = [...Array.from({ length: 16 }, (_, i) => [i / 16, i, { x: .15 + i * .045 }]), [1.25, 7, { x: .3 }], [1.5, 5, { x: .35 }], [1.75, 4, { x: .4 }], [2, 5, { x: .35 }], [2.25, 7, { x: .3 }], [2.5, 8, { x: .25 }], [2.75, 10, { x: .2 }], [3, 10, { x: .5 }], [3, 5, { x: .5 }]];
  const PHRASE = [N1, N2, N3, N4];
  root.RungSound = { R, make, TUNE, GAIN, PHRASE, room, note: (g, i, o = {}) => make[g](o.m ?? TUNE[g][i], o) };
})(typeof window === 'object' ? window : globalThis);
