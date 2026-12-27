export type Log = (level: 'info' | 'warn' | 'error', event: string, fields?: Record<string, unknown>) => void;

const SECRET = /pass|token|secret|cookie|authorization|email|signature/i;

/** One JSON object per line. Secret-looking fields are blanked here, so one careless call can't leak them. */
export function createLog(write: (line: string) => void = console.log): Log {
  return (level, event, fields = {}) => {
    const safe = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, SECRET.test(k) ? '[hidden]' : v instanceof Error ? v.stack : v]),
    );
    write(JSON.stringify({ time: new Date().toISOString(), level, event, ...safe }));
  };
}
