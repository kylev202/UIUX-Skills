#!/usr/bin/env node
// lab-vitals.mjs: a quick lab check of loading performance in Chromium, throttled like a
// mid-range phone on a slow 4G connection (similar to Lighthouse's mobile preset).
// Reports LCP (and which element it was), CLS, long-task blocking time, and what was
// downloaded by type. Local files are served over HTTP so sizes and caching are real.
//
//   npm i -D playwright      (or have it installed globally)
//   node lab-vitals.mjs page.html https://example.com/ [--desktop] [--runs 3] [--json]
//
// Lab numbers are for comparing builds. Field data (real users, 75th percentile) decides
// whether a site passes Core Web Vitals: see references/field-data.md.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname, basename, extname, join, sep } from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json'), desktop = args.includes('--desktop');
const ri = args.indexOf('--runs'); const runs = ri >= 0 ? +args[ri + 1] : 3;
const targets = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--runs');
if (!targets.length) { console.log('usage: node lab-vitals.mjs <file.html | url> [...] [--desktop] [--runs 3] [--json]'); process.exit(1); }

function need(name) { for (const b of [process.cwd(), import.meta.dirname || '.', '/opt/node-tools']) { try { return createRequire(join(b, 'x.js'))(name); } catch {} } console.error(`${name} is not installed. Run: npm i -D ${name}`); process.exit(2); }
const { chromium } = need('playwright');

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm' };
async function serve(root) {
  const server = createServer(async (req, res) => {
    const p = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(resolve(root) + sep) && p !== resolve(root)) { res.writeHead(403).end(); return; }
    try { const s = await stat(p); const f = s.isDirectory() ? join(p, 'index.html') : p; const body = await readFile(f);
      res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] || 'application/octet-stream', 'content-length': body.length }); res.end(body); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return server;
}

// Measured inside the page: LCP with its element, CLS as the largest session window, long tasks.
const INIT = `
  window.__v = { lcp: 0, lcpEl: null, cls: 0, longTasks: [] };
  new PerformanceObserver(l => { for (const e of l.getEntries()) { __v.lcp = e.startTime; const el = e.element; __v.lcpEl = el ? (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '') + (e.url ? ' ' + e.url.split('/').pop().slice(0, 40) : '')) : null; } }).observe({ type: 'largest-contentful-paint', buffered: true });
  let win = 0, first = 0, last = 0;
  new PerformanceObserver(l => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue; if (win && e.startTime - last < 1000 && e.startTime - first < 5000) { win += e.value; } else { win = e.value; first = e.startTime; } last = e.startTime; __v.cls = Math.max(__v.cls, win); } }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver(l => { for (const e of l.getEntries()) __v.longTasks.push(e.duration); }).observe({ type: 'longtask', buffered: true });
`;

const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const browser = await chromium.launch();
const out = [];
for (const t of targets) {
  let url = t, server = null;
  if (!/^https?:/.test(t)) { const abs = resolve(t); server = await serve(dirname(abs)); url = `http://127.0.0.1:${server.address().port}/${encodeURIComponent(basename(abs))}`; }
  const samples = [];
  for (let i = 0; i < runs; i++) {
    const ctx = await browser.newContext(desktop ? { viewport: { width: 1350, height: 940 } } : { viewport: { width: 412, height: 823 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(); await page.addInitScript(INIT);
    const cdp = await ctx.newCDPSession(page);
    if (!desktop) {
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    }
    const bytes = {}; let requests = 0;
    page.on('response', async r => { try { const len = +(r.headers()['content-length'] || 0) || (await r.body()).length; const ty = r.request().resourceType(); bytes[ty] = (bytes[ty] || 0) + len; requests++; } catch {} });
    const t0 = Date.now();
    try { await page.goto(url, { waitUntil: 'load', timeout: 60000 }); } catch (e) { samples.push({ error: e.message.split('\n')[0] }); await ctx.close(); continue; }
    const loadMs = Date.now() - t0;
    await page.waitForTimeout(1500);
    // Scroll once so below-the-fold shifts (lazy images without dimensions) are counted, then back.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await page.waitForTimeout(500);
    const v = await page.evaluate(() => window.__v);
    const tbt = v.longTasks.reduce((n, d) => n + Math.max(0, d - 50), 0);
    samples.push({ lcp: Math.round(v.lcp), lcpEl: v.lcpEl, cls: +v.cls.toFixed(3), tbt: Math.round(tbt), longTasks: v.longTasks.length, loadMs, requests, bytes });
    await ctx.close();
  }
  if (server) server.close();
  const ok = samples.filter(s => !s.error);
  if (!ok.length) { out.push({ target: t, error: samples[0]?.error }); continue; }
  const pick = ok.find(s => s.lcp === median(ok.map(x => x.lcp))) || ok[0];
  out.push({ target: t, profile: desktop ? 'desktop' : 'mobile (4× CPU, 150 ms RTT, 1.6 Mbps)', runs: ok.length,
    lcp: median(ok.map(s => s.lcp)), cls: median(ok.map(s => s.cls)), tbt: median(ok.map(s => s.tbt)), lcpElement: pick.lcpEl, requests: pick.requests, bytes: pick.bytes });
}
await browser.close();

const grade = (v, good, poor) => v <= good ? 'good' : v <= poor ? 'needs improvement' : 'poor';
const kb = n => (n / 1024).toFixed(0) + ' KB';
if (json) { console.log(JSON.stringify(out, null, 2)); process.exit(0); }
for (const r of out) {
  console.log(`\n${r.target}`);
  if (r.error) { console.log(`  could not load: ${r.error}`); continue; }
  console.log(`  profile: ${r.profile}, median of ${r.runs}`);
  console.log(`  LCP  ${(r.lcp / 1000).toFixed(2)} s   ${grade(r.lcp, 2500, 4000)}   element: ${r.lcpElement || '—'}`);
  console.log(`  CLS  ${r.cls}      ${grade(r.cls, 0.1, 0.25)}`);
  console.log(`  TBT  ${r.tbt} ms    ${grade(r.tbt, 200, 600)}   (lab stand-in for INP: long main-thread tasks)`);
  const total = Object.values(r.bytes).reduce((a, b) => a + b, 0);
  console.log(`  ${r.requests} requests, ${kb(total)}: ${Object.entries(r.bytes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${kb(v)}`).join(', ')}`);
}
