import { randomBytes, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after } from 'node:test';
import pg from 'pg';
import { createApp, type Deps } from '../src/app.ts';
import type { Hasher } from '../src/auth/password.ts';
import { startSession } from '../src/auth/session.ts';
import { createPool } from '../src/db.ts';
import { createLog } from '../src/log.ts';
import { migrate } from '../scripts/migrate.ts';

const server = process.env.TEST_DATABASE_URL;
if (!server) throw new Error('These tests need a real Postgres. Run: npm run test:local');

export const ORIGIN = 'https://studio.test';
export const WEBHOOK_SECRET = 'whsec_test_secret_1234567890';

const at = (database: string, user?: string) => {
  const url = new URL(server);
  url.pathname = `/${database}`;
  if (user) (url.username = user), (url.password = 'test');
  return url.href;
};

/** A new database for each test file, built by the real migrations. `db` is the app's own weak role, `admin` skips every rule. */
export async function setup(overrides: Partial<Deps> = {}) {
  const name = `test_${randomBytes(6).toString('hex')}`;
  const root = new pg.Client({ connectionString: server });
  await root.connect();
  await root.query('select pg_advisory_lock(1)'); // roles are shared by all test files
  await root.query(await readFile(new URL('../db/roles.sql', import.meta.url), 'utf8'));
  await root.query(`alter role app_user password 'test'`);
  await root.query('select pg_advisory_unlock(1)');
  await root.query(`create database ${name}`);
  await migrate(at(name));

  const admin = new pg.Pool({ connectionString: at(name), max: 5 });
  const db = createPool(at(name, 'app_user'), 20);
  after(async () => {
    await Promise.all([admin.end(), db.end()]);
    // Closing takes the server a moment; dropping too early would cut connections off and fail the run.
    for (let i = 0; i < 100 && (await root.query('select 1 from pg_stat_activity where datname = $1', [name])).rowCount; i++) {
      await new Promise((r) => setTimeout(r, 20));
    }
    await root.query(`drop database ${name}`);
    await root.end();
  });

  const logs: string[] = [];
  const checkouts: { bookingId: string; amountCents: number }[] = [];
  const deps: Deps = {
    pool: db,
    hasher: fastHasher(),
    breached: async (p) => p === 'correct horse battery staple',
    checkout: async (b) => (checkouts.push(b), { url: `https://pay.test/${b.bookingId}` }),
    log: createLog((line) => logs.push(line)),
    config: { origin: ORIGIN, webhookSecret: WEBHOOK_SECRET },
    ...overrides,
  };
  const app = createApp(deps);

  async function call(method: string, path: string, o: { as?: string; body?: unknown; headers?: Record<string, string>; ip?: string } = {}) {
    const headers: Record<string, string> = { 'sec-fetch-site': 'same-origin', ...o.headers };
    if (o.as) headers.cookie = `__Host-session=${o.as}`;
    if (o.body !== undefined) headers['content-type'] ??= 'application/json';
    const body = typeof o.body === 'string' ? o.body : o.body === undefined ? undefined : JSON.stringify(o.body);
    const res = await app.handle(new Request(ORIGIN + path, { method, headers, ...(body !== undefined && { body }) }), { ip: o.ip ?? '192.0.2.1' });
    const text = await res.text();
    return { status: res.status, headers: res.headers, text, body: text ? JSON.parse(text) : null };
  }

  const make = {
    studio: async () => (await admin.query(`insert into studios (name) values ('Studio') returning id`)).rows[0].id as string,
    /** A signed-in person, in a studio if given. */
    person: async (studioId?: string, role = 'member') => {
      const { rows } = await admin.query(
        `insert into users (email, password_hash, email_verified_at) values ($1, 'none', now()) returning id`, [`${randomUUID()}@example.com`]);
      const id = rows[0].id as string;
      if (studioId) await admin.query('insert into memberships values ($1, $2, $3)', [studioId, id, role]);
      return { id, session: await startSession(admin, id) };
    },
    class: async (studioId: string, o: { capacity?: number; price?: number; starts?: string } = {}) =>
      (await admin.query(
        `insert into class_sessions (studio_id, title, starts_at, capacity, price_cents, currency)
         values ($1, 'Reformer', now() + $2::interval, $3, $4, 'eur') returning id`,
        [studioId, o.starts ?? '2 days', o.capacity ?? 10, o.price ?? 2000])).rows[0].id as string,
  };
  const book = (studioId: string, as: string, classId: string, key: string = randomUUID()) =>
    call('POST', `/api/studios/${studioId}/bookings`, { as, body: { classId }, headers: { 'idempotency-key': key } });

  return { admin, db, deps, app, call, make, book, logs, checkouts };
}

/** Quick stand-in for scrypt that counts its work. The real one is tested on its own in auth.test.ts. */
export function fastHasher(): Hasher & { verified: number } {
  return {
    verified: 0,
    async hash(p) { return `fast:${p}`; },
    async verify(p, stored) { this.verified++; return stored === `fast:${p}`; },
  };
}
