#!/usr/bin/env node
// Turn a spring into plain CSS, and convert between the two ways of describing one.
//   node spring.mjs --duration 0.35 --bounce 0.2     how designers think (SwiftUI, Motion, Figma)
//   node spring.mjs --k 520 --c 40                   how the rAF Spring helper thinks (mass 1)
//   add --name snappy to name the custom properties, --json for data
// Prints both descriptions, overshoot, settle time and a linear() easing with its matching duration.
// duration is the feel (one undamped period), not the end: the CSS duration is the settle time, which is longer.
import { fileURLToPath } from 'node:url';

export function fromFeel(duration, bounce = 0) {           // bounce 0..1: 0 no overshoot, 1 never stops
  const w = 2 * Math.PI / duration, z = 1 - bounce;
  return { k: w * w, c: 2 * z * w };
}
export function toFeel(k, c) { const w = Math.sqrt(k); return { duration: 2 * Math.PI / w, bounce: 1 - c / (2 * w) }; }

// Position at t seconds of a spring going 0 -> 1 from rest (or with start velocity v, in units per second).
export function springAt(t, k, c, v = 0) {
  const w = Math.sqrt(k), z = c / (2 * w);
  if (z < 1) {
    const d = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + (z * w - v) / d * Math.sin(d * t));
  }
  if (z === 1) return 1 - Math.exp(-w * t) * (1 + (w - v) * t);
  const r = w * Math.sqrt(z * z - 1), a = -z * w + r, b = -z * w - r;
  const B = (a + v) / (a - b), A = 1 - B;                  // 1 - x = A e^at + B e^bt
  return 1 - (A * Math.exp(a * t) + B * Math.exp(b * t));
}
export function settle(k, c, eps = 0.002) {                // last moment it is further than eps from rest
  let last = 0;
  for (let t = 0; t < 10; t += 0.001) if (Math.abs(springAt(t, k, c) - 1) > eps) last = t;
  return last + 0.001;
}
// Fewest points that stay within tol of the true curve (Ramer-Douglas-Peucker, measured vertically).
export function linearEasing(k, c, tol = 0.002) {
  const T = settle(k, c), n = 400;
  const p = Array.from({ length: n + 1 }, (_, i) => [i / n, i === n ? 1 : springAt(i / n * T, k, c)]);
  const keep = new Set([0, n]);
  (function split(a, b) {
    let worst = 0, at = -1;
    for (let i = a + 1; i < b; i++) {
      const y = p[a][1] + (p[b][1] - p[a][1]) * (i - a) / (b - a), e = Math.abs(p[i][1] - y);
      if (e > worst) { worst = e; at = i; }
    }
    if (worst > tol) { keep.add(at); split(a, at); split(at, b); }
  })(0, n);
  const f = (x, d) => String(+x.toFixed(d));
  const stops = [...keep].sort((a, b) => a - b).map((i) => i === 0 ? '0' : i === n ? '1' : `${f(p[i][1], 3)} ${f(p[i][0] * 100, 1)}%`);
  return { css: `linear(${stops.join(', ')})`, ms: Math.round(T * 1000), stops: stops.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf('--' + n); return i < 0 ? undefined : process.argv[i + 1]; };
  const num = (n) => arg(n) === undefined ? undefined : Number(arg(n));
  let k = num('k'), c = num('c');
  const duration = num('duration'), bounce = num('bounce') ?? 0;
  if (duration !== undefined) ({ k, c } = fromFeel(duration, bounce));
  if (!(k > 0) || !(c > 0) || !(bounce >= 0 && bounce < 1)) {
    console.error('Use --duration <seconds> [--bounce 0..0.9]  or  --k <stiffness> --c <damping>');
    process.exit(1);
  }
  const feel = toFeel(k, c), e = linearEasing(k, c), name = arg('name') || 'spring';
  let peak = 0; for (let t = 0; t < e.ms / 1000; t += 0.001) peak = Math.max(peak, springAt(t, k, c));
  const info = { k: +k.toFixed(1), c: +c.toFixed(1), dampingRatio: +(c / (2 * Math.sqrt(k))).toFixed(2), duration: +feel.duration.toFixed(3), bounce: +feel.bounce.toFixed(2), overshootPercent: +Math.max(0, (peak - 1) * 100).toFixed(1), settleMs: e.ms, stops: e.stops, easing: e.css };
  if (process.argv.includes('--json')) console.log(JSON.stringify(info, null, 2));
  else console.log(`stiffness ${info.k}  damping ${info.c}  damping ratio ${info.dampingRatio}
duration ${info.duration}s  bounce ${info.bounce}  overshoot ${info.overshootPercent}%  settles in ${info.settleMs}ms
${info.bounce > 0.45 ? 'Warning: damping ratio under 0.55 wobbles. See motion.md section 2.\n' : ''}
--${name}: ${info.easing};
--${name}-t: ${info.settleMs}ms;
/* transition: translate var(--${name}-t) var(--${name}); */`);
}
