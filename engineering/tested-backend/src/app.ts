import { randomUUID } from 'node:crypto';
import type pg from 'pg';
import { z } from 'zod';
import * as accounts from './auth/accounts.ts';
import type { BreachCheck, Hasher } from './auth/password.ts';
import { clearedCookie, endSession, findUser, readToken, sessionCookie, type User } from './auth/session.ts';
import * as bookings from './bookings.ts';
import * as classes from './classes.ts';
import { withTx } from './db.ts';
import { readBody, readJson } from './http/body.ts';
import { notFound, Problem, problemResponse } from './http/problem.ts';
import type { Log } from './log.ts';
import { receiveWebhook, verifySignature } from './payments/webhook.ts';
import { refuseCrossSite } from './security/csrf.ts';
import { API_HEADERS } from './security/headers.ts';
import { rateLimit } from './security/rate-limit.ts';

export type Deps = {
  pool: pg.Pool; hasher: Hasher; breached: BreachCheck; checkout: bookings.Checkout; log: Log;
  config: { origin: string; webhookSecret: string };
};
/** `ip` comes from the server adapter, not from a header a visitor can type. */
type Info = { ip: string };
type Call = { request: Request; params: Record<string, string>; url: URL; ip: string };

// Every address says who may use it. There is no default: leaving `access` out doesn't compile.
export type Route = { method: string; path: string } & (
  | { access: 'public'; run(c: Call): Promise<Response> }
  | { access: 'signature'; run(c: Call): Promise<Response> }
  | { access: 'user'; run(c: Call & { user: User }): Promise<Response> }
  | { access: 'member' | 'staff'; run(c: Call & { user: User; actor: bookings.Actor }): Promise<Response> }
);

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', ...headers } });
const done = (headers: Record<string, string> = {}) => new Response(null, { status: 204, headers });

const email = z.string().trim().max(254).pipe(z.email('Enter an email address like name@example.com'));
const password = z.string().max(1024);
const Credentials = z.strictObject({ email, password });
const token = z.string().min(20).max(200);
const NewClass = z.strictObject({
  title: z.string().trim().min(1).max(120),
  startsAt: z.iso.datetime({ offset: true }),
  capacity: z.number().int().min(1).max(500),
  priceCents: z.number().int().min(0).max(10_000_00),
  currency: z.string().regex(/^[a-z]{3}$/),
});
const isUuid = (v: string | null | undefined): v is string => z.uuid().safeParse(v).success;

export function createApp(deps: Deps) {
  const { pool, log, config } = deps;
  const studio = '/api/studios/:studioId';

  const routes: Route[] = [
    { method: 'GET', path: '/api/health', access: 'public', run: async () => (await pool.query('select 1'), json({ ok: true })) },

    { method: 'POST', path: '/api/auth/sign-up', access: 'public', run: async ({ request, ip }) => {
      await rateLimit(pool, [{ name: 'sign-up', who: ip, max: 10, seconds: 3600 }]);
      const b = await readJson(request, Credentials);
      await accounts.signUp(deps, b.email, b.password);
      return json({ message: 'Check your email to finish' }, 202);
    } },
    { method: 'POST', path: '/api/auth/verify-email', access: 'public', run: async ({ request, ip }) => {
      await rateLimit(pool, [{ name: 'verify', who: ip, max: 30, seconds: 3600 }]);
      await accounts.verifyEmail(deps, (await readJson(request, z.strictObject({ token }))).token);
      return done();
    } },
    { method: 'POST', path: '/api/auth/sign-in', access: 'public', run: async ({ request, ip }) => {
      const b = await readJson(request, Credentials);
      const who = b.email.toLowerCase();
      // Counted before the slow password check. The per-account limit is high, so a stranger can't lock someone out.
      await rateLimit(pool, [
        { name: 'sign-in-ip', who: ip, max: 50, seconds: 900 },
        { name: 'sign-in-pair', who: `${ip} ${who}`, max: 10, seconds: 900 },
        { name: 'sign-in-account', who, max: 100, seconds: 86_400 },
      ]);
      const session = await accounts.signIn(deps, b.email, b.password, readToken(request));
      return done({ 'set-cookie': sessionCookie(session) });
    } },
    { method: 'POST', path: '/api/auth/sign-out', access: 'public', run: async ({ request }) => {
      const t = readToken(request);
      if (t) await endSession(pool, t); // ended on the server too: clearing the cookie alone leaves a copy usable
      return done({ 'set-cookie': clearedCookie });
    } },
    { method: 'POST', path: '/api/auth/forgot-password', access: 'public', run: async ({ request, ip }) => {
      const b = await readJson(request, z.strictObject({ email }));
      await rateLimit(pool, [
        { name: 'forgot-ip', who: ip, max: 20, seconds: 3600 },
        { name: 'forgot-account', who: b.email.toLowerCase(), max: 5, seconds: 3600 },
      ]);
      await accounts.askForReset(deps, b.email);
      return json({ message: 'If that address has an account, a link is on its way' }, 202);
    } },
    { method: 'POST', path: '/api/auth/reset-password', access: 'public', run: async ({ request, ip }) => {
      await rateLimit(pool, [{ name: 'reset', who: ip, max: 20, seconds: 3600 }]);
      const b = await readJson(request, z.strictObject({ token, password }));
      await accounts.resetPassword(deps, b.token, b.password);
      return done();
    } },
    { method: 'GET', path: '/api/me', access: 'user', run: async ({ user }) => json({ id: user.id, email: user.email }) },

    { method: 'GET', path: `${studio}/classes`, access: 'member', run: async ({ actor }) => json({ items: await classes.listClasses(pool, actor) }) },
    { method: 'POST', path: `${studio}/classes`, access: 'staff', run: async ({ request, actor }) =>
      json(await classes.addClass(pool, actor, await readJson(request, NewClass)), 201) },

    { method: 'GET', path: `${studio}/bookings`, access: 'member', run: async ({ actor, url }) => {
      const before = url.searchParams.get('before');
      if (before && !isUuid(before)) throw new Problem(422, 'invalid', 'Bad page marker');
      const limit = Math.min(100, Math.max(1, Math.trunc(Number(url.searchParams.get('limit') ?? 20)) || 20));
      return json(await bookings.listBookings(pool, actor, before, limit));
    } },
    { method: 'POST', path: `${studio}/bookings`, access: 'member', run: async ({ request, actor }) => {
      await rateLimit(pool, [{ name: 'book', who: actor.userId, max: 30, seconds: 60 }]);
      const key = request.headers.get('idempotency-key') ?? '';
      if (!/^[\w-]{8,200}$/.test(key)) throw new Problem(400, 'key_missing', 'Send an Idempotency-Key header');
      const { classId } = await readJson(request, z.strictObject({ classId: z.uuid() }));
      return json(await bookings.book(pool, deps.checkout, actor, key, classId), 201);
    } },
    { method: 'GET', path: `${studio}/bookings/:id`, access: 'member', run: async ({ actor, params }) =>
      json(await bookings.getBooking(pool, actor, params.id!)) },
    { method: 'DELETE', path: `${studio}/bookings/:id`, access: 'member', run: async ({ actor, params }) =>
      json(await bookings.cancelBooking(pool, actor, params.id!)) },

    { method: 'POST', path: '/api/webhooks/payments', access: 'signature', run: async ({ request }) => {
      const raw = await readBody(request, 256 * 1024);
      verifySignature(raw, request.headers.get('stripe-signature'), config.webhookSecret);
      await receiveWebhook(pool, raw);
      return json({ received: true });
    } },
  ];

  function match(method: string, pathname: string) {
    const parts = pathname.split('/');
    let otherMethods: string[] = [];
    for (const route of routes) {
      const want = route.path.split('/');
      const params: Record<string, string> = {};
      const fits = want.length === parts.length && want.every((w, i) =>
        w.startsWith(':') ? ((params[w.slice(1)] = parts[i]!), isUuid(parts[i])) : w === parts[i]);
      if (fits && route.method === method) return { route, params };
      if (fits) otherMethods = [...otherMethods, route.method];
    }
    if (otherMethods.length) throw new Problem(405, 'method', 'Method not allowed', {}, { allow: otherMethods.join(', ') });
    throw notFound();
  }

  /** The studio in the address is only a claim until the membership table agrees. */
  async function findActor(user: User, studioId: string): Promise<bookings.Actor> {
    const { rows } = await withTx(pool, { userId: user.id }, (tx) =>
      tx.query<{ role: bookings.Role }>('select role from memberships where studio_id = $1 and user_id = $2', [studioId, user.id]));
    if (!rows[0]) throw notFound();
    return { userId: user.id, studioId, role: rows[0].role };
  }

  async function respond(request: Request, ip: string): Promise<Response> {
    const url = new URL(request.url);
    const { route, params } = match(request.method, url.pathname);
    const call = { request, params, url, ip };
    if (route.access === 'signature') return route.run(call);
    refuseCrossSite(request, config.origin);
    if (route.access === 'public') return route.run(call);
    const user = await findUser(pool, readToken(request));
    if (!user) throw new Problem(401, 'sign_in', 'Sign in first');
    if (route.access === 'user') return route.run({ ...call, user });
    const actor = await findActor(user, params.studioId!);
    if (route.access === 'staff' && !bookings.isStaff(actor.role)) throw new Problem(403, 'staff_only', 'Only staff can do this');
    return route.run({ ...call, user, actor });
  }

  /** Takes a web Request and gives a web Response, so it runs as is in Next.js, Hono, Bun, Deno or plain Node. */
  async function handle(request: Request, { ip }: Info): Promise<Response> {
    const requestId = randomUUID();
    const started = performance.now();
    let response: Response;
    let code: string | undefined;
    try {
      response = await respond(request, ip);
    } catch (error) {
      // The one place errors become answers. Unknown ones are logged in full and shown as nothing but an id.
      const problem = error instanceof Problem ? error : new Problem(500, 'internal', 'Something went wrong on our side');
      code = problem.code;
      if (problem.status >= 500) log('error', 'request.crashed', { requestId, error: problem.cause ?? error });
      response = problemResponse(problem, requestId);
    }
    for (const [k, v] of Object.entries(API_HEADERS)) response.headers.set(k, v);
    response.headers.set('x-request-id', requestId);
    log(response.status === 401 || response.status === 403 ? 'warn' : 'info', 'request', {
      requestId, method: request.method, path: new URL(request.url).pathname, status: response.status, code, ms: Math.round(performance.now() - started),
    });
    return response;
  }

  return { handle, routes };
}
