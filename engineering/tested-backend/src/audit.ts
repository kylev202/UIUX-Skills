import type { Tx } from './db.ts';

type Entry = { studioId?: string; actorId: string | null; action: string; detail?: Record<string, unknown> };

/** Who did what. Written in the same transaction as the change, so there is never one without the other. */
export const audit = (tx: Tx, e: Entry) =>
  tx.query('insert into audit_log (studio_id, actor_id, action, detail) values ($1, $2, $3, $4)', [
    e.studioId ?? null, e.actorId, e.action, e.detail ?? {},
  ]);
