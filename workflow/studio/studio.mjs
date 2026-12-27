#!/usr/bin/env node
// The studio's stage manager: whose turn it is, and whether the last page is really finished. See SKILL.md.
// It runs the test command written on the tester's page, so use it only on projects whose code you'd run anyway.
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

// ---------- who plays: the director picks the team in the brief ----------
const LEADS = { design: ['style', 'ux', 'plan'], product: ['style', 'ux', 'system', 'threats', 'plan'], server: ['system', 'threats', 'plan'] };
const LOOP = { design: ['work', 'critic', 'customer', 'call'], product: ['work', 'tester', 'attack', 'critic', 'customer', 'call'], server: ['work', 'tester', 'attack', 'call'] };
const team = () => existsSync(page('0-brief')) && (field(read('0-brief'), 'Team').match(/^(product|server)\b/i) || ['design'])[0].toLowerCase();
const rules = (m) => ['system', 'threats'].flatMap((k) => [...read(`${m}-0-${k}`).matchAll(/^([RS]\d+):/gm)].map((x) => x[1]));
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
  brief: () => `# Brief\nProject: TODO\nTeam: TODO (design, product or server)\nSize: TODO (M or L)\nMaking: TODO (what, format, where it will be seen)\nGoal: TODO (what should change after someone sees it)\nTrue sentence: TODO (a fact about the subject people recognise)\n\n## The customer\nTODO (one person: who, what moment, what mood, what doubt)\n\n## What we have\nTODO (brand, assets, facts, words, tech; or "nothing yet")\n\n## Done means\nTODO (two to four checks you can make by looking)\n\n## Assumptions\nTODO (or "none")\n\n## Questions for the user\nTODO ("none", or lines of "Q: ..." each followed by "A: waiting")\n`,
  style: () => `# Style lead\nBanned pictures: TODO (the five obvious ones)\n\n## Pitch A\nTODO\n\n## Pitch B\nTODO\n\n## Pitch C\nTODO\n\n## I'd fight for\nTODO (which, and why)\n`,
  ux: () => `# UX lead\n\n## Pitch A\nTODO\n\n## Pitch B\nTODO\n\n## Pitch C\nTODO\n\n## I disagree\nTODO (with what, why, and the repair)\n\n## Skills I'd use\nTODO (paths, with a reason each)\n\n## Ranking\nTODO\n`,
  system: () => `# Architect\nParts: TODO (the fewest that do the job, with versions)\nLeft out: TODO (what you don't need yet, and why)\nWould change my mind: TODO\n\n## What is stored\nTODO (each table: what one row is, who may see it)\n\n## What happens\nTODO (each important action, step by step, and what if it stops halfway)\n\n## Rules\nTODO (one per line: "R1: a sentence that must always be true")\n`,
  threats: () => `# Security lead\nWho would attack this: TODO\nWorth stealing or faking: TODO\nDon't store: TODO\n\n## Ways in\nTODO (each place something enters, and the worst a stranger could do there)\n\n## I disagree\nTODO (with what, why, and the repair)\n\n## Rules\nTODO (one per line: "S1: a sentence that must always be true")\n`,
  plan: () => team() === 'server' ? `# Plan\nIdea: TODO (what it does, in one line)\nDriver: TODO (one skill path, such as engineering/system-design)\nHelpers: TODO (skill paths, or "none")\nLessons: TODO (each rule in lessons-server.md this work touches, and how it's met)\nChecks: TODO (what the tester and the security lead measure with)\nUser approval: TODO (size L: their yes; size M: "not needed")\n\n## The discussion\nTODO (each lead's strongest point, the answer to it, what you chose)\n\n## Orders for the worker\nTODO (every decision, in the order to build)\n\n## Will not\nTODO\n` : `# Plan\nIdea: TODO\nStyle: TODO (a short name for the look, for the journal)\nLook: TODO (type, colour, material, light)\nMechanism: TODO (what physically happens)\nFonts: TODO\nInterface: TODO (letters, buttons, labels, layout: for each, the thing in the subject's own world it's made from)\nNew move: TODO (one thing the journal doesn't have)\nDriver: TODO (one skill path, such as motion/motion-graphics-film)\nHelpers: TODO (skill paths, or "none")\nLessons: TODO (each rule in lessons.md this work touches, and how it's met)\nChecks: TODO (what the critic measures with)\nUser approval: TODO (size L: their pick; size M: "not needed")\nRepeat is right because: no repeat\n\n## The discussion\nTODO (each lead's strongest point, the answer to it, what you chose)\n\n## Orders for the worker\nTODO (every decision, in the order to build)\n\n## Will not\nTODO\n`,
  work: (r, fixes) => `# Work, round ${r}\nFiles: TODO\nOpen with: TODO\n${team() === 'server' ? '' : 'Pictures: TODO (paths, separated by commas)\n'}\n## ${fixes ? 'Fixes asked for' : 'What was built'}\n${fixes ? fixes + '\n\nWhat was done for each: TODO' : 'TODO'}\n\n## What I'd question\nTODO\n`,
  tester: (r) => `# Tester, round ${r}\nRun: TODO (one command that runs every test, such as npm test)\nBroke on purpose: TODO (at least three rules, and the test that went red for each)\nCompared with last round: ${r > 1 ? 'TODO' : 'first round'}\nVerdict: TODO (pass or fail)\n\n## Proof\nTODO (one line per rule: R1: test/file.test.ts "the test's exact name")\n\n## Problems, worst first\nTODO (steps to repeat, what should have happened, what wasn't tested)\n`,
  attack: (r) => `# Security lead, round ${r}\nMigrations: TODO (the folder with SQL migrations, or "none")\nPackages: TODO (what npm audit said, with the date)\nCompared with last round: ${r > 1 ? 'TODO' : 'first round'}\nVerdict: TODO (pass or fail)\n\n## Tried\nTODO (each attack you really ran, and what came back)\n\n## Holes, worst first\nTODO (steps to repeat, smallest repair; or "none found", and what wasn't tried)\n`,
  critic: (r) => `# Critic, round ${r}\nLooked at: TODO (picture paths, separated by commas)\nWeakest thing: TODO\nCompared with last round: ${r > 1 ? 'TODO' : 'first round'}\nLikeness: TODO (the web page's path, which gets measured against recent sites; or "not a web page")\nVerdict: TODO (pass or fail)\n\n## Measured\nTODO (numbers, and what wasn't measured)\n\n## Problems, worst first\nTODO (where, what, fix)\n`,
  customer: (r) => `# Customer, round ${r}\nLooked at: TODO (picture paths, separated by commas)\nKeep: TODO\nWould change my mind: TODO\nVerdict: TODO (yes or no)\n\n## In my words\nTODO\n`,
  call: (r) => `# Director's call, round ${r}\nDecision: TODO (fix, rethink or ship)\nBest round so far: TODO\n${r % 3 === 0 ? 'User said: TODO (needed if not shipping: show them the best version and ask)\n' : ''}\n## Why\nTODO\n\n## Fixes\nTODO (in order, five at most; "none" if shipping)\n`,
  launch: () => `# Operator\nLive: TODO (where it runs; or "not yet")\nUser's yes: TODO (their words, needed to go live; or "not asked")\nClean copy: TODO (what you ran in an empty folder from the written steps alone, and the result)\nSecrets: TODO (where they live, who can read them)\nWay back: TODO (how the last version returns, and in how many minutes)\nBackup: TODO (when you last restored one, and the result)\nWho hears about it: TODO (what is watched, and which person gets the message)\n\n## Only the user can do\nTODO (in order, with where to click; or "nothing")\n\n## Not done\nTODO (with the reason; or "nothing")\n`,
  record: () => `# Delivered\n${team() === 'server' ? '' : 'Journal entry: TODO (the exact project name you recorded)\n'}\n## Told the user\nTODO\n\n## Changed in the library\nTODO (or "nothing")\n`,
};
const CARD = { brief: 'director-brief', style: 'style-lead', ux: 'ux-lead', system: 'architect', threats: 'security-plan', plan: 'director-plan', work: 'worker', tester: 'tester', attack: 'security-attack', launch: 'operator', critic: 'critic', customer: 'customer', call: 'director-call', record: 'director-record' };
const list = (s) => s.split(',').map((x) => x.trim().replace(/`/g, '').replace(/\s+\(.*\)$/, '')).filter(Boolean);

const indent = (s) => s.trim().split('\n').slice(-25).join('\n').replace(/^/gm, '      ');

function problems(kind, text, r, m) {
  const who = team(), loop = LOOP[who], handedOver = () => existsSync(page(`${m}-${r}-${loop[loop.indexOf(kind) + 1]}`));   // slow checks run once, when a checker hands over
  const p = [], todo = (text.match(/TODO/g) || []).length;
  if (todo) p.push(`${todo} TODO left on the page`);
  const need = (T[kind](r, '').match(/^(## .*|[A-Z][^:\n]*:(?= TODO))/gm) || []).filter((l) => !/^## (Fixes asked|What was built)/.test(l) && !text.split('\n').some((t) => t.startsWith(l)));
  if (need.length) p.push(`missing from the page: ${need.map((l) => l.replace('## ', '')).join(', ')}`);
  if (/^A:[ \t]*(waiting.*)?$/mi.test(text)) p.push('ASK: a question to the user has no answer yet. Ask them, stop, and fill in "A:" when they reply');
  if (p.length) return p;
  const is = (f, re, say) => { if (!re.test(field(text, f))) p.push(`"${f}:" must be ${say}`); };
  if (kind === 'brief') { is('Size', /^[ML]\b/, 'M or L'); is('Team', /^(design|product|server)\b/i, 'design, product or server'); }
  if (kind === 'system' && !/^R\d+:/m.test(text)) p.push('no rules yet: write one per line, starting with "R1:"');
  if (kind === 'threats' && !/^S\d+:/m.test(text)) p.push('no rules yet: write one per line, starting with "S1:"');
  if (kind === 'plan') {
    for (const s of [field(text, 'Driver'), ...list(field(text, 'Helpers'))].map((x) => x.replace(/`/g, '').trim()).filter((x) => x && !/^none/i.test(x))) if (!existsSync(join(LIB, s, 'SKILL.md'))) p.push(`"${s}" isn't a skill here. Use a path from \`map\`, or "none"`);
    if (/^L/.test(field(read('0-brief'), 'Size')) && /^(not needed|none|n\/a|$)/i.test(field(text, 'User approval'))) p.push(`ASK: size L needs the user to pick. Show them the ${who === 'server' ? 'plan in a few plain sentences' : 'pitches'} and write their choice in "User approval:"`);
    const begun = readdirSync(DIR).some((f) => new RegExp(`^${m}-[1-9]\\d*-work`).test(f));   // once building starts the plan is settled; later its own journal entry would look like a repeat
    if (who !== 'server' && !begun && /^(no repeat|none|$)/i.test(field(text, 'Repeat is right because'))) {
      const c = spawnSync(process.execPath, [JOURNAL, 'check', ...['mechanism', 'look', 'fonts', 'style'].flatMap((k) => ['--' + k, field(text, k[0].toUpperCase() + k.slice(1))])], { encoding: 'utf8' });
      if (c.status) p.push('this repeats recent work. Change it, or fill in "Repeat is right because:"\n' + (c.stdout + c.stderr).trim().replace(/^/gm, '      '));
    }
  }
  if ((kind === 'work' && who !== 'server') || kind === 'critic' || kind === 'customer') {
    const f = kind === 'work' ? 'Pictures' : 'Looked at', files = list(field(text, f)), gone = files.filter((x) => !existsSync(resolve(process.cwd(), x)));
    if (!files.length || gone.length) p.push(`"${f}:" must list pictures that exist${gone.length ? ` (missing: ${gone.join(', ')})` : ''}`);
  }
  if (kind === 'tester') {
    is('Verdict', /^(pass|fail)\b/i, 'pass or fail');
    if (/^pass/i.test(field(text, 'Verdict')) && !handedOver()) {
      for (const id of new Set(rules(m))) {
        const [, file, name] = section(text, 'Proof').match(new RegExp(`^${id}: *\`?([^\\s"\`]+)\`? *"(.+)" *$`, 'm')) || [];
        if (!file) p.push(`can't pass: ${id} has no proof. Write ${id}: path/to/file.test.ts "the test's exact name"`);
        else if (!existsSync(resolve(process.cwd(), file))) p.push(`can't pass: ${id} points to ${file}, which doesn't exist`);
        else if (!readFileSync(resolve(process.cwd(), file), 'utf8').includes(name)) p.push(`can't pass: ${file} has no test called "${name}" (${id})`);
      }
      const [bin, ...args] = field(text, 'Run').replace(/`/g, '').split(/\s+/);
      if (args.some((a) => /^(&&|\|\|?|;)$/.test(a))) p.push('"Run:" must be one command. Put a longer one in package.json');
      else if (!p.length) {
        const c = spawnSync(bin, args, { encoding: 'utf8', timeout: 600_000, maxBuffer: 1 << 28 }), out = `${c.stdout || ''}${c.stderr || ''}`;
        if (c.error) p.push(`"Run:" could not run: ${c.error.code === 'ETIMEDOUT' ? 'stopped after 10 minutes' : c.error.message}`);
        else if (c.status !== 0) p.push(`can't pass: "${bin} ${args.join(' ')}" failed\n${indent([...out.split('\n').filter((l) => /^\s*(not ok|✖|✗|×|FAIL)/.test(l)).slice(0, 10), ...out.trim().split('\n').slice(-12)].join('\n'))}`);
        else if (/^\W*tests 0\s*$/m.test(out)) p.push('can\'t pass: that command found no tests');
      }
    }
  }
  if (kind === 'attack') {
    is('Verdict', /^(pass|fail)\b/i, 'pass or fail');
    const [dir, ...flags] = field(text, 'Migrations').replace(/`/g, '').split(/\s+/);
    if (!/^none/i.test(dir)) {
      if (!dir || !existsSync(resolve(process.cwd(), dir))) p.push('"Migrations:" must be a folder that exists, or "none"');
      else if (/^pass/i.test(field(text, 'Verdict')) && !handedOver()) {
        const c = spawnSync(process.execPath, [join(LIB, 'engineering/database/scripts/migration-lint.mjs'), ...flags, resolve(process.cwd(), dir)], { encoding: 'utf8' });
        if (c.status !== 0) p.push(`can't pass: a migration could stop a live site\n${indent(c.stdout + c.stderr)}`);
      }
    }
  }
  if (kind === 'launch' && !/^not yet/i.test(field(text, 'Live')) && /^(not asked|none|no\b|$)/i.test(field(text, "User's yes"))) p.push('ASK: going live needs the user\'s own yes. Ask, and write their words in "User\'s yes:", or write "Live: not yet"');
  if (kind === 'critic') {
    is('Verdict', /^(pass|fail)\b/i, 'pass or fail'); const f = field(text, 'Likeness').replace(/`/g, ''), at = resolve(process.cwd(), f);
    if (!/^not a web page/i.test(f)) {
      if (!existsSync(at)) p.push('"Likeness:" must be the path of the page, or "not a web page"');
      else if (/^pass/i.test(field(text, 'Verdict')) && !handedOver()) {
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
      const no = loop.slice(1, -1).filter((k) => !/^(pass|yes)\b/i.test(field(read(`${m}-${r}-${k}`), 'Verdict')));
      if (no.length) p.push(`can't ship: ${no.map((k) => CARD[k].replace('security-attack', 'security lead')).join(' and ')} said no this round`);
    } else if (r % 3 === 0 && !field(text, 'User said')) p.push('ASK: three more rounds without shipping. Show the user the best version and write their answer in "User said:"');
  }
  if (kind === 'record' && who !== 'server') { const j = field(text, 'Journal entry'); if (!history().some((h) => h.project === j)) p.push(`"${j}" isn't in the journal. Run journal.mjs add first`); }
  return p;
}

// Walk the pages in order; stop at the first one that's missing or unfinished.
function* turns() {
  yield ['0-brief', 'brief'];
  for (let m = 1, r = 0; ; m++) {
    for (const k of LEADS[team()]) yield [`${m}-0-${k}`, k, 0, m];
    for (let fixes = '', d = 'fix'; ;) {
      r++;
      for (const k of LOOP[team()]) yield [`${m}-${r}-${k}`, k, r, m, fixes];
      const c = read(`${m}-${r}-call`); d = field(c, 'Decision').toLowerCase(); fixes = section(c, 'Fixes');
      if (d.startsWith('ship')) { if (team() !== 'design') yield ['8-launch', 'launch']; yield ['9-delivered', 'record']; return; }
      if (d.startsWith('rethink')) break;
    }
  }
}

if (cmd === 'next') {
  for (const [name, kind, r, m, fixes] of turns()) {
    const made = !existsSync(page(name));
    if (made) { mkdirSync(DIR, { recursive: true }); writeFileSync(page(name), T[kind](r, fixes)); }
    const p = problems(kind, read(name), r, m); if (!p.length) continue;
    const learned = [kind === 'brief' || (team() !== 'server' && ['plan', 'critic'].includes(kind)) ? 'lessons.md' : '', team() !== 'design' && ['system', 'plan', 'tester'].includes(kind) ? 'lessons-server.md' : ''].filter(Boolean);
    if (made) console.log(`${[`roles/${CARD[kind]}.md`, ...learned].map((f) => readFileSync(join(HERE, f), 'utf8').trim()).join('\n\n---\n')}\n\n---\nFill in ${page(name)}, then run next again.\nPages so far: ${readdirSync(DIR).filter((f) => f.endsWith('.md')).sort((x, y) => x.localeCompare(y, 'en', { numeric: true })).join(', ')}\nLibrary: ${LIB}`);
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
