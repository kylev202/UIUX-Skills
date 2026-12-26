/* The picture: twenty-three strings. Pure functions of what they're given, so the page and the film (film/film.js) share every line.
   A scene is { w, h, level, holds, word, waves, t, on }, plus even, the page's steadier ease (the film keeps its snappy one). Level 0 all strings and the word, 1 to 4 the nights, 5 all strings again. */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u, soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const GROUND = ['#15101c', '#b0122c', '#005660', '#40298f', '#0a5636', '#15101c'], PALE = ['#ffc4c0', '#d9e64a', '#ffb066', '#ccb6f7'], INK = '#15101c';
  const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, u) => u <= 0 ? a : u >= 1 ? b : `rgb(${rgb(a).map((v, i) => Math.round(lerp(v, rgb(b)[i], u)))})`;
  const COUNT = [1, 2, 4, 16];
  // the last night: whose string is in each of the 23 places, top to bottom
  const PLACE = (() => { const p = Array(23).fill(3); p[11] = 0; p[5] = p[17] = 1; p[2] = p[8] = p[14] = p[20] = 2; const n = [0, 0, 0, 0]; return p.map((g) => ({ g, id: g + ':' + n[g]++ })); })();

  const row = (n, share, h) => Array.from({ length: n }, (_, i) => { const c = (i + .5) / n * h, r = share / n * h / 2; return [c - r, c + r]; });
  const REST = [null, (h) => [[.34 * h, .66 * h]], (h) => [[.19 * h, .41 * h], [.59 * h, .81 * h]], (h) => row(4, .54, h), (h) => row(16, .56, h)];
  const all = (h, on) => row(23, 1, h).map(([a, b], i) => { const s = lerp(.17, .62, on ? on[PLACE[i].g] : 1), c = (a + b) / 2, r = (b - a) / 2 * s; return [c - r, c + r]; });

  // The strings at a level, top to bottom: [{ id, g, a, b, c }] with a and b the edges, and where the next ground breaks in.
  function strings(s) {
    const { h } = s, L = clamp(s.level, 0, 5), i = Math.min(4, Math.max(0, Math.ceil(L) - 1)), u = clamp(L - i), p = s.even ? s.even(u) : u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; let out, slits;
    if (i === 0) {                                                                    // twenty-two leave, one stays and grows
      const from = row(23, .17, h), [[A, B]] = REST[1](h);
      out = PLACE.map((q, k) => { const [a, b] = from[k], d = k - 11; if (!d) return { ...q, many: p < .5, a: lerp(a, A, p), b: lerp(b, B, p), c: PALE[0] }; const o = d < 0 ? A - h * .5 + d * 30 : B + h * .5 + d * 30; return { ...q, many: 1, a: lerp(a, o - 6, p), b: lerp(b, o + 6, p), c: PALE[q.g] }; });
      slits = [h / 2];
      if (s.slim) { const q = out[11], m = (q.a + q.b) / 2, r = lerp((q.b - q.a) / 2, h * .009, s.slim); q.a = m - r; q.b = m + r; }
    } else if (i < 4) {                                                               // every string is slit along its length
      const from = REST[i](h), to = REST[i + 1](h), m = to.length / from.length;
      out = to.map(([A, B], k) => { const [a, b] = from[Math.floor(k / m)], z = (b - a) / m, y = a + (k % m) * z; return { id: i + ':' + k, g: i, a: lerp(y, A, p), b: lerp(y + z, B, p), c: mix(PALE[i - 1], PALE[i], clamp(p * 1.6)) }; });
      slits = from.flatMap(([a, b]) => Array.from({ length: m - 1 }, (_, k) => lerp(a, b, (k + 1) / m)));
    } else {                                                                          // the other seven push in between the sixteen
      const from = REST[4](h), to = all(h, s.on); let n = 0;
      out = PLACE.map((q, k) => { let a, b; if (q.g === 3) [a, b] = from[n++]; else a = b = n === 8 ? h / 2 : (from[n - 1][1] + from[n][0]) / 2; return { ...q, many: 1, a: lerp(a, to[k][0], p), b: lerp(b, to[k][1], p), c: PALE[q.g] }; });
      slits = out.filter((q) => q.g < 3).map((q) => (q.a + q.b) / 2);
    }
    return { out, slits, i, u, p };
  }

  // A hold is a box of words that a string swells to carry: { x, y, w, h, k, n } with n the string's place and k 0..1 how open it is.
  const reach = (o, x, w) => { const f = Math.max(90, w * .3); return o.k * soft((x - (o.x - f)) / f) * soft((o.x + o.w + f - x) / f); };
  function warp(y, x, s, hs) {
    for (const o of hs) {
      const e = reach(o, x, s.w); if (e <= 0) continue; const T = -30, U = s.h + 30, bow = (o.bow || 0) * Math.sin(Math.PI * clamp(x / s.w)) ** 1.5, A = lerp(o.a, Math.min(o.a, o.y) - bow, e), B = lerp(o.b, Math.max(o.b, o.y + o.h) + bow * .8, e);
      if (y <= T || y >= U) continue; y = y <= o.a ? T + (y - T) * (A - T) / (o.a - T) : y >= o.b ? U - (U - y) * (U - B) / (U - o.b) : A + (y - o.a) * (B - A) / (o.b - o.a);
    } return y;
  }
  // A pluck is { id, x, t, v }: at x (0..1 along the string), strength v. Six modes of a real string, slowed down until you can see them.
  const RATE = 2.7;
  // All the plucks on one string add up to six numbers, so a busy string costs no more than a quiet one.
  function modes(s) {
    const m = {}; for (const q of s.waves || []) { const d = s.t - q.t; if (d < 0 || d > 2.6) continue; const c = m[q.id] ||= [0, 0, 0, 0, 0, 0], v = q.v * 1.6 * clamp(d / .03) * clamp((2.6 - d) / .4);
      for (let n = 1; n <= 6; n++) c[n - 1] += v * Math.sin(n * Math.PI * q.x) / n ** 1.5 * Math.cos(2 * Math.PI * RATE * n * d) * Math.exp(-d * (1.5 + n * .5)); } return m;
  }
  const shake = (c, u) => { if (!c) return 0; let y = 0; for (let n = 0; n < 6; n++) y += c[n] * Math.sin((n + 1) * Math.PI * u); return clamp(y, -1.4, 1.4); };
  const THROW = [.12, .085, .055, .017], throwOf = (b, s) => s.h * (b.many ? .012 : THROW[b.g]), RIDE = 13;   // a big string moves far; close neighbours never touch

  function solve(s) {                                                                 // everything worked out once per frame
    const f = strings(s), mv = modes(s), hs = (s.holds || []).filter((o) => o.k > .001).map((o) => { const b = f.out[Math.min(f.out.length - 1, o.n)]; return { ...o, a: b.a, b: b.b, id: b.id }; });
    const word = s.word && s.word.k > .001 ? s.word : null, pitch = s.h / 23;
    const edges = (b, x) => {
      const u = x / s.w, z = shake(mv[b.id], u), held = hs.reduce((m, o) => o.id === b.id ? Math.max(m, reach(o, x, s.w)) : m, 0), d = z * throwOf(b, s) * (1 - held), ride = z * RIDE * held;   // the wave goes in before the field bends, so squeezed strings shake less
      let { a, b: c } = b; if (word) { const m = (a + c) / 2, v = word.at(x, m) * word.k; if (v > 0) { const r = lerp((c - a) / 2, pitch * .45, v); a = m - r; c = m + r; } }
      return [warp(a + d, x, s, hs) + ride, warp(c + d, x, s, hs) + ride];
    };
    return { ...f, hs, edges, ride: (o) => { const b = f.out[Math.min(f.out.length - 1, o.n)]; return shake(mv[b.id], (o.x + o.w / 2) / s.w) * RIDE; } };
  }
  function draw(g, s, f = solve(s)) {
    const { w, h } = s, step = Math.max(3, w / 400); g.fillStyle = GROUND[f.i]; g.fillRect(0, 0, w, h);
    if (f.p > 0) { g.fillStyle = GROUND[f.i + 1]; const r = f.p ** 1.6 * h * .62; if (f.p >= 1) g.fillRect(0, 0, w, h); else for (const c of f.slits) g.fillRect(0, c - r, w, r * 2); }
    for (const b of f.out) {
      if (b.b - b.a < .3 || b.b < -60 || b.a > h + 60) continue; const lo = []; g.beginPath();
      for (let x = -step; x <= w + step; x += step) { const [a, c] = f.edges(b, x); g.lineTo(x, a); lo.push(x, c); }
      for (let i = lo.length - 2; i >= 0; i -= 2) g.lineTo(lo[i], lo[i + 1]); g.closePath(); g.fillStyle = b.c; g.fill();
    } return f;
  }

  // Letters made only of strings getting thicker: lines of text stretched to fill a box, returned as a soft map to sample.
  function word(lines, box, w, h, font) {
    const q = 3, c = root.document.createElement('canvas'); c.width = Math.ceil(w / q); c.height = Math.ceil(h / q); const g = c.getContext('2d', { willReadFrequently: true }), row1 = h / 23, top = Math.ceil(box.y / row1 - .05), rows = Math.floor((box.y + box.h) / row1) - top, lh = Math.floor(rows / lines.length) * row1;   // whole strings only, so no letter leaves a crumb on the next one
    lines.forEach((l, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.font = font; g.letterSpacing = '26px'; const m = g.measureText(l), a = m.actualBoundingBoxAscent, t = m.actualBoundingBoxDescent, L = m.actualBoundingBoxLeft, W = L + m.actualBoundingBoxRight, H = a + t, gap = i < lines.length - 1 ? row1 / 2 : 0; g.setTransform(box.w / W / q, 0, 0, (lh - gap * 2) / H / q, (box.x + L * box.w / W) / q, (top * row1 + i * lh + a * (lh - gap * 2) / H) / q); g.fillText(l, 0, 0); });
    const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height, m = new Float32Array(W * H), R = Math.max(1, Math.round(box.w / lines[0].length / 34 / q)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let k = -R; k <= R; k++) v += d[(y * W + clamp(x + k, 0, W - 1)) * 4 + 3]; m[y * W + x] = v / 255 / (2 * R + 1); }
    return (x, y) => { const j = Math.round(y / q), fx = x / q, i = Math.floor(fx); return j < 0 || j >= H || i < 0 || i >= W - 1 ? 0 : soft(lerp(m[j * W + i], m[j * W + i + 1], fx - i)); };
  }
  root.Rung = { draw, solve, word, soft, clamp, lerp, GROUND, PALE, INK, COUNT, PLACE };
})(typeof window === 'object' ? window : globalThis);
