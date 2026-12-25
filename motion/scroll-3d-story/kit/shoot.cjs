#!/usr/bin/env node
// Look at every scene and check the basics.   shoot.cjs <index.html> <out folder> [widthxheight ...]
// For each size: a still per section, console errors, sideways overflow; then reduced motion and no WebGL.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const [, , file, out, ...sz] = process.argv, sizes = (sz.length ? sz : ['1440x900', '390x844']).map((s) => s.split('x').map(Number));
const url = 'file://' + path.resolve(file) + '?q=1', gpu = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  fs.mkdirSync(out, { recursive: true }); let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log(ok ? 'ok   ' : 'FAIL ', m); };
  const run = async (tag, vp, opt, args, shots) => {
    const b = await chromium.launch({ args }), p = await b.newPage({ viewport: { width: vp[0], height: vp[1] }, ...opt }), errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => /error|warning/.test(m.type()) && !/GPU stall|WebGL|WEBGL/.test(m.text()) && errs.push(m.text().slice(0, 300)));
    await p.goto(url); const ready = await p.waitForSelector('html.ready, html.no3d', { timeout: 45000, state: 'attached' }).then(() => true, () => false);
    await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }); await p.waitForTimeout(1500);
    if (shots) for (const s of await p.$$eval('section[data-s]', (e) => e.map((x) => x.dataset.s))) {
      await p.evaluate((s) => { const e = document.querySelector(`[data-s="${s}"]`); scrollTo(0, e.offsetTop + (e.offsetHeight - innerHeight) * 0.6); }, s);
      await p.waitForTimeout(3000); await p.screenshot({ path: `${out}/${tag}-${s}.png` });
    }
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), no3d = await p.evaluate(() => document.documentElement.classList.contains('no3d'));
    if (!shots) await p.screenshot({ path: `${out}/${tag}.png` });
    say(ready, `${tag} starts`); say(!errs.length, `${tag} no errors ${errs.join(' | ')}`); say(over <= 0, `${tag} no sideways scroll (${over})`); if (tag === 'no-webgl') say(no3d, 'no-webgl shows the fallback');
    await b.close();
  };
  await Promise.all([...sizes.map((s) => run(s.join('x'), s, {}, gpu, true)), run('reduced', sizes[0], { reducedMotion: 'reduce' }, gpu, false), run('no-webgl', sizes[0], {}, ['--disable-gpu', '--disable-3d-apis'], false)]);
  process.exit(bad ? 1 : 0);
})();
