#!/usr/bin/env node
// Checks the library the way an installer and an agent see it. Errors fail the run; warnings are a to-do list.
//   node scripts/check.mjs            all checks
//   node scripts/check.mjs --quiet    errors only
// Adapted from charles-skills' scripts/check.mjs (MIT, Charles Liu) for this repo's layout.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GROUPS = ['core-design', 'motion', 'styles', 'templates', 'design-systems', 'image-direction', 'artifacts', 'workflow', 'charles', 'production', 'engineering'];
// Folders inside a group that are reference libraries, not skills.
const NOT_SKILLS = new Set(['design-systems/brand-systems', 'templates/website-theme-gallery']);
const DESC_WARN = 500;   // every installed skill shares one listing, so long descriptions cost all of them
const DESC_MAX = 1024;   // the SKILL.md limit

const errors = [];
const warnings = [];
const quiet = process.argv.includes('--quiet');
const rel = (abs) => path.relative(ROOT, abs);
const read = (abs) => fs.readFileSync(abs, 'utf8');

// --- frontmatter -----------------------------------------------------------------------------------------------
// Installers read the frontmatter as strict YAML and skip a skill they can't parse. Without quotes a value can't
// hold ": " or " #"; inside double quotes a quote mark is written \".
function frontmatter(text) {
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!block) return null;
  const fm = {};
  let bad = null;
  for (const line of block[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const v = kv[2].trim();
    const broken = v.startsWith('"') ? !/^"(?:[^"\\]|\\.)*"$/.test(v)
      : v.startsWith("'") ? !/^'(?:[^']|'')*'$/.test(v)
      : /:(\s|$)|\s#/.test(v);
    if (broken && !bad) bad = kv[1];
    fm[kv[1]] = v.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').replace(/\\"/g, '"');
  }
  return { fm, bad };
}

// --- skills ----------------------------------------------------------------------------------------------------
const skills = [];
for (const g of GROUPS) {
  const gdir = path.join(ROOT, g);
  if (!fs.existsSync(gdir)) { errors.push(`${g}/ is listed as a group but doesn't exist`); continue; }
  for (const e of fs.readdirSync(gdir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name.startsWith('.') || e.name.startsWith('_')) continue;
    const r = `${g}/${e.name}`;
    if (NOT_SKILLS.has(r)) continue;
    const md = path.join(gdir, e.name, 'SKILL.md');
    if (!fs.existsSync(md)) { errors.push(`${r}/ has no SKILL.md (add one, or list it in NOT_SKILLS in scripts/check.mjs)`); continue; }
    skills.push({ group: g, name: e.name, rel: r, dir: path.join(gdir, e.name), md });
  }
}

const readme = fs.existsSync(path.join(ROOT, 'README.md')) ? read(path.join(ROOT, 'README.md')) : '';
for (const s of skills) {
  const parsed = frontmatter(read(s.md));
  if (!parsed) { errors.push(`${s.rel}/SKILL.md has no frontmatter`); continue; }
  const { fm, bad } = parsed;
  if (bad) errors.push(`${s.rel}/SKILL.md: "${bad}" isn't valid YAML, so installers skip the skill (quote the value; write \\" for a quote mark inside)`);
  if (!fm.description) errors.push(`${s.rel}/SKILL.md has no description`);
  else if (fm.description.length > DESC_MAX) errors.push(`${s.rel}/SKILL.md: description is ${fm.description.length} characters, over the ${DESC_MAX} limit`);
  else if (fm.description.length > DESC_WARN) warnings.push(`${s.rel}/SKILL.md: description is ${fm.description.length} characters (aim for 400, at most ${DESC_WARN})`);
  if (fm.name && fm.name !== s.name) warnings.push(`${s.rel}/SKILL.md: name is "${fm.name}" but the folder is "${s.name}" (installs use the name)`);
  if (!readme.includes(s.name)) errors.push(`README.md doesn't mention ${s.rel}`);
}

// --- plugin marketplace ----------------------------------------------------------------------------------------
// One plugin per group in .claude-plugin/marketplace.json, listing exactly the skills in that group.
const marketFile = path.join(ROOT, '.claude-plugin/marketplace.json');
if (fs.existsSync(marketFile)) {
  const plugins = new Map(JSON.parse(read(marketFile)).plugins.map((p) => [p.name, p]));
  for (const g of GROUPS) {
    const p = plugins.get(g);
    if (!p) { errors.push(`.claude-plugin/marketplace.json has no "${g}" plugin`); continue; }
    const listed = new Set((p.skills ?? []).map((x) => x.replace(/^\.\//, '').replace(/\/$/, '')));
    const actual = new Set(skills.filter((s) => s.group === g).map((s) => s.rel));
    for (const r of actual) if (!listed.has(r)) errors.push(`marketplace.json: "${g}" doesn't list ${r}`);
    for (const r of listed) if (!actual.has(r)) errors.push(`marketplace.json: "${g}" lists ${r}, which isn't a skill in that group`);
  }
  for (const name of plugins.keys()) if (!GROUPS.includes(name)) errors.push(`marketplace.json: "${name}" isn't a group`);
}

// --- links -----------------------------------------------------------------------------------------------------
// Every relative link or picture in what agents and people read resolves. Code spans and fenced code are skipped.
function relativeTargets(text) {
  const out = [];
  let fenced = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return; }
    if (fenced) return;
    const clean = line.replace(/`[^`]*`/g, '');
    for (const m of clean.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      const t = m[1];
      if (/^(https?:|mailto:|tel:|#|data:|\/\/)/.test(t) || t.startsWith('/')) continue;
      out.push({ target: decodeURIComponent(t.split('#')[0].split('?')[0]), line: i + 1 });
    }
  });
  return out.filter((x) => x.target);
}

function mdFilesOf(dir) {
  const out = [];
  for (const f of ['SKILL.md', 'README.md']) if (fs.existsSync(path.join(dir, f))) out.push(path.join(dir, f));
  for (const sub of ['references', 'reference']) {
    const d = path.join(dir, sub);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.endsWith('.md')) out.push(path.join(d, f));
  }
  return out;
}

const linkFiles = ['README.md', 'CLAUDE.md', 'AGENTS.md', 'charles/README.md'].map((f) => path.join(ROOT, f)).filter(fs.existsSync);
for (const s of skills) linkFiles.push(...mdFilesOf(s.dir));
for (const file of linkFiles) {
  for (const { target, line } of relativeTargets(read(file))) {
    const abs = path.resolve(path.dirname(file), target);
    if (!abs.startsWith(ROOT) || !fs.existsSync(abs)) errors.push(`${rel(file)}:${line} links to ${target}, which doesn't exist`);
  }
}

// --- levels ----------------------------------------------------------------------------------------------------
// engineering/README.md says how well each area is covered. Level 3 means "a test fails when it breaks", so link that test.
const mapFile = path.join(ROOT, 'engineering/README.md');
for (const { target, line } of relativeTargets(read(mapFile))) {
  if (!fs.existsSync(path.resolve(path.dirname(mapFile), target))) errors.push(`engineering/README.md:${line} links to ${target}, which doesn't exist`);
}
read(mapFile).split('\n').forEach((line, i) => {
  const [, area, level] = line.split('|').map((c) => c.trim());
  if (/^3\b/.test(level ?? '') && !relativeTargets(line).some((t) => /(^|\/)tests?\/|\.test\./.test(t.target))) errors.push(`engineering/README.md:${i + 1} "${area}" says level 3 but links no test`);
});

// --- copies ----------------------------------------------------------------------------------------------------
// scripts/copies.json lists files and folders that must stay identical to one source. Change the source, then copy.
function listFiles(dir, exclude, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    const r = path.relative(base, abs);
    if (exclude.some((x) => r === x || r.startsWith(x + path.sep))) continue;
    if (e.isDirectory()) out.push(...listFiles(abs, exclude, base));
    else out.push(r);
  }
  return out.sort();
}
const copiesFile = path.join(ROOT, 'scripts/copies.json');
for (const group of fs.existsSync(copiesFile) ? JSON.parse(read(copiesFile)) : []) {
  const src = path.join(ROOT, group.source);
  if (!fs.existsSync(src)) { errors.push(`scripts/copies.json: ${group.source} doesn't exist`); continue; }
  const exclude = group.exclude ?? [];
  for (const copy of group.copies) {
    const dst = path.join(ROOT, copy);
    const hint = `copy it from ${group.source} (${group.why})`;
    if (!fs.existsSync(dst)) { errors.push(`${copy} is missing: ${hint}`); continue; }
    if (fs.statSync(src).isDirectory()) {
      const a = listFiles(src, exclude);
      const b = listFiles(dst, []);
      const missing = a.filter((f) => !b.includes(f));
      const extra = b.filter((f) => !a.includes(f));
      const differ = a.filter((f) => b.includes(f) && !fs.readFileSync(path.join(src, f)).equals(fs.readFileSync(path.join(dst, f))));
      if (missing.length || extra.length || differ.length) {
        const list = (xs) => xs.slice(0, 5).join(', ') + (xs.length > 5 ? ` and ${xs.length - 5} more` : '');
        errors.push(`${copy}/ is out of step with ${group.source}/: ${[
          missing.length && `missing ${list(missing)}`, extra.length && `extra ${list(extra)}`, differ.length && `differs in ${list(differ)}`,
        ].filter(Boolean).join('; ')}. Re-copy it (${group.why})`);
      }
    } else if (!fs.readFileSync(src).equals(fs.readFileSync(dst))) {
      errors.push(`${copy} differs from ${group.source}: change the source, then ${hint}`);
    }
  }
}

// --- creative journal --------------------------------------------------------------------------------------------
// workflow/keep-inventing is only useful if it's complete: entries parse, and every website from 11 on is recorded.
const invent = path.join(ROOT, 'workflow/keep-inventing');
const lint = spawnSync(process.execPath, [path.join(invent, 'journal.mjs'), 'lint'], { encoding: 'utf8', env: { ...process.env, INVENT_JOURNAL: '' } });
if (lint.status) errors.push(`workflow/keep-inventing/journal.jsonl: ${(lint.stdout || lint.stderr).trim().split('\n').join('; ')}`);
else {
  const recorded = read(path.join(invent, 'journal.jsonl'));
  const made = [];
  for (const d of ['templates/website-library', 'motion/motion-graphics-film/films']) {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) if (e.isDirectory() && (d !== 'templates/website-library' || (/^\d\d-/.test(e.name) && parseInt(e.name, 10) >= 11))) made.push(`${d}/${e.name}`);
  }
  for (const m of made) if (!recorded.includes(`"${m}"`)) errors.push(`${m} isn't in the creative journal: run workflow/keep-inventing/journal.mjs add ... --path ${m}`);
}

// --- website picker (the main page) -------------------------------------------------------------------------------
// Every kind of business has its own styles, every preview has working parts, no missing pictures, no agent links in menus.
const { checkPicker } = await import('../hub/picker/test/styles.mjs');
for (const b of checkPicker().bad) errors.push(`hub/picker: ${b}`);

if (!quiet) for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
console.log(`\n${skills.length} skills in ${GROUPS.length} groups: ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
