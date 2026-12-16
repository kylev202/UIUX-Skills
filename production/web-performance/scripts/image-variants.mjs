#!/usr/bin/env node
// image-variants.mjs: turn one source photo into responsive AVIF + WebP + JPEG variants and
// print the <picture> markup with width, height and srcset filled in.
//
//   npm i -D sharp
//   node image-variants.mjs hero.jpg [--out public/img] [--widths 480,960,1440,1920] [--sizes "100vw"] [--alt "…"] [--lcp]
//
// --lcp marks the image as the page's Largest Contentful Paint element: eager loading and
// fetchpriority="high" instead of lazy loading.
import { createRequire } from 'node:module';
import { mkdirSync, statSync } from 'node:fs';
import { basename, extname, join, relative } from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const src = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!src) { console.log('usage: node image-variants.mjs <image> [--out dir] [--widths 480,960,1440,1920] [--sizes "100vw"] [--alt "…"] [--lcp]'); process.exit(1); }
const out = opt('--out', 'img'), sizes = opt('--sizes', '100vw'), alt = opt('--alt', ''), lcp = args.includes('--lcp');
let sharp; for (const b of [process.cwd(), import.meta.dirname || '.']) { try { sharp = createRequire(join(b, 'x.js'))('sharp'); break; } catch {} }
if (!sharp) { console.error('sharp is not installed. Run: npm i -D sharp'); process.exit(2); }

mkdirSync(out, { recursive: true });
const meta = await sharp(src).metadata();
// Requested widths smaller than the source, plus the source's own width when a requested
// width was larger (never upscale).
const requested = opt('--widths', '480,960,1440,1920').split(',').map(Number).sort((a, b) => a - b);
const widths = requested.filter(w => w < meta.width);
if (requested.some(w => w >= meta.width)) widths.push(meta.width);
const name = basename(src, extname(src));
// Quality settings that look equivalent to each other on photos (tune per image if needed).
const FORMATS = [['avif', { quality: 50, effort: 5 }], ['webp', { quality: 72 }], ['jpg', { quality: 78, mozjpeg: true }]];
const made = {};
for (const [fmt, o] of FORMATS) {
  made[fmt] = [];
  for (const w of widths) {
    const file = join(out, `${name}-${w}.${fmt}`);
    const p = sharp(src).rotate().resize({ width: w, withoutEnlargement: true });
    await (fmt === 'jpg' ? p.jpeg(o) : p[fmt](o)).toFile(file);
    made[fmt].push({ w, file, kb: Math.round(statSync(file).size / 1024) });
  }
}
const h = Math.round(meta.height * (widths.at(-1) / meta.width)), w = widths.at(-1);
const url = f => '/' + relative('.', f).split('\\').join('/');
const set = fmt => made[fmt].map(v => `${url(v.file)} ${v.w}w`).join(', ');
console.log(`<picture>
  <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
  <source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">
  <img src="${url(made.jpg.at(-1).file)}" srcset="${set('jpg')}" sizes="${sizes}"
       width="${w}" height="${h}" alt="${alt.replace(/"/g, '&quot;')}"
       ${lcp ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
</picture>`);
console.error('\n' + FORMATS.map(([f]) => `${f}: ${made[f].map(v => `${v.w}px ${v.kb} KB`).join(', ')}`).join('\n'));
