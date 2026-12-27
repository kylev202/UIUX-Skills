import { realpathSync } from 'node:fs';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import type { createApp } from './app.ts';

type App = ReturnType<typeof createApp>;

/** Plain Node in front of the app. Behind a proxy you control, read the visitor's IP from the header it sets. */
export function serve(app: App, origin: string) {
  const server = createServer(async (req, res) => {
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) for (const one of [v].flat()) if (one !== undefined) headers.append(k, one);
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    let response: Response;
    try {
      // The address comes from our own setting, never from the Host header.
      const url = new URL(req.url ?? '/', origin);
      if (url.origin !== origin) throw new Error('absolute address');
      const init = { method: req.method, headers, ...(hasBody && { body: Readable.toWeb(req), duplex: 'half' }) };
      response = await app.handle(new Request(url, init as RequestInit), { ip: req.socket.remoteAddress ?? 'unknown' });
    } catch {
      response = new Response(null, { status: 400 });
    }
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
    if (!req.complete) req.destroy(); // refused before the whole body was read
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const { readConfig } = await import('./config.ts');
  const { createPool } = await import('./db.ts');
  const { createApp: create } = await import('./app.ts');
  const { createLog } = await import('./log.ts');
  const { scryptHasher, pwnedPasswords } = await import('./auth/password.ts');
  const config = readConfig(process.env);
  const log = createLog();
  const pool = createPool(config.databaseUrl);
  pool.on('error', (error) => log('error', 'db.connection_lost', { error }));
  const ask = pwnedPasswords();
  const app = create({
    pool, log, config, hasher: scryptHasher,
    // Written down on purpose: if the leak service is down, people can still sign up, and we get a log line.
    breached: (p) => ask(p).catch((error) => (log('warn', 'breach_check.down', { error }), false)),
    checkout: async () => { throw new Error('Connect a payment provider here'); },
  });
  const server = serve(app, config.origin).listen(config.port, () => log('info', 'started', { port: config.port }));
  // Finish what is running, then leave: a deploy shouldn't cut anyone off.
  for (const signal of ['SIGTERM', 'SIGINT'] as const) {
    process.once(signal, () => server.close(() => void pool.end().then(() => process.exit(0))));
  }
}
