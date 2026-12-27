import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { lint, statements } from './migration-lint.mjs';

const T = "set lock_timeout = '5s';\n";
const rules = (sql, o) => lint(sql, o).map((f) => f.rule);

for (const [sql, want] of [
  ['create index a on users (email);', 'index-locks-writes'],
  ['create unique index concurrently a on users (email);', 'concurrently-in-transaction'],
  ['-- no-transaction\ncreate index concurrently a on users (email);\ncreate index concurrently b on users (id);', 'no-transaction-not-alone'],
  ['drop table users;', 'drops-table'],
  ['truncate users;', 'empties-table'],
  ["update users set plan = 'free';", 'changes-every-row'],
  ['alter table users add phone text not null;', 'required-without-default'],
  ['alter table users add column token uuid default gen_random_uuid();', 'rewrites-table'],
  ['alter table users add column team_id uuid references teams (id);', 'foreign-key-scans'],
  ['alter table "public"."users" add constraint c check (age > 0);', 'constraint-scans'],
  ['alter table users add constraint fk foreign key (t) references teams (id);', 'constraint-scans'],
  ['alter table users add constraint u unique (email);', 'unique-locks'],
  ['alter table users alter column age type bigint;', 'changes-type'],
  ['alter table users alter age set not null;', 'not-null-scans'],
  ['alter table users drop column age;', 'drops-column'],
  ['alter table users rename column a to b;', 'renames'],
]) test(`${want}: ${sql.replaceAll('\n', ' ')}`, () => assert.ok(rules(T + sql).includes(want) || rules(sql).includes(want), String(rules(sql))));

test('safe changes are left alone', () => {
  for (const sql of [
    'alter table users add column phone text;',
    "alter table users add column plan text not null default 'free';",
    'alter table users add column price numeric(10,2), add column b int;',
    'alter table users add constraint c check (age > 0) not valid;',
    'alter table users validate constraint c;',
    'alter table users add constraint u unique using index users_email_idx;',
    'alter table users drop constraint c;',
    'alter table users alter column a drop not null;',
    "update users set plan = 'free' where plan is null;",
    "comment on table users is 'drop table users; -- not really';",
    'create function f() returns void language plpgsql as $$ begin drop table x; update y set z = 1; end $$;',
  ]) assert.deepEqual(rules(T + sql), [], sql);
  assert.deepEqual(rules('-- no-transaction\ncreate index concurrently a on users (email);'), []);
});

test('a missing lock timeout is reported once per statement', () => {
  assert.deepEqual(rules('alter table users add column a int, add column b int;'), ['no-lock-timeout']);
  assert.deepEqual(rules('alter table users add column a int;', { timeoutSet: true }), []);
});

test('new tables are empty, so anything goes; --large narrows it to the big ones', () => {
  assert.deepEqual(rules('create table t (id int); create index i on t (id); alter table t alter column id set not null;'), []);
  assert.deepEqual(rules('create index i on small (id);', { large: new Set(['users']) }), []);
  assert.deepEqual(rules('create index i on users (id);', { large: new Set(['users']) }), ['index-locks-writes']);
});

test('a checked statement can be waved through, that one only', () => {
  assert.deepEqual(rules('-- lint-ok: unused since May\ndrop table a;\ndrop table b;'), ['drops-table']);
});

test('line numbers point at the statement', () => {
  assert.deepEqual(statements("select ';';\n\n-- note\nselect 2;").map((s) => s.line), [1, 4]);
});

test('the check scripts also work through a linked folder, instead of doing nothing and looking fine', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'linked-'));
  t.after(() => rmSync(dir, { recursive: true }));
  symlinkSync(join(import.meta.dirname, '../..'), join(dir, 'skills'));
  for (const script of ['database/scripts/migration-lint', 'app-security/scripts/headers-check', 'payments-email-jobs/scripts/email-dns', 'content-and-languages/scripts/messages-check']) {
    const run = spawnSync(process.execPath, [join(dir, 'skills', `${script}.mjs`)], { encoding: 'utf8' });
    assert.match(run.stderr, /^Usage/, script);
    assert.equal(run.status, 2, script);
  }
});
