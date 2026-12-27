// The rules, once. The server always runs them; the browser runs the same file for a faster answer.
// Each message says what to do, never "invalid". Values are tidied before they are judged.
const tidy = (v) => String(v ?? '').normalize('NFC').replace(/[\u200B-\u200D\uFEFF]/g, '').trim();

// In the order they stand on the page: the error list follows it.
export const FIELDS = {
  slot: { tidy, check: (v) => (!v ? 'Choose a drop-off time' : '') },
  name: { tidy, check: (v) => (!v ? 'Enter your name' : [...v].length > 80 ? 'Name must be 80 characters or fewer' : '') },
  // Only "something@something.something". The confirmation email is the real check.
  email: { tidy, check: (v) => (!v ? 'Enter your email address' : !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(v) || v.length > 254 ? 'Enter an email address like name@example.com' : '') },
  // Spaces, dashes, dots and brackets are how people write numbers, so drop them instead of complaining.
  phone: { tidy: (v) => tidy(v).replace(/[\s().\-–/]/g, ''), check: (v) => (v && !/^\+?\d{6,15}$/.test(v) ? 'Enter a phone number with 6 to 15 digits, or leave it empty' : '') },
};

export function check(input) {
  const values = {}, errors = {};
  for (const [name, f] of Object.entries(FIELDS)) {
    values[name] = f.tidy(input[name]);
    const message = f.check(values[name]);
    if (message) errors[name] = message;
  }
  return { values, errors };
}
