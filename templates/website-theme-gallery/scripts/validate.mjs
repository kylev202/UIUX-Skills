#!/usr/bin/env node
// validate.mjs: structural checks every template must pass (see .unslop/template-contract.md).
// Usage: node validate.mjs <id> [<id> ...]   |   node validate.mjs --all
// Exit code 1 if any template fails. Checks are mechanical; they do not replace looking.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const project = resolve(here, '..');
const siteT = join(project, 'site', 't');
const photosDir = join(project, 'site', 'assets', 'photos');

const REQUIRED_TOKENS = `--bg --surface --surface-warm --fg --fg-2 --muted --meta --border --border-soft
--accent --accent-on --accent-hover --accent-active --success --warn --danger
--font-display --font-body --font-mono
--text-xs --text-sm --text-base --text-lg --text-xl --text-2xl --text-3xl --text-4xl
--leading-body --leading-tight --tracking-display
--space-1 --space-2 --space-3 --space-4 --space-5 --space-6 --space-8 --space-12 --space-20
--section-y-desktop --section-y-tablet --section-y-phone
--radius-sm --radius-md --radius-lg --radius-pill
--elev-flat --elev-ring --elev-raised --focus-ring
--motion-fast --motion-base --ease-standard
--container-max --container-gutter-desktop --container-gutter-tablet --container-gutter-phone`
  .split(/\s+/).filter(Boolean);

const LAYER_DECL = /^@layer\s+reset\s*,\s*base\s*,\s*layout\s*,\s*components\s*,\s*utilities\s*;/;

// Photo ids known to the verified pools.
function loadPhotoIds() {
  const ids = new Set();
  if (!existsSync(photosDir)) return ids;
  for (const f of readdirSync(photosDir)) {
    if (!f.endsWith('.json')) continue;
    try {
      const arr = JSON.parse(readFileSync(join(photosDir, f), 'utf8'));
      for (const p of arr) { const id = photoId(p.url) || photoId(p.src_480); if (id) ids.add(id); }
    } catch (e) { console.warn(`warn: cannot parse ${f}: ${e.message}`); }
  }
  return ids;
}
function photoId(url) {
  if (!url) return null;
  let m = url.match(/images\.pexels\.com\/photos\/(\d+)\//); if (m) return 'pexels-' + m[1];
  m = url.match(/images\.unsplash\.com\/(photo-[A-Za-z0-9-]+)/); if (m) return 'unsplash-' + m[1];
  return null;
}

function stripComments(css) { return css.replace(/\/\*[\s\S]*?\*\//g, ''); }

// Split CSS into top-level statements: [{head, body|null}]
function topLevel(css) {
  const out = []; let i = 0; const s = css;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    let j = i; while (j < s.length && s[j] !== '{' && s[j] !== ';') j++;
    if (j >= s.length) { out.push({ head: s.slice(i).trim(), body: null }); break; }
    if (s[j] === ';') { out.push({ head: s.slice(i, j).trim(), body: null }); i = j + 1; continue; }
    let depth = 0, k = j;
    for (; k < s.length; k++) { if (s[k] === '{') depth++; else if (s[k] === '}') { depth--; if (depth === 0) break; } }
    out.push({ head: s.slice(i, j).trim(), body: s.slice(j + 1, k) }); i = k + 1;
  }
  return out;
}

function validate(id, photoIds) {
  const dir = join(siteT, id);
  const fails = []; const warns = [];
  const F = (m) => fails.push(m); const W = (m) => warns.push(m);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) { F(`missing folder site/t/${id}`); return { fails, warns }; }
  for (const f of ['index.html', 'tokens.css', 'styles.css', 'template.json', 'spec.md'])
    if (!existsSync(join(dir, f))) F(`missing ${f}`);
  if (fails.length) return { fails, warns };

  // tokens.css
  const tokens = stripComments(readFileSync(join(dir, 'tokens.css'), 'utf8'));
  for (const st of topLevel(tokens)) {
    const h = st.head;
    const ok = h === ':root' || /^:root\s*\[data-theme/.test(h) || /^\[data-theme/.test(h) ||
      /^@media\s*\(prefers-color-scheme/.test(h) || /^@media\s*\(prefers-reduced-motion/.test(h);
    if (!ok) F(`tokens.css: unexpected top-level block "${h.slice(0, 60)}" (only :root / theme blocks allowed)`);
  }
  const declared = new Set((tokens.match(/--[a-z0-9-]+(?=\s*:)/g) || []));
  const missing = REQUIRED_TOKENS.filter((t) => !declared.has(t));
  if (missing.length) F(`tokens.css: missing shared tokens: ${missing.join(' ')}`);

  // styles.css
  const stylesRaw = readFileSync(join(dir, 'styles.css'), 'utf8');
  const styles = stripComments(stylesRaw).trim();
  if (!LAYER_DECL.test(styles)) F('styles.css: must start with "@layer reset, base, layout, components, utilities;"');
  for (const st of topLevel(styles)) {
    const h = st.head;
    if (st.body === null) { if (!/^@layer\b/.test(h) && !/^@import\b/.test(h)) F(`styles.css: unlayered statement "${h.slice(0, 60)}"`); continue; }
    if (/^@layer\s+(reset|base|layout|components|utilities)\s*$/.test(h)) continue;
    if (/^@(keyframes|property|font-face|-webkit-keyframes)\b/.test(h)) continue;
    if (/^@(media|supports|container)\b/.test(h)) {
      const inner = topLevel(st.body);
      if (inner.some((x) => !/^@layer\s+(reset|base|layout|components|utilities)\s*$/.test(x.head) && !/^@keyframes/.test(x.head)))
        F(`styles.css: "${h.slice(0, 50)}" contains rules outside a layer`);
      continue;
    }
    F(`styles.css: unlayered rule "${h.slice(0, 60)}"`);
  }
  const rawColor = styles.match(/#[0-9a-fA-F]{3,8}\b|\b(rgb|rgba|hsl|hsla|oklch|oklab|lab|lch)\(\s*[\d.]/g) || [];
  if (rawColor.length) F(`styles.css: ${rawColor.length} raw color value(s), e.g. ${rawColor.slice(0, 3).join(', ')} (use tokens)`);
  const rawFonts = (styles.match(/font-family\s*:\s*[^;}]+/g) || []).filter((d) => !/var\(--/.test(d) && !/inherit|initial|unset/.test(d));
  if (rawFonts.length) F(`styles.css: font-family without a token: ${rawFonts.slice(0, 2).join(' | ')}`);
  const rawSizes = (styles.match(/font-size\s*:\s*[^;}]+/g) || []).filter((d) => /\d(px|rem)\b/.test(d) && !/var\(--/.test(d));
  if (rawSizes.length) F(`styles.css: font-size without a token: ${rawSizes.slice(0, 3).join(' | ')}`);
  if (/\b100vh\b/.test(styles)) F('styles.css: 100vh (use 100dvh)');
  if (/transition\s*:\s*all\b/.test(styles)) F('styles.css: transition: all');
  if (/(@keyframes|transition|animation)/.test(styles) && !/prefers-reduced-motion/.test(styles + readFileSync(join(dir, 'tokens.css'), 'utf8')))
    F('styles.css: motion without a prefers-reduced-motion rule');
  if (!/text-wrap\s*:\s*balance/.test(styles)) F('styles.css: no text-wrap: balance on headings');
  if (!/:focus-visible/.test(styles)) F('styles.css: no :focus-visible styles');

  // index.html
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  if (!/<html[^>]*\blang=/.test(html)) F('index.html: <html> without lang');
  const h1 = (html.match(/<h1\b/g) || []).length; if (h1 !== 1) F(`index.html: ${h1} <h1> elements (need exactly 1)`);
  if (!/<title>[^<]{3,}<\/title>/.test(html)) F('index.html: missing <title>');
  if (!/<meta[^>]+name=["']description["']/.test(html)) F('index.html: missing meta description');
  if (!/<meta[^>]+name=["']viewport["']/.test(html)) F('index.html: missing viewport meta');
  if (!/href=["']tokens\.css["']/.test(html) || !/href=["']styles\.css["']/.test(html)) F('index.html: must link tokens.css and styles.css');
  if (!/class=["'][^"']*skip/.test(html)) F('index.html: no skip link (class containing "skip")');
  if (!/<main\b/.test(html)) F('index.html: no <main> landmark');
  if (!/fictional business/i.test(html)) F('index.html: footer disclosure "... is a fictional business ..." missing');
  if (!/href=["']\.\.\/\.\.\/["']/.test(html)) F('index.html: disclosure link to the gallery (href="../../") missing');
  if (/<script[^>]+src=["']https?:/i.test(html)) F('index.html: external script (no CDNs or frameworks)');
  const badStyle = html.match(/\sstyle=["'](?!\s*--)[^"']*["']/g) || [];
  if (badStyle.length) F(`index.html: ${badStyle.length} inline style attribute(s) that are not custom-property hooks`);
  if (/lorem ipsum|john doe|jane doe|\bacme\b/i.test(html)) F('index.html: placeholder copy');
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  imgs.forEach((tag, n) => {
    if (!/\balt=/.test(tag)) F(`index.html: <img> #${n + 1} without alt`);
    if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) F(`index.html: <img> #${n + 1} without width/height`);
  });
  const urls = [...html.matchAll(/https?:\/\/[^\s"'<>),]+/g)].map((m) => m[0]);
  for (const u of urls) {
    if (/images\.(pexels|unsplash)\.com/.test(u)) {
      const pid = photoId(u);
      if (!pid || !photoIds.has(pid)) F(`index.html: image not in verified pools: ${u.slice(0, 90)}`);
    } else if (/\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(u)) {
      F(`index.html: image from an unverified host: ${u.slice(0, 90)}`);
    }
  }
  if (!imgs.length) W('index.html: no <img> at all (fine for some style templates, unusual for business templates)');

  // template.json
  let meta = null;
  try { meta = JSON.parse(readFileSync(join(dir, 'template.json'), 'utf8')); } catch (e) { F(`template.json: invalid JSON (${e.message})`); }
  if (meta) {
    const need = ['id', 'title', 'kind', 'summary', 'best_for', 'voice', 'reference', 'aesthetic', 'theme', 'fonts', 'palette', 'icons', 'layouts', 'sections', 'components', 'motion', 'photos', 'critic', 'lint', 'created'];
    for (const k of need) if (!(k in meta)) F(`template.json: missing "${k}"`);
    if (meta.id !== id) F(`template.json: id "${meta.id}" does not match folder "${id}"`);
    if (!['business', 'style'].includes(meta.kind)) F('template.json: kind must be business or style');
    if (meta.kind === 'business' && (!meta.vertical || !meta.option || !meta.business?.name)) F('template.json: business templates need vertical, option, business.name');
    if (meta.kind === 'style' && (!meta.principle || !Array.isArray(meta.do) || !Array.isArray(meta.dont))) F('template.json: style templates need principle, do, dont');
    if (!meta.fonts?.display?.family || !meta.fonts?.body?.family) F('template.json: fonts.display.family and fonts.body.family required');
    for (const k of ['bg', 'surface', 'fg', 'muted', 'accent', 'accent_on']) if (!meta.palette?.[k]) F(`template.json: palette.${k} missing`);
    if (!Array.isArray(meta.sections) || meta.sections.length < 4) F('template.json: sections should list at least 4 sections');
    if (!Array.isArray(meta.voice) || meta.voice.length !== 3) W('template.json: voice should have exactly 3 words');
    for (const p of meta.photos || []) { const pid = photoId(p.url); if (pid && !photoIds.has(pid)) F(`template.json: photo not in pools: ${p.url}`); }
  }

  // spec.md
  const spec = readFileSync(join(dir, 'spec.md'), 'utf8');
  const lines = spec.split('\n').length; if (lines < 60) F(`spec.md: ${lines} lines (need 60-200)`);

  return { fails, warns };
}

const args = process.argv.slice(2);
if (!args.length) { console.error('usage: validate.mjs <id> [...] | --all'); process.exit(2); }
const ids = args[0] === '--all' ? (existsSync(siteT) ? readdirSync(siteT).filter((d) => statSync(join(siteT, d)).isDirectory()) : []) : args;
const photoIds = loadPhotoIds();
let bad = 0;
for (const id of ids) {
  const { fails, warns } = validate(id, photoIds);
  if (fails.length) bad++;
  console.log(`${fails.length ? 'FAIL' : 'PASS'}  ${id}${warns.length ? `  (${warns.length} warning${warns.length > 1 ? 's' : ''})` : ''}`);
  for (const f of fails) console.log(`   x ${f}`);
  for (const w of warns) console.log(`   ! ${w}`);
}
if (ids.length > 1) console.log(`\n${ids.length - bad}/${ids.length} passed`);
process.exit(bad ? 1 : 0);
