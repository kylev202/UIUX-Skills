import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import pg from 'pg';

const DIR = new URL('../db/migrations/', import.meta.url);

/** Runs each new .sql file once, in order. Only one runner at a time; a file that was edited after it ran is refused. */
export async function migrate(connectionString: string, dir = DIR): Promise<string[]> {
  const db = new pg.Client({ connectionString });
  await db.connect();
  const ran: string[] = [];
  try {
    await db.query(`select pg_advisory_lock(727274)`);
    await db.query(`set lock_timeout = '5s'`); // give up rather than queue in front of every customer
    await db.query('create table if not exists schema_migrations (name text primary key, checksum text not null, ran_at timestamptz not null default now())');
    const old = new Map((await db.query('select name, checksum from schema_migrations')).rows.map((r) => [r.name, r.checksum]));
    for (const name of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
      const sql = await readFile(new URL(name, dir), 'utf8');
      const checksum = createHash('sha256').update(sql).digest('hex');
      if (old.has(name)) {
        if (old.get(name) !== checksum) throw new Error(`${name} was changed after it ran. Add a new file instead.`);
        continue;
      }
      // "create index concurrently" can't run inside a transaction. Such a file holds that one statement only.
      const alone = /^--\s*no-transaction\b/m.test(sql);
      const save = () => db.query('insert into schema_migrations (name, checksum) values ($1, $2)', [name, checksum]);
      if (alone) {
        await db.query(sql);
        await save();
      } else {
        await db.query('begin');
        try {
          await db.query(sql);
          await save();
          await db.query('commit');
        } catch (error) {
          await db.query('rollback');
          throw error;
        }
      }
      ran.push(name);
    }
  } finally {
    await db.end();
  }
  return ran;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const url = process.env.MIGRATION_DATABASE_URL;
  if (!url) throw new Error('Set MIGRATION_DATABASE_URL');
  console.log((await migrate(url)).join('\n') || 'Nothing new');
}
