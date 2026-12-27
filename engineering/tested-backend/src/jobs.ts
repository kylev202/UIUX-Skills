import { randomUUID } from 'node:crypto';
import type pg from 'pg';
import type { Tx } from './db.ts';
import type { Log } from './log.ts';

export type Payload = Record<string, unknown>;
export type JobHandler = (payload: Payload, job: { id: string; attempt: number }) => Promise<void>;

/**
 * Saves the job in the same transaction as the change it belongs to: a booking that is rolled back sends no
 * email, and a crash after the commit can't lose one. pg-boss does this too; use it once you need cron,
 * priorities or a dashboard.
 */
export const addJob = (tx: Tx, kind: string, payload: Payload, dedupeKey: string | null = null) =>
  tx.query('insert into jobs (kind, payload, dedupe_key) values ($1, $2, $3) on conflict (dedupe_key) do nothing', [
    kind, payload, dedupeKey,
  ]);

const LEASE_SECONDS = 60; // if a worker dies, another picks the job up after this
export const MAX_ATTEMPTS = 6;

/** Runs one ready job. Returns false when there is nothing to do. A job can run twice, so handlers must cope. */
export async function runOneJob(pool: pg.Pool, handlers: Record<string, JobHandler>, log: Log): Promise<boolean> {
  const lease = randomUUID();
  const { rows } = await pool.query<{ id: string; kind: string; payload: Payload; attempts: number }>(
    `update jobs set lease = $1, leased_until = now() + make_interval(secs => $2), attempts = attempts + 1
     where id = (
       select id from jobs
       where done_at is null and failed_at is null and run_at <= now() and (leased_until is null or leased_until < now())
       order by run_at limit 1
       for update skip locked -- two workers never wait for, or take, the same row
     )
     returning id, kind, payload, attempts`,
    [lease, LEASE_SECONDS],
  );
  const job = rows[0];
  if (!job) return false;
  try {
    const handler = handlers[job.kind];
    if (!handler) throw new Error(`No handler for ${job.kind}`);
    await handler(job.payload, { id: job.id, attempt: job.attempts });
    await pool.query('update jobs set done_at = now(), leased_until = null, last_error = null where id = $1 and lease = $2', [job.id, lease]);
  } catch (error) {
    const last = job.attempts >= MAX_ATTEMPTS;
    log(last ? 'error' : 'warn', last ? 'job.gave_up' : 'job.failed', { jobId: job.id, kind: job.kind, attempt: job.attempts, error });
    // 10 s, 20 s, 40 s… with some randomness, so a recovering service isn't hit by everyone at once.
    await pool.query(
      `update jobs set leased_until = null, last_error = $3, failed_at = case when $4 then now() end,
         run_at = now() + make_interval(secs => 10 * 2 ^ (attempts - 1) * (0.5 + random() / 2))
       where id = $1 and lease = $2`,
      [job.id, lease, String(error).slice(0, 500), last],
    );
  }
  return true;
}
