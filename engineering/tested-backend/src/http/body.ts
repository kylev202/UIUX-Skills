import { z } from 'zod';
import { Problem } from './problem.ts';

/** Reads at most `max` bytes. Content-Length is only a claim, so the bytes are counted as they arrive. */
export async function readBody(request: Request, max: number): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of (request.body ?? []) as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > max) throw new Problem(413, 'too_large', 'The request is too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Schemas are strict: a field we didn't ask for (role, price, userId) is refused, not ignored. */
export async function readJson<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T>> {
  if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) {
    throw new Problem(415, 'not_json', 'Send JSON');
  }
  let data: unknown;
  try {
    data = JSON.parse((await readBody(request, 64 * 1024)).toString('utf8'));
  } catch (error) {
    if (error instanceof Problem) throw error;
    throw new Problem(400, 'bad_json', 'The JSON could not be read');
  }
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  throw new Problem(422, 'invalid', 'Some fields need fixing', {
    errors: result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
  });
}
