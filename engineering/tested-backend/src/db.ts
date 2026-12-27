import pg from 'pg';

export type Tx = pg.PoolClient;
export type Scope = { userId?: string; studioId?: string };

export function createPool(connectionString: string, max = 10) {
  return new pg.Pool({
    connectionString,
    max,
    connectionTimeoutMillis: 5_000,
    // A stuck query or a forgotten transaction can't hold a connection (and its locks) for ever.
    statement_timeout: 10_000,
    lock_timeout: 5_000,
    idle_in_transaction_session_timeout: 15_000,
  });
}

/** Tells row-level security who is asking. `true` = for this transaction only, so a pooled connection can't leak it. */
export async function setScope(tx: Tx, scope: Scope) {
  await tx.query(`select set_config('app.user_id', $1, true), set_config('app.studio_id', $2, true)`, [
    scope.userId ?? '',
    scope.studioId ?? '',
  ]);
}

const RETRY = new Set(['40001', '40P01']); // serialization failure, deadlock: safe to run again from the start

/** All or nothing. `fn` may run more than once, so it must not call other services: do that after it returns. */
export async function withTx<T>(pool: pg.Pool, scope: Scope, fn: (tx: Tx) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const tx = await pool.connect();
    let broken: Error | undefined;
    try {
      await tx.query('begin');
      await setScope(tx, scope);
      const result = await fn(tx);
      await tx.query('commit');
      return result;
    } catch (error) {
      await tx.query('rollback').catch((e: Error) => (broken = e));
      if (!(error instanceof pg.DatabaseError && RETRY.has(error.code ?? '') && attempt < 3)) throw error;
    } finally {
      tx.release(broken);
    }
    await new Promise((r) => setTimeout(r, Math.random() * 50 * attempt));
  }
}

export const isUniqueViolation = (e: unknown, constraint: string) =>
  e instanceof pg.DatabaseError && e.code === '23505' && e.constraint === constraint;
