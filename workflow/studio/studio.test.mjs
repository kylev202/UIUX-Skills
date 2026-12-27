// Plays each team from the first page to the last, then tries to cheat at every gate.   node --test workflow/studio/studio.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const STUDIO = join(dirname(fileURLToPath(import.meta.url)), 'studio.mjs');

function project(t, team, size = 'M') {
  const dir = mkdtempSync(join(tmpdir(), 'studio-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const { NODE_TEST_CONTEXT, ...env } = process.env; // or the tests inside would report to this one
  env.INVENT_JOURNAL = join(dir, 'journal.jsonl');
  writeFileSync(env.INVENT_JOURNAL, JSON.stringify({ date: '2026-01-01', project: 'Test job', style: 'x', look: 'x', mechanism: 'x', fonts: 'x' }) + '\n');
  writeFileSync(join(dir, 'shot.png'), '');
  writeFileSync(join(dir, 'rules.test.mjs'), `import { test } from 'node:test';\ntest('one place, one booking', () => {});\ntest('strangers see nothing', () => {});\n`);
  writeFileSync(join(dir, 'red.test.mjs'), `import { test } from 'node:test';\ntest('this one is red', () => { throw new Error('no'); });\n`);
  mkdirSync(join(dir, 'migrations'));
  writeFileSync(join(dir, 'migrations/0001.sql'), 'create table a (id bigint primary key);\n');

  const next = () => { const c = spawnSync(process.execPath, [STUDIO, 'next'], { cwd: dir, env, encoding: 'utf8' }); assert.equal(c.status, 0, c.stderr); return c.stdout; };
  const pages = () => (existsSync(join(dir, '.studio')) ? readdirSync(join(dir, '.studio')) : []);
  const good = {
    Team: team, Size: size, Pictures: 'shot.png', 'Looked at': 'shot.png', Likeness: 'not a web page', Driver: 'core-design/unslop', Helpers: 'none',
    'User approval': size === 'L' ? 'yes, the first one' : 'not needed', 'Repeat is right because': 'only a test', Run: `${process.execPath} --test rules.test.mjs`, Migrations: 'migrations --timeout-set',
    Live: 'not yet', "User's yes": 'not asked', 'Journal entry': 'Test job',
    Rules: (kind) => (kind === 'system' ? 'R1: a place is never sold twice' : 'S1: a stranger sees nothing'),
    Proof: 'R1: rules.test.mjs "one place, one booking"\nS1: `rules.test.mjs` "strangers see nothing"',
    'Questions for the user': 'none',
  };
  // Fills one page the way a good role would. `change` overrides single fields or sections.
  function fill(name, change = {}) {
    const [, round, kind] = name.match(/^\d+-(?:(\d+)-)?(\w+)\.md$/), file = join(dir, '.studio', name);
    const say = { ...good, Verdict: kind === 'customer' ? 'yes' : 'pass', Decision: round === '1' ? 'fix' : 'ship', ...change };
    const value = (k) => (typeof say[k] === 'function' ? say[k](kind) : say[k]) ?? 'something true';
    writeFileSync(file, readFileSync(file, 'utf8')
      .replace(/^([A-Z][^:\n]*): .*TODO.*$/gm, (_, k) => `${k}: ${value(k)}`)
      .replace(/^## (.*)\nTODO.*$/gm, (_, k) => `## ${k}\n${value(k)}`)
      .replace(/TODO.*/g, 'something true'));
  }
  // Plays until a page called `stop` is on the table, or to the end.
  function play(stop) {
    const order = [];
    for (let i = 0; i < 40; i++) {
      const before = new Set(pages()), out = next(), made = pages().find((p) => !before.has(p));
      if (!made) { assert.match(out, /Delivered and recorded/); return order; }
      order.push(made.replace('.md', ''));
      if (stop && made === `${stop}.md`) return order;
      fill(made);
    }
    assert.fail('it never ends');
  }
  return { dir, next, fill, play, pages };
}

test('design: the same studio as before, with no server roles', (t) => {
  assert.deepEqual(project(t, 'design').play(), ['0-brief', '1-0-style', '1-0-ux', '1-0-plan', '1-1-work', '1-1-critic', '1-1-customer', '1-1-call',
    '1-2-work', '1-2-critic', '1-2-customer', '1-2-call', '9-delivered']);
});

test('product: every lead, every checker, and an operator before delivery', (t) => {
  assert.deepEqual(project(t, 'product', 'L').play(), ['0-brief', '1-0-style', '1-0-ux', '1-0-system', '1-0-threats', '1-0-plan',
    '1-1-work', '1-1-tester', '1-1-attack', '1-1-critic', '1-1-customer', '1-1-call',
    '1-2-work', '1-2-tester', '1-2-attack', '1-2-critic', '1-2-customer', '1-2-call', '8-launch', '9-delivered']);
});

test('server: nobody pitches a look, and no pictures or journal are asked for', (t) => {
  const p = project(t, 'server');
  assert.deepEqual(p.play(), ['0-brief', '1-0-system', '1-0-threats', '1-0-plan', '1-1-work', '1-1-tester', '1-1-attack', '1-1-call',
    '1-2-work', '1-2-tester', '1-2-attack', '1-2-call', '8-launch', '9-delivered']);
  for (const f of p.pages()) assert.doesNotMatch(readFileSync(join(p.dir, '.studio', f), 'utf8'), /^(Pictures|Journal entry|Fonts):/m, f);
});

test('rethink goes back to the meeting, with the same team', (t) => {
  const p = project(t, 'server');
  p.play('1-1-call');
  p.fill('1-1-call.md', { Decision: 'rethink' });
  assert.equal(p.play('2-2-work').join(), '2-0-system,2-0-threats,2-0-plan,2-2-work');
});

test('the brief needs a team, and the leads need rules', (t) => {
  const p = project(t, 'server');
  p.play('0-brief');
  p.fill('0-brief.md', { Team: 'everyone' });
  assert.match(p.next(), /design, product or server/);
  p.fill('0-brief.md');
  writeFileSync(join(p.dir, '.studio/0-brief.md'), readFileSync(join(p.dir, '.studio/0-brief.md'), 'utf8').replace('Team: everyone', 'Team: server'));
  p.play('1-0-system');
  p.fill('1-0-system.md', { Rules: 'it should be reliable' });
  assert.match(p.next(), /no rules yet/);
});

// Each cheat: what the tester or security lead writes, and what the studio must answer.
const tester = (name, change, say) => test(`tester can't pass: ${name}`, (t) => {
  const p = project(t, 'server');
  p.play('1-1-tester');
  p.fill('1-1-tester.md', change);
  assert.match(p.next(), say);
  assert.ok(!p.pages().includes('1-1-attack.md'), 'and nobody else gets a turn');
});
tester('a rule without proof', { Proof: 'R1: rules.test.mjs "one place, one booking"' }, /S1 has no proof/);
tester('a test file that is not there', { Proof: 'R1: gone.test.mjs "x"\nS1: rules.test.mjs "strangers see nothing"' }, /gone\.test\.mjs, which doesn't exist/);
tester('a test name that is not in the file', { Proof: 'R1: rules.test.mjs "I promise"\nS1: rules.test.mjs "strangers see nothing"' }, /no test called "I promise"/);
tester('red tests', { Run: `${process.execPath} --test red.test.mjs` }, /failed\n\s+not ok 1 - this one is red/);
tester('a command that finds no tests', { Run: `${process.execPath} --test wrong-folder/*.mjs` }, /found no tests/);
tester('a command that does not exist', { Run: 'no-such-program test' }, /could not run/);
tester('two commands in one', { Run: 'npm test && echo fine' }, /one command/);

test("security lead can't pass a migration that would stop a live site, or a folder that isn't there", (t) => {
  const p = project(t, 'server');
  writeFileSync(join(p.dir, 'migrations/0002.sql'), 'create index slow on orders (id);\n');
  p.play('1-1-attack');
  const page = join(p.dir, '.studio/1-1-attack.md'), empty = readFileSync(page, 'utf8');
  p.fill('1-1-attack.md');
  assert.match(p.next(), /could stop a live site/);
  writeFileSync(page, empty);
  p.fill('1-1-attack.md', { Migrations: 'nowhere' });
  assert.match(p.next(), /folder that exists/);
});

for (const [kind, who] of [['tester', 'tester'], ['attack', 'security lead'], ['critic', 'critic'], ['customer', 'customer']]) {
  test(`the director can't ship over a no from the ${who}`, (t) => {
    const p = project(t, 'product');
    p.play(`1-2-${kind}`);
    p.fill(`1-2-${kind}.md`, { Verdict: kind === 'customer' ? 'no' : 'fail' });
    p.play('1-2-call');
    p.fill('1-2-call.md');
    assert.match(p.next(), new RegExp(`can't ship: ${who} said no`));
  });
}

test('the first version never ships', (t) => {
  const p = project(t, 'server');
  p.play('1-1-call');
  p.fill('1-1-call.md', { Decision: 'ship' });
  assert.match(p.next(), /first version never ships/);
});

test("nothing goes live without the user's own yes", (t) => {
  const p = project(t, 'product');
  p.play('8-launch');
  const page = join(p.dir, '.studio/8-launch.md'), empty = readFileSync(page, 'utf8');
  p.fill('8-launch.md', { Live: 'https://example.com' });
  assert.match(p.next(), /ASK: going live/);
  writeFileSync(page, empty);
  p.fill('8-launch.md', { Live: 'https://example.com', "User's yes": '"put it online"' });
  assert.deepEqual(p.play(), ['9-delivered']);
});
