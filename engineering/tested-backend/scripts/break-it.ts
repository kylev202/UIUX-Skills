// Proves the tests are worth something: breaks one rule at a time in a copy, and expects the tests to notice.
// Run: npm run break            (or: npm run break -- csrf   for the ones whose name contains "csrf")
import { spawn } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

type Break = [rule: string, test: string, file: string, find: string, replace: string];

const BREAKS: Break[] = [
  ['places: no lock on the class', 'bookings', 'src/bookings.ts', "where id = $1 for no key update'", "where id = $1'"],
  ['places: capacity not checked', 'bookings', 'src/bookings.ts', 'return rows[0]!.n < capacity;', 'return true;'],
  ['places: stale holds never expire', 'bookings', 'src/bookings.ts', "status = 'held' and hold_expires_at <= now()`", "status = 'held' and false`"],
  ['places: started class can be booked', 'bookings', 'src/bookings.ts', "if (!c.open) throw new Problem(409, 'class_started', 'This class has already started');\n  const live", 'const live'],
  ['repeat: same key not recognised', 'bookings', 'src/bookings.ts', 'if (old?.response) return { response: old.response };', ''],
  ['repeat: key reuse not noticed', 'bookings', 'src/bookings.ts', 'old && !old.request_hash.equals(requestHash)', 'false'],
  ['price: extra fields ignored', 'bookings', 'src/app.ts', 'z.strictObject({ classId: z.uuid() })', 'z.object({ classId: z.uuid() })'],
  ['cancel: done again each time it is asked', 'bookings', 'src/bookings.ts', "if (booking.status === 'cancelled') return booking; // asking twice is fine", ''],
  ['paging: skips by position', 'bookings', 'src/bookings.ts', '(created_at, id) < (select', '(created_at, id) <= (select'],
  ['payment page error shown to the visitor', 'bookings', 'src/bookings.ts', "'We couldn’t open the payment page. Your place is held: try again.'", 'String(cause)'],

  ['access: booking owner not checked', 'access', 'src/bookings.ts', 'where id = $1 and studio_id = $2 and ($3 or user_id = $4)', 'where id = $1 and studio_id = $2 and ($3 or $4::uuid is not null)'],
  ['access: membership not checked', 'access', 'src/app.ts', 'if (!rows[0]) throw notFound();\n    return { userId', 'if (!rows[0]) return { userId: user.id, studioId, role: \'member\' };\n    return { userId'],
  ['access: staff check missing', 'access', 'src/app.ts', "route.access === 'staff' && !bookings.isStaff(actor.role)", 'false'],
  ['access: a new address made public', 'access', 'src/app.ts', "path: '/api/me', access: 'user', run: async ({ user }) => json({ id: user.id, email: user.email })", "path: '/api/me', access: 'public', run: async () => json({})"],
  ['wall: not forced on bookings', 'access', 'db/migrations/0002_tenant_wall.sql', 'alter table bookings force row level security;', ''],
  ['wall: policy lets everything through', 'access', 'db/migrations/0002_tenant_wall.sql', 'create policy bookings_wall on bookings\n  using (studio_id = app_studio())', 'create policy bookings_wall on bookings\n  using (true)'],
  ['wall: empty setting is an error', 'bookings', 'db/migrations/0002_tenant_wall.sql', "return nullif(current_setting('app.studio_id', true), '')::uuid;", "return current_setting('app.studio_id', true)::uuid;"],
  ['wall: audit log can be edited', 'access', 'db/migrations/0002_tenant_wall.sql', 'grant select, insert on webhook_events, audit_log', 'grant select, insert, update, delete on webhook_events, audit_log'],
  ['wall: class and booking studio can differ', 'access', 'db/migrations/0001_init.sql', 'foreign key (studio_id, class_id) references class_sessions (studio_id, id)', 'foreign key (class_id) references class_sessions (id)'],

  ['cookie: readable by scripts', 'auth', 'src/auth/session.ts', '; Secure; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}', '; Secure; SameSite=Lax; Max-Age=${MAX_AGE}'],
  ['session: stored as is', 'auth', 'src/auth/session.ts', "createHash('sha256').update(value).digest();", 'Buffer.from(value);'],
  ['session: sign-out only clears the cookie', 'auth', 'src/app.ts', 'if (t) await endSession(pool, t);', ''],
  ['session: no idle limit', 'auth', 'src/auth/session.ts', 's.last_seen_at > now() - make_interval(days => $2)', '$2::int > 0'],
  ['session: no final limit', 'auth', 'src/auth/session.ts', 'and s.expires_at > now()', ''],
  ['session: old one kept at sign-in', 'auth', 'src/auth/accounts.ts', 'if (oldToken) await endSession(tx, oldToken);', ''],
  ['accounts: unknown address answers faster', 'auth', 'src/auth/accounts.ts', 'const right = await hasher.verify(password, stored);', 'const right = user ? await hasher.verify(password, stored) : false;'],
  ['accounts: sign-up says "taken"', 'auth', 'src/auth/accounts.ts', "if (!isUniqueViolation(error, 'users_email_key')) throw error;", "if (isUniqueViolation(error, 'users_email_key')) throw new Problem(409, 'taken', 'Taken');"],
  ['reset: old sessions survive', 'auth', 'src/auth/accounts.ts', "await tx.query('delete from sessions where user_id = $1', [userId]);", ''],
  ['reset: expired link works', 'auth', 'src/auth/accounts.ts', 'if (!rows[0]?.fresh)', 'if (!rows[0])'],
  ['reset: any kind of link works', 'auth', 'src/auth/accounts.ts', "'delete from one_time_tokens where token_hash = $1 and purpose = $2 returning", "'delete from one_time_tokens where token_hash = $1 and $2::text is not null returning"],
  ['password: short is fine', 'auth', 'src/auth/password.ts', '[...password].length < MIN_PASSWORD', 'false'],
  ['password: leaked is fine', 'auth', 'src/auth/password.ts', 'if (await breached(password))', 'if (false)'],
  ['password: cheap hashing', 'auth', 'src/auth/password.ts', 'N: 2 ** 17', 'N: 2 ** 14'],

  ['payment: signature not compared', 'webhook', 'src/payments/webhook.ts', 'return given.length === expected.length && timingSafeEqual(given, expected);', 'return true;'],
  ['payment: old messages accepted', 'webhook', 'src/payments/webhook.ts', 'Math.abs(now / 1000 - time) > TOLERANCE_SECONDS', 'false'],
  ['payment: old v0 signatures accepted', 'webhook', 'src/payments/webhook.ts', "k === 'v1'", "k !== 't'"],
  ['payment: event handled twice', 'webhook', 'src/payments/webhook.ts', 'if (fresh.rowCount === 0 || !PAID', 'if (!PAID'],
  ['payment: unpaid counts as paid', 'webhook', 'src/payments/webhook.ts', "if (s.payment_status !== 'paid') return;", ''],
  ['payment: amount not checked', 'webhook', 'src/bookings.ts', 'b.amount_cents !== p.amountCents || ', ''],
  ['payment: currency not checked', 'webhook', 'src/bookings.ts', ' || b.currency !== p.currency', ''],
  ['payment: late payment overbooks', 'webhook', 'src/bookings.ts', "(b.status === 'expired' && (await hasRoom(tx, found.rows[0].class_id, c.capacity)))", "b.status === 'expired'"],
  ['payment: event saved before its effect', 'webhook', 'src/payments/webhook.ts', "const fresh = await tx.query('insert into webhook_events", "const fresh = await pool.query('insert into webhook_events"],

  ['jobs: two workers take the same one', 'jobs', 'src/jobs.ts', 'for update skip locked', ''],
  ['jobs: no waiting between tries', 'jobs', 'src/jobs.ts', '10 * 2 ^ (attempts - 1)', '0'],
  ['jobs: never gives up', 'jobs', 'src/jobs.ts', 'job.attempts >= MAX_ATTEMPTS', 'false'],
  ['jobs: a dead worker’s job is lost', 'jobs', 'src/jobs.ts', '(leased_until is null or leased_until < now())', 'leased_until is null'],
  ['jobs: added outside the transaction', 'bookings', 'src/bookings.ts', "if (free) await confirmed(tx, actor.studioId, id);", ''],
  ['jobs: email for a cancelled booking', 'jobs', 'src/worker.ts', " and b.status = 'confirmed'`", '`'],

  ['csrf: not checked', 'http', 'src/app.ts', 'refuseCrossSite(request, config.origin);', ''],
  ['csrf: sister subdomains trusted', 'http', 'src/security/csrf.ts', "site === 'same-origin'", "site !== 'cross-site'"],
  ['csrf: no origin means fine', 'http', 'src/security/csrf.ts', 'from === origin', '!from || from === origin'],
  ['limit: counts in two steps', 'http', 'src/security/rate-limit.ts', 'do update set count = rate_limits.count + 1', 'do update set count = rate_limits.count'],
  ['limit: per account only, so owners get locked out', 'http', 'src/app.ts', "who: `${ip} ${who}`, max: 10", 'who, max: 10'],
  ['errors: details shown', 'http', 'src/app.ts', "new Problem(500, 'internal', 'Something went wrong on our side')", "new Problem(500, 'internal', String(error))"],
  ['headers: missing on errors', 'http', 'src/app.ts', "response = problemResponse(problem, requestId);", 'return problemResponse(problem, requestId);'],
  ['body: size trusted, not counted', 'http', 'src/http/body.ts', 'if (size > max)', "if (Number(request.headers.get('content-length')) > max)"],
  ['logs: secrets not hidden', 'http', 'src/log.ts', "SECRET.test(k) ? '[hidden]' : ", ''],
  ['server: absolute address accepted', 'http', 'src/server.ts', "if (url.origin !== origin) throw new Error('absolute address');", ''],

  ['fetch: IP addresses not checked', 'tools', 'src/security/safe-fetch.ts', 'if (isIP(host) && !isPublicAddress(host))', 'if (false)'],
  ['fetch: only the first DNS answer checked', 'tools', 'src/security/safe-fetch.ts', 'found.some((a) => !isPublicAddress(a.address))', '!isPublicAddress(found[0]!.address)'],
  ['upload: web pages accepted', 'tools', 'src/security/upload.ts', 'if (!kind) throw', "if (!kind && !bytes.toString().includes('<')) throw"],
  ['assistant: makes changes itself', 'tools', 'src/ai/assistant.ts', "if (tool.effect === 'change')", 'if (false)'],
  ['assistant: arguments not checked', 'tools', 'src/ai/assistant.ts', "if (!args.success) return 'Refused: bad arguments';", 'args.data ??= call.args;'],
  ['assistant: inherited names count as tools', 'tools', 'src/ai/assistant.ts', 'Object.hasOwn(tools, call.name) ? tools[call.name] : undefined', 'tools[call.name]'],
  ['assistant: no cost limit', 'tools', 'src/ai/assistant.ts', 'if (tokens > limits.tokens)', 'if (false)'],
  ['assistant: any address allowed in its text', 'tools', 'src/ai/assistant.ts', "(allowed(href) ? href : '[link removed]')", 'href'],
  ['refund: one per booking and reason, not per payment', 'webhook', 'src/bookings.ts', '`refund:${r.ref}`', '`refund:${r.bookingId}:${r.why}`'],
];

const root = new URL('..', import.meta.url).pathname;
const wanted = process.argv[2];
const todo = BREAKS.filter(([rule]) => !wanted || rule.includes(wanted));
const missed: string[] = [];

async function attempt([rule, testName, file, find, replace]: Break) {
  const dir = await mkdtemp(join(tmpdir(), 'break-'));
  try {
    for (const part of ['src', 'db', 'test', 'scripts', 'package.json']) await cp(join(root, part), join(dir, part), { recursive: true });
    await symlink(join(root, 'node_modules'), join(dir, 'node_modules'));
    const before = await readFile(join(dir, file), 'utf8');
    if (before.split(find).length !== 2) return void missed.push(`${rule}  (the text to break wasn't found exactly once in ${file})`);
    await writeFile(join(dir, file), before.replace(find, () => replace));
    const { NODE_TEST_CONTEXT: _, ...env } = process.env;
    const out = await new Promise<{ code: number | null; text: string }>((resolve) => {
      const run = spawn(process.execPath, ['--test', `test/${testName}.test.ts`], { cwd: dir, env });
      let text = '';
      run.stdout.on('data', (d) => (text += d));
      run.stderr.on('data', (d) => (text += d));
      run.on('close', (code) => resolve({ code, text }));
    });
    // It has to be a real check that failed, not a file that no longer loads.
    const caught = out.text.match(/^\s*not ok \d+ - (?!test\/)(.+)$/m)?.[1] ?? out.text.match(/✖ (?!test\/|failing)(.+?) \(/)?.[1];
    if (out.code === 0 || !caught) missed.push(out.code === 0 ? rule : `${rule}  (the file crashed instead)`);
    else console.log(`caught  ${rule}  ←  ${caught}`);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const queue = [...todo];
await Promise.all(Array.from({ length: 4 }, async () => { for (let b; (b = queue.shift()); ) await attempt(b); }));
console.log(`\n${todo.length - missed.length} of ${todo.length} broken rules were caught by the tests`);
for (const m of missed) console.log(`MISSED  ${m}`);
process.exitCode = missed.length ? 1 : 0;
