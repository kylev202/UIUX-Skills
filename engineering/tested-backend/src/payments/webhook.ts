import { createHmac, timingSafeEqual } from 'node:crypto';
import type pg from 'pg';
import { z } from 'zod';
import { applyPayment } from '../bookings.ts';
import { setScope, withTx } from '../db.ts';
import { Problem } from '../http/problem.ts';

const TOLERANCE_SECONDS = 300;

/** Checks Stripe's signature on the exact bytes received. With the stripe package: stripe.webhooks.constructEvent. */
export function verifySignature(raw: Buffer, header: string | null, secret: string, now = Date.now()) {
  const parts = (header ?? '').split(',').map((p) => p.split('=') as [string, string?]);
  const time = Number(parts.find(([k]) => k === 't')?.[1]);
  const refuse = () => new Problem(401, 'bad_signature', 'Signature check failed');
  if (!time || Math.abs(now / 1000 - time) > TOLERANCE_SECONDS) throw refuse(); // an old, recorded message
  const expected = createHmac('sha256', secret).update(`${time}.`).update(raw).digest();
  const ok = parts.some(([k, v]) => {
    const given = Buffer.from(k === 'v1' ? (v ?? '') : '', 'hex');
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
  if (!ok) throw refuse();
}

const Event = z.object({ id: z.string().min(1), type: z.string(), data: z.object({ object: z.unknown() }) });
const Session = z.object({
  id: z.string(),
  payment_status: z.string(),
  amount_total: z.number().int(),
  currency: z.string(),
  metadata: z.object({ bookingId: z.uuid(), studioId: z.uuid() }),
});
// Bank debits finish days later: "completed" then arrives unpaid, and "async_payment_succeeded" follows.
const PAID = new Set(['checkout.session.completed', 'checkout.session.async_payment_succeeded']);

export async function receiveWebhook(pool: pg.Pool, raw: Buffer) {
  let event: z.output<typeof Event>;
  try {
    event = Event.parse(JSON.parse(raw.toString('utf8')));
  } catch {
    throw new Problem(400, 'bad_event', 'Not an event');
  }
  await withTx(pool, {}, async (tx) => {
    // The event id is saved together with its effect. Saved earlier, a crash in between would lose the payment;
    // not saved at all, a redelivery would apply it twice.
    const fresh = await tx.query('insert into webhook_events (id, type) values ($1, $2) on conflict do nothing', [event.id, event.type]);
    if (fresh.rowCount === 0 || !PAID.has(event.type)) return;
    const s = Session.parse(event.data.object);
    if (s.payment_status !== 'paid') return;
    await setScope(tx, { studioId: s.metadata.studioId });
    await applyPayment(tx, { ...s.metadata, amountCents: s.amount_total, currency: s.currency, ref: s.id });
  });
}
