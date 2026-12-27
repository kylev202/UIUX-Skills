// A small booking form that shows every state. Run: node server.mjs, then open http://localhost:4180
// Try the states: /?slots=none and /?slots=error. To see a lost connection, stop the server and press the button.
// It keeps bookings in memory. For the real thing (database, locks, email) see ../../tested-backend.
import { randomUUID } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { donePage, formPage, layout } from './page.mjs';
import { check } from './rules.mjs';

const FILES = { '/style.css': 'text/css', '/form.mjs': 'text/javascript', '/rules.mjs': 'text/javascript', '/page.mjs': 'text/javascript' };

export function createExample() {
  const slots = [['a', 5, 3], ['b', 6, 1], ['c', 7, 0], ['d', 8, 4]].map(([id, d, left]) => ({ id, left, at: `2027-04-0${d}T08:30:00Z` }));
  const bookings = new Map(); // by the form's hidden key
  const state = { slots: 'some', delay: 0, loseAnswers: 0 }; // for the tests

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, body, type = 'text/html') => res.writeHead(status, {
      'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'self'; img-src data:; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    }).end(body);
    const json = (status, body) => send(status, JSON.stringify(body), 'application/json');
    const list = (kind = state.slots) => (kind === 'error' ? null : kind === 'none' ? [] : slots);
    try {
      if (state.delay) await new Promise((r) => setTimeout(r, state.delay));
      if (req.method === 'GET' && FILES[url.pathname]) return send(200, await readFile(new URL(`.${url.pathname}`, import.meta.url)), FILES[url.pathname]);
      if (req.method === 'GET' && url.pathname === '/') return send(200, formPage({ slots: list(url.searchParams.get('slots') ?? undefined), key: randomUUID() }));
      if (req.method === 'GET' && url.pathname === '/slots') return list() ? json(200, list()) : json(503, {});
      if (req.method === 'GET' && url.pathname === '/done') {
        const b = [...bookings.values()].find((x) => x.id === url.searchParams.get('id'));
        return b ? send(200, donePage(b)) : send(404, layout('Not found', '<h1>We can’t find that booking</h1><p><a href="/">Book a bike service</a></p>'));
      }
      if (req.method === 'POST' && url.pathname === '/book') {
        let raw = '';
        for await (const part of req) if ((raw += part).length > 10_000) return send(413, layout('Too long', '<h1>That’s too much text</h1>'));
        const input = Object.fromEntries(new URLSearchParams(raw));
        const wantsJson = req.headers.accept?.includes('application/json');
        const refuse = (status, values, errors) => (wantsJson ? json(status, { errors, slots: list() }) : send(status, formPage({ slots: list(), key: input.key, values, errors })));

        const { values, errors } = check(input);
        let booking = bookings.get(input.key);
        if (!booking) {
          const slot = slots.find((s) => s.id === values.slot);
          if (values.slot && !slot) errors.slot = 'Choose a drop-off time';
          else if (slot && !slot.left) errors.slot = 'That time has just filled up. Choose another';
          if (Object.keys(errors).length) return refuse(422, values, errors);
          slot.left--;
          booking = { id: randomUUID(), ref: randomUUID().slice(0, 6).toUpperCase(), at: slot.at, ...values };
          bookings.set(input.key, booking);
        }
        const next = `/done?id=${booking.id}`;
        if (state.loseAnswers > 0) { state.loseAnswers--; req.socket.destroy(); return; }
        if (wantsJson) return json(200, { next });
        // 303, so refreshing the next page doesn't send the form again.
        return res.writeHead(303, { location: next }).end();
      }
      send(404, layout('Not found', '<h1>Page not found</h1><p><a href="/">Book a bike service</a></p>'));
    } catch (error) {
      console.error(error);
      if (!res.headersSent) send(500, layout('Problem', '<h1>Something went wrong on our side</h1><p>Nothing was booked. <a href="/">Try again</a>, or call 01632 960 001.</p>'));
    }
  });
  return { server, state, slots, bookings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  createExample().server.listen(4180, () => console.log('http://localhost:4180'));
}
