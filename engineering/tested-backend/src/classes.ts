import type pg from 'pg';
import { audit } from './audit.ts';
import type { Actor } from './bookings.ts';
import { withTx } from './db.ts';

export type NewClass = { title: string; startsAt: string; capacity: number; priceCents: number; currency: string };

export const listClasses = (pool: pg.Pool, actor: Actor) =>
  withTx(pool, actor, async (tx) => {
    // Places are counted in the same query. Asking once per class (the "N+1" mistake) is what makes lists slow.
    const { rows } = await tx.query(
      `select c.id, c.title, c.starts_at as "startsAt", c.price_cents as "priceCents", c.currency,
              greatest(0, c.capacity - count(b.id))::int as "placesLeft"
       from class_sessions c
       left join bookings b on b.class_id = c.id
         and (b.status = 'confirmed' or (b.status = 'held' and b.hold_expires_at > now()))
       where c.studio_id = $1 and c.starts_at > now()
       group by c.id order by c.starts_at, c.id limit 200`,
      [actor.studioId],
    );
    return rows;
  });

export const addClass = (pool: pg.Pool, actor: Actor, c: NewClass) =>
  withTx(pool, actor, async (tx) => {
    const { rows } = await tx.query<{ id: string }>(
      `insert into class_sessions (studio_id, title, starts_at, capacity, price_cents, currency) values ($1, $2, $3, $4, $5, $6) returning id`,
      [actor.studioId, c.title, c.startsAt, c.capacity, c.priceCents, c.currency],
    );
    await audit(tx, { studioId: actor.studioId, actorId: actor.userId, action: 'class.created', detail: { classId: rows[0]!.id } });
    return { id: rows[0]!.id };
  });
