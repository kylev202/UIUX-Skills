// Makes the form quicker and calmer. Without this file everything still works: the server does the same checks.
import { FIELDS, check } from '/rules.mjs';
import { summary } from '/page.mjs';

const form = document.querySelector('form');
const button = form.querySelector('button[type=submit]');
const label = button.textContent;
const messages = document.querySelector('#messages');
const progress = document.querySelector('#progress');
const title = document.title.replace(/^Error: /, '');
const data = () => Object.fromEntries(new FormData(form));

function mark(name, message = '') {
  const text = document.getElementById(`${name}-error`);
  if (!text) return;
  text.textContent = message;
  text.hidden = !message;
  const target = name === 'slot' ? text.closest('fieldset') : form.elements[name];
  message ? target.setAttribute('aria-invalid', 'true') : target.removeAttribute('aria-invalid');
}

/** Top of the page: takes the focus, so everyone knows the button did something. */
function tell(html) {
  messages.innerHTML = html;
  document.title = html ? `Error: ${title}` : title;
  messages.firstElementChild?.focus();
}

function showErrors(errors) {
  for (const name of Object.keys(FIELDS)) mark(name, errors[name]);
  tell(summary(errors));
}

// After a field has been called wrong, say so as soon as it is right. Never complain while someone first types.
form.addEventListener('input', ({ target }) => {
  const f = FIELDS[target.name];
  if (f && !document.getElementById(`${target.name}-error`)?.hidden && !f.check(f.tidy(target.value))) mark(target.name);
});

// Jump from the summary to the field itself, not just near it.
messages.addEventListener('click', (e) => {
  const id = e.target.closest('a')?.hash.slice(1);
  if (id) { e.preventDefault(); document.getElementById(id)?.focus(); }
});

let sending = false;
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (sending) return; // a second press. The server also ignores repeats, by the hidden key.
  const { errors } = check(data());
  if (Object.keys(errors).length) return showErrors(errors);

  sending = true;
  button.setAttribute('aria-disabled', 'true'); // not "disabled": that would drop the keyboard focus
  button.textContent = 'Booking…';
  progress.textContent = 'Sending your booking';
  const slow = setTimeout(() => { progress.textContent = 'Still working. This is taking longer than usual.'; }, 4000);
  try {
    const res = await fetch(form.action, { method: 'POST', headers: { accept: 'application/json' }, body: new URLSearchParams(data()), signal: AbortSignal.timeout(form.dataset.wait ?? 15000) });
    const answer = await res.json();
    if (res.ok) { location.assign(answer.next); return; }
    if (answer.slots) drawSlots(answer.slots);
    showErrors(answer.errors);
  } catch {
    // We don't know whether it arrived. The key makes a second try safe, so say that.
    tell('<div class="summary" role="alert" tabindex="-1" id="summary"><h2>We couldn’t reach the workshop</h2><p>Your details are still here. Press “Book drop-off” again: you won’t be booked twice.</p></div>');
  } finally {
    clearTimeout(slow);
    sending = false;
    button.removeAttribute('aria-disabled');
    button.textContent = label;
    progress.textContent = '';
  }
});

const area = document.querySelector('#slots');
const { slotList } = await import('/page.mjs');
const drawSlots = (slots) => { area.innerHTML = slotList(slots, data()); };

area.addEventListener('click', async (e) => {
  if (!e.target.closest('[data-retry]')) return;
  e.preventDefault();
  area.setAttribute('aria-busy', 'true');
  // Grey shapes only if it takes a moment; a flash of them for 100 ms looks broken.
  const wait = setTimeout(() => { area.innerHTML = `<p role="status">Loading times…</p><div class="slots" aria-hidden="true">${'<span class="slot ghost"></span>'.repeat(4)}</div>`; }, 300);
  const slots = await fetch('/slots').then((r) => (r.ok ? r.json() : null)).catch(() => null);
  clearTimeout(wait);
  drawSlots(slots);
  area.setAttribute('aria-busy', 'false');
  (area.querySelector('input:not(:disabled), a'))?.focus();
});

// Coming back with the browser's Back button: the old "Booking…" must not still be there.
addEventListener('pageshow', () => { sending = false; button.removeAttribute('aria-disabled'); button.textContent = label; progress.textContent = ''; });
