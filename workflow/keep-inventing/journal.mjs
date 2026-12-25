#!/usr/bin/env node
// The library's creative memory. See SKILL.md.   journal.mjs recent|open|spark|check|add|lint [--field value ...]
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = process.env.INVENT_JOURNAL || join(dirname(fileURLToPath(import.meta.url)), 'journal.jsonl');
const NEED = ['project', 'kind', 'idea', 'mechanism', 'look', 'new_move', 'learned', 'weak', 'next'], ALSO = ['fonts', 'path', 'tried', 'style', 'skills'];
const [cmd, ...rest] = process.argv.slice(2), a = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) a[rest[i].slice(2).replace(/-/g, '_')] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
const bad = [], log = !existsSync(FILE) ? [] : readFileSync(FILE, 'utf8').split('\n').flatMap((l, i) => { if (!l.trim()) return []; try { return [JSON.parse(l)]; } catch { bad.push(`line ${i + 1} isn't JSON`); return []; } });
const STOP = new Set('the and with into from that then its one each only for are while them this through onto over under you your not when where which more than page scroll film site made turns becomes appears'.split(' '));
const words = (s) => new Set(String(s || '').toLowerCase().normalize('NFKD').split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.replace(/(ings?|ed|es|s)$/, '')));
const shared = (x, y) => { const A = words(x), B = words(y), s = [...A].filter((w) => B.has(w)); return { s, share: s.length / Math.max(1, Math.min(A.size, B.size)) }; };
const fail = (m) => { console.error(m); process.exit(1); };

// what happens  x  what it's made of  x  what the viewer does  x  how the story turns
const DECK = {
  mechanism: ['folds flat and back up', 'grows from a seed', 'is weighed against something', 'is seen only in its shadow', 'is seen only in a reflection', 'unrolls like a map', 'is cast in a mould and broken out', 'is woven thread by thread', 'erodes to show what is inside', 'is assembled by its own parts', 'changes size while the room stays', 'is frozen mid-splash and walked around', 'plays like an instrument', 'is sorted from chaos', 'tips and everything slides', 'is cut in half and still works', 'is built from what it replaces', 'leaves a trail that becomes the picture', 'lines up from one angle only', 'is passed from hand to hand', 'rusts, then is polished back', 'is drawn by the wind', 'inflates', 'is stitched shut', 'runs backwards', 'is seen through heat or water', 'balances until one piece is taken away', 'is a city from close up'],
  material: ['paper and card', 'wet clay', 'soap film', 'felt and thread', 'ice', 'stamped tin', 'sand', 'ink in water', 'glass marbles', 'corrugated cardboard', 'beeswax', 'neon tube', 'terrazzo', 'chalk on slate', 'inflated vinyl', 'cut stone', 'magnetic filings', 'dough', 'stained glass', 'bamboo', 'ceramic glaze', 'bubble wrap', 'moss and soil', 'liquid chrome', 'wood joints without glue', 'risograph print'],
  viewer: ['only scrolls', 'holds a button and lets go', 'pulls something past its limit', 'moves a light', 'chooses what to remove', 'tunes a dial until it is right', 'turns the thing over to see the back', 'draws the first line', 'changes the time of day', 'sets the speed', 'listens for the right moment', 'covers part of the screen'],
  turn: ['the smallest part turns out to matter most', 'the background was the product all along', 'the weak one wins', 'the ending is the opening, seen from behind', 'the mess was a pattern', 'the thing you were using is what is for sale', 'nothing moved, only you did', 'what was missing says the most', 'the enemy becomes a part', 'it finishes only when you stop', 'the sound comes before the picture', 'two stories were one object'],
};

if (cmd === 'recent') {
  if (!log.length) console.log('nothing recorded yet');
  for (const r of log.slice(-(Number(a.n) || 12))) console.log(`${r.date}  ${r.project} (${r.kind})\n    idea: ${r.idea}\n    mechanism: ${r.mechanism}\n    look: ${r.look}${r.style ? ` [${r.style}]` : ''}\n    new move: ${r.new_move}`);
} else if (cmd === 'open') {
  const done = log.map((r) => r.tried).filter(Boolean);
  console.log('Not tried yet (newest first):'); for (const r of [...log].reverse()) if (!done.some((d) => shared(d, r.next).share >= 0.7)) console.log(`  - ${r.next}   [from ${r.project}]`);
  console.log('\nWeak spots in recent work:'); for (const r of log.slice(-6).reverse()) console.log(`  - ${r.weak}   [${r.project}]`);
} else if (cmd === 'spark') {
  let s = Number(a.seed) || 0; const rnd = a.seed ? () => ((s = (s * 48271 + 11) % 2147483647) / 2147483647) : Math.random;
  const recent = log.slice(-12), left = Object.fromEntries(Object.entries(DECK).map(([k, v]) => [k, v.filter((x) => !recent.some((r) => shared(x, k === 'material' ? r.look : r.mechanism).share >= 0.6))]));
  const draw = (k) => { if (!left[k].length) left[k] = [...DECK[k]]; return left[k].splice(Math.floor(rnd() * left[k].length), 1)[0]; };
  for (let i = 1; i <= (Number(a.n) || 6); i++) console.log(`${i}. It ${draw('mechanism')}, made of ${draw('material')}. The viewer ${draw('viewer')}. Turn: ${draw('turn')}.`);
  console.log('\nStarting points, not orders. Force a link to the true sentence about the subject, then make it your own.');
} else if (cmd === 'check') {
  if (!a.mechanism) fail('check needs --mechanism (also --look and --fonts)'); let n = 0;
  log.forEach((r, i) => { const near = i >= log.length - 5;
    for (const [k, min, on] of [['mechanism', 0.5, true], ['look', 0.5, near]]) if (on && typeof a[k] === 'string') { const { s, share } = shared(a[k], r[k]); if (s.length > 1 && share >= min) { n++; console.log(`repeat  ${k} is close to "${r.project}" (${s.join(', ')}): ${r[k]}`); } }
    if (near && typeof a.fonts === 'string') for (const f of a.fonts.split(',')) if (String(r.fonts || '').toLowerCase().split(',').map((x) => x.trim()).includes(f.trim().toLowerCase())) { n++; console.log(`repeat  font ${f.trim()} was used in "${r.project}"`); } });
  if (typeof a.style === 'string') for (const r of log.slice(-5)) if (r.style && shared(a.style, r.style).share >= 0.6) { n++; console.log(`repeat  style is close to "${r.project}": ${r.style}`); }
  if (n) { console.log(`\n${n} repeat(s). Change them, or tell the user why the repeat is right.`); process.exit(1); }
  console.log(`no wording overlap with ${log.length} past projects. It compares words, not meaning, so read \`recent\` too.`);
} else if (cmd === 'add') {
  const miss = NEED.filter((k) => typeof a[k] !== 'string'); if (miss.length) fail(`add needs ${miss.map((k) => '--' + k.replace(/_/g, '-')).join(', ')}`);
  if (log.some((r) => r.project === a.project)) fail(`"${a.project}" is already recorded`);
  const rec = { date: new Date().toISOString().slice(0, 10) }; for (const k of [...NEED, ...ALSO]) if (typeof a[k] === 'string') rec[k] = a[k];
  const old = existsSync(FILE) ? readFileSync(FILE, 'utf8') : ''; appendFileSync(FILE, (old && !old.endsWith('\n') ? '\n' : '') + JSON.stringify(rec) + '\n'); console.log(`recorded "${rec.project}". Commit journal.jsonl with the work.`);
} else if (cmd === 'lint') {
  for (const r of log) for (const k of ['date', ...NEED]) if (!r[k]) bad.push(`"${r.project || '?'}" has no ${k}`);
  for (const b of bad) console.log(b); process.exit(bad.length ? 1 : 0);
} else fail('usage: journal.mjs recent|open|spark|check|add|lint');
