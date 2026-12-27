import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

export type Hasher = { hash(password: string): Promise<string>; verify(password: string, stored: string): Promise<boolean> };

// OWASP's scrypt setting: about 128 MB of memory per try, which is what makes guessing expensive.
// On Node 24.7+ prefer crypto.argon2 (Argon2id: 19 MiB, 2 passes, 1 lane).
const COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

const derive = (password: string, salt: Buffer, cost: typeof COST) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, 32, cost, (e, key) => (e ? reject(e) : resolve(key))),
  );

export const scryptHasher: Hasher = {
  async hash(password) {
    const salt = randomBytes(16);
    const key = await derive(password, salt, COST);
    // The settings travel with the hash, so they can be raised later without breaking old accounts.
    return `scrypt$${COST.N}$${COST.r}$${COST.p}$${salt.toString('base64url')}$${key.toString('base64url')}`;
  },
  async verify(password, stored) {
    const [kind, N, r, p, salt, key] = stored.split('$');
    if (kind !== 'scrypt' || !salt || !key) return false;
    const expected = Buffer.from(key, 'base64url');
    const actual = await derive(password, Buffer.from(salt, 'base64url'), { ...COST, N: Number(N), r: Number(r), p: Number(p) });
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  },
};

export type BreachCheck = (password: string) => Promise<boolean>;

/** Asks Have I Been Pwned with only the first 5 characters of the hash; the password never leaves the server. */
export function pwnedPasswords(fetcher: typeof fetch = fetch): BreachCheck {
  return async (password) => {
    const sha1 = createHash('sha1').update(password).digest('hex').toUpperCase();
    const res = await fetcher(`https://api.pwnedpasswords.com/range/${sha1.slice(0, 5)}`, {
      headers: { 'add-padding': 'true' },
      signal: AbortSignal.timeout(2_000),
    });
    if (!res.ok) throw new Error(`Breach check answered ${res.status}`);
    return (await res.text()).split('\n').some((line) => {
      const [suffix, count] = line.trim().split(':');
      return suffix === sha1.slice(5) && Number(count) > 0;
    });
  };
}

export const MIN_PASSWORD = 15; // NIST SP 800-63B-4: 15 when the password is the only factor
export const MAX_PASSWORD = 256; // well over the 64 that must be allowed, and still cheap to refuse

/** Returns what is wrong, or null. No "one capital, one symbol" rules: they make passwords weaker. */
export async function passwordProblem(password: string, email: string, breached: BreachCheck): Promise<string | null> {
  if ([...password].length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters. A few random words work well.`;
  if (password.length > MAX_PASSWORD) return `Use at most ${MAX_PASSWORD} characters.`;
  if (new Set(password.toLowerCase()).size < 5) return 'Use a less repetitive password.';
  if (password.toLowerCase().includes(email.split('@')[0]!.toLowerCase())) return "Don't use your email address in the password.";
  if (await breached(password)) return 'This password has appeared in a data leak. Choose another one.';
  return null;
}
