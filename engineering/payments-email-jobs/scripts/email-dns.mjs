#!/usr/bin/env node
// email-dns.mjs: checks the DNS records that decide whether your email arrives or lands in spam.
//
//   node email-dns.mjs example.com --selector resend [--selector google]
//
// The selector is the name your email service gave you with the DKIM record (selector._domainkey.example.com).
import { resolveMx, resolveNs, resolveTxt } from 'node:dns/promises';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const tags = (record) => Object.fromEntries(record.split(';').map((p) => p.trim().split(/\s*=\s*(.*)/s)).filter(([k]) => k).map(([k, v]) => [k.toLowerCase(), v ?? '']));

export async function checkDomain(domain, selectors, dns = { resolveTxt, resolveMx, resolveNs }) {
  const out = [];
  const say = (level, message) => out.push([level, message]);
  const none = (e) => { if (['ENOTFOUND', 'ENODATA'].includes(e.code)) return []; throw e; }; // a DNS outage is not "no record"
  const txt = async (name) => (await dns.resolveTxt(name).catch(none)).map((chunks) => chunks.join(''));

  // Every registered domain has name servers. If we can't see any, "no record" below would mean nothing.
  const main = domain.split('.').slice(-2).join('.');
  if (!(await dns.resolveNs(main).catch(none)).length && !(await dns.resolveNs(domain).catch(none)).length) {
    throw new Error(`Can't look up ${domain}: the name is wrong, or DNS is blocked on this machine. Nothing was checked.`);
  }

  const spf = (await txt(domain)).filter((r) => /^v=spf1(\s|$)/i.test(r));
  if (!spf.length) say('fail', 'SPF: no record. Nothing says who may send for this domain.');
  else if (spf.length > 1) say('fail', `SPF: ${spf.length} records. With more than one, all of them are ignored. Merge them.`);
  else {
    // Only the lookups written here are counted; each include can add more.
    const lookups = spf[0].match(/(?:^|\s)[+~?-]?(include:|a\b|mx\b|ptr\b|exists:|redirect=)/gi)?.length ?? 0;
    if (/(^|\s)\+?all(\s|$)/i.test(spf[0])) say('fail', 'SPF: ends in +all, which lets anyone send as you.');
    else if (!/[~-]all\b|redirect=/i.test(spf[0])) say('warn', 'SPF: doesn’t end in ~all or -all, so it blocks nobody.');
    if (lookups > 10) say('fail', `SPF: ${lookups} lookups. Over 10 the whole record fails.`);
    else if (lookups > 6) say('warn', `SPF: ${lookups} lookups before counting nested ones; the limit is 10.`);
    if (!out.length) say('ok', `SPF: ${spf[0]}`);
  }

  if (!selectors.length) say('warn', 'DKIM: not checked. Pass --selector with the name your email service gave you.');
  for (const s of selectors) {
    const [record] = await txt(`${s}._domainkey.${domain}`);
    const key = record && tags(record).p;
    if (!record) say('fail', `DKIM: nothing at ${s}._domainkey.${domain}.`);
    else if (!key) say('fail', `DKIM: the ${s} key is empty, which means it was withdrawn.`);
    else if (!/k=ed25519/i.test(record) && Buffer.from(key, 'base64').length < 250) say('warn', `DKIM: the ${s} key is shorter than 2048 bits.`);
    else say('ok', `DKIM: ${s}`);
  }

  // Receivers look at the exact name first, then one level up at a time: mail.shop.co.uk, shop.co.uk.
  let found = (await txt(`_dmarc.${domain}`)).filter((r) => /^v=DMARC1\b/i.test(r));
  const inherited = !found.length;
  for (let name = domain; !found.length && name.split('.').length > 2; ) {
    name = name.slice(name.indexOf('.') + 1);
    found = (await txt(`_dmarc.${name}`)).filter((r) => /^v=DMARC1\b/i.test(r));
  }
  if (found.length !== 1) say('fail', found.length ? 'DMARC: more than one record, so all are ignored.' : 'DMARC: no record. Gmail and Yahoo require one from big senders.');
  else {
    const t = tags(found[0]);
    const policy = (inherited && t.sp) || t.p;
    if (!/^(none|quarantine|reject)$/i.test(policy ?? '')) say('fail', `DMARC: no usable policy in "${found[0]}".`);
    else if (/none/i.test(policy)) say('warn', 'DMARC: p=none only watches. Move to quarantine, then reject, once the reports show your real mail passing.');
    else say('ok', `DMARC: p=${policy}`);
    if (!t.rua) say('warn', 'DMARC: no rua address, so you won’t hear about failures.');
  }

  const mx = await dns.resolveMx(domain).catch(none);
  if (!mx.length) say('warn', 'MX: this domain can’t receive mail, so replies and bounces to it are lost.');
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const selectors = [];
  for (let i; (i = args.indexOf('--selector')) >= 0; ) selectors.push(args.splice(i, 2)[1]);
  if (args.length !== 1) { console.error('Usage: node email-dns.mjs <domain> --selector <name>'); process.exit(2); }
  const found = await checkDomain(args[0].toLowerCase(), selectors).catch((e) => { console.error(e.message); process.exit(2); });
  for (const [level, message] of found) console.log(`${{ ok: '✓', warn: '!', fail: '✗' }[level]} ${message}`);
  process.exitCode = found.some(([l]) => l === 'fail') ? 1 : 0;
}
