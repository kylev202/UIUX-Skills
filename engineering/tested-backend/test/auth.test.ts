import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { MAX_PASSWORD, passwordProblem, pwnedPasswords, scryptHasher } from '../src/auth/password.ts';
import { runOneJob } from '../src/jobs.ts';
import { createHandlers } from '../src/worker.ts';
import { fastHasher, ORIGIN, setup } from './setup.ts';

const hasher = fastHasher();
const t = await setup({ hasher });
const PASSWORD = 'seven quiet otters paddle';
const sent: { to: string; template: string; data: Record<string, unknown> }[] = [];
const handlers = createHandlers({ pool: t.db, origin: ORIGIN, mail: async (m) => void sent.push(m), refund: async () => {} });
let visitor = 0;
const post = (path: string, body: unknown, as?: string) =>
  t.call('POST', `/api/auth/${path}`, { body, ip: `198.51.100.${++visitor % 250}`, ...(as && { as }) });
const mail = async () => { sent.length = 0; while (await runOneJob(t.db, handlers, t.deps.log)); return [...sent]; };
const tokenIn = (m: { data: Record<string, unknown> }) => String(m.data.link).split('#')[1]!;
const cookie = (r: { headers: Headers }) => r.headers.get('set-cookie')!.match(/^__Host-session=([^;]+)/)![1]!;

async function account(email: string) {
  assert.equal((await post('sign-up', { email, password: PASSWORD })).status, 202);
  const [m] = await mail();
  assert.equal((await post('verify-email', { token: tokenIn(m!) })).status, 204);
}
const signIn = (email: string, password = PASSWORD, as?: string) => post('sign-in', { email, password }, as);

test('sign up, confirm the address, sign in, sign out', async () => {
  await post('sign-up', { email: 'ana@example.com', password: PASSWORD });
  assert.equal((await signIn('ana@example.com')).body.code, 'email_not_verified');
  const [m] = await mail();
  assert.deepEqual([m!.to, m!.template], ['ana@example.com', 'verify_email']);
  await post('verify-email', { token: tokenIn(m!) });
  const r = await signIn('ANA@example.com');
  assert.equal(r.status, 204);
  const session = cookie(r);
  assert.equal((await t.call('GET', '/api/me', { as: session })).body.email, 'ana@example.com');
  await post('sign-out', {}, session);
  assert.equal((await t.call('GET', '/api/me', { as: session })).status, 401, 'a copied cookie is dead too');
});

test('the cookie has every protection, and the database never holds the token', async () => {
  await account('cookie@example.com');
  const r = await signIn('cookie@example.com');
  const line = r.headers.get('set-cookie')!;
  for (const part of ['__Host-session=', 'Secure', 'HttpOnly', 'SameSite=Lax', 'Path=/']) assert.ok(line.includes(part), part);
  assert.ok(!/domain/i.test(line));
  const token = cookie(r);
  assert.ok(Buffer.from(token, 'base64url').length >= 32);
  const { rows } = await t.admin.query('select token_hash from sessions');
  assert.ok(rows.some((x) => x.token_hash.equals(createHash('sha256').update(token).digest())));
  assert.ok(!rows.some((x) => x.token_hash.toString().includes(token)));
});

test('signing in always gives a new token and ends the old one', async () => {
  await account('fresh@example.com');
  const first = cookie(await signIn('fresh@example.com'));
  const second = cookie(await signIn('fresh@example.com', PASSWORD, first));
  assert.notEqual(first, second);
  assert.equal((await t.call('GET', '/api/me', { as: first })).status, 401);
  assert.equal((await t.call('GET', '/api/me', { as: second })).status, 200);
});

test('sessions end after a week unused, and after a month regardless', async () => {
  const p = await t.make.person();
  const set = (sql: string) => t.admin.query(`update sessions set ${sql} where user_id = $1`, [p.id]);
  const me = async () => (await t.call('GET', '/api/me', { as: p.session })).status;
  await set(`last_seen_at = now() - interval '6 days'`);
  assert.equal(await me(), 200);
  assert.equal(await me(), 200, 'and a visit resets the week');
  await set(`last_seen_at = now() - interval '8 days'`);
  assert.equal(await me(), 401);
  await set(`last_seen_at = now(), expires_at = now() - interval '1 second'`);
  assert.equal(await me(), 401);
});

test('nobody can find out who has an account', async () => {
  await account('known@example.com');
  const same = (a: { status: number; body: any }, b: { status: number; body: any }) =>
    assert.deepEqual([a.status, { ...a.body, requestId: 0 }], [b.status, { ...b.body, requestId: 0 }]);

  hasher.verified = 0;
  same(await signIn('known@example.com', 'not the right password'), await signIn('nobody@example.com', 'not the right password'));
  assert.equal(hasher.verified, 2, 'the slow check runs for both, so timing says nothing');
  same(await post('forgot-password', { email: 'known@example.com' }), await post('forgot-password', { email: 'nobody@example.com' }));
  same(await post('sign-up', { email: 'known@example.com', password: PASSWORD }), await post('sign-up', { email: 'new@example.com', password: PASSWORD }));
  const templates = (await mail()).map((m) => `${m.to} ${m.template}`).sort();
  assert.deepEqual(templates, ['known@example.com already_registered', 'known@example.com reset_password', 'new@example.com verify_email']);
});

test('a reset link works once, ends every session, and doesn’t sign you in', async () => {
  await account('reset@example.com');
  const thief = cookie(await signIn('reset@example.com'));
  await post('forgot-password', { email: 'reset@example.com' });
  const token = tokenIn((await mail())[0]!);
  const next = 'eleven brass kettles sing';
  assert.equal((await post('reset-password', { token, password: 'short' })).status, 422, 'a bad password doesn’t burn the link');
  const both = await Promise.all([1, 2].map(() => post('reset-password', { token, password: next })));
  assert.deepEqual(both.map((r) => r.status).sort(), [204, 400]);
  assert.ok(both.every((r) => !r.headers.get('set-cookie')));
  assert.equal((await t.call('GET', '/api/me', { as: thief })).status, 401);
  assert.equal((await signIn('reset@example.com')).status, 401);
  assert.equal((await signIn('reset@example.com', next)).status, 204);
  assert.deepEqual((await mail()).map((m) => m.template), ['password_changed']);
});

test('links expire, are for one purpose, and only the newest works', async () => {
  await account('links@example.com');
  const ask = async () => { await post('forgot-password', { email: 'links@example.com' }); return tokenIn((await mail())[0]!); };
  const old = await ask();
  const token = await ask();
  const reset = (tok: string) => post('reset-password', { token: tok, password: 'nine copper lanterns glow' });
  assert.equal((await reset(old)).body.code, 'link_expired');
  assert.equal((await post('verify-email', { token })).body.code, 'link_expired');
  await t.admin.query(`update one_time_tokens set expires_at = now() - interval '1 second'`);
  assert.equal((await reset(token)).body.code, 'link_expired');
});

test('no secret waits in the job queue', async () => {
  await account('queue@example.com');
  await post('forgot-password', { email: 'queue@example.com' });
  const { rows } = await t.admin.query(`select payload from jobs where kind = 'email.reset_password' and done_at is null`);
  assert.deepEqual(rows.map((r) => Object.keys(r.payload)), [['userId']]);
  await mail();
});

test('password rules: long enough, not leaked, no silly recipes, nothing cut off', async () => {
  const leaked = async (p: string) => p === 'correct horse battery staple';
  const check = (p: string) => passwordProblem(p, 'kim@example.com', leaked);
  for (const bad of ['Sh0rt!', 'fourteen chars', 'aaaaaaaaaaaaaaaaaaaa', 'i am kim and i like cats', 'correct horse battery staple', 'x7'.repeat(MAX_PASSWORD)]) {
    assert.ok(await check(bad), bad);
  }
  for (const good of ['all lowercase words here', 'pässwörter mögen ümlaute', '日本語のとても長いパスワードです', `${'long and winding road '.repeat(5)}`]) {
    assert.equal(await check(good), null, good);
  }
  const long = 'a b c d e f g h '.repeat(6);
  assert.equal(await scryptHasher.verify(`${long}x`, await scryptHasher.hash(`${long}y`)), false, 'the 97th character counts');
});

test('the real hasher: right yes, wrong no, different every time, strong settings', async () => {
  const [a, b] = [await scryptHasher.hash(PASSWORD), await scryptHasher.hash(PASSWORD)];
  assert.notEqual(a, b);
  assert.match(a, /^scrypt\$131072\$8\$1\$/);
  assert.equal(await scryptHasher.verify(PASSWORD, a), true);
  assert.equal(await scryptHasher.verify('something else entirely', a), false);
  assert.equal(await scryptHasher.verify(PASSWORD, 'none'), false);
});

test('the leak check sends five characters and reads the answer correctly', async () => {
  const sha1 = createHash('sha1').update(PASSWORD).digest('hex').toUpperCase();
  let asked = '';
  const answer = (text: string) => pwnedPasswords((async (url: string) => ((asked = url), new Response(text))) as unknown as typeof fetch);
  assert.equal(await answer(`0000\r\n${sha1.slice(5)}:12\r\n`)(PASSWORD), true);
  assert.equal(asked, `https://api.pwnedpasswords.com/range/${sha1.slice(0, 5)}`);
  assert.equal(await answer(`${sha1.slice(5)}:0`)(PASSWORD), false, 'count 0 is padding');
});
