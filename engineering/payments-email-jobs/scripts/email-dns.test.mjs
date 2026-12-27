import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkDomain } from './email-dns.mjs';

const KEY = Buffer.alloc(294, 1).toString('base64');
const GOOD = {
  'shop.test': ['v=spf1 include:_spf.mail.test ~all', 'some-other-proof=1'],
  's1._domainkey.shop.test': [`v=DKIM1; k=rsa; p=${KEY}`],
  '_dmarc.shop.test': ['v=DMARC1; p=reject; rua=mailto:d@shop.test'],
};
const run = async (change = {}, domain = 'shop.test', selectors = ['s1'], mx = [{ exchange: 'mx' }]) => {
  const zone = { ...GOOD, ...change };
  const missing = () => Object.assign(new Error(), { code: 'ENOTFOUND' });
  const found = await checkDomain(domain, selectors, {
    // Long records arrive in pieces and have to be joined.
    resolveTxt: async (n) => { if (!zone[n]) throw missing(); return zone[n].map((r) => r.match(/.{1,200}/g)); },
    resolveMx: async () => mx,
    resolveNs: async () => ['ns1.test'],
  });
  return found.filter(([l]) => l !== 'ok').map(([l, m]) => `${l} ${m}`).join('\n');
};

test('a healthy domain is quiet', async () => assert.equal(await run(), ''));

test('SPF: missing, doubled, open to all, too long', async () => {
  assert.match(await run({ 'shop.test': null }), /fail SPF: no record/);
  assert.match(await run({ 'shop.test': ['v=spf1 ~all', 'v=spf1 -all'] }), /fail SPF: 2 records/);
  assert.match(await run({ 'shop.test': ['v=spf1 +all'] }), /lets anyone/);
  assert.match(await run({ 'shop.test': ['v=spf1 all'] }), /lets anyone/);
  assert.match(await run({ 'shop.test': ['v=spf1 ?all'] }), /blocks nobody/);
  assert.match(await run({ 'shop.test': [`v=spf1 ${'include:x.test '.repeat(11)}~all`] }), /fail SPF: 11 lookups/);
});

test('DKIM: missing, withdrawn, short, not asked', async () => {
  assert.match(await run({ 's1._domainkey.shop.test': null }), /fail DKIM: nothing/);
  assert.match(await run({ 's1._domainkey.shop.test': ['v=DKIM1; p='] }), /withdrawn/);
  assert.match(await run({ 's1._domainkey.shop.test': [`p=${Buffer.alloc(162).toString('base64')}`] }), /shorter/);
  assert.match(await run({}, 'shop.test', []), /warn DKIM: not checked/);
});

test('DMARC: missing, watching only, and taken from the main domain', async () => {
  assert.match(await run({ '_dmarc.shop.test': null }), /fail DMARC: no record/);
  assert.match(await run({ '_dmarc.shop.test': ['v=DMARC1; p=none; rua=mailto:x@y.test'] }), /only watches/);
  const sub = { 'mail.shop.test': GOOD['shop.test'], 's1._domainkey.mail.shop.test': GOOD['s1._domainkey.shop.test'] };
  assert.equal(await run(sub, 'mail.shop.test'), '');
  const uk = { 'mail.shop.co.uk': GOOD['shop.test'], 's1._domainkey.mail.shop.co.uk': GOOD['s1._domainkey.shop.test'], '_dmarc.shop.co.uk': GOOD['_dmarc.shop.test'] };
  assert.equal(await run(uk, 'mail.shop.co.uk'), '');
  assert.match(await run({ ...sub, '_dmarc.shop.test': ['v=DMARC1; p=reject; sp=none; rua=mailto:x@y.test'] }, 'mail.shop.test'), /only watches/);
});

test('no MX is a note; a DNS outage is an error, not "no record"', async () => {
  assert.match(await run({}, 'shop.test', ['s1'], []), /warn MX/);
  await assert.rejects(checkDomain('x.test', [], { resolveTxt: async () => { throw Object.assign(new Error(), { code: 'ETIMEOUT' }); }, resolveMx: async () => [], resolveNs: async () => ['ns1.test'] }));
});

test('a wrong name or blocked DNS is an error, not a list of missing records', async () => {
  const nothing = async () => { throw Object.assign(new Error(), { code: 'ENOTFOUND' }); };
  await assert.rejects(checkDomain('shop.test', ['s1'], { resolveTxt: nothing, resolveMx: nothing, resolveNs: nothing }), /Nothing was checked/);
});
