// No browser needed; scripts/check.mjs runs it on every push. It catches three things people complained about:
// styles that were the same for every kind of business, previews that were only posters, and pictures that never loaded.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import MARK from '../marks.mjs';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..'), read = f => readFileSync(join(HERE, f), 'utf8');
export function checkPicker() {
  const bad = [], pics = new Set(readdirSync(join(HERE, 'pic')).map(f => f.replace('.webp', ''))), used = new Set();
  const PH = new Proxy({}, { get: (_, k) => pics.has(k) ? (used.add(k), 'picker/pic/' + k + '.webp') : undefined });
  const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : el(), apply: () => el(), set: () => true });
  const box = { PH, MARK, IC: new Proxy({}, { get: () => '' }), matchMedia: () => ({ matches: false }), document: el(), window: {}, navigator: {}, console, setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {} };
  vm.runInNewContext(['sites.js', 'more.js', 'sites2.js'].map(read).join('\n') + '\n;Object.assign(this,{KINDS,site})', box);
  const { KINDS, site } = box, seen = {}, kinds = Object.keys(KINDS), heads = {};
  if (kinds.length < 9) bad.push(`only ${kinds.length} kinds of website`);
  for (const k of kinds) {
    const K = KINDS[k]; if (K.styles.length < 3) bad.push(`${k} has ${K.styles.length} styles, needs 3`);
    K.styles.forEach((s, look) => {
      for (const f of ['id', 'brand', 'label', 'line', 'brief']) { const v = f + ':' + s[f]; if (!s[f]) bad.push(`${k}/${s.id} has no ${f}`); else if (seen[v]) bad.push(`${k}/${s.id} reuses the ${f} of ${seen[v]}: every style belongs to one kind of business`); seen[v] = `${k}/${s.id}`; }
      if (!MARK[s.id]) bad.push(`${k}/${s.id} has no name mark`);
      if (s.hues.length < 3) bad.push(`${k}/${s.id} has ${s.hues.length} color sets, needs 3`);
      s.hues.forEach((_, hue) => {
        const html = site({ kind: k, look, hue, feats: K.feats.map(f => f[0]), pages: K.pages.map(p => p[0]), extra: K.extra.map(e => e[0]) });
        if (/undefined|\[object|NaN/.test(html)) bad.push(`${k}/${s.id} color ${hue}: "${html.match(/.{0,60}(undefined|\[object|NaN).{0,30}/s)[0].replace(/\s+/g, ' ')}"`);
        const parts = new Set([...html.matchAll(/data-(?:do|r)="?(\w+)/g)].map(m => m[1]));
        if (parts.size < 3) bad.push(`${k}/${s.id} has ${parts.size} things to do in its preview, needs 3: it has to work like a real website, not look like a poster`);
        if (!hue) heads[s.id] = (html.match(/<h2[^>]*>(.*?)<\/h2>/s) || [])[1];
      });
    });
  }
  const line = Object.entries(heads); for (const [a, h] of line) for (const [b, i] of line) if (a < b && h === i) bad.push(`${a} and ${b} open with the same words: "${h}"`);
  const css = read('fonts.css'), fonts = new Set(readdirSync(join(HERE, 'fonts')));
  for (const [, f] of css.matchAll(/url\(fonts\/([^)]+)\)/g)) if (!fonts.has(f)) bad.push(`fonts.css names ${f}, which isn't in hub/picker/fonts`);
  // menus people see never point at files made for agents
  for (const [f, re] of [['../index.html', /<nav[\s\S]*?<\/nav>/], ['../library.mjs', /<header class="masthead">[\s\S]*?<\/header>/]]) if (/agents\.md|\.json|llms|github/i.test(read(f).match(re)[0])) bad.push(`hub/${f.slice(3)}: the menu links a file for agents`);
  return { bad, kinds: kinds.length, styles: kinds.reduce((n, k) => n + KINDS[k].styles.length, 0), unused: [...pics].filter(p => !used.has(p)) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const r = checkPicker(); r.bad.forEach(b => console.log('FAIL ' + b)); console.log(`${r.kinds} kinds, ${r.styles} styles: ${r.bad.length} problems. Pictures this check didn't see used: ${r.unused.join(' ') || 'none'}`); process.exit(r.bad.length ? 1 : 0); }
