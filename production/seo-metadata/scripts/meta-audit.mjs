#!/usr/bin/env node
// meta-audit.mjs: checks the <head> of HTML pages for what search engines, social previews and
// browsers need. No dependencies.
//
//   node meta-audit.mjs page.html other.html     local files
//   node meta-audit.mjs https://example.com/     live pages (follows redirects)
//   node meta-audit.mjs --json dist/**/*.html    machine-readable (expand the glob in your shell)
//
// Errors: missing things that break a preview or indexing. Warnings: weaker but worth fixing.
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json');
const targets = args.filter(a => !a.startsWith('--'));
if (!targets.length) { console.log('usage: node meta-audit.mjs <file.html | url> [...] [--json]'); process.exit(1); }

const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')); return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null; };
const decode = s => s == null ? s : s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

// Google retired these rich results; the markup is harmless but earns nothing in Search.
const RETIRED = { FAQPage: 'FAQ rich results stopped showing 2026-05-07', HowTo: 'HowTo rich results were removed in 2023',
  ClaimReview: 'retired 2025', EstimatedSalary: 'retired 2025', Course: 'Course Info retired 2025', SpecialAnnouncement: 'retired 2025',
  Vehicle: 'Vehicle Listing retired 2025', Book: 'Book Actions retired 2025' };

async function load(t) {
  if (/^https?:/.test(t)) { const r = await fetch(t, { redirect: 'follow', headers: { 'user-agent': 'meta-audit (UIUX-Skills)' } }); return { html: await r.text(), base: r.url, local: false, status: r.status }; }
  const p = resolve(t); return { html: readFileSync(p, 'utf8'), base: p, local: true };
}

function audit(html, base, local) {
  const E = [], W = [], info = {};
  const head = (html.match(/<head[\s\S]*?<\/head>/i) || [html])[0];
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]);
  const links = [...head.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]);
  const meta = k => { const t = metas.find(m => (attr(m, 'name') || attr(m, 'property') || '').toLowerCase() === k); return t ? decode(attr(t, 'content')) : null; };
  const link = rel => links.filter(l => (attr(l, 'rel') || '').toLowerCase().split(/\s+/).includes(rel));

  const lang = attr((html.match(/<html\b[^>]*>/i) || [''])[0], 'lang');
  if (!lang) E.push('<html> has no lang attribute (screen readers and translation guess the language)');
  if (!metas.some(m => attr(m, 'charset'))) W.push('no <meta charset="utf-8">');
  const vp = meta('viewport'); if (!vp) E.push('no viewport meta: mobile browsers render the desktop layout');
  else if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/i.test(vp)) E.push(`viewport blocks zoom (${vp}): fails WCAG 1.4.4`);

  const title = decode((head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim());
  info.title = title;
  if (!title) E.push('no <title>');
  else if (title.length > 60) W.push(`title is ${title.length} characters; Google usually shows about 50-60`);
  else if (title.length < 15) W.push(`title is only ${title.length} characters: say what the page is and who it is from`);
  const desc = meta('description'); info.description = desc;
  if (!desc) W.push('no meta description (search engines will pick text from the page)');
  else if (desc.length > 160) W.push(`description is ${desc.length} characters; it is cut at about 150-160`);
  else if (desc.length < 50) W.push(`description is only ${desc.length} characters`);

  const canon = link('canonical')[0]; info.canonical = canon ? attr(canon, 'href') : null;
  if (!canon) W.push('no <link rel="canonical"> (duplicate URLs such as ?utm= split ranking signals)');
  else if (!/^https?:\/\//.test(info.canonical)) W.push(`canonical should be an absolute URL: ${info.canonical}`);
  const robots = meta('robots'); if (robots && /noindex/i.test(robots)) W.push(`robots meta says "${robots}": this page will not be indexed (fine for drafts, wrong for launch)`);

  // Social previews
  const og = k => meta('og:' + k);
  for (const k of ['title', 'description', 'image', 'url', 'type']) if (!og(k)) (k === 'image' ? E : W).push(`no og:${k}${k === 'image' ? ': links shared on social and chat apps show no picture' : ''}`);
  const img = og('image');
  if (img && !/^https?:\/\//.test(img)) E.push(`og:image must be an absolute https URL, got "${img}"`);
  if (img && !og('image:alt')) W.push('no og:image:alt');
  if (img && (!og('image:width') || !og('image:height'))) W.push('no og:image:width/height (1200×630 recommended; some apps wait for the image to load without them)');
  if (!meta('twitter:card')) W.push('no twitter:card (use summary_large_image for a full-width preview on X)');

  // Icons
  const icons = [...link('icon'), ...link('shortcut')];
  if (!icons.length) W.push('no <link rel="icon"> (browsers request /favicon.ico and show a blank tab icon if it is missing)');
  if (!icons.some(l => /svg/i.test(attr(l, 'type') || attr(l, 'href') || ''))) W.push('no SVG icon (rel="icon" type="image/svg+xml" scales and can adapt to dark mode)');
  if (!link('apple-touch-icon').length) W.push('no apple-touch-icon (180×180 PNG for iOS home screens)');
  if (!link('manifest').length) W.push('no web app manifest (needed for install and Android home screen icons)');
  if (!meta('theme-color')) W.push('no theme-color meta (colours the mobile browser bar)');

  // Structured data
  const ld = [...html.matchAll(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  info.jsonld = [];
  for (const block of ld) {
    try {
      const data = JSON.parse(block); const nodes = [].concat(data['@graph'] || data);
      for (const n of nodes) { const types = [].concat(n['@type'] || []); info.jsonld.push(...types);
        for (const t of types) if (RETIRED[t]) W.push(`JSON-LD ${t}: ${RETIRED[t]}; keep it only if another consumer uses it`); }
      if (!/schema\.org/.test(JSON.stringify(data['@context'] || ''))) W.push('JSON-LD block without a schema.org @context');
    } catch (e) { E.push(`JSON-LD does not parse: ${e.message.split('\n')[0]}`); }
  }
  if (!ld.length) W.push('no JSON-LD (Organization or LocalBusiness on the home page; Product, Article, Event, BreadcrumbList where they fit)');

  // Headings
  const h1 = (html.match(/<h1\b/gi) || []).length; if (h1 === 0) E.push('no <h1>'); else if (h1 > 1) W.push(`${h1} <h1> elements; use one per page`);

  // Images without alt (a quick pass, not an a11y audit)
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]); const noAlt = imgs.filter(i => attr(i, 'alt') === null).length;
  if (noAlt) E.push(`${noAlt} of ${imgs.length} <img> without an alt attribute (use alt="" for decorative images)`);
  const noDims = imgs.filter(i => !attr(i, 'width') || !attr(i, 'height')).length;
  if (noDims) W.push(`${noDims} of ${imgs.length} <img> without width and height (layout shift, CLS)`);

  // Local files: robots.txt and sitemap next to the page
  if (local) { const d = dirname(base);
    if (!existsSync(join(d, 'robots.txt'))) W.push('no robots.txt next to this page (fine for a template; required at the site root)');
    if (!existsSync(join(d, 'sitemap.xml'))) W.push('no sitemap.xml next to this page (generate one at build time)'); }
  return { errors: E, warnings: W, info };
}

const results = [];
for (const t of targets) {
  try { const { html, base, local } = await load(t); results.push({ target: t, ...audit(html, base, local) }); }
  catch (e) { results.push({ target: t, errors: [`could not load: ${e.message}`], warnings: [], info: {} }); }
}
if (json) { console.log(JSON.stringify(results, null, 2)); }
else for (const r of results) {
  console.log(`\n${r.target}\n  title: ${r.info.title ?? '—'}\n  JSON-LD: ${(r.info.jsonld || []).join(', ') || '—'}`);
  for (const e of r.errors) console.log(`  error    ${e}`);
  for (const w of r.warnings) console.log(`  warning  ${w}`);
  if (!r.errors.length && !r.warnings.length) console.log('  ok');
}
const errs = results.reduce((n, r) => n + r.errors.length, 0), warns = results.reduce((n, r) => n + r.warnings.length, 0);
if (!json) console.log(`\n${results.length} page(s): ${errs} errors, ${warns} warnings`);
process.exit(errs ? 1 : 0);
