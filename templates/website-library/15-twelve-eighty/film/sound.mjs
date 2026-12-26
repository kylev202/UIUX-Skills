// The trailer's sound, from the page's own noises.   node film/sound.mjs out.wav
import '../sound.js'; import './film.js'; import { writeFileSync } from 'node:fs';
const K = globalThis.KilnSound, { T, SECONDS } = globalThis.KILN_FILM, R = K.R, N = SECONDS * R, L = new Float32Array(N), Q = new Float32Array(N), memo = {};
const get = (k, f) => memo[k] ??= f();
const put = (d, t, v, pan = 0, env) => { const at = Math.round(t * R), l = Math.cos((pan + 1) * Math.PI / 4) * v * 1.4, r = Math.sin((pan + 1) * Math.PI / 4) * v * 1.4; for (let i = 0; i < d.length && at + i < N; i++) { const e = env ? env((at + i) / R) : 1; L[at + i] += d[i] * l * e; Q[at + i] += d[i] * r * e; } };
const thud = (f = 58, len = .5) => { const n = Math.floor(R * len), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { ph += (f + 90 * Math.exp(-i / R * 45)) / R; o[i] = Math.sin(ph * Math.PI * 2) * Math.exp(-7 * i / R) * Math.min(1, i / 40); } return o; };
// every picture is one step: the wheel plays its twelve notes, one turn to the bar
const wheel = (from, to, full) => { for (let s = 0; from + s / 12 < to - .001; s++) { const t = from + s / 12, f = K.TUNE[s % 12]; put(get('tick', K.tick), t, s % 3 ? .20 : .34, s % 2 ? .35 : -.35); if (f) put(get('c' + f, () => K.chime(f)), t, full ? .30 : .24, Math.sin(s * 1.7) * .5); if (full && f && s % 12 > 4) put(get('o' + f, () => K.chime(f * 2, .7, .6)), t, .10, -Math.sin(s * 1.7) * .6); if (s % 6 === 0) put(get('thud', thud), t, s % 12 ? .32 : .55); } };
wheel(0, T.stop, false); wheel(T.open, 14.05, true);
// the wheel is braked by hand
{ const b = K.brush(.55, .5); put(b, T.stop, .8, .3); put(thud(44, .7), T.drain - .02, .7); }
// the colour drains, the brush goes round twice, the glaze is poured
put(K.brush(.8, .16), T.drain, .8, -.3); for (let i = 0; i < 4; i++) put(K.brush(.36, .34), T.brush + i * .36, 1.0, i % 2 ? .5 : -.2); put(K.brush(1.5, .10), T.pour, 2.4); put(thud(50, .6), T.pour + .02, .5);
for (const [t, f] of [[4.1, 146.8], [4.35, 174.6], [6.1, 146.8], [6.35, 130.8]]) put(K.chime(f, 1.6, .5), t, .26);
// door, then the roar follows the heat and stops dead just before the door opens
put(thud(40, 1.1), T.shut, 1.2); put(K.brush(.25, .6), T.shut, .8); { const r = K.roar(4); put(r, T.shut, 1.5, 0, (t) => Math.pow(Math.min(1, Math.max(0, (t - T.shut) / (T.top - T.shut))), 1.5) * (t > T.top + .1 ? Math.max(0, 1 - (t - T.top - .1) / .06) : 1)); }
for (let s = 0; T.shut + .75 + s * .25 < T.top; s++) { const t = T.shut + .75 + s * .25; put(thud(46 + s * 1.6, .3), t, .16 + s * .035); if (s % 2 === 0) put(K.chime(146.8 * 2 ** ([0, 1, 3, 5, 7, 8, 10][s / 2 % 7] / 12), .8, .4), t, .10 + s * .012); }
put(K.bloom(), T.open, .62); put(thud(52, 1), T.open, 1); [11.35, 11.62, 12.1, 12.41, 12.9, 13.3].forEach((t, i) => put(K.ping(i * 5), t, .13, i % 2 ? .7 : -.6));
for (const f of [146.8, 220, 293.7, 440]) put(K.chime(f, 2.4, .5), 14, .2, Math.sin(f)); put(thud(48, 1), 14, .8);
// a small room
const wet = [L, Q].map((d, c) => { const o = new Float32Array(N); let s = 11 + c * 4; for (let e = 0; e < 340; e++) { s = (s * 16807) % 2147483647; const u = s / 2147483647, p = Math.floor((.008 + u ** 1.5 * .75) * R), a = (e % 2 ? 1 : -1) * Math.exp(-p / R * 5.5) * .055; for (let j = p; j < N; j++) o[j] += d[j - p] * a; } return o; });
let peak = 0; const mix = [L, Q].map((d, c) => d.map((v, j) => { const y = Math.tanh((v + wet[c][j] * .8) * .9) * Math.min(1, (N - j) / (R * .3)); peak = Math.max(peak, Math.abs(y)); return y; }));
const b = Buffer.alloc(44 + N * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + N * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(N * 4, 40);
for (let j = 0; j < N; j++) for (const c of [0, 1]) b.writeInt16LE(Math.round(mix[c][j] / peak * .89 * 32767), 44 + j * 4 + c * 2); writeFileSync(process.argv[2] || 'a.wav', b); console.log('peak before level', peak.toFixed(2));
