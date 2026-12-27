// hub/library.mjs: builds the library half of the hub. Every skill's SKILL.md and reference
// docs become readable pages under _site/library/, arranged on the shelves in hub/shelves.json.
// Called from hub/build.mjs. No dependencies: it carries a small Markdown renderer.
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname, relative, extname, basename, posix } from 'node:path';

const GROUPS = ['production', 'engineering', 'core-design', 'motion', 'styles', 'design-systems', 'image-direction', 'workflow', 'artifacts', 'charles', 'templates'];
const SKIP_DIRS = new Set(['node_modules', '_archive', 'evals', 'vendor', 'fonts', '.unslop', 'previews', 'thumbs', 'assets']);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[`*_~[\]()]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';

/* ---------- frontmatter ---------- */
function splitFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return [{}, md];
  const fm = {}; const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const k = lines[i].match(/^([A-Za-z][\w-]*):\s*(.*)$/); if (!k) continue;
    let v = k[2].trim();
    if (/^[|>]-?$/.test(v)) { const buf = []; while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) buf.push(lines[++i].trim()); v = buf.join(' '); }
    fm[k[1]] = v.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').replace(/\\"/g, '"');
  }
  return [fm, md.slice(m[0].length)];
}

/* ---------- markdown ---------- */
// Handles what the library's docs use: ATX headings, paragraphs, nested lists and task lists,
// fenced code, tables, blockquotes, rules, inline code, emphasis, links and images.
// Raw HTML is escaped, never executed.
function inline(text, link) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = esc(s);
  s = s.replace(/!\[([^\]]*)\]\(\s*(?:&lt;)?([^)\s]+?)(?:&gt;)?(?:\s+&quot;[^&]*&quot;)?\s*\)/g, (_, alt, href) => `<img src="${esc(link(href, true))}" alt="${alt}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(\s*(?:&lt;)?([^)\s]+?)(?:&gt;)?(?:\s+&quot;[^&]*&quot;)?\s*\)/g, (_, label, href) => { const u = link(href.replace(/&amp;/g, '&'), false); return `<a href="${esc(u)}"${/^https?:/.test(u) ? ' rel="noopener"' : ''}>${label}</a>`; });
  s = s.split(/(<a\b[^>]*>.*?<\/a>|<img\b[^>]*>)/).map((part, k) => k % 2 ? part : part.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, (_, pre, u) => `${pre}<a href="${u}" rel="noopener">${u}</a>`)).join('');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>').replace(/(^|[^\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>').replace(/~~([^~]+)~~/g, '<del>$1</del>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
}

export function renderMarkdown(md, link) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const out = [], toc = [], ids = new Map();
  const uid = t => { let b = slug(t), n = ids.get(b) || 0; ids.set(b, n + 1); return n ? `${b}-${n}` : b; };
  let i = 0;
  const isBlockStart = l => /^(#{1,6})\s|^```|^~~~|^\s*>|^\s*([-*+]|\d+[.)])\s|^\s*(\*\s*\*\s*\*|-\s*-\s*-|_\s*_\s*_)[\s*_-]*$/.test(l) || /^\|.*\|\s*$/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(```+|~~~+)\s*([\w+-]*)/))) {
      const fence = m[1], lang = m[2]; const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith(fence)) buf.push(lines[i++]);
      i++; out.push(`<pre${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`); continue;
    }
    if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) {
      const lvl = m[1].length, html = inline(m[2], link), id = uid(m[2]);
      if (lvl === 2 || lvl === 3) toc.push({ lvl, id, text: html.replace(/<[^>]+>/g, '') });
      out.push(`<h${lvl} id="${id}">${html}${lvl > 1 ? ` <a class="anchor" href="#${id}" aria-label="Link to this section">#</a>` : ''}</h${lvl}>`); i++; continue;
    }
    if (/^\s*(\*\s*\*\s*\*|-\s*-\s*-|_\s*_\s*_)[\s*_-]*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const cells = r => r.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
      const head = cells(l), align = cells(lines[i + 1]).map(c => /^:-+:$/.test(c) ? 'center' : /-:$/.test(c) ? 'right' : '');
      i += 2; const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      const td = (t, c, k) => `<${t}${align[k] ? ` style="text-align:${align[k]}"` : ''}>${inline(c, link)}</${t}>`;
      out.push(`<div class="table"><table><thead><tr>${head.map((c, k) => td('th', c, k)).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, k) => td('td', c, k)).join('')}</tr>`).join('')}</tbody></table></div>`); continue;
    }
    if (/^\s*>/.test(l)) {
      const buf = []; while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push(`<blockquote>${renderMarkdown(buf.join('\n'), link).html}</blockquote>`); continue;
    }
    if (/^\s*([-*+]|\d+[.)])\s/.test(l)) {
      // Collect the list (and its indented continuation lines), then build it recursively.
      const item = x => /^\s*([-*+]|\d+[.)])\s/.test(x), indented = x => /^\s+\S/.test(x);
      const buf = [];
      while (i < lines.length) {
        const x = lines[i];
        if (item(x) || indented(x)) { buf.push(x); i++; continue; }
        // A blank line continues the list only if the next line is an item or indented.
        if (!x.trim()) { if (i + 1 < lines.length && (item(lines[i + 1]) || indented(lines[i + 1]))) { buf.push(x); i++; continue; } break; }
        // Lazy continuation: plain text straight after an item line belongs to that item.
        if (!isBlockStart(x) && buf.length && buf[buf.length - 1].trim()) { buf.push('  ' + x); i++; continue; }
        break;
      }
      out.push(list(buf, link)); continue;
    }
    // Always consume the first line, so a line that only looks like a block start (a pipe row
    // without a table separator) can't stall the loop.
    const buf = [lines[i++].trim()]; while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) buf.push(lines[i++].trim());
    out.push(`<p>${inline(buf.join(' '), link)}</p>`);
  }
  return { html: out.join('\n'), toc };
}

function list(lines, link) {
  const base = lines[0].match(/^\s*/)[0].length;
  const ordered = /^\s*\d+[.)]\s/.test(lines[0]);
  const items = []; let cur = null;
  for (const l of lines) {
    const ind = l.match(/^\s*/)[0].length;
    const m = l.match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
    if (m && ind <= base + 1) { cur = { text: [m[2]], sub: [] }; items.push(cur); }
    else if (cur) { if (m || cur.sub.length) cur.sub.push(l); else cur.text.push(l.trim()); }
  }
  const li = it => {
    let t = it.text.join(' ').trim(), box = '';
    const tm = t.match(/^\[([ xX])\]\s+(.*)$/); if (tm) { box = `<input type="checkbox" disabled${tm[1] !== ' ' ? ' checked' : ''}> `; t = tm[2]; }
    const subLines = it.sub.filter(x => x.trim());
    const sub = subLines.length ? (/^\s*([-*+]|\d+[.)])\s/.test(subLines[0]) ? list(subLines, link) : `<p>${inline(subLines.map(x => x.trim()).join(' '), link)}</p>`) : '';
    return `<li${box ? ' class="task"' : ''}>${box}${inline(t, link)}${sub}</li>`;
  };
  return `<${ordered ? 'ol' : 'ul'}>${items.map(li).join('')}</${ordered ? 'ol' : 'ul'}>`;
}

/* ---------- collect skills and docs ---------- */
function mdFiles(dir, depth = 4, base = dir) {
  const out = [];
  for (const f of readdirSync(dir).sort()) {
    if (f.startsWith('.') || SKIP_DIRS.has(f)) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (depth > 0) out.push(...mdFiles(p, depth - 1, base)); }
    else if (extname(f) === '.md') out.push(relative(base, p).split('\\').join('/'));
  }
  return out;
}

export function collectSkills(ROOT) {
  const skills = [];
  for (const g of GROUPS) {
    const gdir = join(ROOT, g); if (!existsSync(gdir)) continue;
    for (const name of readdirSync(gdir).sort()) {
      const dir = join(gdir, name); if (name.startsWith('.') || name.startsWith('_') || !statSync(dir).isDirectory()) continue;
      const entry = existsSync(join(dir, 'SKILL.md')) ? 'SKILL.md' : existsSync(join(dir, 'README.md')) ? 'README.md' : null;
      if (!entry) continue;
      const [fm] = splitFrontmatter(readFileSync(join(dir, entry), 'utf8'));
      let docs = mdFiles(dir).filter(d => d !== entry);
      // Large reference collections (brand-systems has hundreds of files): keep the top level only.
      if (docs.length > 80) docs = docs.filter(d => d.split('/').length <= 2).slice(0, 80);
      docs.sort((a, b) => (a.split('/').length - b.split('/').length) || a.localeCompare(b));
      skills.push({ path: `${g}/${name}`, group: g, name, entry, docs, description: fm.description || fm.en_description || '', title: fm.en_name && fm.en_name.length < 40 ? fm.en_name : name, isSkill: entry === 'SKILL.md' });
    }
  }
  return skills;
}

/* ---------- page shell ---------- */
const FONT = 'templates/website-library/08-torsa-pilates/fonts/instrument-sans-latin-wght-normal.woff2';
// What a tab, a phone's home screen and a shared link show. gallery.html gets the same lines from hub/build.mjs.
const SITE_URL = 'https://kylev202.github.io/UIUX-Skills/';
export const share = ({ title, description, up = '', url }) => `<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description).slice(0, 200)}"><meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${SITE_URL}picker/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff"><link rel="icon" href="${up}picker/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${up}picker/icon-180.png">
`;
export function shell({ title, description, depth, body, page, extraHead = '' }) {
  const up = '../'.repeat(depth);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description).slice(0, 300)}">
${share({ title, description, up, url: SITE_URL + (page || '') })}<link rel="stylesheet" href="${up}hub/library.css">
<link rel="alternate" type="application/json" href="${up}library.json" title="Library index for agents">
${extraHead}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="masthead">
  <a class="mark" href="${up}library.html"><span aria-hidden="true">UI</span>Library</a>
  <nav aria-label="Site"><a href="${up}gallery.html">Websites</a><a href="${up}icons.html">Icons</a><a href="${up}library.html#guides">Guides</a><a class="find" href="${up}index.html">Find your website</a></nav>
</header>
${body}
<script>
document.addEventListener('click', e => { const b = e.target.closest('[data-copy]'); if (!b) return; navigator.clipboard.writeText(b.dataset.copy).then(() => { const t = b.textContent; b.textContent = 'Copied'; setTimeout(() => b.textContent = t, 1400); }); });
</script>
</body>
</html>
`;
}

/* ---------- build ---------- */
export function buildLibrary({ ROOT, OUT, REPO, BRANCH, SITE }) {
  const skills = collectSkills(ROOT);
  const byPath = new Map(skills.map(s => [s.path, s]));
  const shelvesFile = JSON.parse(readFileSync(join(ROOT, 'hub/shelves.json'), 'utf8'));
  const shelves = shelvesFile.shelves.map(s => ({ ...s, items: [...s.items] }));
  const placed = new Set(shelves.flatMap(s => s.items.filter(x => typeof x === 'string')));
  const warn = [];
  for (const s of shelves) for (const x of s.items) if (typeof x === 'string' && !byPath.has(x)) warn.push(`shelves.json lists ${x}, which has no SKILL.md or README.md`);
  // Unshelved skills go to the shelf of their group (templates → templates), or a catch-all.
  const groupShelf = { templates: 'templates', production: 'launch', engineering: 'backend', motion: 'motion', charles: 'review', 'core-design': 'design', 'design-systems': 'system', 'image-direction': 'images', workflow: 'direction', artifacts: 'project', styles: 'design' };
  for (const sk of skills) if (!placed.has(sk.path)) { const sh = shelves.find(s => s.id === groupShelf[sk.group]) || shelves.at(-1); sh.items.push(sk.path); placed.add(sk.path); }

  const GH = `https://github.com/${REPO}/blob/${BRANCH}/`, RAW = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/`;
  const pageOf = (skillPath, doc) => `library/${skillPath}/${doc.replace(/\.md$/i, '.html')}`;
  const docPages = [];

  for (const sk of skills) {
    const all = [sk.entry, ...sk.docs];
    for (const doc of all) {
      const srcRel = `${sk.path}/${doc}`;
      const [fm, body] = splitFrontmatter(readFileSync(join(ROOT, srcRel), 'utf8'));
      const outRel = pageOf(sk.path, doc), depth = outRel.split('/').length - 1;
      const up = '../'.repeat(depth);
      // Links: .md files inside the repo become library pages when they exist there, other
      // repo files go to GitHub, images load from raw.githubusercontent.
      const link = (href, isImg) => {
        if (/^(https?:|mailto:|tel:|#|data:)/.test(href)) return href;
        const [p, hash = ''] = href.split('#');
        const target = posix.normalize(posix.join(posix.dirname(srcRel), p));
        if (isImg) return RAW + target;
        const owner = skills.find(s => target.startsWith(s.path + '/') || target === s.path);
        if (owner && /\.md$/i.test(target)) { const d = target.slice(owner.path.length + 1); if ([owner.entry, ...owner.docs].includes(d)) return up + pageOf(owner.path, d) + (hash ? '#' + hash : ''); }
        if (owner && target === owner.path) return up + pageOf(owner.path, owner.entry);
        return GH + target + (hash ? '#' + hash : '');
      };
      const { html, toc } = renderMarkdown(body, link);
      const h1 = (body.match(/^#\s+(.+)$/m) || [])[1];
      const docTitle = doc === sk.entry ? (h1 ? h1.replace(/[`*]/g, '') : sk.name) : (h1 ? h1.replace(/[`*]/g, '') : basename(doc, '.md'));
      const shelf = shelves.find(s => s.items.includes(sk.path));
      const nav = all.map(d => `<li><a href="${up}${pageOf(sk.path, d)}"${d === doc ? ' aria-current="page"' : ''}>${esc(d === sk.entry ? 'Start here' : d.replace(/\.md$/, ''))}</a></li>`).join('');
      const agentLine = `Read ${srcRel} from ${REPO} (raw: ${RAW}${srcRel}) and follow it.`;
      const bodyHtml = `
<div class="doc">
  <aside class="side" aria-label="${esc(sk.name)} documents">
    <p class="crumb"><a href="${up}library.html#${shelf ? shelf.id : 'guides'}">${esc(shelf ? shelf.title : 'Library')}</a></p>
    <p class="skill-name">${esc(sk.name)}</p>
    ${all.length > 1 ? `<details class="pages" open><summary>${all.length} pages</summary><ol class="docs">${nav}</ol></details><script>if (innerWidth < 821) document.querySelector('.pages').open = false</script>` : ''}
  </aside>
  <main id="main" class="prose">
    <div class="doc-meta"><span>${esc(sk.name)}</span><span class="acts"><button type="button" data-copy="${esc(agentLine)}">Copy for Claude</button></span></div>
    ${doc === sk.entry && fm.description ? (/<\/h1>/.test(html) ? html.replace(/<\/h1>/, `</h1>\n<p class="lede">${esc(fm.description)}</p>`) : `<p class="lede">${esc(fm.description)}</p>\n${html}`) : html}
  </main>
  ${toc.length > 2 ? `<nav class="toc" aria-label="On this page"><p>On this page</p><ol>${toc.map(t => `<li class="l${t.lvl}"><a href="#${t.id}">${esc(t.text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))}</a></li>`).join('')}</ol></nav>` : '<div></div>'}
</div>`;
      mkdirSync(join(OUT, dirname(outRel)), { recursive: true });
      writeFileSync(join(OUT, outRel), shell({ title: `${docTitle} · ${sk.name} · Library`, description: fm.description || `${sk.path}/${doc}`, depth, page: outRel, body: bodyHtml, extraHead: `<link rel="alternate" type="text/markdown" href="${RAW}${srcRel}">\n` }));
      docPages.push({ skill: sk.path, doc, page: outRel, source: srcRel, raw: RAW + srcRel });
    }
  }

  /* home: the shelves */
  const countDocs = sk => 1 + sk.docs.length;
  const shown = shelves.filter(s => s.items.some(x => typeof x === 'string'));
  const shelfHtml = shown.map((s, n) => {
    const rows = s.items.map(x => {
      if (typeof x !== 'string') return ''; // parts nobody has written yet: agents find them in library.json
      const sk = byPath.get(x); if (!sk) return '';
      return `<li class="row" data-q="${esc((sk.path + ' ' + sk.description).toLowerCase())}"><a class="r-name" href="${pageOf(sk.path, sk.entry)}">${esc(sk.name)}</a><span class="r-desc">${esc(sk.description.replace(/\s+/g, ' ').slice(0, 260))}${sk.description.length > 260 ? '…' : ''}</span><span class="r-docs">${countDocs(sk)} ${countDocs(sk) === 1 ? 'page' : 'pages'}</span></li>`;
    }).join('');
    return `<section class="shelf" id="${s.id}" aria-labelledby="h-${s.id}"><div class="shelf-head"><span class="no">${String(n + 1).padStart(2, '0')}</span><div><h2 id="h-${s.id}">${esc(s.title)}</h2><p>${esc(s.blurb)}</p></div></div><ul class="rows">${rows}</ul></section>`;
  }).join('\n');
  // The library's front door: everything in one search, six doors, then the guides on their shelves.
  // Written last, because the pictures on the doors can be thumbnails the build has just made.
  const writeHome = ({ items, iconCount, iconSvgs }) => {
    const of = g => items.filter(i => i.group === g), pic = l => l.filter(i => i.thumb).slice(0, 3).map(i => `<img src="${esc(i.thumb)}" alt="" loading="lazy">`).join('');
    const pick = (g, names) => { const l = of(g), first = names.map(n => l.find(i => i.id.endsWith(n))).filter(Boolean); return [...first, ...l.filter(i => !first.includes(i))]; };
    const door = (cls, href, name, n, line, art) => `<li><a class="door ${cls}" href="${href}"><span class="art" aria-hidden="true">${art}</span><b>${name}</b><span>${line.replace('#', n)}</span></a></li>`;
    const doors = [
      door('wide', 'gallery.html#/show/Websites', 'Websites', of('Websites').length, '# finished ones to click through', ['13-hem', '15-twelve-eighty', '03-mossa'].map(n => `<img src="picker/pic/lib-${n}.webp" alt="">`).join('')),
      door('', 'gallery.html#/show/Templates', 'Templates', of('Templates').length, '#, from posters to dashboards', pic(pick('Templates', ['magazine-poster', 'dashboard', 'simple-deck']))),
      door('', 'gallery.html#/show/Effects', 'Effects', of('Effects').length, '# moving parts to try', pic(pick('Effects', ['tab-bars', 'juice', 'fab-and-menus']))),
      door('', 'gallery.html#/show/Backgrounds', 'Backgrounds', of('Backgrounds').length, '# pictures to put words on', pic(of('Backgrounds'))),
      door('ic', 'icons.html', 'Icons', iconCount, '# to search and copy', iconSvgs.join('')),
      door('gd', '#guides', 'Guides', skills.length, '# on how good websites get made', '<i></i><i></i><i></i>')].join('');
    const index = [...items.map(i => [i.title, i.group.replace(/s$/, ''), i.group === 'Websites' && i.entry ? i.entry : 'gallery.html#/view/' + encodeURIComponent(i.id), `${i.category} ${i.subtitle || ''} ${i.description} ${i.tags || ''}`.toLowerCase().slice(0, 260)]),
      ...shown.flatMap(s => s.items.filter(x => typeof x === 'string' && byPath.get(x)).map(x => { const k = byPath.get(x); return [k.name, 'Guide', pageOf(k.path, k.entry), (s.title + ' ' + k.description).toLowerCase().slice(0, 260)]; }))];
    writeFileSync(join(OUT, 'library.html'), shell({ title: 'Browse the library', depth: 0, page: 'library.html',
      description: `${of('Websites').length} finished websites, ${of('Templates').length} templates, ${of('Effects').length} effects, ${iconCount} icons and ${skills.length} guides on how good websites get made.`,
      body: `
<main id="main" class="home">
  <div class="intro">
    <h1>Browse the library</h1>
    <p>Open anything and try it. Everything here is free to look through.</p>
    <label class="search"><span class="vh">Search the library</span><input id="q" type="search" placeholder="Search: florist, menu, poster, color" autocomplete="off"></label>
    <p class="vh" id="found" role="status"></p>
  </div>
  <ul class="hits" id="hits" hidden></ul>
  <ul class="doors" id="doors">${doors}</ul>
  <section class="guides" id="guides" aria-labelledby="h-guides"><h2 id="h-guides">Guides</h2><p>Claude reads these while it builds. They are written for it, so some get technical.</p>
  <div class="shelves">${shelfHtml}</div></section>
</main>
<script>
const ALL = ${JSON.stringify(index).replace(/</g, '\\u003c')}, $ = s => document.getElementById(s), h = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
$('q').addEventListener('input', () => { const w = $('q').value.trim().toLowerCase().split(/\\s+/).filter(Boolean), on = w.length > 0;
  $('hits').hidden = !on; $('doors').hidden = $('guides').hidden = on; if (!on) { $('found').textContent = ''; return; }
  const score = x => { const t = x[0].toLowerCase(); return w.every(v => (t + ' ' + x[1].toLowerCase() + ' ' + x[3]).includes(v)) ? 1 + w.filter(v => t.includes(v)).length * 2 + (x[1] === 'Guide' ? 0 : 1) : 0; };
  const l = ALL.map(x => [score(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 60);
  $('found').textContent = l.length + ' found';
  $('hits').innerHTML = l.map(([, x]) => '<li><a href="' + h(x[2]) + '"><b>' + h(x[0]) + '</b><span>' + h(x[1]) + '</span></a></li>').join('') || '<li class="none">Nothing for that word. Try a simpler one, like shop or menu.</li>'; });
if (/^#\\/view\\//.test(location.hash)) location.replace('gallery.html' + location.hash);
</script>` }));
  };
  writeFileSync(join(OUT, 'library.json'), JSON.stringify({ name: 'UIUX Skills library', repo: REPO, branch: BRANCH, site: SITE, generatedAt: new Date().toISOString(),
    shelves: shelves.map(s => ({ id: s.id, title: s.title, blurb: s.blurb, items: s.items.map(x => typeof x === 'string' ? { skill: x, description: byPath.get(x)?.description || '', page: byPath.get(x) ? pageOf(x, byPath.get(x).entry) : null, docs: byPath.get(x) ? [byPath.get(x).entry, ...byPath.get(x).docs].map(d => ({ doc: d, page: pageOf(x, d), raw: RAW + x + '/' + d })) : [] } : { gap: x.gap, note: x.note }) })) }, null, 2));
  return { skills, shelves, docPages, warn, writeHome };
}
