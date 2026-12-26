// A tiny server for the built site, and Playwright from wherever it's installed.
import { createServer } from 'node:http';
import { readFile } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const need = p => createRequire(p)('playwright');
export const { chromium } = (() => { try { return need(import.meta.url); } catch { return need(join(process.cwd(), 'x.js')); } })();
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png' };
export const serve = root => new Promise(ok => { const s = createServer((q, r) => { const f = join(resolve(root), decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html')); readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[extname(f).slice(1)] || 'text/plain' }); r.end(d); }); }).listen(0, () => ok({ url: `http://localhost:${s.address().port}/`, close: () => s.close() })); });
