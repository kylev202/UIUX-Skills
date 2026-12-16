#!/usr/bin/env node
// baseline.mjs: Baseline status of web platform features, from the latest `web-features` package
// (the data behind MDN's and caniuse's Baseline badges).
//
//   node baseline.mjs anchor-positioning      exact feature id
//   node baseline.mjs popover dialog          several ids or keywords (matches id and name)
//   node baseline.mjs --json view             machine-readable
//   node baseline.mjs --refresh ...           ignore the one-day cache
//
// Baseline "high" (widely available): in every core browser for 30 months, safe without a fallback.
// Baseline "low" (newly available): in every core browser now; older versions in use may lack it.
// false (limited): missing from at least one core browser; needs a fallback or progressive enhancement.
//
// Needs Node 18+ and access to registry.npmjs.org. No dependencies: it unpacks the tarball itself.
import { gunzipSync } from 'node:zlib';
import { existsSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json'), refresh = args.includes('--refresh');
const queries = args.filter(a => !a.startsWith('--')).map(q => q.toLowerCase());
if (!queries.length) { console.log('usage: node baseline.mjs <feature-id or keyword> [...] [--json] [--refresh]'); process.exit(1); }

const CACHE = join(tmpdir(), 'web-features-data.json');
async function load() {
  if (!refresh && existsSync(CACHE) && Date.now() - statSync(CACHE).mtimeMs < 864e5) return JSON.parse(readFileSync(CACHE, 'utf8'));
  const meta = await (await fetch('https://registry.npmjs.org/web-features/latest')).json();
  const tgz = Buffer.from(await (await fetch(meta.dist.tarball)).arrayBuffer());
  const tar = gunzipSync(tgz);
  for (let off = 0; off + 512 <= tar.length;) {
    const name = tar.toString('utf8', off, off + 100).replace(/\0.*$/s, '');
    if (!name) break;
    const size = parseInt(tar.toString('utf8', off + 124, off + 136).replace(/\0.*$/s, '').trim() || '0', 8);
    if (name === 'package/data.json') {
      const data = JSON.parse(tar.toString('utf8', off + 512, off + 512 + size));
      data._version = meta.version;
      writeFileSync(CACHE, JSON.stringify(data));
      return data;
    }
    off += 512 + Math.ceil(size / 512) * 512;
  }
  throw new Error('data.json not found in the web-features tarball');
}

const data = await load();
const F = data.features;
const label = s => s === 'high' ? 'Widely available' : s === 'low' ? 'Newly available' : 'Limited (not Baseline)';
const BROWSERS = ['chrome', 'edge', 'firefox', 'safari', 'chrome_android', 'firefox_android', 'safari_ios'];
const hits = [];
for (const q of queries) {
  let ids = F[q] ? [q] : Object.keys(F).filter(id => id.includes(q) || String(F[id].name || '').toLowerCase().includes(q));
  ids = ids.map(id => F[id]?.kind === 'moved' ? F[id].redirect_target : id).filter((id, i, a) => F[id] && F[id].kind !== 'split' && a.indexOf(id) === i);
  if (!ids.length) hits.push({ query: q, missing: true });
  for (const id of ids.slice(0, 12)) {
    const f = F[id], s = f.status || {};
    hits.push({ query: q, id, name: f.name, baseline: s.baseline ?? false, status: label(s.baseline), newly: s.baseline_low_date || null, widely: s.baseline_high_date || null,
      support: s.support || {}, missingIn: BROWSERS.filter(b => !(s.support || {})[b]), spec: [].concat(f.spec || [])[0] || null, description: f.description || '' });
  }
}

if (json) { console.log(JSON.stringify({ source: `web-features@${data._version}`, results: hits }, null, 2)); process.exit(0); }
console.log(`web-features@${data._version}\n`);
for (const h of hits) {
  if (h.missing) { console.log(`${h.query}: no matching feature id. Search https://web-platform-dx.github.io/web-features-explorer/\n`); continue; }
  console.log(`${h.id}  (${h.name})`);
  console.log(`  ${h.status}${h.newly ? `, newly ${h.newly}` : ''}${h.widely ? `, widely ${h.widely}` : ''}`);
  console.log(`  ${BROWSERS.map(b => `${b.replace('_android', ' And.').replace('_ios', ' iOS')} ${h.support[b] || '—'}`).join(' · ')}`);
  if (h.baseline === false && h.missingIn.length) console.log(`  missing in: ${h.missingIn.join(', ')} → ship it as progressive enhancement or with a fallback`);
  if (h.baseline === 'low') console.log('  newly available → fine with a fallback for older browsers still in use; check your analytics');
  console.log('');
}
