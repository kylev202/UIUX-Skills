import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { setup } from './setup.ts';

let payUp = true;
const checkouts: string[] = [];
const t = await setup({
  checkout: async (b) => {
    if (!payUp) throw new Error('payment company is down');
    checkouts.push(b.bookingId);
    return { url: `https://pay.test/${b.bookingId}` };
  },
});
const studio = await t.make.studio();
const count = async (classId: string, status = 'held') =>
  (await t.admin.query('select count(*)::int as n from bookings where class_id = $1 and status = $2', [classId, status])).rows[0].n;

test('30 people want 5 places at the same moment: exactly 5 get one', async () => {
  const classId = await t.make.class(studio, { capacity: 5 });
  const people = await Promise.all(Array.from({ length: 30 }, () => t.make.person(studio)));
  const answers = await Promise.all(people.map((p) => t.book(studio, p.session, classId)));
  assert.equal(answers.filter((a) => a.status === 201).length, 5);
  assert.equal(answers.filter((a) => a.body.code === 'class_full').length, 25);
  assert.equal(await count(classId), 5);
});

test('one person clicking eight times gets one booking', async () => {
  const classId = await t.make.class(studio);
  const p = await t.make.person(studio);
  const answers = await Promise.all(Array.from({ length: 8 }, () => t.book(studio, p.session, classId)));
  assert.deepEqual([...new Set(answers.map((a) => a.status))], [201]);
  assert.equal(new Set(answers.map((a) => a.body.booking.id)).size, 1);
  assert.equal(await count(classId), 1);
});

test('the same request sent again gets the same answer, even after the booking changed', async () => {
  const classId = await t.make.class(studio);
  const p = await t.make.person(studio);
  const key = randomUUID();
  const first = await t.book(studio, p.session, classId, key);
  await t.admin.query(`update bookings set status = 'cancelled' where id = $1`, [first.body.booking.id]);
  const again = await t.book(studio, p.session, classId, key);
  assert.deepEqual(again.body, first.body);
  assert.equal(await count(classId), 0, 'no second booking');
});

test('a key can’t be reused for something else, or by someone else', async () => {
  const [a, b] = [await t.make.class(studio), await t.make.class(studio)];
  const [p, q] = [await t.make.person(studio), await t.make.person(studio)];
  const key = randomUUID();
  const mine = await t.book(studio, p.session, a, key);
  assert.equal((await t.book(studio, p.session, b, key)).body.code, 'key_reused');
  const theirs = await t.book(studio, q.session, a, key);
  assert.equal(theirs.status, 201);
  assert.notEqual(theirs.body.booking.id, mine.body.booking.id);
});

test('if the payment company is down the place is kept, and trying again carries on', async () => {
  const classId = await t.make.class(studio);
  const p = await t.make.person(studio);
  const key = randomUUID();
  payUp = false;
  const failed = await t.book(studio, p.session, classId, key);
  payUp = true;
  assert.equal(failed.status, 502);
  assert.doesNotMatch(failed.text, /is down/, 'their error is not shown');
  assert.equal(await count(classId), 1);
  const ok = await t.book(studio, p.session, classId, key);
  assert.equal(ok.status, 201);
  assert.ok(ok.body.checkoutUrl);
  assert.equal(await count(classId), 1);
});

test('the price comes from the server; extra fields are refused', async () => {
  const classId = await t.make.class(studio, { price: 2500 });
  const p = await t.make.person(studio);
  const cheat = await t.call('POST', `/api/studios/${studio}/bookings`, {
    as: p.session, body: { classId, amountCents: 1 }, headers: { 'idempotency-key': randomUUID() },
  });
  assert.equal(cheat.status, 422);
  assert.equal((await t.book(studio, p.session, classId)).body.booking.amountCents, 2500);
});

test('an unpaid place opens up again when its time runs out', async () => {
  const classId = await t.make.class(studio, { capacity: 1 });
  const [p, q] = [await t.make.person(studio), await t.make.person(studio)];
  const held = await t.book(studio, p.session, classId);
  assert.equal((await t.book(studio, q.session, classId)).body.code, 'class_full');
  await t.admin.query(`update bookings set hold_expires_at = now() - interval '1 second' where id = $1`, [held.body.booking.id]);
  assert.equal((await t.book(studio, q.session, classId)).status, 201);
});

test('a free class is confirmed at once, with one email', async () => {
  const classId = await t.make.class(studio, { price: 0 });
  const p = await t.make.person(studio);
  const before = checkouts.length;
  const r = await t.book(studio, p.session, classId);
  assert.equal(r.body.booking.status, 'confirmed');
  assert.equal(checkouts.length, before);
  const jobs = await t.admin.query(`select 1 from jobs where dedupe_key = $1`, [`booking_confirmed:${r.body.booking.id}`]);
  assert.equal(jobs.rowCount, 1);
});

test('a class that has started can’t be booked or cancelled', async () => {
  const classId = await t.make.class(studio, { price: 0 });
  const [p, q] = [await t.make.person(studio), await t.make.person(studio)];
  const r = await t.book(studio, p.session, classId);
  await t.admin.query(`update class_sessions set starts_at = now() - interval '1 minute' where id = $1`, [classId]);
  assert.equal((await t.book(studio, q.session, classId)).body.code, 'class_started');
  assert.equal((await t.call('DELETE', `/api/studios/${studio}/bookings/${r.body.booking.id}`, { as: p.session })).body.code, 'class_started');
});

test('cancelling a paid booking twice refunds once', async () => {
  const classId = await t.make.class(studio);
  const p = await t.make.person(studio);
  const id = (await t.book(studio, p.session, classId)).body.booking.id;
  await t.admin.query(`update bookings set status = 'confirmed', paid_at = now(), payment_ref = 'cs_twice' where id = $1`, [id]);
  const answers = await Promise.all([1, 2, 3].map(() => t.call('DELETE', `/api/studios/${studio}/bookings/${id}`, { as: p.session })));
  assert.deepEqual(answers.map((a) => a.body.status), ['cancelled', 'cancelled', 'cancelled']);
  const n = async (sql: string) => (await t.admin.query(sql, [id])).rowCount;
  assert.equal(await n(`select 1 from jobs where kind = 'payment.refund' and payload->>'bookingId' = $1`), 1);
  assert.equal(await n(`select 1 from audit_log where action = 'booking.cancelled' and detail->>'bookingId' = $1`), 1);
});

test('paging shows every booking once, even when new ones arrive in between', async () => {
  const other = await t.make.studio();
  const p = await t.make.person(other);
  const ids: string[] = [];
  for (let i = 0; i < 5; i++) ids.unshift((await t.book(other, p.session, await t.make.class(other))).body.booking.id);
  const seen: string[] = [];
  let next: string | null = null;
  do {
    const page = await t.call('GET', `/api/studios/${other}/bookings?limit=2${next ? `&before=${next}` : ''}`, { as: p.session });
    seen.push(...page.body.items.map((b: { id: string }) => b.id));
    next = page.body.next;
    if (seen.length === 2) await t.book(other, p.session, await t.make.class(other));
  } while (next);
  assert.deepEqual(seen, ids);
});

test('the class list counts places correctly', async () => {
  const other = await t.make.studio();
  const classId = await t.make.class(other, { capacity: 3 });
  const [p, q] = [await t.make.person(other), await t.make.person(other)];
  await t.book(other, p.session, classId);
  const stale = await t.book(other, q.session, classId);
  await t.admin.query(`update bookings set hold_expires_at = now() - interval '1 second' where id = $1`, [stale.body.booking.id]);
  const list = await t.call('GET', `/api/studios/${other}/classes`, { as: p.session });
  assert.equal(list.body.items[0].placesLeft, 2);
});
