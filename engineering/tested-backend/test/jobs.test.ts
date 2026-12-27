import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { withTx } from '../src/db.ts';
import { addJob, MAX_ATTEMPTS, runOneJob, type JobHandler } from '../src/jobs.ts';
import { createHandlers } from '../src/worker.ts';
import { ORIGIN, setup } from './setup.ts';

const t = await setup();
const add = (kind: string, key: string | null = null) => withTx(t.db, {}, (tx) => addJob(tx, kind, { n: 1 }, key));
const run = (handlers: Record<string, JobHandler>) => runOneJob(t.db, handlers, t.deps.log);
const row = async (kind: string) => (await t.admin.query('select * from jobs where kind = $1', [kind])).rows[0];
const hurry = (kind: string) => t.admin.query('update jobs set run_at = now(), leased_until = null where kind = $1', [kind]);

test('ten workers share twenty jobs without doing any twice', async () => {
  for (let i = 0; i < 20; i++) await add('share');
  const seen: string[] = [];
  const share: JobHandler = async (_, job) => { seen.push(job.id); await new Promise((r) => setTimeout(r, 5)); };
  await Promise.all(Array.from({ length: 10 }, async () => { while (await run({ share })); }));
  assert.equal(seen.length, 20);
  assert.equal(new Set(seen).size, 20);
});

// The test above can pass by luck when nobody collides. This one makes the collision happen every time.
test('a worker passes over a job that another one is taking at that moment', async () => {
  await add('first');
  await add('second');
  const did: string[] = [];
  const handlers = { first: async () => { did.push('first'); }, second: async () => { did.push('second'); } };
  const other = await t.admin.connect();
  try {
    await other.query('begin');
    await other.query(`select 1 from jobs where kind = 'first' for update`);
    await run(handlers); // would hang here, then take the same job, without "skip locked"
    assert.deepEqual(did, ['second']);
  } finally {
    await other.query('rollback');
    other.release();
  }
  await run(handlers);
  assert.deepEqual(did, ['second', 'first']);
});

test('a change that is undone leaves no job behind', async () => {
  await assert.rejects(withTx(t.db, {}, async (tx) => { await addJob(tx, 'ghost', {}); throw new Error('undo'); }));
  assert.equal(await row('ghost'), undefined);
});

test('the same job added twice is one job', async () => {
  await Promise.all([add('once', 'k'), add('once', 'k')]);
  assert.equal((await t.admin.query(`select 1 from jobs where kind = 'once'`)).rowCount, 1);
  await run({ once: async () => {} });
});

test('a failing job waits longer each time, then stops and is kept for a person to look at', async () => {
  await add('flaky');
  let tries = 0;
  const flaky: JobHandler = async () => { tries++; throw new Error('mail server said no'); };
  const waits: number[] = [];
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    await run({ flaky });
    const { rows } = await t.admin.query(`select extract(epoch from run_at - now())::float as s from jobs where kind = 'flaky'`);
    waits.push(rows[0].s);
    assert.equal(await run({ flaky }), false, 'not before its time');
    await hurry('flaky');
  }
  assert.equal(await run({ flaky }), false);
  assert.equal(tries, MAX_ATTEMPTS);
  assert.ok(waits[0]! >= 4 && waits[4]! > waits[0]!, String(waits));
  const j = await row('flaky');
  assert.ok(j.failed_at && !j.done_at);
  assert.match(j.last_error, /mail server said no/);
});

test('a job whose worker died is picked up again', async () => {
  await add('orphan');
  await t.admin.query(`update jobs set lease = $1, leased_until = now() - interval '1 second', attempts = 1 where kind = 'orphan'`, [randomUUID()]);
  let ran = 0;
  await run({ orphan: async () => { ran++; } });
  assert.equal(ran, 1);
  assert.ok((await row('orphan')).done_at);
});

test('the confirmation email goes to the right person, and not for a cancelled booking', async () => {
  const sent: { to: string; template: string }[] = [];
  const handlers = createHandlers({ pool: t.db, origin: ORIGIN, mail: async (m) => void sent.push(m), refund: async () => {} });
  const studio = await t.make.studio();
  const classId = await t.make.class(studio, { price: 0 });
  const [p, q] = [await t.make.person(studio), await t.make.person(studio)];
  await t.book(studio, p.session, classId);
  const gone = await t.book(studio, q.session, classId);
  await t.call('DELETE', `/api/studios/${studio}/bookings/${gone.body.booking.id}`, { as: q.session });
  while (await run(handlers));
  const { rows } = await t.admin.query('select email from users where id = $1', [p.id]);
  assert.deepEqual(sent.map((m) => [m.template, m.to]), [['booking_confirmed', rows[0].email]]);
});
