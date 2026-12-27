import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import type pg from 'pg';
import { issueToken, type Purpose } from './auth/accounts.ts';
import { withTx } from './db.ts';
import type { JobHandler, Payload } from './jobs.ts';

/** `id` is the same on every retry, so the email provider can drop repeats. */
export type Mailer = (m: { id: string; to: string; template: string; data: Record<string, unknown> }) => Promise<void>;
export type Refund = (r: { id: string; bookingId: string; ref: string }) => Promise<void>;

const text = (p: Payload, key: string) => {
  const v = p[key];
  if (typeof v !== 'string') throw new Error(`Job is missing ${key}`);
  return v;
};

export function createHandlers(d: { pool: pg.Pool; mail: Mailer; refund: Refund; origin: string }): Record<string, JobHandler> {
  const address = async (userId: string) => {
    const { rows } = await d.pool.query('select email from users where id = $1', [userId]);
    if (!rows[0]) throw new Error('No such user');
    return rows[0].email as string;
  };
  const withLink = (purpose: Purpose, path: string): JobHandler => async (p, job) => {
    const userId = text(p, 'userId');
    const token = await withTx(d.pool, {}, (tx) => issueToken(tx, userId, purpose));
    // After the #, so the token isn't sent to servers, logs or analytics.
    await d.mail({ id: `${job.id}.${job.attempt}`, to: await address(userId), template: purpose, data: { link: `${d.origin}${path}#${token}` } });
  };
  return {
    'email.verify_email': withLink('verify_email', '/verify'),
    'email.reset_password': withLink('reset_password', '/reset'),
    'email.already_registered': (p, job) =>
      d.mail({ id: job.id, to: text(p, 'email'), template: 'already_registered', data: { link: `${d.origin}/sign-in` } }),
    'email.password_changed': async (p, job) =>
      d.mail({ id: job.id, to: await address(text(p, 'userId')), template: 'password_changed', data: {} }),
    'email.booking_confirmed': async (p, job) => {
      const { rows } = await withTx(d.pool, { studioId: text(p, 'studioId') }, (tx) =>
        tx.query(
          `select b.user_id, c.title, c.starts_at from bookings b join class_sessions c on c.id = b.class_id
           where b.id = $1 and b.status = 'confirmed'`, [text(p, 'bookingId')],
        ));
      if (!rows[0]) return; // cancelled in the meantime: nothing to confirm
      await d.mail({ id: job.id, to: await address(rows[0].user_id), template: 'booking_confirmed', data: { title: rows[0].title, startsAt: rows[0].starts_at } });
    },
    'payment.refund': (p, job) => d.refund({ id: `refund-${job.id}`, bookingId: text(p, 'bookingId'), ref: text(p, 'ref') }),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const { readConfig } = await import('./config.ts');
  const { createPool } = await import('./db.ts');
  const { createLog } = await import('./log.ts');
  const { runOneJob } = await import('./jobs.ts');
  const config = readConfig(process.env);
  const log = createLog();
  const pool = createPool(config.databaseUrl, 3);
  const missing = async () => { throw new Error('Connect a provider here'); };
  const handlers = createHandlers({ pool, origin: config.origin, mail: missing, refund: missing });
  let running = true;
  for (const signal of ['SIGTERM', 'SIGINT'] as const) process.once(signal, () => (running = false));
  while (running) {
    const busy = await runOneJob(pool, handlers, log).catch((error) => (log('error', 'worker.db', { error }), false));
    if (!busy) await new Promise((r) => setTimeout(r, 1000));
  }
  await pool.end();
}
