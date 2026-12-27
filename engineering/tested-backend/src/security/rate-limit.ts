import { createHash } from 'node:crypto';
import type pg from 'pg';
import { Problem } from '../http/problem.ts';

export type Limit = { name: string; who: string; max: number; seconds: number };

/**
 * Counts in one statement, so a burst of parallel requests can't all read "9 of 10" and slip through.
 * It runs outside the request's transaction: a failed request must still count. If the database is down this
 * throws, and the request is refused.
 */
export async function rateLimit(pool: pg.Pool, limits: Limit[]) {
  for (const { name, who, max, seconds } of limits) {
    const key = createHash('sha256').update(`${name}\0${who}`).digest(); // no emails or IPs in the table
    const { rows } = await pool.query<{ count: number; wait: number }>(
      `insert into rate_limits (key, window_start, count)
       values ($1, to_timestamp(floor(extract(epoch from now()) / $2::int) * $2::int), 1)
       on conflict (key, window_start) do update set count = rate_limits.count + 1
       returning count, ceil(extract(epoch from window_start) + $2::int - extract(epoch from now()))::int as wait`,
      [key, seconds],
    );
    const row = rows[0]!;
    if (row.count > max) {
      throw new Problem(429, 'slow_down', 'Too many tries. Wait a little and try again.', {}, {
        'retry-after': String(Math.max(1, row.wait)),
      });
    }
  }
}
