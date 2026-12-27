#!/usr/bin/env node
// headers-check.mjs: asks a running site for a page and checks what a browser is told to protect.
//
//   node headers-check.mjs https://staging.example.com [more addresses]
//
// Only run it on a site you own or were asked to check. It sends two normal requests per address.
// Good headers are one layer. A clean result does not mean the site is secure.
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const directives = (csp) => Object.fromEntries(csp.split(';').map((d) => d.trim().split(/\s+/)).filter(([n]) => n).map(([n, ...v]) => [n.toLowerCase(), v]));

/** Returns [level, message] pairs. level: 'fail' = fix before launch, 'warn' = have a reason. */
export function checkHeaders(headers, { https = true, html = true } = {}) {
  const out = [];
  const fail = (m) => out.push(['fail', m]), warn = (m) => out.push(['warn', m]);
  const get = (n) => headers.get(n) ?? '';

  if (https) {
    const age = Number(get('strict-transport-security').match(/max-age=(\d+)/i)?.[1] ?? 0);
    if (!age) fail('No Strict-Transport-Security: a first visit over http can be hijacked.');
    else if (age < 15_552_000) warn(`Strict-Transport-Security lasts ${Math.round(age / 86_400)} days. Raise it to a year once https works everywhere.`);
  }
  if (get('x-content-type-options').toLowerCase() !== 'nosniff') fail('No X-Content-Type-Options: nosniff. Browsers may run an uploaded file as a script.');

  const csp = directives(get('content-security-policy'));
  if (html) {
    const scripts = csp['script-src'] ?? csp['default-src'];
    if (!scripts) fail(get('content-security-policy-report-only')
      ? 'The Content-Security-Policy only reports. Switch it on once the reports are quiet.'
      : 'No Content-Security-Policy for scripts: one injected script tag runs with full access.');
    else {
      const strict = scripts.some((v) => /^'(nonce-|sha\d+-)/.test(v));
      // With a nonce or hash, browsers ignore 'unsafe-inline', so it is only a fallback for very old ones.
      if (scripts.includes("'unsafe-inline'") && !strict) fail("script-src allows 'unsafe-inline', so injected scripts run. Use a nonce or hashes.");
      if (scripts.includes("'unsafe-eval'")) warn("script-src allows 'unsafe-eval'. React needs it in development only.");
      if (!scripts.includes("'strict-dynamic'") && scripts.some((v) => ['*', 'https:', 'http:', 'data:'].includes(v))) fail('script-src allows scripts from any site.');
    }
    if (scripts && !csp['object-src'] && !csp['default-src']) warn("Add object-src 'none'.");
    if (scripts && !csp['base-uri']) warn("Add base-uri 'none' (or 'self'): it isn't covered by default-src.");
    if (!csp['frame-ancestors'] && !/^(deny|sameorigin)$/i.test(get('x-frame-options'))) fail("Any site can put this page in a frame and trick clicks. Add frame-ancestors 'none' or 'self'.");
    if (!get('referrer-policy')) warn('No Referrer-Policy. Browsers default to strict-origin-when-cross-origin; say it, or use no-referrer on pages with a secret in the address.');
    else if (/unsafe-url|^no-referrer-when-downgrade$/i.test(get('referrer-policy'))) fail(`Referrer-Policy ${get('referrer-policy')} sends full addresses to other sites.`);
  }

  const allow = get('access-control-allow-origin');
  if (get('access-control-allow-credentials') === 'true' && ['*', 'null', 'https://headers-check.invalid'].includes(allow)) fail(`Any website can read this with the visitor's cookies (CORS answered ${allow}).`);
  for (const name of ['x-powered-by', 'x-aspnet-version']) if (get(name)) warn(`${name}: ${get(name)} tells attackers what you run.`);
  if (/\d/.test(get('server'))) warn(`Server: ${get('server')} includes a version number.`);

  for (const line of headers.getSetCookie?.() ?? []) {
    const [pair, ...attributes] = line.split(';').map((p) => p.trim());
    const name = pair.split('=')[0];
    const has = (a) => attributes.some((x) => x.toLowerCase().split('=')[0] === a);
    const secret = /sess|sid|auth|token|jwt/i.test(name) && !/csrf|xsrf/i.test(name);
    const say = secret ? fail : warn;
    if (https && !has('secure')) say(`Cookie ${name} has no Secure.`);
    if (secret && !has('httponly')) fail(`Cookie ${name} has no HttpOnly, so any script on the page can read it.`);
    if (!has('samesite')) say(`Cookie ${name} has no SameSite.`);
    if (secret && https && !name.startsWith('__Host-')) warn(`Cookie ${name}: name it __Host-${name.replace(/^__Secure-/, '')} so a subdomain can't overwrite it.`);
    if (secret && /public|s-maxage/i.test(get('cache-control'))) fail(`${name} is set on an answer that shared caches may keep: one visitor could get another's session.`);
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const urls = process.argv.slice(2);
  if (!urls.length) { console.error('Usage: node headers-check.mjs <address> …'); process.exit(2); }
  let bad = 0;
  for (const address of urls) {
    const url = new URL(address);
    const https = url.protocol === 'https:';
    // A made-up Origin shows whether CORS simply repeats whatever it is sent.
    const res = await fetch(url, { headers: { origin: 'https://headers-check.invalid' }, signal: AbortSignal.timeout(15_000) });
    await res.body?.cancel();
    const found = checkHeaders(res.headers, { https, html: /text\/html/.test(res.headers.get('content-type') ?? '') });
    if (https) {
      const plain = await fetch(Object.assign(new URL(url), { protocol: 'http:', port: '' }), { redirect: 'manual', signal: AbortSignal.timeout(15_000) }).catch(() => null);
      if (plain && !(plain.headers.get('location') ?? '').startsWith('https://')) found.push(['fail', 'The http address does not redirect to https.']);
      await plain?.body?.cancel();
    }
    console.log(`\n${res.url}  (${res.status})`);
    for (const [level, message] of found) console.log(`  ${level === 'fail' ? '✗' : '!'} ${message}`);
    if (!found.length) console.log('  ✓ Nothing to fix in the headers');
    bad += found.filter(([l]) => l === 'fail').length;
  }
  process.exitCode = bad ? 1 : 0;
}
