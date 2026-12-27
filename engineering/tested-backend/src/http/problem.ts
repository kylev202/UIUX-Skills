/** An error the caller is allowed to see. Anything else that is thrown becomes a plain 500. Format: RFC 9457. */
export class Problem extends Error {
  readonly status: number;
  readonly code: string;
  readonly extra: Record<string, unknown>;
  readonly headers: Record<string, string>;
  constructor(status: number, code: string, title: string, extra = {}, headers = {}) {
    super(title);
    this.status = status;
    this.code = code;
    this.extra = extra;
    this.headers = headers;
  }
}

// The same answer for "doesn't exist" and "isn't yours", so nobody can find out which ids are real.
export const notFound = () => new Problem(404, 'not_found', 'Not found');

export function problemResponse(p: Problem, requestId: string) {
  return new Response(
    JSON.stringify({ ...p.extra, type: 'about:blank', title: p.message, status: p.status, code: p.code, requestId }),
    { status: p.status, headers: { ...p.headers, 'content-type': 'application/problem+json' } },
  );
}
