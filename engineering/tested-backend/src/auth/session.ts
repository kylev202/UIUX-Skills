import { createHash, randomBytes } from 'node:crypto';
import type pg from 'pg';

export type User = { id: string; email: string };

const COOKIE = '__Host-session'; // the prefix makes browsers insist on Secure, Path=/ and no Domain
const MAX_AGE = 30 * 24 * 3600; // signed out after 30 days, whatever happens
const IDLE_DAYS = 7; // or after 7 days without a visit

export const sha256 = (value: string) => createHash('sha256').update(value).digest();
export const newToken = () => randomBytes(32).toString('base64url');

// Lax, not Strict: Strict would show a signed-out page to someone who arrives from a link in their email.
// Changes are protected by refuseCrossSite, so Lax isn't the only defence.
export const sessionCookie = (token: string) =>
  `${COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}`;
export const clearedCookie = `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0`;

export function readToken(request: Request): string | null {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [name, ...value] = part.trim().split('=');
    if (name === COOKIE) return value.join('=') || null;
  }
  return null;
}

export async function startSession(db: pg.Pool | pg.PoolClient, userId: string): Promise<string> {
  const token = newToken(); // always a new one at sign-in, so a planted token is worthless
  await db.query(`insert into sessions (token_hash, user_id, expires_at) values ($1, $2, now() + make_interval(secs => $3))`, [
    sha256(token), userId, MAX_AGE,
  ]);
  return token;
}

export async function findUser(pool: pg.Pool, token: string | null): Promise<User | null> {
  if (!token) return null;
  const hash = sha256(token);
  const { rows } = await pool.query<User & { stale: boolean }>(
    `select u.id, u.email, s.last_seen_at < now() - interval '5 minutes' as stale
     from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now() and s.last_seen_at > now() - make_interval(days => $2)`,
    [hash, IDLE_DAYS],
  );
  const row = rows[0];
  if (!row) return null;
  if (row.stale) await pool.query('update sessions set last_seen_at = now() where token_hash = $1', [hash]);
  return { id: row.id, email: row.email };
}

export const endSession = (db: pg.Pool | pg.PoolClient, token: string) =>
  db.query('delete from sessions where token_hash = $1', [sha256(token)]);
