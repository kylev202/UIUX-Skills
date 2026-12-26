#!/usr/bin/env node
// hub/build.mjs: builds the all-in-one template hub into _site/ (deployed to GitHub Pages by
// .github/workflows/hub.yml on every push to main).
//
// The front page (index.html) is the website picker, from hub/picker/. The library is library.html
// (hub/library.mjs): one search over everything, and every skill and reference doc as a readable page,
// on the shelves in hub/shelves.json. Websites, templates, effects and backgrounds are in gallery.html.
//
// The icon browser is icons.html (hub/icons.html, with the data from core-design/icon-library).
//
// It scans the repo, so new templates appear without editing the hub:
//   templates/website-library/NN-name/index.html      -> Websites (meta from website-library/SKILL.md table)
//   templates/<name>/SKILL.md + an .html example      -> Templates (category from name, or `hub-category:` in frontmatter)
//   core-design/unslop/references/library/components/effects/*.html -> Effects (description from header comment)
//   templates/website-library/backgrounds/index.json  -> Backgrounds
//
// Usage: node hub/build.mjs [--thumbs] [--out _site]
//   --thumbs-from <dir>  reuse thumbnails from an earlier build (quick local rebuilds)
//   --thumbs  render a thumbnail for every page without one (needs Playwright + Chromium)
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, cpSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname, relative, resolve, basename, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { buildPicker } from './picker/build.mjs';
import { createRequire } from 'node:module';
import { buildLibrary, shell, share } from './library.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const OUT = resolve(ROOT, args.includes('--out') ? args[args.indexOf('--out') + 1] : '_site');
const THUMBS = args.includes('--thumbs');
const REPO = process.env.GITHUB_REPOSITORY || 'kylev202/UIUX-Skills';
const BRANCH = process.env.GITHUB_REF_NAME || 'main';
const [OWNER, NAME] = REPO.split('/');
const SITE = process.env.HUB_SITE_URL || `https://${OWNER.toLowerCase()}.github.io/${NAME}/`;
const rel = p => relative(ROOT, p).split('\\').join('/');
const read = p => readFileSync(p, 'utf8');
const isDir = p => existsSync(p) && statSync(p).isDirectory();
const warn = [];

/* ---------- helpers ---------- */
function frontmatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---/); if (!m) return {};
  const out = {}; const lines = m[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const k = lines[i].match(/^([a-zA-Z_-]+):\s*(.*)$/); if (!k) continue;
    let v = k[2].trim();
    if (v === '|' || v === '>' || v === '|-' || v === '>-') { const buf = []; while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) buf.push(lines[++i].trim()); v = buf.join(' '); }
    else if (v === '') { const buf = []; while (i + 1 < lines.length && /^\s+-\s/.test(lines[i + 1])) buf.push(lines[++i].replace(/^\s+-\s*/, '').replace(/^"|"$/g, '')); v = buf; }
    else v = v.replace(/^"|"$/g, '');
    out[k[1]] = v;
  }
  return out;
}
const clip = (s, n = 220) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
const titleCase = s => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).replace(/\bUi\b/g, 'UI').replace(/\bPpt\b/g, 'PPT').replace(/\bSaas\b/g, 'SaaS').replace(/\bOkrs\b/g, 'OKRs').replace(/\bNyt\b/g, 'NYT').replace(/\bWebgl\b/g, 'WebGL').replace(/\bPm\b/g, 'PM').replace(/\bFaq\b/g, 'FAQ').replace(/\b3d\b/gi, '3D').replace(/\bMacos\b/g, 'macOS');
function findHtml(dir, depth = 3) {
  const pref = ['example.html', 'index.html'];
  for (const p of pref) if (existsSync(join(dir, p))) return join(dir, p);
  const found = [];
  const walk = (d, n) => { if (n < 0) return; for (const f of readdirSync(d)) { const p = join(d, f); if (f.startsWith('.') || f === 'node_modules') continue; if (isDir(p)) walk(p, n - 1); else if (extname(f) === '.html') found.push(p); } };
  walk(dir, depth);
  found.sort((a, b) => (/example|demo|index|template/.test(basename(b)) - /example|demo|index|template/.test(basename(a))) || a.length - b.length);
  return found[0] || null;
}
const CATS = [
  ['Decks', /(^|-)deck|ppt|slides?/],
  ['Video frames', /^frame-|motion-frames|hyperframes|video/],
  ['Wireframes', /^wireframe/],
  ['Social and posters', /^card-|^social-|poster/],
  ['Dashboards and reports', /dashboard|report|kanban|okrs/],
  ['Apps and mockups', /mobile|app|mockup/],
  ['Documents', /^doc-|invoice|notes|spec|resume|weekly|release/],
  ['Web pages', /web|landing|page|blog|article|login|contact|waitlist|email/],
];
const categoryOf = (name, fm) => fm['hub-category'] || (CATS.find(([, re]) => re.test(name)) || ['Other'])[0];

/* ---------- 1. websites ---------- */
const WL = join(ROOT, 'templates/website-library');
const wlSkill = existsSync(join(WL, 'SKILL.md')) ? read(join(WL, 'SKILL.md')) : '';
const rows = {};
for (const line of wlSkill.split('\n')) { const m = line.match(/^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/); if (m) rows[m[2]] = { type: m[3].trim(), look: m[4].trim(), features: m[5].trim() }; }
const websites = [];
for (const f of (isDir(WL) ? readdirSync(WL) : []).sort()) {
  const dir = join(WL, f); if (!/^\d{2}-/.test(f) || !existsSync(join(dir, 'index.html'))) continue;
  const html = read(join(dir, 'index.html')); const meta = rows[f] || {};
  if (!rows[f]) warn.push(`website ${f}: no row in website-library/SKILL.md table (add one for type, look and features)`);
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || titleCase(f.slice(3));
  const brand = titleCase(f.split('-')[1] || f);
  const family = (html.match(/font-family:\s*"([^"]+)"/) || [])[1] || null;
  const preview = ['jpg', 'png', 'webp'].map(e => join(WL, 'previews', `${f.slice(0, 2)}-${f.split('-')[1]}.${e}`)).find(existsSync)
    || (isDir(join(WL, 'previews')) ? readdirSync(join(WL, 'previews')).map(x => join(WL, 'previews', x)).find(x => basename(x).startsWith(f.slice(0, 3))) : null);
  websites.push({ id: `website:${f}`, group: 'Websites', category: meta.type || 'Website', title: `${f.slice(0, 2)} ${brand}`, subtitle: title,
    description: clip(meta.features || ''), look: meta.look || '', path: rel(dir), entry: rel(join(dir, 'index.html')), skill: rel(join(WL, 'SKILL.md')),
    thumb: preview ? rel(preview) : null, number: f.slice(0, 2), font: family,
    tags: [meta.type, meta.look, family].filter(Boolean).join(' ') });
}

/* ---------- 2. other templates ---------- */
const templates = [];
for (const name of readdirSync(join(ROOT, 'templates')).sort()) {
  const dir = join(ROOT, 'templates', name); if (name === 'website-library' || !isDir(dir) || !existsSync(join(dir, 'SKILL.md'))) continue;
  const fm = frontmatter(read(join(dir, 'SKILL.md')));
  if (fm['hub-hidden'] === 'true') continue;
  const entry = findHtml(dir);
  if (!entry) warn.push(`template ${name}: no .html example found (card shows without a preview)`);
  const desc = fm.en_description || fm.description || '';
  templates.push({ id: `template:${name}`, group: 'Templates', category: categoryOf(name, fm), title: fm.en_name && fm.en_name.length < 40 ? fm.en_name : titleCase(name), subtitle: name,
    description: clip(desc), path: rel(dir), entry: entry ? rel(entry) : null, skill: rel(join(dir, 'SKILL.md')), thumb: null,
    tags: [name, ...(Array.isArray(fm.triggers) ? fm.triggers : [])].join(' ') });
}

/* ---------- 3. effects ---------- */
const FX = join(ROOT, 'core-design/unslop/references/library/components/effects');
const effects = [];
for (const f of (isDir(FX) ? readdirSync(FX) : []).filter(x => x.endsWith('.html')).sort()) {
  const html = read(join(FX, f)); const c = (html.match(/<!--([\s\S]*?)-->/) || [])[1] || '';
  const lines = c.split('\n').map(l => l.trim()).filter(Boolean);
  const first = lines.find(l => !/^\w[\w-]*:\s*$/.test(l)) || '';
  const use = (lines.find(l => /^Use:/.test(l)) || '').replace(/^Use:\s*/, '');
  effects.push({ id: `effect:${f.replace('.html', '')}`, group: 'Effects', category: 'Motion and effects', title: titleCase(f.replace('.html', '')), subtitle: f,
    description: clip(first.replace(/^[\w-]+:\s*/, '') + (use ? ' Use: ' + use : '')), path: rel(join(FX, f)), entry: rel(join(FX, f)), skill: 'core-design/unslop/references/library/motion.md', thumb: null, tags: c.slice(0, 600) });
}

/* ---------- 4. backgrounds ---------- */
const BGI = join(WL, 'backgrounds/index.json');
const bgCatalog = existsSync(BGI) ? JSON.parse(read(BGI)).backgrounds : [];
const backgrounds = bgCatalog.map(b => ({ id: `background:${b.id}`, group: 'Backgrounds', category: titleCase(b.kind), title: titleCase(b.id), subtitle: `${b.width}×${b.height} · ${b.tone}`,
  description: clip(`${b.mood.join(', ').replace(/^./, c => c.toUpperCase())}. Suits ${b.suits.join(', ')}. ${b.notes}`), path: rel(join(WL, 'backgrounds', b.file)), entry: null, image: rel(join(WL, 'backgrounds', b.file)),
  skill: rel(join(WL, 'backgrounds/README.md')), thumb: rel(join(WL, 'backgrounds', b.file)), tags: [b.kind, b.tone, ...b.mood, ...b.suits].join(' '), data: b }));

const items = [...websites, ...templates, ...effects, ...backgrounds];
const manifest = { name: 'UIUX Skills hub', repo: REPO, branch: BRANCH, site: SITE, generatedAt: new Date().toISOString(),
  counts: { websites: websites.length, templates: templates.length, effects: effects.length, backgrounds: backgrounds.length },
  items };

/* ---------- write the site ---------- */
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const p of ['templates', 'core-design/unslop/references/library/components/effects']) cpSync(join(ROOT, p), join(OUT, p), { recursive: true, filter: s => !/\/(\.unslop|node_modules)(\/|$)/.test(s) });
mkdirSync(join(OUT, 'hub', 'thumbs'), { recursive: true });
{ const g = read(join(ROOT, 'hub', 'index.html')); const of = re => g.match(re)[1]; writeFileSync(join(OUT, 'gallery.html'), g.replace('</title>', '</title>\n' + share({ title: of(/<title>(.*?)</), description: of(/name="description" content="(.*?)"/), url: SITE + 'gallery.html' }))); } copyFileSync(join(ROOT, 'hub', 'library.css'), join(OUT, 'hub', 'library.css')); copyFileSync(join(ROOT, 'hub', 'AGENTS.md'), join(OUT, 'agents.md'));
writeFileSync(join(OUT, '.nojekyll'), '');

/* main page: the website picker */
buildPicker({ OUT, SITE });

/* library: skills and docs as pages, and library.json; library.html is written last */
const lib = buildLibrary({ ROOT, OUT, REPO, BRANCH, SITE });
warn.push(...lib.warn);

/* icon browser: the page, plus the icon data and search code it loads */
const IC = join(ROOT, 'core-design/icon-library');
const iconSets = JSON.parse(read(join(IC, 'data/sets.json'))).sets;
const iconCount = iconSets.reduce((n, s) => n + s.count, 0).toLocaleString('en');
cpSync(join(IC, 'data'), join(OUT, 'hub', 'icons'), { recursive: true });
for (const f of ['search.js', 'related.js', 'motions.js', 'LICENSE']) copyFileSync(join(IC, 'vendor/icons-d2', f), join(OUT, 'hub', 'icons', f));
copyFileSync(join(IC, 'LICENSE-ICONS.md'), join(OUT, 'hub', 'icons', 'LICENSE-ICONS.md'));
writeFileSync(join(OUT, 'icons.html'), shell({ title: 'Icons · Library', description: `Search ${iconCount} free icons, pick a style, and copy or download the one you need.`, depth: 0, page: 'icons.html',
  body: read(join(ROOT, 'hub', 'icons.html')).replace('{{COUNT}}', iconCount).replace('{{SETS}}', iconSets.length).replace('{{REPO}}', REPO) }));

/* thumbnails */
const FROM = process.argv.includes('--thumbs-from') && process.argv[process.argv.indexOf('--thumbs-from') + 1];
if (FROM) for (const it of items) { const f = it.id.replace(/[^a-z0-9]+/gi, '-') + '.jpg'; if (!it.thumb && existsSync(join(FROM, f))) { copyFileSync(join(FROM, f), join(OUT, 'hub/thumbs', f)); it.thumb = 'hub/thumbs/' + f; } }
if (THUMBS) {
  let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { try { ({ chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright')); } catch { console.warn('playwright not found: skipping thumbnails'); } }
  if (chromium) {
    const browser = await chromium.launch();
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 0.5, reducedMotion: 'reduce' });
    for (const it of items) {
      if (it.thumb || !it.entry) continue;
      const slug = it.id.replace(/[^a-z0-9]+/gi, '-'); const page = await ctx.newPage();
      try { await page.goto(pathToFileURL(join(OUT, it.entry)).href, { waitUntil: 'load', timeout: 20000 }); await page.waitForTimeout(700);
        await page.screenshot({ path: join(OUT, 'hub', 'thumbs', slug + '.jpg'), type: 'jpeg', quality: 72 }); it.thumb = `hub/thumbs/${slug}.jpg`; }
      catch (e) { warn.push(`thumbnail failed for ${it.id}: ${e.message.split('\n')[0]}`); }
      await page.close();
    }
    await browser.close();
  }
}

/* library front door, once the thumbnails exist */
const solar = JSON.parse(gunzipSync(readFileSync(join(IC, 'data/solar.json.gz'))).toString());
const iconSvgs = ['cup-hot', 'camera', 'leaf', 'rocket-2', 'heart', 'bell', 'sun', 'plane'].map(n => solar.find(r => r[1] === n && r[2] === 'bold')).filter(Boolean).map(r => `<svg viewBox="0 0 24 24">${r[5]}</svg>`);
lib.writeHome({ items, iconCount, iconSvgs });
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
writeFileSync(join(OUT, 'hub', 'manifest.js'), '// Generated by hub/build.mjs\nwindow.HUB = ' + JSON.stringify(manifest) + ';\n');
const line = it => `- [${it.title}](${SITE}${it.group === 'Websites' && it.entry ? it.entry : 'gallery.html#/view/' + encodeURIComponent(it.id)}) (${it.category}): ${it.description} Source: ${it.path}`;
const libEntry = s => (lib.skills.find(k => k.path === s) || { entry: 'SKILL.md' }).entry;
const libLine = s => `- [${s}](${SITE}library/${s}/${libEntry(s).replace(/\.md$/, '.html')}): raw https://raw.githubusercontent.com/${REPO}/${BRANCH}/${s}/${libEntry(s)}`;
writeFileSync(join(OUT, 'llms.txt'), `# UIUX Skills library

> The front page (${SITE}) helps people without design words pick a website and copies instructions for Claude. The rest is a reference library of design and front-end skills for AI agents, in ${REPO}: ${lib.skills.length} skills and ${lib.docPages.length} documents, shelved in the order a website gets made, plus a gallery of every template. Generated ${manifest.generatedAt.slice(0, 10)} from the repo, so it always matches main.

- Library index for agents: ${SITE}library.json (shelves, skills, every doc with its page and raw URL)
- Start any build with production/stack-currency: it checks versions and browser support live
- Icons: ${SITE}icons.html (${iconCount} icons, for people); agents use the script in core-design/icon-library
- Template gallery index: ${SITE}manifest.json (all items, paths and previews)
- How agents should use the templates: ${SITE}agents.md
- Repo: https://github.com/${REPO} (branch ${BRANCH}); raw files: https://raw.githubusercontent.com/${REPO}/${BRANCH}/<path>

## Library shelves
${lib.shelves.map(sh => `### ${sh.title}\n${sh.items.filter(x => typeof x === 'string').map(libLine).join('\n')}${sh.items.some(x => typeof x !== 'string') ? '\n' + sh.items.filter(x => typeof x !== 'string').map(g => `- Not written yet: ${g.gap} (${g.note})`).join('\n') : ''}`).join('\n\n')}

## Websites (${websites.length})
${websites.map(line).join('\n')}

## Templates (${templates.length})
${templates.map(line).join('\n')}

## Effects (${effects.length})
${effects.map(line).join('\n')}

## Backgrounds (${backgrounds.length})
${backgrounds.map(line).join('\n')}
`);
console.log(`library: ${lib.skills.length} skills, ${lib.docPages.length} doc pages on ${lib.shelves.length} shelves`);
console.log(`gallery: ${items.length} items (${websites.length} websites, ${templates.length} templates, ${effects.length} effects, ${backgrounds.length} backgrounds) -> ${rel(OUT) || OUT}`);
console.log(`thumbnails: ${items.filter(i => i.thumb).length}/${items.length}${THUMBS ? '' : ' (run with --thumbs to render the rest)'}`);
if (warn.length) console.log('warnings:\n  ' + warn.join('\n  '));
