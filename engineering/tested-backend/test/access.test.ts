import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { withTx } from '../src/db.ts';
import { setup } from './setup.ts';

const t = await setup();
const [mine, other] = [await t.make.studio(), await t.make.studio()];
const [me, neighbour, staff, stranger] = [
  await t.make.person(mine), await t.make.person(mine), await t.make.person(mine, 'staff'), await t.make.person(other, 'owner'),
];
const classId = await t.make.class(mine);
const bookingId = (await t.book(mine, me.session, classId)).body.booking.id as string;

const fill = (path: string) => path.replace(':studioId', mine).replace(':id', bookingId);
const body = (method: string) => (method === 'POST' ? { body: { classId }, headers: { 'idempotency-key': randomUUID() } } : {});

// These read the app's own list of addresses, so a new one is covered the moment it is added.
const locked = t.app.routes.filter((r) => r.access === 'user' || r.access === 'member' || r.access === 'staff');

test('the list of open addresses is exactly this', () => {
  // Making something public has to be a decision someone sees in review.
  assert.deepEqual(t.app.routes.filter((r) => !locked.includes(r)).map((r) => `${r.method} ${r.path}`).sort(), [
    'GET /api/health', 'POST /api/auth/forgot-password', 'POST /api/auth/reset-password', 'POST /api/auth/sign-in',
    'POST /api/auth/sign-out', 'POST /api/auth/sign-up', 'POST /api/auth/verify-email', 'POST /api/webhooks/payments',
  ]);
  assert.ok(locked.length >= 7);
});

for (const r of locked) {
  test(`${r.method} ${r.path}: signed out → 401`, async () => {
    assert.equal((await t.call(r.method, fill(r.path), body(r.method))).status, 401);
    assert.equal((await t.call(r.method, fill(r.path), { ...body(r.method), as: 'made-up-token-made-up-token' })).status, 401);
  });
  if (r.path.includes(':studioId')) {
    test(`${r.method} ${r.path}: the owner of another studio → 404`, async () => {
      assert.equal((await t.call(r.method, fill(r.path), { ...body(r.method), as: stranger.session })).status, 404);
    });
  }
  if (r.path.includes(':id')) {
    test(`${r.method} ${r.path}: someone else's booking in the same studio → 404, like one that doesn't exist`, async () => {
      const theirs = await t.call(r.method, fill(r.path), { as: neighbour.session });
      const missing = await t.call(r.method, r.path.replace(':studioId', mine).replace(':id', randomUUID()), { as: neighbour.session });
      assert.equal(theirs.status, 404);
      assert.deepEqual({ ...theirs.body, requestId: 0 }, { ...missing.body, requestId: 0 });
    });
  }
  if (r.access === 'staff') {
    test(`${r.method} ${r.path}: an ordinary member → 403`, async () => {
      assert.equal((await t.call(r.method, fill(r.path), { ...body(r.method), as: me.session })).status, 403);
    });
  }
}

test('members see their own bookings, staff see the studio’s', async () => {
  const list = async (as: string) => (await t.call('GET', `/api/studios/${mine}/bookings`, { as })).body.items.length;
  assert.deepEqual([await list(me.session), await list(neighbour.session), await list(staff.session)], [1, 0, 1]);
});

test('staff can add a class', async () => {
  const r = await t.call('POST', `/api/studios/${mine}/classes`, {
    as: staff.session, body: { title: 'Mat', startsAt: '2030-01-01T10:00:00+01:00', capacity: 8, priceCents: 1500, currency: 'eur' },
  });
  assert.equal(r.status, 201);
});

// The wall inside the database: these go around the app's own checks on purpose.

test('every table is behind the wall, or listed here with a reason', async () => {
  const open: Record<string, string> = {
    studios: 'names only', users: 'one person can be in several studios', sessions: 'looked up by secret hash',
    one_time_tokens: 'looked up by secret hash', webhook_events: 'ids only', jobs: 'worker only', rate_limits: 'hashed keys only',
    schema_migrations: 'the app has no access',
  };
  const { rows } = await t.admin.query(
    `select relname, relrowsecurity and relforcerowsecurity as walled from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')`);
  assert.deepEqual(rows.filter((r) => !r.walled).map((r) => r.relname).sort(), Object.keys(open).sort());
});

test('a query that forgets the studio filter still can’t see another studio', async () => {
  const everything = 'select studio_id from bookings';
  assert.equal((await withTx(t.db, { studioId: other }, (tx) => tx.query(everything))).rowCount, 0);
  assert.equal((await withTx(t.db, { studioId: mine }, (tx) => tx.query(everything))).rowCount, 1);
  assert.equal((await withTx(t.db, {}, (tx) => tx.query(everything))).rowCount, 0, 'no studio set: nothing, not everything');
});

test('a studio can’t write into another studio', async () => {
  const add = (studioId: string) =>
    withTx(t.db, { studioId: other }, (tx) =>
      tx.query(`insert into class_sessions (studio_id, title, starts_at, capacity, price_cents, currency) values ($1, 'x', now(), 1, 0, 'eur')`, [studioId]));
  await add(other);
  await assert.rejects(add(mine), /row-level security/);
});

test('a reused connection forgets who used it before', async () => {
  const tx = await t.db.connect();
  try {
    await tx.query('begin');
    await tx.query(`select set_config('app.studio_id', $1, true)`, [mine]);
    assert.equal((await tx.query('select 1 from bookings')).rowCount, 1);
    await tx.query('commit');
    assert.equal((await tx.query('select 1 from bookings')).rowCount, 0);
  } finally {
    tx.release();
  }
});

test('the app’s database role is weak, and can’t rewrite history', async () => {
  const { rows } = await t.db.query('select rolsuper, rolbypassrls, rolcreaterole, rolcreatedb from pg_roles where rolname = current_user');
  assert.deepEqual(rows[0], { rolsuper: false, rolbypassrls: false, rolcreaterole: false, rolcreatedb: false });
  assert.equal((await t.db.query(`select 1 from pg_tables where schemaname = 'public' and tableowner = current_user`)).rowCount, 0);
  for (const sql of ['delete from audit_log', `update audit_log set action = 'x'`, 'delete from bookings', 'drop table bookings', 'select * from schema_migrations']) {
    await assert.rejects(t.db.query(sql), /permission denied|must be owner/, sql);
  }
});

test('a booking in one studio for a class in another is impossible', async () => {
  const theirs = await t.make.class(other);
  await assert.rejects(t.admin.query(
    `insert into bookings (studio_id, class_id, user_id, status, amount_cents, currency) values ($1, $2, $3, 'confirmed', 0, 'eur')`,
    [mine, theirs, me.id]), /foreign key/);
  assert.equal((await t.book(mine, me.session, theirs)).status, 404);
});
