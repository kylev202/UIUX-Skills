const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const day = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });

const field = (name, label, { hint = '', attrs = '', values, errors }) => `
  <div class="field" data-field="${name}">
    <label for="${name}">${label}</label>
    ${hint ? `<p class="hint" id="${name}-hint">${hint}</p>` : ''}
    <p class="error" id="${name}-error"${errors[name] ? '' : ' hidden'}>${esc(errors[name])}</p>
    <input id="${name}" name="${name}" value="${esc(values[name])}" ${attrs} aria-describedby="${hint ? `${name}-hint ` : ''}${name}-error"${errors[name] ? ' aria-invalid="true"' : ''}>
  </div>`;

/** The slots have four looks: loading (script on), some, none, and couldn't load. */
export const slotList = (slots, values = {}, errors = {}) => slots === null
  ? `<div class="state" role="alert"><p><strong>We couldn’t load the times.</strong> Your details below are safe.</p><a class="button quiet" href="/" data-retry>Try again</a></div>`
  : slots.length === 0
    ? `<div class="state"><p><strong>No drop-off times left this week.</strong> New times open on Monday at 08:00.</p><a href="tel:+441632960001">Call the workshop: 01632 960 001</a></div>`
    : `<fieldset data-field="slot"${errors.slot ? ' aria-invalid="true"' : ''} aria-describedby="slot-error">
        <legend>Drop-off time</legend>
        <p class="error" id="slot-error"${errors.slot ? '' : ' hidden'}>${esc(errors.slot)}</p>
        <div class="slots">${slots.map((s, i) => `<label class="slot"><input type="radio" name="slot"${i ? '' : ' id="slot"'} value="${s.id}"${s.left ? '' : ' disabled'}${values.slot === s.id ? ' checked' : ''}><span>${day.format(new Date(s.at))}<small>${s.left ? `${s.left} left` : 'Full'}</small></span></label>`).join('')}</div>
      </fieldset>`;

export const summary = (errors) => {
  const list = Object.entries(errors);
  return list.length ? `<div class="summary" role="alert" tabindex="-1" id="summary"><h2>There is a problem</h2><ul>${list.map(([k, m]) => `<li><a href="#${k}">${esc(m)}</a></li>`).join('')}</ul></div>` : '';
};

export const layout = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><link rel="stylesheet" href="/style.css"><link rel="icon" href="data:,"></head><body><main>${body}</main></body></html>`;

export const formPage = ({ slots, key, values = {}, errors = {}, notice = '' }) => layout(
  `${Object.keys(errors).length ? 'Error: ' : ''}Book a bike service`,
  `<div id="messages">${notice ? `<div class="summary" role="alert" tabindex="-1" id="summary"><h2>${esc(notice)}</h2></div>` : summary(errors)}</div>
  <h1>Book a bike service</h1>
  <p>Leave your bike with us in the morning. We’ll email you when it’s ready.</p>
  <form method="post" action="/book" novalidate>
    <input type="hidden" name="key" value="${key}">
    <div id="slots" aria-busy="false">${slotList(slots, values, errors)}</div>
    ${field('name', 'Name', { attrs: 'autocomplete="name"', values, errors })}
    ${field('email', 'Email address', { hint: 'We’ll send the booking and the pick-up time here.', attrs: 'type="email" autocomplete="email" spellcheck="false" autocapitalize="none"', values, errors })}
    ${field('phone', 'Phone number (optional)', { hint: 'Only if we find something that needs your OK.', attrs: 'type="tel" autocomplete="tel"', values, errors })}
    <button type="submit">Book drop-off</button>
    <p id="progress" role="status"></p>
  </form><script type="module" src="/form.mjs"></script>`);

export const donePage = (b) => layout('Booked: bike service', `<h1>You’re booked in</h1>
  <p>Bring your bike on <strong>${day.format(new Date(b.at))}</strong>.</p>
  <p>Booking <strong>${esc(b.ref)}</strong>. We’ve sent the details to ${esc(b.email)}.</p>
  <p><a href="/">Book another bike</a></p>`);
