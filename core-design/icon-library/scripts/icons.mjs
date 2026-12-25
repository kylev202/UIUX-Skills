#!/usr/bin/env node
// Search and export the vendored icons. No dependencies, no network.
//   icons.mjs sets                                      the sets, styles and licences
//   icons.mjs search <words> [--set s] [--style s] [--limit n]
//   icons.mjs get <name…> --set s [--size n] [--out dir]    SVG to stdout, or one file per icon
//   icons.mjs sprite <name…> --set s --out file.svg     one <symbol> per icon
//   icons.mjs sheet <name|file.svg…> --set s --out file.html   compare icons, or your own drawings, at real sizes
//   icons.mjs check <file.svg…> --set s --style s       does a hand-drawn icon follow the set's attributes?
import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { search, findIcon, resolveSetId, resolveStyleId } from '../vendor/icons-d2/search.js';

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data');
const die = (msg) => { console.error(msg); process.exit(1); };
let parsed;
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: { set: { type: 'string' }, style: { type: 'string' }, limit: { type: 'string' }, size: { type: 'string' }, out: { type: 'string' } },
  });
} catch (e) { die(e.message); }
const { positionals: [cmd, ...args], values: opt } = parsed;

const metas = JSON.parse(fs.readFileSync(path.join(DATA, 'sets.json'), 'utf8')).sets;
const setId = opt.set && resolveSetId(metas, opt.set);
if (opt.set && !setId) die(`No set "${opt.set}". Sets: ${metas.map((s) => s.id).join(', ')}`);
if (opt.style && !resolveStyleId(metas.filter((s) => !setId || s.id === setId), opt.style)) {
  die(`No style "${opt.style}"${setId ? ` in ${setId}` : ''}. Run: icons.mjs sets`);
}

function load() {
  return metas.filter((s) => !setId || s.id === setId).map((meta) => {
    const set = { ...meta, icons: [], byName: new Map() };
    for (const [name, base, style, category, aliases, body] of JSON.parse(gunzipSync(fs.readFileSync(path.join(DATA, meta.file))))) {
      const icon = { set, name, base, style, category, aliases, body };
      set.icons.push(icon);
      set.byName.set(name, icon);
    }
    return set;
  });
}

const credit = (s) => `${s.label} by ${s.license.author} (${s.license.authorUrl}), ${s.license.title} (${s.license.url})`
  + (s.modified ? '; modified by icons-d2 (rescaled line styles, round joins, a derived dual-colour style)' : '');
const wrap = (body, size = 24) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">${body}</svg>`;
const needSet = () => setId || die('Pass --set: the same name can exist in several sets, and one page should use one set.');

function pick(names) {
  if (!names.length) die('Name at least one icon.');
  needSet();
  const sets = load();
  return names.map((n) => {
    const icon = findIcon(sets, n);
    if (icon) return icon;
    const near = search(sets, n, { limit: 5 }).hits.map((h) => h.icon.name);
    return die(`No icon "${n}" in ${setId}.${near.length ? ` Close: ${near.join(', ')}` : ''}`);
  });
}
function write(file, text) {
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, text);
}

const commands = {
  sets() {
    for (const s of metas) console.log(`${s.id}  ${s.count} icons  ${s.styles.map((x) => x.id).join(', ')}\n  ${credit(s)}`);
  },

  search() {
    if (!args.length) die('Search for what?');
    const { hits, total } = search(load(), args.join(' '), { style: opt.style, limit: Number(opt.limit) || 20 });
    for (const { icon } of hits) console.log(`${icon.set.id}\t${icon.name}\t${icon.style}\t${icon.category}`);
    console.log(`${hits.length} of ${total}`);
  },

  get() {
    const icons = pick(args);
    for (const icon of icons) {
      const svg = wrap(icon.body, Number(opt.size) || 24);
      if (opt.out) write(path.join(opt.out, `${icon.name}.svg`), svg + '\n');
      else console.log(svg);
    }
    console.error(`Credit: ${credit(icons[0].set)}`);
  },

  sprite() {
    if (!opt.out) die('Pass --out file.svg');
    const icons = pick(args);
    const symbols = icons.map((i) => `  <symbol id="${i.name}" viewBox="0 0 24 24">${i.body}</symbol>`).join('\n');
    // "--" isn't allowed inside an XML comment.
    write(opt.out, `<svg xmlns="http://www.w3.org/2000/svg">\n  <!-- ${credit(icons[0].set).replaceAll('--', '-')}. Full notices: LICENSE-ICONS.md -->\n${symbols}\n</svg>\n`);
    console.log(`${opt.out}: ${icons.length} symbols. Use: <svg width="24" height="24" aria-hidden="true"><use href="/${path.basename(opt.out)}#${icons[0].name}"/></svg>`);
  },

  sheet() {
    if (!opt.out) die('Pass --out file.html');
    needSet();
    const own = args.filter((a) => a.endsWith('.svg')).map((f) => ({ name: path.basename(f), own: true, svg: fs.readFileSync(f, 'utf8') }));
    const names = args.filter((a) => !a.endsWith('.svg'));
    const lib = (names.length ? pick(names) : []).map((i) => ({ name: i.name, svg: wrap(i.body) }));
    if (!own.length && !lib.length) die('Name icons, SVG files or both.');
    const cell = ({ name, svg, own: mine }) => `<figure${mine ? ' class="own"' : ''}><div class="grid">${svg}</div><div class="sizes">${[16, 20, 24, 32].map((n) => `<span style="--s:${n}px">${svg}</span>`).join('')}</div><figcaption>${name}<br><output></output></figcaption></figure>`;
    write(opt.out, `<!doctype html><meta charset="utf-8"><title>Icon sheet</title><style>
body{font:13px/1.4 system-ui;margin:24px;color:#111;background:#fff}main{display:flex;flex-wrap:wrap;gap:24px}
figure{margin:0;width:240px}.own figcaption{font-weight:700}svg{display:block;width:100%;height:100%}
.grid{width:240px;height:240px;position:relative;background:repeating-linear-gradient(#0001 0 1px,#0000 1px 10px),repeating-linear-gradient(90deg,#0001 0 1px,#0000 1px 10px)}
.grid::after{content:"";position:absolute;inset:20px;outline:1px solid #e11}
.sizes{display:flex;gap:16px;align-items:center;height:48px}.sizes span{width:var(--s);height:var(--s)}</style>
<p>Large: 24-unit grid, 10px per unit; red box is the 20-unit live area. Small: 16, 20, 24 and 32px.</p>
<main>${[...own, ...lib].map(cell).join('\n')}</main><script>
// Painted box: the geometry's box, grown by half the stroke. Exact for round caps and joins, an estimate for others.
for (const f of document.querySelectorAll('figure')) {
  const svg = f.querySelector('svg'), m = svg.getScreenCTM().inverse(); let a = [1/0, 1/0, -1/0, -1/0];
  for (const el of svg.querySelectorAll('path,circle,rect,line,ellipse,polyline,polygon')) {
    if (el.closest('defs,mask,clipPath')) continue;
    const c = getComputedStyle(el), w = c.stroke === 'none' ? 0 : parseFloat(c.strokeWidth) / 2, b = el.getBBox(), t = m.multiply(el.getScreenCTM());
    for (const [x, y] of [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]]) {
      const p = new DOMPoint(x, y).matrixTransform(t);
      a = [Math.min(a[0], p.x - w), Math.min(a[1], p.y - w), Math.max(a[2], p.x + w), Math.max(a[3], p.y + w)];
    }
  }
  const n = (v) => +v.toFixed(2);
  f.querySelector('output').textContent = n(a[2] - a[0]) + ' × ' + n(a[3] - a[1]) + ', centre ' + n((a[0] + a[2]) / 2) + ', ' + n((a[1] + a[3]) / 2);
}</script>\n`);
    console.log(`${opt.out}: ${own.length + lib.length} icons`);
  },

  check() {
    needSet();
    if (!args.length) die('Name at least one SVG file.');
    const set = metas.find((s) => s.id === setId);
    if (set.multicolor) die(`${set.label} is multicolour with its own palette; compare by eye with "sheet".`);
    const style = opt.style ? set.styles.find((s) => s.id === resolveStyleId([set], opt.style)) : set.styles[0];
    let failed = 0;
    for (const file of args) {
      const svg = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
      const values = (attr) => [...new Set([...svg.matchAll(new RegExp(`\\s${attr}\\s*=\\s*["']([^"']*)["']`, 'g'))].map((m) => m[1]))];
      const bad = [];
      if (values('viewBox').join() !== '0 0 24 24') bad.push('viewBox must be "0 0 24 24"');
      if (/<(image|text|style|script|filter|linearGradient|radialGradient)\b|\sstyle\s*=/i.test(svg)) bad.push('use plain shapes with attributes only (no image, text, style, script, filter or gradient)');
      const colours = [...values('fill'), ...values('stroke')].filter((c) => !['none', 'currentColor'].includes(c));
      if (colours.length) bad.push(`colour must be currentColor, found ${colours.join(', ')}`);
      const strokes = values('stroke').filter((c) => c !== 'none');
      if (style.stroked) {
        const expect = { 'stroke-width': String(set.defaultStrokeWidth), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
        if (!strokes.length) bad.push(`${style.label} is drawn with strokes, found none`);
        for (const [attr, want] of Object.entries(expect)) if (values(attr).join() !== want) bad.push(`${attr} must be ${want} everywhere, found ${values(attr).join(', ') || 'none'}`);
      } else if (strokes.length) bad.push(`${style.label} is filled shapes, found strokes (outline them)`);
      if (style.id === 'line-dual' && !values('data-color').includes('color-2')) bad.push('no part is marked data-color="color-2"');
      if (['line-duotone', 'bold-duotone'].includes(style.id) && !values('opacity').some((o) => Number(o) === 0.5)) bad.push('no part has opacity=".5"');
      console.log(`${bad.length ? 'FAIL' : 'ok  '} ${file}${bad.map((b) => `\n     ${b}`).join('')}`);
      failed += bad.length ? 1 : 0;
    }
    console.log('Attributes only. Size, balance and legibility: use "sheet" and look.');
    process.exit(failed ? 1 : 0);
  },
};

if (!commands[cmd]) die(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 9).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
commands[cmd]();
