import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkHeaders } from './headers-check.mjs';

const GOOD = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'content-security-policy': "default-src 'self'; script-src 'nonce-abc' 'strict-dynamic' 'unsafe-inline' https:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  'referrer-policy': 'strict-origin-when-cross-origin',
};
const check = (change = {}, cookies = [], o) => {
  const h = new Headers(Object.entries({ ...GOOD, ...change }).filter(([, v]) => v !== null));
  for (const c of cookies) h.append('set-cookie', c);
  return checkHeaders(h, o);
};
const fails = (...a) => check(...a).filter(([l]) => l === 'fail').map(([, m]) => m).join('\n');

test('a well protected page has nothing to fix', () => {
  assert.deepEqual(check({}, ['__Host-session=x; Path=/; Secure; HttpOnly; SameSite=Lax']), []);
});

test('each missing protection is noticed', () => {
  assert.match(fails({ 'strict-transport-security': null }), /Strict-Transport/);
  assert.match(fails({ 'x-content-type-options': null }), /nosniff/);
  assert.match(fails({ 'content-security-policy': null }), /No Content-Security-Policy/);
  assert.match(fails({ 'content-security-policy': null, 'content-security-policy-report-only': "default-src 'self'" }), /only reports/);
  assert.match(fails({ 'content-security-policy': "script-src 'self' 'unsafe-inline'; frame-ancestors 'none'" }), /unsafe-inline/);
  assert.match(fails({ 'content-security-policy': "script-src https:; frame-ancestors 'none'" }), /any site/);
  assert.match(fails({ 'content-security-policy': "default-src 'self'" }), /frame/);
  assert.match(fails({ 'referrer-policy': 'unsafe-url' }), /full addresses/);
});

test('X-Frame-Options still counts against framing', () => {
  assert.equal(fails({ 'content-security-policy': "default-src 'self'", 'x-frame-options': 'DENY' }), '');
});

test('careless session cookies fail; harmless ones only get a note', () => {
  const text = fails({}, ['session=x; Path=/']);
  for (const word of ['Secure', 'HttpOnly', 'SameSite']) assert.match(text, new RegExp(word));
  assert.equal(fails({}, ['theme=dark; Path=/']), '');
  assert.match(fails({ 'cache-control': 'public, max-age=60' }, ['__Host-session=x; Path=/; Secure; HttpOnly; SameSite=Lax']), /shared caches/);
});

test('CORS that repeats any origin with cookies fails; a named one is fine', () => {
  const cors = (o) => fails({ 'access-control-allow-origin': o, 'access-control-allow-credentials': 'true' });
  assert.match(cors('https://headers-check.invalid'), /Any website/);
  assert.match(cors('null'), /Any website/);
  assert.equal(cors('https://app.example.com'), '');
});

test('JSON answers aren’t asked for page rules', () => {
  assert.equal(fails({ 'content-security-policy': null, 'referrer-policy': null }, [], { html: false }), '');
});
