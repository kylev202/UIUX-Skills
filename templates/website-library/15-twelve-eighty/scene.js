/* What the pot and the room look like in each scene. Plain numbers, shared by the page and the trailer. window.Scene */
(function (root) {
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixc = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const ROOM = { cobalt: hex('#0b1d8c'), work: hex('#98a4a6'), flour: hex('#dfe3e1'), deep: hex('#08156b'), glaze: hex('#edf1f6') };
  // the colour of the inside of a kiln, by temperature
  const KILN = [[20, '#0c0a0e'], [480, '#140507'], [640, '#3f0705'], [800, '#8a1703'], [950, '#cf3f04'], [1080, '#f47a16'], [1180, '#ffb44a'], [1280, '#fff1cc']].map(([t, c]) => [t, hex(c)]);
  const kiln = (t) => { let i = 0; while (i < KILN.length - 2 && KILN[i + 1][0] < t) i++; return mixc(KILN[i][1], KILN[i + 1][1], cl((t - KILN[i][0]) / (KILN[i + 1][0] - KILN[i][0]))); };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  // where the pot stands: [x, y] as parts of the screen, size as a part of its height (and of its width), and how far we look down
  const WIDE = [[.60, .665, .56, .10], [.5, .34, .225, .24], [.38, .70, .60, .09], [.45, .60, .455, .12], [.47, .64, .25, .10], [.60, .665, .56, .08]];
  const TALL = [[.5, .37, .57, .10], [.5, .20, .27, .24], [.5, .37, .53, .08], [.5, .37, .56, .12], [.5, .46, .32, .10], [.5, .37, .56, .06]];
  const pose = (i, w, h) => { const t = w / h < .95, p = (t ? TALL : WIDE)[i], r = t ? Math.min(p[2] * w, p[2] * h * .455) : Math.min(p[2] * h, p[2] * w * .60); return { x: p[0] * w, y: p[1] * h, r, pitch: p[3] }; };
  // the headlines painted on the pot, by scene
  const WORDS = { 0: ['This pot', 'is a film.'], 2: ['None of it', 'goes on blue.'], 3: ['Then we', 'bury it.'], 5: ['And there’s', 'the blue.'] };
  const between = (a, b, t) => { const o = {}; for (const k in a) o[k] = mix(a[k], b[k], t); return o; };
  // the kiln, 0..1: how hot, how melted, how much daylight
  const fire = (q) => { const heat = mix(20, 1280, Math.pow(cl(q / .74), .82)); return { heat, blue: soft(1090, 1275, heat), light: mix(1, .03, soft(0, .09, q)) }; };
  const cool = (q) => ({ heat: mix(1280, 20, soft(0, .8, q)), blue: 1, light: mix(.05, 1, soft(.35, 1, q)) });
  const rgb = (c) => `rgb(${c.map(Math.round).join()})`, unit = (c) => c.map((v) => (v / 255) ** 2.2);
  root.Scene = { WORDS, ROOM, kiln, lum, pose, between, fire, cool, mix, mixc, soft, cl, rgb, unit };
})(typeof window === 'undefined' ? globalThis : window);
