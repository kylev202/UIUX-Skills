import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { test } from 'node:test';
import Stripe from 'stripe';
import { setup, WEBHOOK_SECRET } from './setup.ts';

const t = await setup();
const studio = await t.make.studio();
const now = () => Math.floor(Date.now() / 1000);

const sign = (payload: string, secret = WEBHOOK_SECRET, time = now()) =>
  `t=${time},v1=${createHmac('sha256', secret).update(`${time}.${payload}`).digest('hex')}`;
const paid = (bookingId: string, o: Record<string, unknown> = {}, type = 'checkout.session.completed', id = `evt_${randomUUID()}`) =>
  JSON.stringify({ id, type, data: { object: {
    id: `cs_${bookingId}`, payment_status: 'paid', amount_total: 2000, currency: 'eur', metadata: { bookingId, studioId: studio }, ...o } } });
const send = (payload: string, signature: string | null = sign(payload)) =>
  t.call('POST', '/api/webhooks/payments', { body: payload, headers: { 'sec-fetch-site': 'cross-site', ...(signature && { 'stripe-signature': signature }) } });
const status = async (id: string) => (await t.admin.query('select status from bookings where id = $1', [id])).rows[0].status;
const jobs = async (kind: string, id: string) =>
  (await t.admin.query(`select 1 from jobs where kind = $1 and payload->>'bookingId' = $2`, [kind, id])).rowCount;
async function hold(capacity = 10) {
  const classId = await t.make.class(studio, { capacity });
  const p = await t.make.person(studio);
  return { classId, id: (await t.book(studio, p.session, classId)).body.booking.id as string };
}

test('a signed payment confirms the booking and queues one email', async () => {
  const { id } = await hold();
  assert.equal((await send(paid(id))).status, 200);
  assert.equal(await status(id), 'confirmed');
  assert.equal(await jobs('email.booking_confirmed', id), 1);
});

test('we accept what Stripe’s own library signs, and it accepts ours', async () => {
  const { id } = await hold();
  const payload = paid(id);
  const stripe = new Stripe('sk_test_not_used');
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret: WEBHOOK_SECRET });
  assert.equal((await send(payload, header)).status, 200);
  assert.equal(await status(id), 'confirmed');
  assert.equal(stripe.webhooks.constructEvent(payload, sign(payload), WEBHOOK_SECRET).type, 'checkout.session.completed');
});

test('forged, changed, old and unsigned messages do nothing', async () => {
  const { id } = await hold();
  const payload = paid(id);
  const good = sign(payload);
  for (const [why, body, header] of [
    ['wrong secret', payload, sign(payload, 'whsec_someone_else_entirely')],
    ['changed after signing', payload.replace('2000', '2001'), good],
    ['re-sent ten minutes later', payload, sign(payload, WEBHOOK_SECRET, now() - 600)],
    ['no signature', payload, null],
    ['empty signature', payload, `t=${now()},v1=`],
    ['only the old v0 kind', payload, good.replace('v1=', 'v0=')],
  ] as const) {
    assert.equal((await send(body, header)).status, 401, why);
  }
  assert.equal(await status(id), 'held');
});

test('the same event delivered five times at once counts once', async () => {
  const { id } = await hold();
  const payload = paid(id);
  const answers = await Promise.all([1, 2, 3, 4, 5].map(() => send(payload)));
  assert.deepEqual(answers.map((a) => a.status), [200, 200, 200, 200, 200]);
  assert.equal(await jobs('email.booking_confirmed', id), 1);
  assert.equal((await t.admin.query(`select 1 from audit_log where action = 'payment.ok' and detail->>'bookingId' = $1`, [id])).rowCount, 1);
});

test('paid, cancelled, then the payment message comes again: refunded once', async () => {
  const classId = await t.make.class(studio);
  const p = await t.make.person(studio);
  const id = (await t.book(studio, p.session, classId)).body.booking.id as string;
  const payload = paid(id);
  await send(payload);
  await t.call('DELETE', `/api/studios/${studio}/bookings/${id}`, { as: p.session });
  await send(payload); // the same message
  assert.equal((await t.admin.query(`select 1 from audit_log where action = 'payment.too_late' and detail->>'bookingId' = $1`, [id])).rowCount, 0);
  await send(paid(id, {}, 'checkout.session.async_payment_succeeded')); // another message about the same money
  assert.equal(await jobs('payment.refund', id), 1);
  assert.equal(await status(id), 'cancelled');
});

test('if saving fails halfway, the event is not marked as handled', async () => {
  const { id } = await hold();
  const payload = paid(id);
  await t.admin.query('revoke insert on audit_log from app_user');
  assert.equal((await send(payload)).status, 500);
  assert.equal(await status(id), 'held');
  await t.admin.query('grant insert on audit_log to app_user');
  assert.equal((await send(payload)).status, 200); // the provider tries again
  assert.equal(await status(id), 'confirmed');
});

test('a bank debit is only confirmed when the money arrives', async () => {
  const { id } = await hold();
  await send(paid(id, { payment_status: 'unpaid' }));
  assert.equal(await status(id), 'held');
  await send(paid(id, {}, 'checkout.session.async_payment_succeeded'));
  assert.equal(await status(id), 'confirmed');
});

test('the wrong amount or currency is refunded, not confirmed', async () => {
  for (const o of [{ amount_total: 1 }, { currency: 'huf' }]) {
    const { id } = await hold();
    await send(paid(id, o));
    assert.equal(await status(id), 'held');
    assert.equal(await jobs('payment.refund', id), 1);
  }
});

test('paid too late: they keep the place if it’s free, and get their money back if it isn’t', async () => {
  const expire = (id: string) => t.admin.query(`update bookings set hold_expires_at = now() - interval '1 second' where id = $1`, [id]);
  const a = await hold(1);
  await expire(a.id);
  await send(paid(a.id));
  assert.equal(await status(a.id), 'confirmed');

  const b = await hold(1);
  await expire(b.id);
  const next = await t.make.person(studio);
  assert.equal((await t.book(studio, next.session, b.classId)).status, 201);
  await send(paid(b.id));
  assert.equal(await status(b.id), 'expired');
  assert.equal(await jobs('payment.refund', b.id), 1);
});

test('money for a booking we don’t have is flagged for refund', async () => {
  const id = randomUUID();
  assert.equal((await send(paid(id))).status, 200);
  assert.equal(await jobs('payment.refund', id), 1);
});
