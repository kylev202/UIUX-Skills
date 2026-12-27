import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { connect, type AddressInfo } from 'node:net';
import { test } from 'node:test';
import { createApp } from '../src/app.ts';
import { readConfig } from '../src/config.ts';
import { rateLimit } from '../src/security/rate-limit.ts';
import { serve } from '../src/server.ts';
import { ORIGIN, setup } from './setup.ts';

const t = await setup();
const studio = await t.make.studio();
const p = await t.make.person(studio);

test('another website can’t act with a visitor’s cookie', async () => {
  const classId = await t.make.class(studio);
  const attempt = (headers: Record<string, string>) =>
    t.app.handle(new Request(`${ORIGIN}/api/studios/${studio}/bookings`, {
      method: 'POST', body: JSON.stringify({ classId }),
      headers: { cookie: `__Host-session=${p.session}`, 'content-type': 'application/json', 'idempotency-key': randomUUID(), ...headers },
    }), { ip: '192.0.2.1' }).then((r) => r.status);
  assert.equal(await attempt({ 'sec-fetch-site': 'cross-site' }), 403);
  assert.equal(await attempt({ 'sec-fetch-site': 'same-site' }), 403, 'a sister subdomain isn’t us');
  assert.equal(await attempt({ origin: 'https://evil.test' }), 403, 'older browser, foreign origin');
  assert.equal(await attempt({ origin: 'null' }), 403);
  assert.equal(await attempt({}), 403, 'no sign of where it came from');
  assert.equal(await attempt({ origin: ORIGIN }), 201);
});

test('a form post is refused even from our own pages', async () => {
  const r = await t.call('POST', '/api/auth/sign-in', { body: 'email=a', headers: { 'content-type': 'text/plain' } });
  assert.equal(r.status, 415);
});

test('every answer has the protective headers, errors included', async () => {
  for (const path of ['/api/health', '/api/me', '/api/nothing-here']) {
    const { headers } = await t.call('GET', path);
    assert.equal(headers.get('cache-control'), 'no-store');
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.match(headers.get('content-security-policy')!, /default-src 'none'; frame-ancestors 'none'/);
    assert.match(headers.get('strict-transport-security')!, /max-age=31536000/);
    assert.ok(headers.get('x-request-id'));
  }
});

test('wrong address, method, id and JSON get clear answers', async () => {
  assert.equal((await t.call('GET', '/api/nope')).status, 404);
  const wrong = await t.call('PUT', `/api/studios/${studio}/bookings`);
  assert.deepEqual([wrong.status, wrong.headers.get('allow')], [405, 'GET, POST']);
  assert.equal((await t.call('GET', `/api/studios/1;drop table users/classes`, { as: p.session })).status, 404);
  assert.equal((await t.call('POST', '/api/auth/sign-in', { body: '{"email":' })).status, 400);
  const fields = await t.call('POST', '/api/auth/sign-in', { body: { email: 'nope', password: 'x', admin: true } });
  assert.equal(fields.status, 422);
  assert.equal(fields.headers.get('content-type'), 'application/problem+json');
  assert.ok(fields.body.errors.some((e: { field: string }) => e.field === 'email'));
});

test('a crash shows an id, logs the details, and gives nothing away', async () => {
  const app = createApp({ ...t.deps, pool: Object.assign(Object.create(t.db), { query: async () => { throw new Error('relation "secret_table" at 10.0.0.5'); } }) });
  const r = await app.handle(new Request(`${ORIGIN}/api/health`), { ip: 'x' });
  const body = await r.text();
  assert.equal(r.status, 500);
  assert.doesNotMatch(body, /secret_table|10\.0\.0\.5|at /);
  assert.ok(t.logs.some((l) => l.includes(JSON.parse(body).requestId) && l.includes('secret_table')));
});

test('a burst can’t slip past the limit', async () => {
  const limit = [{ name: 'burst', who: 'x', max: 10, seconds: 86_400 }];
  const results = await Promise.allSettled(Array.from({ length: 60 }, () => rateLimit(t.db, limit)));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 10);
});

test('guessing passwords is slowed down, and one attacker can’t lock out the owner', async () => {
  const guess = (ip: string) => t.call('POST', '/api/auth/sign-in', { ip, body: { email: 'target@example.com', password: `guess ${randomUUID()}` } });
  const tries = [];
  for (let i = 0; i < 12; i++) tries.push(await guess('203.0.113.9'));
  assert.equal(tries.filter((r) => r.status === 429).length, 2);
  assert.ok(Number(tries.at(-1)!.headers.get('retry-after')) > 0);
  assert.equal((await guess('203.0.113.10')).status, 401, 'the owner, elsewhere, can still try');
});

test('if the limiter can’t count, the request is refused, not waved through', async () => {
  const broken = { ...t.deps, pool: Object.assign(Object.create(t.db), { query: async () => { throw new Error('down'); } }) };
  const r = await createApp(broken).handle(new Request(`${ORIGIN}/api/auth/sign-in`, {
    method: 'POST', body: JSON.stringify({ email: 'a@example.com', password: 'x' }), headers: { 'content-type': 'application/json', origin: ORIGIN },
  }), { ip: 'x' });
  assert.equal(r.status, 500);
});

test('secrets never reach the logs', async () => {
  const secrets = ['log-person@example.com', 'a very private pass phrase', p.session];
  await t.call('POST', '/api/auth/sign-up', { body: { email: secrets[0], password: secrets[1] } });
  await t.call('POST', '/api/auth/sign-in', { body: { email: secrets[0], password: secrets[1] } });
  await t.call('GET', '/api/me', { as: p.session });
  t.deps.log('info', 'careless', { password: secrets[1], sessionToken: p.session, userEmail: secrets[0] });
  for (const s of secrets) assert.ok(!t.logs.some((l) => l.includes(s)), s);
  assert.ok(t.logs.some((l) => l.includes('careless')));
});

test('settings are checked at start-up, without printing them', () => {
  assert.throws(() => readConfig({ DATABASE_URL: 'mysql://u:hunter2@x', APP_ORIGIN: 'https://a.test' }), (e: Error) =>
    /DATABASE_URL/.test(e.message) && /WEBHOOK_SECRET/.test(e.message) && !/hunter2/.test(e.message));
});

test('over a real connection: works, caps the body, ignores a false Host', async (c) => {
  const server = serve(t.app, ORIGIN);
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  c.after(() => { server.closeAllConnections(); server.close(); });
  const { port } = server.address() as AddressInfo;
  const base = `http://127.0.0.1:${port}`;
  assert.deepEqual(await (await fetch(`${base}/api/health`)).json(), { ok: true });

  const raw = (text: string) => new Promise<string>((resolve, reject) => {
    const socket = connect(port, '127.0.0.1', () => socket.write(text));
    let out = '';
    socket.on('data', (d) => { out += d; if (out.includes('\r\n\r\n')) socket.destroy(); }).on('close', () => resolve(out)).on('error', reject);
  });
  assert.match(await raw('GET /api/health HTTP/1.1\r\nHost: evil.test\r\n\r\n'), /^HTTP\/1\.1 200/);
  assert.match(await raw('GET http://evil.test/api/health HTTP/1.1\r\nHost: evil.test\r\n\r\n'), /^HTTP\/1\.1 400/);
  // Chunked, so there is no Content-Length to trust: 80 KB against a 64 KB limit.
  const chunk = `${(80_000).toString(16)}\r\n${'x'.repeat(80_000)}\r\n0\r\n\r\n`;
  assert.match(await raw(
    `POST /api/auth/sign-in HTTP/1.1\r\nHost: x\r\nOrigin: ${ORIGIN}\r\nContent-Type: application/json\r\nTransfer-Encoding: chunked\r\n\r\n${chunk}`,
  ), /^HTTP\/1\.1 413/);
});
