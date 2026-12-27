import { lookup as dnsLookup } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';

// Addresses that mean "inside": this machine, the private network, and the cloud's secrets service (169.254.169.254).
const inside = new BlockList();
for (const [net, bits] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3],
] as const) inside.addSubnet(net, bits, 'ipv4');
// Only 2000::/3 is public IPv6; these are the parts of it that are not, or that wrap an IPv4 address.
for (const [net, bits] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16]] as const) inside.addSubnet(net, bits, 'ipv6');
const publicV6 = new BlockList();
publicV6.addSubnet('2000::', 3, 'ipv6');

export function isPublicAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 4) return !inside.check(ip, 'ipv4');
  return kind === 6 && publicV6.check(ip, 'ipv6') && !inside.check(ip, 'ipv6');
}

type Options = { maxBytes?: number; timeoutMs?: number; lookup?: typeof dnsLookup; allowHttp?: boolean };

/**
 * For addresses a user typed (a webhook, an image to import). The check happens inside the connection's own DNS
 * step, so the address that was checked is the one that gets used; checking first and fetching after can be
 * tricked by a name that changes its answer. Redirects are returned, not followed.
 */
export async function safeFetch(address: string, { maxBytes = 1_000_000, timeoutMs = 5_000, lookup = dnsLookup, allowHttp = false }: Options = {}) {
  const url = new URL(address);
  if (url.protocol !== 'https:' && !(allowHttp && url.protocol === 'http:')) throw new Error('Only https addresses');
  if (url.username || url.password) throw new Error('No passwords in addresses');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  // A plain IP skips the DNS step, so it is checked here. `new URL` has already unpacked tricks like 0x7f.1.
  if (isIP(host) && !isPublicAddress(host)) throw new Error('Address is not public');

  const guarded: LookupFunction = (name, options, callback) =>
    lookup(name, { ...options, all: true }, (error, found) => {
      if (error) return callback(error, '', 0);
      if (!found.length || found.some((a) => !isPublicAddress(a.address))) return callback(new Error('Address is not public'), '', 0);
      if (options.all) callback(null, found);
      else callback(null, found[0]!.address, found[0]!.family);
    });

  return await new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }>((resolve, reject) => {
    const req = (url.protocol === 'https:' ? https : http).get(url, { lookup: guarded, agent: false, signal: AbortSignal.timeout(timeoutMs) }, (res) => {
      const chunks: Buffer[] = [];
      let size = 0;
      res.on('data', (c: Buffer) => {
        size += c.length;
        if (size > maxBytes) req.destroy(new Error('Answer is too large'));
        else chunks.push(c);
      });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', reject);
    });
    req.on('error', reject);
  });
}
