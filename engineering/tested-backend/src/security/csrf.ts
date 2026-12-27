import { Problem } from '../http/problem.ts';

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Stops another website from using a signed-in visitor's cookie. Browsers say where a request came from in
 * Sec-Fetch-Site; older ones only send Origin. A request with neither isn't from a browser we can trust with
 * cookies, so it is refused too.
 */
export function refuseCrossSite(request: Request, origin: string) {
  if (SAFE.has(request.method)) return;
  const site = request.headers.get('sec-fetch-site');
  const from = request.headers.get('origin');
  const ok = site ? site === 'same-origin' : from === origin;
  if (!ok) throw new Problem(403, 'cross_site', 'This request came from another site');
}
