import { randomUUID } from 'node:crypto';
import { Problem } from '../http/problem.ts';

// Decided by the first bytes of the file. Its name and Content-Type are typed by the sender, so they prove nothing.
// SVG is missing on purpose: it can carry scripts.
const KINDS = [
  { type: 'image/png', ext: 'png', test: (b: Buffer) => b.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) },
  { type: 'image/jpeg', ext: 'jpg', test: (b: Buffer) => b.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')) },
  { type: 'image/webp', ext: 'webp', test: (b: Buffer) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' },
];

/**
 * Says how to store and serve an upload, or refuses it. The first bytes can be faked too, so also re-encode
 * images (sharp) before showing them, and serve them from a separate domain with these headers.
 */
export function acceptImage(bytes: Buffer, maxBytes = 5_000_000) {
  if (bytes.length > maxBytes) throw new Problem(413, 'too_large', 'Choose a picture under 5 MB');
  const kind = KINDS.find((k) => k.test(bytes));
  if (!kind) throw new Problem(415, 'not_an_image', 'Choose a PNG, JPEG or WebP picture');
  return {
    key: `${randomUUID()}.${kind.ext}`, // our own name: no "../", no clash, nothing to guess
    headers: { 'content-type': kind.type, 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; sandbox" },
  };
}
