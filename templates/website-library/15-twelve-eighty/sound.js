/* Every sound is made here, as plain samples, so the page and the trailer use the same ones. window.KilnSound */
(function (root) {
  const R = 44100, TAU = Math.PI * 2;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1;
  // twelve pictures, twelve notes: one turn of the pot is one bar. null is a rest.
  const TUNE = [146.8, 0, 220, 293.7, 0, 349.2, 392, 0, 440, 349.2, 293.7, 220];
  // a struck pot: a few uneven rings that die quickly
  const chime = (f, len = .9, bright = 1) => { const n = Math.floor(R * len), o = new Float32Array(n); for (const [k, a, d] of [[1, 1, 5], [2.76, .5 * bright, 9], [5.4, .28 * bright, 16], [8.93, .12 * bright, 26]]) for (let i = 0; i < n; i++) o[i] += Math.sin(TAU * f * k * i / R) * a * Math.exp(-d * i / R) * Math.min(1, i / 60); return o; };
  // the wheel passing one drawing
  const tick = () => { const n = Math.floor(R * .06), o = new Float32Array(n); let l = 0; for (let i = 0; i < n; i++) { l += (rnd() - l) * .45; o[i] = (l * .8 + Math.sin(TAU * 190 * i / R) * .5) * Math.exp(-90 * i / R); } return o; };
  // glaze cracking as it cools
  const ping = (k = 0) => { const f = 2300 * Math.pow(1.19, k % 9), n = Math.floor(R * 1.1), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = (Math.sin(TAU * f * i / R) + .5 * Math.sin(TAU * f * 1.504 * i / R)) * Math.exp(-7 * i / R) * Math.min(1, i / 12) * .5; return o; };
  // the kiln: a long rumble, looped
  const roar = (len = 4) => { const n = R * len, m = Math.floor(R * .5), a = new Float32Array(n + m); let l = 0, q = 0; for (let i = 0; i < n + m; i++) { l += (rnd() - l) * .035; q += (l - q) * .2; a[i] = q * (3.2 + 1.1 * Math.sin(TAU * i / R * .7) + .8 * Math.sin(TAU * i / R * 1.9)); } const o = a.slice(0, n); for (let i = 0; i < m; i++) { const t = i / m; o[i] = a[i] * Math.sqrt(t) + a[n + i] * Math.sqrt(1 - t); } return o; };
  // a wet brush going round, or glaze being poured
  const brush = (len = 1, low = .3) => { const n = Math.floor(R * len), o = new Float32Array(n); let l = 0, h = 0; for (let i = 0; i < n; i++) { const t = i / n; l += (rnd() - l) * (low + .2 * Math.sin(Math.PI * t)); h += (l - h) * .06; o[i] = (l - h) * Math.sin(Math.PI * t) ** 1.4 * (.75 + .25 * Math.sin(TAU * 11 * t * len)); } return o; };
  // the door opens: a low bell with air in it
  const bloom = () => { const n = R * 4, o = new Float32Array(n); for (const [f, a] of [[73.4, 1], [146.8, .7], [220, .5], [293.7, .45], [440, .3], [587.3, .22], [880, .12]]) for (let i = 0; i < n; i++) o[i] += Math.sin(TAU * f * i / R + Math.sin(i / R * 4 + f) * .3) * a * Math.exp(-(.7 + f / 900) * i / R) * Math.min(1, i / (R * .012)); return o; };
  root.KilnSound = { R, TUNE, chime, tick, ping, roar, brush, bloom };
})(typeof window === 'undefined' ? globalThis : window);
