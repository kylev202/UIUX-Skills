#!/usr/bin/env node
// The studio's stage manager: whose turn it is, and whether the last page is really finished. See SKILL.md.
//   studio.mjs next | map | cast "words" | deal        (pages live in ./.studio/ of the project you run it from)
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, '../..'), DIR = join(process.cwd(), '.studio');
const JOURNAL = join(LIB, 'workflow/keep-inventing/journal.mjs'), JFILE = process.env.INVENT_JOURNAL || join(LIB, 'workflow/keep-inventing/journal.jsonl');
const GROUPS = ['core-design', 'motion', 'styles', 'templates', 'design-systems', 'image-direction', 'artifacts', 'workflow', 'charles', 'production', 'engineering'];
const [cmd = 'next', ...rest] = process.argv.slice(2);
const page = (n) => join(DIR, n + '.md'), read = (n) => readFileSync(page(n), 'utf8');
const field = (text, name) => (text.match(new RegExp(`^${name}:[ \\t]*(.*)$`, 'mi')) || [])[1]?.trim() || '';
const section = (text, name) => (text.split(new RegExp(`^## ${name}.*$`, 'm'))[1] || '').split(/^## /m)[0].trim();
const history = () => existsSync(JFILE) ? readFileSync(JFILE, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)) : [];

// ---------- the library, read live so it's never out of date ----------
function skills() {
  return GROUPS.flatMap((g) => readdirSync(join(LIB, g), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(LIB, g, e.name, 'SKILL.md'))).map((e) => {
    const fm = (readFileSync(join(LIB, g, e.name, 'SKILL.md'), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
    const d = (fm.match(/^description:[ \t]*([\s\S]*?)(?=^[A-Za-z][\w-]*:|(?![\s\S]))/m) || [])[1] || '';
    return { path: `${g}/${e.name}`, group: g, about: d.replace(/^[|>][+-]?\s*/, '').replace(/\s+/g, ' ').replace(/^["']|["']\s*$/g, '').trim() };
  }));
}
const cut = (s, n) => s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + '…' : s;

// ---------- pages ----------
const T = {
  brief: () => `# Brief\nProject: TODO\nSize: TODO (M or L)\nMaking: TODO (what, format, where it will be seen)\nGoal: TODO (what should change after someone sees it)\nTrue sentence: TODO (a fact about the subject people recognise)\n\n## The customer\nTODO (one person: who, what moment, what mood, what doubt)\n\n## What we have\nTODO (brand, assets, facts, words, tech; or "nothing yet")\n\n## Done means\nTODO (two to four checks you can make by looking)\n\n## Assumptions\nTODO (or "none")\n\n## Questions for the user\nTODO ("none", or lines of "Q: ..." each followed by "A: waiting")\n`,
  style: () => `# Style lead\nBanned pictures: TODO (the five obvious ones)\n\n## Pitch A\nTODO\n\n## Pitch B\nTODO\n\n## Pitch C\nTODO\n\n## I'd fight for\nTODO (which, and why)\n`,
  ux: () => `# UX lead\n\n## Pitch A\nTODO\n\n## Pitch B\nTODO\n\n## Pitch C\nTODO\n\n## I disagree\nTODO (with what, why, and the repair)\n\n## Skills I'd use\nTODO (paths, with a reason each)\n\n## Ranking\nTODO\n`,
  plan: () => `# Plan\nIdea: TODO\nStyle: TODO (a short name for the look, for the journal)\nLook: TODO (type, colour, material, light)\nMechanism: TODO (what physically happens)\nFonts: TODO\nInterface: TODO (letters, buttons, labels, layout: for each, the thing in the subject's own world it's made from)\nNew move: TODO (one thing the journal doesn't have)\nDriver: TODO (one skill path, such as motion/motion-graphics-film)\nHelpers: TODO (skill paths, or "none")\nLessons: TODO (each rule in lessons.md this work touches, and how it's met)\nChecks: TODO (what the critic measures with)\nUser approval: TODO (size L: their pick; size M: "not needed")\nRepeat is right because: no repeat\n\n## The discussion\nTODO (each lead's strongest point, the answer to it, what you chose)\n\n## Orders for the worker\nTODO (every decision, in the order to build)\n\n## Will not\nTODO\n`,
  work: (r, fixes) => `# Work, round ${r}\nFiles: TODO\nOpen with: TODO\nPictures: TODO (paths, separated by commas)\n\n## ${fixes ? 'Fixes asked for' : 'What was built'}\n${fixes ? fixes + '\n\nWhat was done for each: TODO' : 'TODO'}\n\n## What I'd question\nTODO\n`,
  critic: (r) => `# Critic, round ${r}\nLooked at: TODO (picture paths, separated by commas)\nWeakest thing: TODO\nCompared with last round: ${r > 1 ? 'TODO' : 'first round'}\nLikeness: TODO (the web page's path, which gets measured against recent sites; or "not a web page")\nVerdict: TODO (pass or fail)\n\n## Measured\nTODO (numbers, and what wasn't measured)\n\n## Problems, worst first\nTODO (where, what, fix)\n`,
  customer: (r) => `# Customer, round ${r}\nLooked at: TODO (picture paths, separated by commas)\nKeep: TODO\nWould change my mind: TODO\nVerdict: TODO (yes or no)\n\n## In my words\nTODO\n`,
  call: (r) => `# Director's call, round ${r}\nDecision: TODO (fix, rethink or ship)\nBest round so far: TODO\n${r % 3 === 0 ? 'User said: TODO (needed if not shipping: show them the best version and ask)\n' : ''}\n## Why\nTODO\n\n## Fixes\nTODO (in order, five at most; "none" if shipping)\n`,
  record: () => `# Delivered\nJournal entry: TODO (the exact project name you recorded)\n\n## Told the user\nTODO\n\n## Changed in the library\nTODO (or "nothing")\n`,
};
const CARD = { brief: 'director-brief', style: 'style-lead', ux: 'ux-lead', plan: 'director-plan', work: 'worker', critic: 'critic', customer: 'customer', call: 'director-call', record: 'director-record' };
const list = (s) => s.split(',').map((x) => x.trim().replace(/`/g, '').replace(/\s+\(.*\)$/, '')).filter(Boolean);

function problems(kind, text, r, m) {
  const p = [], todo = (text.match(/TODO/g) || []).length;
  if (todo) p.push(`${todo} TODO left on the page`);
  const need = (T[kind](r, '').match(/^(## .*|[A-Z][^:\n]*:(?= TODO))/gm) || []).filter((l) => !/^## (Fixes asked|What was built)/.test(l) && !text.split('\n').some((t) => t.startsWith(l)));
  if (need.length) p.push(`missing from the page: ${need.map((l) => l.replace('## ', '')).join(', ')}`);
  if (/^A:[ \t]*(waiting.*)?$/mi.test(text)) p.push('ASK: a question to the user has no answer yet. Ask them, stop, and fill in "A:" when they reply');
  if (p.length) return p;
  const is = (f, re, say) => { if (!re.test(field(text, f))) p.push(`"${f}:" must be ${say}`); };
  if (kind === 'brief') is('Size', /^[ML]\b/, 'M or L');
  if (kind === 'plan') {
    for (const s of [field(text, 'Driver'), ...list(field(text, 'Helpers'))].map((x) => x.replace(/`/g, '').trim()).filter((x) => x && !/^none/i.test(x))) if (!existsSync(join(LIB, s, 'SKILL.md'))) p.push(`"${s}" isn't a skill here. Use a path from \`map\`, or "none"`);
    if (/^L/.test(field(read('0-brief'), 'Size')) && /^(not needed|none|n\/a|$)/i.test(field(text, 'User approval'))) p.push('ASK: size L needs the user to pick. Show them the pitches and write their choice in "User approval:"');
    const begun = readdirSync(DIR).some((f) => new RegExp(`^${m}-[1-9]\\d*-work`).test(f));   // once building starts the plan is settled; later its own journal entry would look like a repeat
    if (!begun && /^(no repeat|none|$)/i.test(field(text, 'Repeat is right because'))) {
      const c = spawnSync(process.execPath, [JOURNAL, 'check', ...['mechanism', 'look', 'fonts', 'style'].flatMap((k) => ['--' + k, field(text, k[0].toUpperCase() + k.slice(1))])], { encoding: 'utf8' });
      if (c.status) p.push('this repeats recent work. Change it, or fill in "Repeat is right because:"\n' + (c.stdout + c.stderr).trim().replace(/^/gm, '      '));
    }
  }
  if (kind === 'work' || kind === 'critic' || kind === 'customer') {
    const f = kind === 'work' ? 'Pictures' : 'Looked at', files = list(field(text, f)), gone = files.filter((x) => !existsSync(resolve(process.cwd(), x)));
    if (!files.length || gone.length) p.push(`"${f}:" must list pictures that exist${gone.length ? ` (missing: ${gone.join(', ')})` : ''}`);
  }
  if (kind === 'critic') {
    is('Verdict', /^(pass|fail)\b/i, 'pass or fail'); const f = field(text, 'Likeness').replace(/`/g, ''), at = resolve(process.cwd(), f);
    if (!/^not a web page/i.test(f)) {
      if (!existsSync(at)) p.push('"Likeness:" must be the path of the page, or "not a web page"');
      else if (/^pass/i.test(field(text, 'Verdict')) && !existsSync(page(`${m}-${r}-customer`))) {      // measured once, when the critic hands over
        const run = (file, bad) => { const c = spawnSync(process.execPath, [join(HERE, file), at], { encoding: 'utf8' }); if (c.status === 1) p.push(`can't pass: ${bad}\n` + (c.stdout + c.stderr).trim().replace(/^/gm, '      ')); else if (c.status) p.push(`${file} could not run: ` + (c.stderr || '').trim().slice(0, 300)); };
        if (/^(no repeat|none|$)/i.test(field(read(`${m}-0-plan`), 'Repeat is right because'))) run('likeness.mjs', 'this is a recent site with a new picture');
        run('scroll-feel.mjs', 'scrolling it feels uneven');
      }
    }
  }
  if (kind === 'customer') is('Verdict', /^(yes|no)\b/i, 'yes or no');
  if (kind === 'call') {
    is('Decision', /^(fix|rethink|ship)\b/i, 'fix, rethink or ship');
    if (/^ship/i.test(field(text, 'Decision'))) {
      if (r === 1) p.push('the first version never ships: send it back for its weakest thing');
      if (!/^pass/i.test(field(read(`${m}-${r}-critic`), 'Verdict')) || !/^yes/i.test(field(read(`${m}-${r}-customer`), 'Verdict'))) p.push('can\'t ship: the critic or the customer said no this round');
    } else if (r % 3 === 0 && !field(text, 'User said')) p.push('ASK: three more rounds without shipping. Show the user the best version and write their answer in "User said:"');
  }
  if (kind === 'record') { const j = field(text, 'Journal entry'); if (!history().some((h) => h.project === j)) p.push(`"${j}" isn't in the journal. Run journal.mjs add first`); }
  return p;
}

// Walk the pages in order; stop at the first one that's missing or unfinished.
function* turns() {
  yield ['0-brief', 'brief'];
  for (let m = 1, r = 0; ; m++) {
    yield [`${m}-0-style`, 'style']; yield [`${m}-0-ux`, 'ux']; yield [`${m}-0-plan`, 'plan', 0, m];
    for (let fixes = '', d = 'fix'; ;) {
      r++;
      for (const k of ['work', 'critic', 'customer', 'call']) yield [`${m}-${r}-${k}`, k, r, m, fixes];
      const c = read(`${m}-${r}-call`); d = field(c, 'Decision').toLowerCase(); fixes = section(c, 'Fixes');
      if (d.startsWith('ship')) { yield ['9-delivered', 'record']; return; }
      if (d.startsWith('rethink')) break;
    }
  }
}

if (cmd === 'next') {
  for (const [name, kind, r, m, fixes] of turns()) {
    const made = !existsSync(page(name));
    if (made) { mkdirSync(DIR, { recursive: true }); writeFileSync(page(name), T[kind](r, fixes)); }
    const p = problems(kind, read(name), r, m); if (!p.length) continue;
    if (made) console.log(`${readFileSync(join(HERE, 'roles', CARD[kind] + '.md'), 'utf8').trim()}${['brief', 'plan', 'critic'].includes(kind) ? '\n\n---\n' + readFileSync(join(HERE, 'lessons.md'), 'utf8').trim() : ''}\n\n---\nFill in ${page(name)}, then run next again.\nPages so far: ${readdirSync(DIR).filter((f) => f.endsWith('.md')).sort((x, y) => x.localeCompare(y, 'en', { numeric: true })).join(', ')}\nLibrary: ${LIB}`);
    else console.log(`Not finished: ${page(name)}\n${p.map((x) => '  - ' + x).join('\n')}\nRole card: ${join(HERE, 'roles', CARD[kind] + '.md')}`);
    process.exit(0);
  }
  console.log('Delivered and recorded. For a new job, move .studio/ away first.');
} else if (cmd === 'map') {
  let g = ''; for (const s of skills()) { if (s.group !== g) console.log(`\n${g = s.group}/`); console.log(`  ${s.path.split('/')[1]}: ${cut(s.about, 110)}`); }
} else if (cmd === 'cast') {
  const stem = (w) => w.replace(/(ings?|ed|es|s)$/, ''), toks = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2).map(stem);
  const want = [...new Set(toks(rest.join(' ')))]; if (!want.length) { console.error('usage: studio.mjs cast "what you need"'); process.exit(1); }
  const all = skills().map((s) => ({ ...s, n: new Set(toks(s.path)), t: new Set(toks(s.about)) }));
  const rare = (w) => Math.log(1 + all.length / (1 + all.filter((s) => s.t.has(w) || s.n.has(w)).length));
  const hits = all.map((s) => ({ ...s, score: want.reduce((a, w) => a + (s.n.has(w) ? 2 : s.t.has(w) ? 1 : 0) * rare(w), 0) })).filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);
  for (const s of hits) console.log(`${s.path}\n    ${cut(s.about, 220)}`);
  console.log(hits.length ? '\nMatched on words, not meaning. Open the SKILL.md before choosing.' : 'No match. Try other words, or `map`.');
} else if (cmd === 'deal') {
  // roll.mjs keeps its history in the home folder, which cloud sessions lose, so give it the journal instead
  const tmp = mkdtempSync(join(tmpdir(), 'studio-')), f = join(tmp, 'history.jsonl');
  writeFileSync(f, history().map((h) => JSON.stringify({ date: h.date, project: h.project, aesthetic: h.style, fonts: h.fonts })).join('\n'));
  const run = (file, args) => spawnSync(process.execPath, [file, ...args], { encoding: 'utf8', env: { ...process.env, UNSLOP_HISTORY: f } });
  const a = run(join(LIB, 'core-design/unslop/scripts/roll.mjs'), ['--n', '3']), b = run(JOURNAL, ['spark', '--n', '4']); rmSync(tmp, { recursive: true });
  console.log(a.stdout + a.stderr + '\n# Story sparks\n\n' + b.stdout + b.stderr);
} else { console.error('usage: studio.mjs next | map | cast "words" | deal'); process.exit(1); }
