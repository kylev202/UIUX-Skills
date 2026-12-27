import type pg from 'pg';
import { withTx, isUniqueViolation, type Tx } from '../db.ts';
import { Problem } from '../http/problem.ts';
import { addJob } from '../jobs.ts';
import { audit } from '../audit.ts';
import { passwordProblem, type BreachCheck, type Hasher } from './password.ts';
import { endSession, newToken, sha256, startSession } from './session.ts';

export type Purpose = 'verify_email' | 'reset_password';
const LIFETIME_MINUTES: Record<Purpose, number> = { verify_email: 24 * 60, reset_password: 30 };

export type AuthDeps = { pool: pg.Pool; hasher: Hasher; breached: BreachCheck };

async function checkPassword(password: string, email: string, breached: BreachCheck) {
  const message = await passwordProblem(password, email, breached);
  if (message) throw new Problem(422, 'invalid', 'Some fields need fixing', { errors: [{ field: 'password', message }] });
}

/** Never says whether the address already has an account: that news goes to the inbox, not to the browser. */
export async function signUp({ pool, hasher, breached }: AuthDeps, email: string, password: string) {
  await checkPassword(password, email, breached);
  const hash = await hasher.hash(password); // done for known addresses too, so the timing is the same
  try {
    await withTx(pool, {}, async (tx) => {
      const { rows } = await tx.query('insert into users (email, password_hash) values ($1, $2) returning id', [email, hash]);
      await addJob(tx, 'email.verify_email', { userId: rows[0].id });
    });
  } catch (error) {
    if (!isUniqueViolation(error, 'users_email_key')) throw error;
    await withTx(pool, {}, (tx) => addJob(tx, 'email.already_registered', { email }));
  }
}

let decoy: Promise<string> | undefined;

export async function signIn({ pool, hasher }: AuthDeps, email: string, password: string, oldToken: string | null) {
  const { rows } = await pool.query<{ id: string; password_hash: string; verified: boolean }>(
    'select id, password_hash, email_verified_at is not null as verified from users where lower(email) = lower($1)',
    [email],
  );
  const user = rows[0];
  // An unknown address does the same slow work, so response time doesn't reveal who has an account.
  const stored = user?.password_hash ?? (await (decoy ??= hasher.hash(newToken())));
  const right = await hasher.verify(password, stored);
  if (!user || !right) {
    await withTx(pool, {}, (tx) => audit(tx, { actorId: user?.id ?? null, action: 'sign_in.failed' }));
    throw new Problem(401, 'wrong_credentials', 'That email and password don’t match');
  }
  if (!user.verified) throw new Problem(403, 'email_not_verified', 'Open the link we emailed you first');
  return withTx(pool, {}, async (tx) => {
    if (oldToken) await endSession(tx, oldToken);
    await audit(tx, { actorId: user.id, action: 'sign_in.ok' });
    return startSession(tx, user.id);
  });
}

export async function askForReset({ pool }: AuthDeps, email: string) {
  await withTx(pool, {}, async (tx) => {
    const { rows } = await tx.query('select id from users where lower(email) = lower($1)', [email]);
    if (rows[0]) await addJob(tx, 'email.reset_password', { userId: rows[0].id });
  });
}

/** Called by the worker as it writes the email, so the secret is never stored in the job queue. */
export async function issueToken(tx: Tx, userId: string, purpose: Purpose) {
  const token = newToken();
  await tx.query('delete from one_time_tokens where user_id = $1 and purpose = $2', [userId, purpose]);
  await tx.query(
    `insert into one_time_tokens (token_hash, user_id, purpose, expires_at) values ($1, $2, $3, now() + make_interval(mins => $4))`,
    [sha256(token), userId, purpose, LIFETIME_MINUTES[purpose]],
  );
  return token;
}

/** Deleting the row and reading it is one step, so a link can't be used twice, even by two clicks at once. */
async function useToken(tx: Tx, token: string, purpose: Purpose): Promise<string> {
  const { rows } = await tx.query(
    'delete from one_time_tokens where token_hash = $1 and purpose = $2 returning user_id, expires_at > now() as fresh',
    [sha256(token), purpose],
  );
  if (!rows[0]?.fresh) throw new Problem(400, 'link_expired', 'This link has expired or was already used. Ask for a new one.');
  return rows[0].user_id;
}

export const verifyEmail = ({ pool }: AuthDeps, token: string) =>
  withTx(pool, {}, async (tx) => {
    const userId = await useToken(tx, token, 'verify_email');
    await tx.query('update users set email_verified_at = coalesce(email_verified_at, now()) where id = $1', [userId]);
  });

export async function resetPassword({ pool, hasher, breached }: AuthDeps, token: string, password: string) {
  const { rows } = await pool.query(
    `select u.email from one_time_tokens t join users u on u.id = t.user_id where t.token_hash = $1 and t.purpose = 'reset_password'`,
    [sha256(token)],
  );
  if (rows[0]) await checkPassword(password, rows[0].email, breached); // before the link is spent
  const hash = await hasher.hash(password);
  await withTx(pool, {}, async (tx) => {
    const userId = await useToken(tx, token, 'reset_password');
    await tx.query('update users set password_hash = $2, email_verified_at = coalesce(email_verified_at, now()) where id = $1', [userId, hash]);
    await tx.query('delete from sessions where user_id = $1', [userId]); // whoever was signed in is out
    await audit(tx, { actorId: userId, action: 'password.reset' });
    await addJob(tx, 'email.password_changed', { userId });
  });
}
