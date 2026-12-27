import { z } from 'zod';

// Read once, at start-up. A missing or malformed setting stops the app here, not on a customer's first request.
const Env = z.object({
  DATABASE_URL: z.string().startsWith('postgres'),
  APP_ORIGIN: z.url({ protocol: /^https?$/ }).transform((u) => new URL(u).origin),
  WEBHOOK_SECRET: z.string().min(16),
  PORT: z.coerce.number().int().default(3000),
});

export type Config = { databaseUrl: string; origin: string; webhookSecret: string; port: number };

export function readConfig(env: Record<string, string | undefined>): Config {
  const result = Env.safeParse(env);
  if (!result.success) {
    // Names only: the values are secrets.
    throw new Error(`Bad settings: ${[...new Set(result.error.issues.map((i) => i.path.join('.')))].join(', ')}`);
  }
  const e = result.data;
  return { databaseUrl: e.DATABASE_URL, origin: e.APP_ORIGIN, webhookSecret: e.WEBHOOK_SECRET, port: e.PORT };
}
