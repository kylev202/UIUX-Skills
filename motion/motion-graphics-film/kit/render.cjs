#!/usr/bin/env node
// Render a canvas film to frames, in parallel.   node kit/render.cjs films/<name> <out> [--every 1] [--from 0] [--to end] [--sub 8] [--jobs 4]
// film.js sets window.film = { w, h, fps, seconds, draw(g, t) } and may add sub(t), the sub-frames a fast moment needs; kit/motion.js is loaded before it as M.
// A film that shares code or fonts with a web page lists them in needs.json: { "scripts": ["../draw.js"], "fonts": [{ "family", "file", "weight", "stretch" }] }.
// Rough pass: --every 6 --sub 1, then a contact sheet. Files are numbered from 0000 with no gaps, ready for kit/finish.sh with frames/%04d.jpg.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2), opt = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : Number(process.argv[i + 1]); };
if (!dir || !out || out.startsWith('--')) { console.error('usage: render.cjs <film folder> <out folder> [--every n] [--from s] [--to s] [--sub n] [--jobs n]'); process.exit(1); }
const needs = fs.existsSync(path.join(dir, 'needs.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'needs.json'))) : {};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  if (fs.readdirSync(out).some((f) => /^\d{4}\.jpg$/.test(f))) { console.error(`${out} already holds frames. Use an empty folder so two renders can't mix.`); process.exit(1); }
  const b = await chromium.launch(), t0 = Date.now(); let failed = false;
  const open = async () => { const p = await b.newPage(); p.on('pageerror', (e) => { console.error(e.message); failed = true; }); await p.setContent('<canvas></canvas>'); await p.addScriptTag({ path: path.join(__dirname, 'motion.js') }); for (const f of needs.fonts || []) await p.evaluate(async ([family, data, o]) => { const x = new FontFace(family, `url(data:font/woff2;base64,${data})`, o); await x.load(); document.fonts.add(x); }, [f.family, fs.readFileSync(path.join(dir, f.file)).toString('base64'), { weight: f.weight || 'normal', stretch: f.stretch || 'normal' }]);
    for (const f of needs.scripts || []) await p.addScriptTag({ path: path.join(dir, f) }); await p.addScriptTag({ path: path.join(dir, 'film.js') });
    await p.evaluate(async () => { const c = document.querySelector('canvas'); c.width = film.w; c.height = film.h; if (film.fonts) await Promise.all(film.fonts.map((f) => document.fonts.load(f))); }); return p; };
  const first = await open(), { fps, seconds } = await first.evaluate(() => ({ fps: film.fps, seconds: film.seconds }));
  const list = []; for (let f = Math.round(opt('from', 0) * fps); f < Math.round(opt('to', seconds) * fps); f += opt('every', 1)) list.push(f);
  const jobs = Math.min(opt('jobs', 4), list.length), pages = [first, ...await Promise.all(Array.from({ length: jobs - 1 }, open))]; let next = 0;
  await Promise.all(pages.map(async (p) => { while (next < list.length && !failed) { const i = next++; const s = await p.evaluate(([f, sub]) => { const c = document.querySelector('canvas'), g = c.getContext('2d'); if (sub > 1) M.blurred(g, film.draw, f, film.fps, Math.max(sub, film.sub ? film.sub(f / film.fps) : 0)); else { g.save(); film.draw(g, f / film.fps); g.restore(); } return c.toDataURL('image/jpeg', .96).split(',')[1]; }, [list[i], opt('sub', 8)]); fs.writeFileSync(path.join(out, String(i).padStart(4, '0') + '.jpg'), Buffer.from(s, 'base64')); } }));
  await b.close(); console.log(`${list.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`); if (failed) process.exit(1);
})();
