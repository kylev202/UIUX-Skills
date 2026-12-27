import type pg from 'pg';
import { audit } from './audit.ts';
import { sha256 } from './auth/session.ts';
import { withTx, type Scope, type Tx } from './db.ts';
import { notFound, Problem } from './http/problem.ts';
import { addJob } from './jobs.ts';

export type Role = 'member' | 'staff' | 'owner';
/** Who is asking, and in which studio. Built by the router after it has checked both. */
export type Actor = { userId: string; studioId: string; role: Role };
export type Booking = {
  id: string; classId: string; status: 'held' | 'confirmed' | 'cancelled' | 'expired';
  amountCents: number; currency: string; holdExpiresAt: string | null; createdAt: string;
};
export type Checkout = (b: { bookingId: string; studioId: string; amountCents: number; currency: string }) => Promise<{ url: string }>;

const HOLD_MINUTES = 30;
export const isStaff = (role: Role) => role !== 'member';
const scope = (a: Actor): Scope => ({ userId: a.userId, studioId: a.studioId });

// Named columns, never "select *": a column added later (a private note, say) can't leak by itself.
const COLUMNS = `id, class_id as "classId", status, amount_cents as "amountCents", currency,
  hold_expires_at as "holdExpiresAt", created_at as "createdAt"`;

/**
 * Queues everyone who wants this class behind one row lock. The count that follows has to be its own statement:
 * Postgres gives each statement a fresh view, so it sees what the previous holder of the lock just saved.
 */
async function lockClass(tx: Tx, classId: string) {
  const { rows } = await tx.query<{ capacity: number; price_cents: number; currency: string; open: boolean }>(
    'select capacity, price_cents, currency, starts_at > now() as open from class_sessions where id = $1 for no key update',
    [classId],
  );
  if (!rows[0]) throw notFound();
  await tx.query(`update bookings set status = 'expired' where class_id = $1 and status = 'held' and hold_expires_at <= now()`, [classId]);
  return rows[0];
}

async function hasRoom(tx: Tx, classId: string, capacity: number) {
  const { rows } = await tx.query<{ n: number }>(
    `select count(*)::int as n from bookings where class_id = $1 and status in ('held', 'confirmed')`,
    [classId],
  );
  return rows[0]!.n < capacity;
}

const confirmed = (tx: Tx, studioId: string, bookingId: string) =>
  addJob(tx, 'email.booking_confirmed', { studioId, bookingId }, `booking_confirmed:${bookingId}`);

/** One refund per payment, whichever way we got here: the key is the payment, not the booking or the reason. */
const refund = (tx: Tx, r: { studioId: string; bookingId: string; ref: string; why: string }) =>
  addJob(tx, 'payment.refund', r, `refund:${r.ref}`);

async function reserve(tx: Tx, actor: Actor, classId: string): Promise<string> {
  const c = await lockClass(tx, classId);
  if (!c.open) throw new Problem(409, 'class_started', 'This class has already started');
  const live = await tx.query<{ id: string; status: string }>(
    `select id, status from bookings where class_id = $1 and user_id = $2 and status in ('held', 'confirmed')`,
    [classId, actor.userId],
  );
  // Closed the payment page and came back? Give them the place they are already holding.
  if (live.rows[0]?.status === 'held') return live.rows[0].id;
  if (live.rows[0]) throw new Problem(409, 'already_booked', 'You already have a place in this class', { bookingId: live.rows[0].id });
  if (!(await hasRoom(tx, classId, c.capacity))) throw new Problem(409, 'class_full', 'This class is full');

  const free = c.price_cents === 0;
  // The price comes from our own table. Whatever the browser says about money is ignored.
  const { rows } = await tx.query<{ id: string }>(
    `insert into bookings (studio_id, class_id, user_id, status, amount_cents, currency, hold_expires_at)
     values ($1, $2, $3, $4, $5, $6, case when $4 = 'held' then now() + make_interval(mins => $7) end) returning id`,
    [actor.studioId, classId, actor.userId, free ? 'confirmed' : 'held', c.price_cents, c.currency, HOLD_MINUTES],
  );
  const id = rows[0]!.id;
  await audit(tx, { studioId: actor.studioId, actorId: actor.userId, action: 'booking.created', detail: { bookingId: id } });
  if (free) await confirmed(tx, actor.studioId, id);
  return id;
}

type BookResult = { booking: Booking; checkoutUrl: string | null };

/**
 * Safe to send twice with the same key (a double click, a retry on bad Wi-Fi): the second call gets the first
 * one's answer. The key is saved in the same transaction as the booking, so there is never one without the other.
 */
export async function book(pool: pg.Pool, checkout: Checkout, actor: Actor, key: string, classId: string): Promise<BookResult> {
  const requestHash = sha256(JSON.stringify([actor.studioId, classId]));

  const saved = await withTx(pool, scope(actor), async (tx): Promise<{ response: BookResult } | { booking: Booking }> => {
    // Two copies of the same request wait for each other here, instead of racing.
    await tx.query('select pg_advisory_xact_lock(hashtextextended($1, 0))', [`${actor.userId}:${key}`]);
    const { rows } = await tx.query<{ request_hash: Buffer; booking_id: string; response: BookResult | null }>(
      'select request_hash, booking_id, response from idempotency_keys where user_id = $1 and key = $2',
      [actor.userId, key],
    );
    const old = rows[0];
    if (old && !old.request_hash.equals(requestHash)) {
      throw new Problem(422, 'key_reused', 'This Idempotency-Key was used for a different request');
    }
    if (old?.response) return { response: old.response };
    const id = old?.booking_id ?? (await reserve(tx, actor, classId));
    if (!old) {
      await tx.query('insert into idempotency_keys (user_id, key, request_hash, booking_id) values ($1, $2, $3, $4)', [
        actor.userId, key, requestHash, id,
      ]);
    }
    return { booking: await loadBooking(tx, actor, id) };
  });
  if ('response' in saved) return saved.response;

  // The payment company is called after the transaction, so a slow answer never holds the class locked. If this
  // fails, the place stays held and a retry with the same key continues from here.
  const { booking } = saved;
  let checkoutUrl: string | null = null;
  if (booking.status === 'held') {
    try {
      ({ url: checkoutUrl } = await checkout({
        bookingId: booking.id, studioId: actor.studioId, amountCents: booking.amountCents, currency: booking.currency,
      }));
    } catch (cause) {
      throw Object.assign(new Problem(502, 'payment_unavailable', 'We couldn’t open the payment page. Your place is held: try again.'), { cause });
    }
  }
  const response = { booking, checkoutUrl };
  await withTx(pool, scope(actor), (tx) =>
    tx.query('update idempotency_keys set response = $3 where user_id = $1 and key = $2', [actor.userId, key, response]),
  );
  return response;
}

/** The ownership check is part of the query, so there is no moment where someone else's booking is in memory. */
async function loadBooking(tx: Tx, actor: Actor, id: string, lock = false): Promise<Booking> {
  const { rows } = await tx.query<Booking>(
    `select ${COLUMNS} from bookings where id = $1 and studio_id = $2 and ($3 or user_id = $4) ${lock ? 'for update' : ''}`,
    [id, actor.studioId, isStaff(actor.role), actor.userId],
  );
  if (!rows[0]) throw notFound();
  return rows[0];
}

export const getBooking = (pool: pg.Pool, actor: Actor, id: string) =>
  withTx(pool, scope(actor), (tx) => loadBooking(tx, actor, id));

/** Pages by "older than this one", which stays correct and fast however long the list gets (offset does neither). */
export async function listBookings(pool: pg.Pool, actor: Actor, before: string | null, limit: number) {
  return withTx(pool, scope(actor), async (tx) => {
    const { rows } = await tx.query<Booking>(
      `select ${COLUMNS} from bookings
       where studio_id = $1 and ($2 or user_id = $3)
         and ($4::uuid is null or (created_at, id) < (select created_at, id from bookings where id = $4))
       order by created_at desc, id desc limit $5`,
      [actor.studioId, isStaff(actor.role), actor.userId, before, limit + 1],
    );
    const items = rows.slice(0, limit);
    return { items, next: rows.length > limit ? items.at(-1)!.id : null };
  });
}

export async function cancelBooking(pool: pg.Pool, actor: Actor, id: string): Promise<Booking> {
  return withTx(pool, scope(actor), async (tx) => {
    const { classId } = await loadBooking(tx, actor, id);
    const c = await lockClass(tx, classId); // always class first, then booking: a fixed order can't deadlock
    const booking = await loadBooking(tx, actor, id, true);
    if (booking.status === 'cancelled') return booking; // asking twice is fine
    if (booking.status === 'expired') throw new Problem(409, 'expired', 'This booking has already expired');
    if (!c.open) throw new Problem(409, 'class_started', 'This class has already started');
    const { rows } = await tx.query<{ payment_ref: string | null }>(
      `update bookings set status = 'cancelled' where id = $1 returning payment_ref`, [id],
    );
    if (rows[0]!.payment_ref) await refund(tx, { studioId: actor.studioId, bookingId: id, ref: rows[0]!.payment_ref, why: 'cancelled' });
    await audit(tx, { studioId: actor.studioId, actorId: actor.userId, action: 'booking.cancelled', detail: { bookingId: id } });
    return { ...booking, status: 'cancelled' };
  });
}

/** Called for a payment the provider has signed. `tx` is already scoped to the studio. */
export async function applyPayment(tx: Tx, p: { studioId: string; bookingId: string; amountCents: number; currency: string; ref: string }) {
  const found = await tx.query<{ class_id: string }>('select class_id from bookings where id = $1', [p.bookingId]);
  const say = (action: string) =>
    audit(tx, { studioId: p.studioId, actorId: null, action, detail: { bookingId: p.bookingId, ref: p.ref, amountCents: p.amountCents } });
  const giveBack = async (why: string) => {
    await say(`payment.${why}`);
    await refund(tx, { studioId: p.studioId, bookingId: p.bookingId, ref: p.ref, why });
  };
  if (!found.rows[0]) return giveBack('unmatched');

  const c = await lockClass(tx, found.rows[0].class_id);
  const { rows } = await tx.query<{ status: string; amount_cents: number; currency: string }>(
    'select status, amount_cents, currency from bookings where id = $1 for update', [p.bookingId],
  );
  const b = rows[0]!;
  if (b.amount_cents !== p.amountCents || b.currency !== p.currency) return giveBack('wrong_amount');
  if (b.status === 'confirmed') return; // a second event about the same payment
  // Paid just after the hold ran out: still theirs if there is room, otherwise the money goes back.
  const theirs = b.status === 'held' || (b.status === 'expired' && (await hasRoom(tx, found.rows[0].class_id, c.capacity)));
  await tx.query(`update bookings set paid_at = now(), payment_ref = $2, status = case when $3 then 'confirmed' else status end where id = $1`, [
    p.bookingId, p.ref, theirs,
  ]);
  if (!theirs) return giveBack('too_late');
  await say('payment.ok');
  await confirmed(tx, p.studioId, p.bookingId);
}
