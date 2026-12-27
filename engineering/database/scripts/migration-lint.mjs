#!/usr/bin/env node
// migration-lint.mjs: reads .sql migrations and points out the lines that lock a busy table, lose data, or
// break the version of the app that is still running during a deploy.
//
//   node migration-lint.mjs db/migrations            a folder or files
//   node migration-lint.mjs --large users,orders …   only these tables are big; others may be locked briefly
//   node migration-lint.mjs --timeout-set …          your migration runner already sets lock_timeout
//
// A line you have checked: put  -- lint-ok: <reason>  on the line above the statement.
// It reads SQL with patterns, not a full parser, so it can miss things. It never connects to a database.
import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Cuts a file into statements. Knows about quotes, $$ bodies and comments, so a ";" inside them doesn't count. */
export function statements(sql) {
  const out = [];
  let text = '', line = 1, start = 0, ok = null;
  const token = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"|(\$\w*\$)[\s\S]*?\1|;|\n|[^\n;'"$/-]+|./g;
  for (const [t] of sql.matchAll(token)) {
    if (t === ';') {
      if (text.trim()) out.push({ text: text.trim().replace(/\s+/g, ' '), line: start, ok });
      text = ''; start = 0; ok = null;
    } else if (t.startsWith('--') || t.startsWith('/*')) {
      ok = t.match(/lint-ok:\s*(\S.*)/)?.[1] ?? ok;
      text += ' ';
    } else {
      if (!start && t.trim()) start = line + (t.match(/^\s*/)[0].match(/\n/g)?.length ?? 0);
      text += t;
    }
    line += t.match(/\n/g)?.length ?? 0;
  }
  if (text.trim()) out.push({ text: text.trim().replace(/\s+/g, ' '), line: start, ok });
  return out;
}

const NAME = '(?:only )?(?:if exists )?((?:"[^"]+"|\\w+)(?:\\.(?:"[^"]+"|\\w+))?)';
const clean = (n) => n.replaceAll('"', '').replace(/^public\./, '').toLowerCase();

/** One finding per problem. `made` is the set of tables created in this same run: empty, so nothing on them is slow. */
export function lint(sql, { large = null, made = new Set(), timeoutSet = false } = {}) {
  const found = [];
  const alone = /^--\s*no-transaction\b/m.test(sql);
  const list = statements(sql);
  let limited = timeoutSet;
  for (const s of list) {
    const q = s.text;
    const add = (rule, why, instead) => { if (!s.ok) found.push({ line: s.line, rule, why, instead }); };
    if (/^set (local |session )?lock_timeout/i.test(q)) limited = true;
    const created = q.match(new RegExp(`^create (?:unlogged )?table (?:if not exists )?${NAME}`, 'i'));
    if (created) { made.add(clean(created[1])); continue; }
    const busy = (t) => !made.has(clean(t)) && (!large || large.has(clean(t)));

    const index = q.match(new RegExp(`^create (?:unique )?index (concurrently )?.*? on ${NAME}`, 'i'));
    if (index && busy(index[2])) {
      if (!index[1]) add('index-locks-writes', `Nobody can write to ${index[2]} until the index is built.`, 'create index concurrently, alone in a file marked "-- no-transaction"');
      else if (!alone) add('concurrently-in-transaction', 'Postgres refuses "concurrently" inside a transaction.', 'put it alone in a file that starts with "-- no-transaction"');
      else if (list.length > 1) add('no-transaction-not-alone', 'If this file stops halfway, it is half applied and can’t simply be run again.', 'one statement per "-- no-transaction" file');
    }
    if (/^drop table/i.test(q)) add('drops-table', 'The data is gone, and the app version still running may read it.', 'stop using it, deploy, wait, take a backup, then drop');
    if (/^truncate/i.test(q)) add('empties-table', 'The data is gone.', 'be sure, and take a backup first');
    if (/^(update|delete from)\b/i.test(q) && !/\bwhere\b/i.test(q)) add('changes-every-row', 'One long transaction locks every row and bloats the table.', 'a script that does a few thousand rows at a time');

    const alter = q.match(new RegExp(`^alter table ${NAME} (.*)$`, 'i'));
    if (!alter || !busy(alter[1])) continue;
    const [, table, rest] = alter;
    // Commas inside brackets, as in numeric(10,2), don't separate actions.
    const actions = rest.split(/,(?![^(]*\))/).map((a) => a.trim());
    if (!limited) add('no-lock-timeout', `If something else is using ${table}, this waits, and every request after it waits too.`, "set lock_timeout = '5s' first (or in the migration runner), and try again later");
    for (const a of actions) {
      if (/^add (column )?/i.test(a) && !/^add (constraint|check|foreign|unique|primary|exclude)\b/i.test(a)) {
        if (/\bnot null\b/i.test(a) && !/\b(default|generated)\b/i.test(a)) add('required-without-default', 'Fails if the table has rows, and breaks the old app version, which doesn’t send this column.', 'add it nullable or with a default, fill it, then make it required');
        if (/\bdefault\b.*\b(gen_random_uuid|uuidv[47]|random|clock_timestamp|nextval)\s*\(/i.test(a) || /\bserial\b|generated always as \(.*\) stored/i.test(a)) add('rewrites-table', 'A different value per row means the whole table is rewritten while locked.', 'add it empty, fill it in batches, then set the default');
        if (/\breferences\b/i.test(a)) add('foreign-key-scans', 'Checks every row while both tables are locked against writes.', 'add the column first, then the constraint "not valid", then validate it');
      }
      if (/^add (constraint \S+ )?(foreign key|check)\b/i.test(a) && !/\bnot valid\b/i.test(a)) add('constraint-scans', 'Checks every row while the table is locked.', 'add it "not valid", then "validate constraint" in the next migration');
      if (/^add (constraint \S+ )?(unique|primary key)\b/i.test(a) && !/\busing index\b/i.test(a)) add('unique-locks', 'Builds an index while the table is locked.', 'create unique index concurrently, then "add constraint … using index"');
      if (/^alter (column )?\S+ (set data )?type\b/i.test(a)) add('changes-type', 'Usually rewrites the table while it is locked, and the old app version may not expect the new type.', 'add a new column, copy in batches, switch, drop the old one later');
      if (/^alter (column )?\S+ set not null/i.test(a)) add('not-null-scans', 'Checks every row while the table is locked.', 'add a "check (col is not null) not valid", validate it, then set not null (the check makes it instant)');
      if (/^drop (column )?(?!constraint|not null|default)/i.test(a)) add('drops-column', 'The data is gone, and the app version still running breaks.', 'stop using it, deploy, then drop it in a later release');
      if (/^rename\b/i.test(a)) add('renames', 'The app version still running looks for the old name.', 'add the new one, write both, switch reads, drop the old one later');
    }
  }
  return found;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--large');
  const large = at >= 0 ? new Set(args.splice(at, 2)[1].split(',').map(clean)) : null;
  const timeoutSet = args.includes('--timeout-set');
  if (timeoutSet) args.splice(args.indexOf('--timeout-set'), 1);
  if (!args.length) { console.error('Usage: node migration-lint.mjs [--large table,table] [--timeout-set] <folder or files>'); process.exit(2); }
  const files = args.flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith('.sql')).sort().map((f) => join(p, f)) : [p]));
  let total = 0;
  for (const file of files) {
    // Tables made in the same file are empty. Ones from earlier files may be full by now.
    for (const f of lint(readFileSync(file, 'utf8'), { large, timeoutSet })) {
      total++;
      console.log(`${file}:${f.line}  ${f.rule}\n    ${f.why}\n    Instead: ${f.instead}`);
    }
  }
  console.log(`${files.length} files, ${total} findings`);
  process.exitCode = total ? 1 : 0;
}
