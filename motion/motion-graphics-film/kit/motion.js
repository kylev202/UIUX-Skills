/* 2D motion kit for canvas films. Pure functions of time, so any frame renders alone. Works as a <script> (window.M) and in Node.
   Pair with kit/render.cjs. films/12-never-looked-away uses every part of it. */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const ease = {
    linear: (u) => u, out: (u) => u >= 1 ? 1 : 1 - 2 ** (-10 * u), in: (u) => u <= 0 ? 0 : 2 ** (10 * u - 10),
    inOut: (u) => u < .5 ? 16 * u ** 5 : 1 - (2 - 2 * u) ** 5 / 2, soft: (u) => u * u * (3 - 2 * u), fall: (u) => u ** 2.2,
  };
  // Progress of a move from second a to second b, eased and clamped: before a it is 0, after b it is 1.
  const prog = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
  // Spring from 0 to 1 that starts at second a. duration is the feel, bounce 0..0.6 (same terms as unslop/scripts/spring.mjs).
  const spring = (t, a, duration = .4, bounce = .25) => { t -= a; if (t <= 0) return 0; const w = 2 * Math.PI / duration, z = 1 - bounce, d = w * Math.sqrt(1 - z * z) || 1e-6; return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); };
  // Something struck at second a that rings and dies. Returns -1..1: use it for nets, ropes, shakes and rims.
  const ring = (t, a, hz = 5, decay = .25) => t < a ? 0 : Math.sin((t - a) * 2 * Math.PI * hz) * Math.exp(-(t - a) / decay);
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const twos = (t, fps = 24) => Math.floor(t * fps / 2) * 2 / fps;                       // hold each drawing for two frames

  // Record a moving point: fn(t) -> [x, y]. at(t) is where it is, draw() strokes what it covered between two times.
  function trail(fn, seconds, n = 1600) {
    const p = Array.from({ length: n + 1 }, (_, i) => fn(i / n * seconds));
    return { at: fn, points: p, draw(g, from, to) { const a = Math.max(0, from / seconds * n), b = Math.min(n, to / seconds * n); if (b <= a) return; g.beginPath(); g.moveTo(...fn(from)); for (let i = Math.ceil(a); i <= b; i++) g.lineTo(...p[i]); g.lineTo(...fn(to)); g.stroke(); } };
  }
  // Largest step between neighbouring frames, and when: run it on the thing the viewer follows. A jump means a cut loses the eye.
  function eyeTrace(fn, seconds, fps) { let worst = { px: 0, t: 0 }; for (let i = 1; i < seconds * fps; i++) { const a = fn((i - 1) / fps), b = fn(i / fps), px = Math.hypot(b[0] - a[0], b[1] - a[1]); if (px > worst.px) worst = { px, t: i / fps }; } return worst; }

  /* Transitions. A and B draw whole scenes; p runs 0..1. Draw the thing the eye follows AFTER the transition, on top, so it never leaves.
     dive shrinks B to 1/k at first, so B's background must reach k frame widths past every edge. */
  const cut = {
    iris(g, A, B, p, x, y, w, h) { A(); if (p <= 0) return; g.save(); g.beginPath(); g.arc(x, y, p * Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), 0, 7); g.clip(); B(); g.restore(); },
    whip(g, A, B, p, dx, dy, w, h) { for (const [f, k] of [[A, p], [B, p - 1]]) { g.save(); g.translate(-dx * k, -dy * k); g.beginPath(); g.rect(-1, -1, w + 2, h + 2); g.clip(); f(); g.restore(); } },
    dive(g, A, B, p, x, y, k = 5) { const s = p < .5 ? k ** (p * 2) : k ** (p * 2 - 2); g.save(); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); (p < .5 ? A : B)(); g.restore(); },
  };

  // Film-camera blur: average sub-frames across the open part of the shutter (.5 = 180 degrees). The window stays inside the frame, so a cut on a frame edge stays clean.
  // 8 sub-frames suit moves up to about 40 px a frame. Faster ones show ghosts: allow one sub-frame per 3 to 4 px (a whip needs about 48).
  function blurred(g, draw, frame, fps, sub = 8, shutter = .5) {
    const { width: w, height: h } = g.canvas, c = blurred.c ||= g.canvas.ownerDocument.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const b = c.getContext('2d');
    const sum = sub > 8 && new Float32Array(w * h * 4);                                    // many thin layers would band in 8 bits, so add them as floats
    for (let i = 0; i < sub; i++) { b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, w, h); b.save(); draw(b, (frame + i / sub * shutter) / fps); b.restore(); if (sum) { const d = b.getImageData(0, 0, w, h).data; for (let k = 0; k < d.length; k++) sum[k] += d[k]; } else { g.globalAlpha = 1 / (i + 1); g.drawImage(c, 0, 0); } }
    if (sum) { const o = g.createImageData(w, h); for (let k = 0; k < sum.length; k++) o.data[k] = sum[k] / sub; g.putImageData(o, 0, 0); }
    g.globalAlpha = 1;
  }
  const M = { clamp, lerp, ease, prog, spring, ring, hash, twos, trail, eyeTrace, cut, blurred };
  if (typeof module === 'object' && module.exports) module.exports = M; else root.M = M;
})(typeof window === 'object' ? window : globalThis);
