#!/usr/bin/env node
// hub/build.mjs: builds the all-in-one template hub into _site/ (deployed to GitHub Pages by
// .github/workflows/hub.yml on every push to main).
//
// It scans the repo, so new templates appear without editing the hub:
//   templates/website-library/NN-name/index.html      -> Websites (meta from website-library/SKILL.md table)
//   templates/<name>/SKILL.md + an .html example      -> Templates (category from name, or `hub-category:` in frontmatter)
//   core-design/unslop/references/library/components/effects/*.html -> Effects (description from header comment)
//   templates/website-library/backgrounds/index.json  -> Backgrounds
//
// Usage: node hub/build.mjs [--thumbs] [--out _site]
//   --thumbs  render a thumbnail for every page without one (needs Playwright + Chromium)
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync, cpSync, rmSync, copyFileSync } from 'node:fs';
import { join, dirname, relative, resolve, basename, extname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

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
const websites = [], fonts = [], accents = [];
for (const f of (isDir(WL) ? readdirSync(WL) : []).sort()) {
  const dir = join(WL, f); if (!/^\d{2}-/.test(f) || !existsSync(join(dir, 'index.html'))) continue;
  const html = read(join(dir, 'index.html')); const meta = rows[f] || {};
  if (!rows[f]) warn.push(`website ${f}: no row in website-library/SKILL.md table (add one for type, look and features)`);
  const title = (html.match(/<title>([^<]+)<\/title>/) || [])[1] || titleCase(f.slice(3));
  const brand = titleCase(f.split('-')[1] || f);
  const root = (html.match(/:root\s*{([^}]*)}/) || [])[1] || '';
  const vars = Object.fromEntries([...root.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]));
  const accentVar = ['--accent', '--on', '--matcha', '--link', '--butter', '--sage', '--copper'].find(v => vars[v] && /^#|rgb|oklch|hsl/.test(vars[v])) || null;
  const hooks = { nav: /data-hub="nav"/.test(html), hero: /data-hub="hero"/.test(html) };
  if (!hooks.nav) warn.push(`website ${f}: no data-hub="nav" hook (nav styles and the mobile bar fall back to nav[aria-label="Main"])`);
  const fontFiles = isDir(join(dir, 'fonts')) ? readdirSync(join(dir, 'fonts')).filter(x => x.endsWith('.woff2')) : [];
  const family = (html.match(/font-family:\s*"([^"]+)"/) || [])[1] || null;
  if (fontFiles[0] && family && !fonts.some(x => x.family === family)) fonts.push({ id: family.toLowerCase().replace(/\s+/g, '-'), family, url: rel(join(dir, 'fonts', fontFiles[0])), from: f });
  if (accentVar) accents.push({ hex: vars[accentVar], from: brand });
  const preview = ['jpg', 'png', 'webp'].map(e => join(WL, 'previews', `${f.slice(0, 2)}-${f.split('-')[1]}.${e}`)).find(existsSync)
    || (isDir(join(WL, 'previews')) ? readdirSync(join(WL, 'previews')).map(x => join(WL, 'previews', x)).find(x => basename(x).startsWith(f.slice(0, 3))) : null);
  websites.push({ id: `website:${f}`, group: 'Websites', category: meta.type || 'Website', title: `${f.slice(0, 2)} ${brand}`, subtitle: title,
    description: clip(meta.features || ''), look: meta.look || '', path: rel(dir), entry: rel(join(dir, 'index.html')), skill: rel(join(WL, 'SKILL.md')),
    thumb: preview ? rel(preview) : null, number: f.slice(0, 2), accentVar, accent: accentVar ? vars[accentVar] : null, font: family, hooks,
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

/* ---------- options the customizer can pull from the library ---------- */
const options = {
  nav: [['default', 'Template default'], ['glass', 'Glass pill'], ['underline', 'Underline'], ['dark', 'Solid pill']].map(([id, label]) => ({ id, label })),
  bar: [['none', 'None'], ['pill', 'Sliding pill'], ['label', 'Expanding label'], ['line', 'Icon line']].map(([id, label]) => ({ id, label, source: 'core-design/unslop/references/library/components/effects/tab-bars.html' })),
  fonts, accents: accents.filter((a, i, s) => s.findIndex(x => x.hex.toLowerCase() === a.hex.toLowerCase()) === i),
  backgrounds: bgCatalog.map(b => ({ id: b.id, url: rel(join(WL, 'backgrounds', b.file)), scrim: b.scrim && !b.scrim.startsWith('none') ? b.scrim : null, ink: b.ink, focal: b.focal, tone: b.tone, kind: b.kind, pairs: b.pairsWithTemplates })),
};

const items = [...websites, ...templates, ...effects, ...backgrounds];
const manifest = { name: 'UIUX Skills hub', repo: REPO, branch: BRANCH, site: SITE, generatedAt: new Date().toISOString(),
  counts: { websites: websites.length, templates: templates.length, effects: effects.length, backgrounds: backgrounds.length },
  howToCustomize: 'Append hub/customize.js to a website template with a config, or open the hub viewer. See agents.md.', options, items };

/* ---------- write the site ---------- */
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const p of ['templates', 'core-design/unslop/references/library/components/effects']) cpSync(join(ROOT, p), join(OUT, p), { recursive: true, filter: s => !/\/(\.unslop|node_modules)(\/|$)/.test(s) });
mkdirSync(join(OUT, 'hub', 'thumbs'), { recursive: true });
for (const f of ['index.html', 'customize.js', 'AGENTS.md']) copyFileSync(join(ROOT, 'hub', f), join(OUT, f === 'index.html' ? 'index.html' : f === 'AGENTS.md' ? 'agents.md' : join('hub', f)));
writeFileSync(join(OUT, '.nojekyll'), '');

/* thumbnails */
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

writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
writeFileSync(join(OUT, 'hub', 'manifest.js'), '// Generated by hub/build.mjs\nwindow.HUB = ' + JSON.stringify(manifest) + ';\n');
const line = it => `- [${it.title}](${SITE}#/view/${encodeURIComponent(it.id)}) (${it.category}): ${it.description} Source: ${it.path}`;
writeFileSync(join(OUT, 'llms.txt'), `# ${manifest.name}

> Every design template in ${REPO}, previewable and customizable. Generated ${manifest.generatedAt.slice(0, 10)} from the repo, so it always matches main.

- Machine-readable index: ${SITE}manifest.json (all items, paths, previews, and the customizer's options)
- How agents should use and customize templates: ${SITE}agents.md
- Customizer runtime: ${SITE}hub/customize.js
- Repo: https://github.com/${REPO} (branch ${BRANCH}); raw files: https://raw.githubusercontent.com/${REPO}/${BRANCH}/<path>

## Websites (${websites.length})
${websites.map(line).join('\n')}

## Templates (${templates.length})
${templates.map(line).join('\n')}

## Effects (${effects.length})
${effects.map(line).join('\n')}

## Backgrounds (${backgrounds.length})
${backgrounds.map(line).join('\n')}
`);
console.log(`hub: ${items.length} items (${websites.length} websites, ${templates.length} templates, ${effects.length} effects, ${backgrounds.length} backgrounds) -> ${rel(OUT) || OUT}`);
console.log(`thumbnails: ${items.filter(i => i.thumb).length}/${items.length}${THUMBS ? '' : ' (run with --thumbs to render the rest)'}`);
if (warn.length) console.log('warnings:\n  ' + warn.join('\n  '));
