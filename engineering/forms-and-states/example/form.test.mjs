// Drives the form in a real browser: with a keyboard, without scripts, on a bad connection, on a small phone.
// Run: node --test   (needs playwright; the accessibility test also needs axe-core)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { after, before, beforeEach, test } from 'node:test';
import { createExample } from './server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
let browser, ex, base, page, context;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); ex.server.close(); });
beforeEach(async () => {
  await context?.close();
  ex?.server.closeAllConnections(); ex?.server.close();
  ex = createExample();
  await new Promise((r) => ex.server.listen(0, r));
  base = `http://localhost:${ex.server.address().port}`;
  await open();
});

async function open(options = {}) {
  await context?.close();
  context = await browser.newContext({ viewport: { width: 390, height: 844 }, ...options });
  page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(base);
}
const press = () => page.getByRole('button').click();
const fill = async (v = {}) => {
  if (v.slot !== null) await page.locator(`input[value=${v.slot ?? 'a'}]`).check();
  await page.getByLabel('Name').fill(v.name ?? 'Ana Ruiz');
  await page.getByLabel('Email address').fill(v.email ?? 'ana@example.com');
  if (v.phone) await page.getByLabel('Phone number').fill(v.phone);
};
const focused = () => page.evaluate(() => document.activeElement.id);
const until = async (f, what) => { for (let i = 0; i < 100; i++) { if (await f()) return; await new Promise((r) => setTimeout(r, 30)); } assert.fail(what); };

for (const javaScriptEnabled of [true, false]) {
  const how = javaScriptEnabled ? 'with scripts' : 'without scripts';

  test(`${how}: a booking goes through, and refreshing doesn’t book again`, async () => {
    await open({ javaScriptEnabled });
    await fill({ email: '  ana@example.com ', phone: '(01632) 960-123' });
    await press();
    await page.getByRole('heading', { name: 'You’re booked in' }).waitFor();
    assert.match(page.url(), /\/done\?/, 'a page of its own, so refreshing has nothing to send again');
    await page.reload();
    assert.equal(ex.bookings.size, 1);
    const [b] = ex.bookings.values();
    assert.deepEqual([b.email, b.phone], ['ana@example.com', '01632960123'], 'tidied, not refused');
  });

  test(`${how}: mistakes are listed, tied to their fields, and nothing typed is lost`, async () => {
    await open({ javaScriptEnabled });
    await fill({ slot: null, email: 'ana@', name: 'Ana "Bo" <b>' });
    await press();
    await page.getByRole('heading', { name: 'There is a problem' }).waitFor();
    assert.match(await page.title(), /^Error: /);
    assert.deepEqual(await page.locator('.summary a').allTextContents(), ['Choose a drop-off time', 'Enter an email address like name@example.com']);
    const email = page.getByLabel('Email address');
    assert.equal(await email.getAttribute('aria-invalid'), 'true');
    assert.ok((await email.getAttribute('aria-describedby')).includes('email-error'));
    assert.equal(await page.locator('#email-error').textContent(), 'Enter an email address like name@example.com');
    assert.equal(await email.inputValue(), 'ana@');
    assert.equal(await page.getByLabel('Name').inputValue(), 'Ana "Bo" <b>');
    assert.equal(ex.bookings.size, 0);
  });
}

test('the summary takes the focus, and its links go to the field', async () => {
  await fill({ email: '' });
  await press();
  await until(async () => (await focused()) === 'summary', 'focus on the summary');
  await page.getByRole('link', { name: 'Enter your email address' }).click();
  assert.equal(await focused(), 'email');
});

test('no complaints while typing; a fixed field clears at once', async () => {
  const email = page.getByLabel('Email address'), error = page.locator('#email-error');
  await email.pressSequentially('ana');
  await page.keyboard.press('Tab');
  assert.equal(await error.isVisible(), false);
  await press();
  await error.waitFor({ state: 'visible' });
  await email.pressSequentially('@example.com');
  await error.waitFor({ state: 'hidden' });
  assert.equal(await email.getAttribute('aria-invalid'), null);
});

test('pressing five times books once, and the button keeps the focus', async () => {
  await fill();
  ex.state.delay = 400;
  const button = page.getByRole('button');
  await button.focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Enter');
  assert.equal(await button.textContent(), 'Booking…');
  assert.equal(await page.evaluate(() => document.activeElement.type), 'submit');
  await page.getByRole('heading', { name: 'You’re booked in' }).waitFor();
  assert.equal(ex.bookings.size, 1);
  assert.equal(ex.slots[0].left, 2);
});

test('booked, but the answer got lost: trying again doesn’t book twice', async () => {
  await fill();
  ex.state.loseAnswers = Infinity;
  await press();
  await page.getByText('you won’t be booked twice').waitFor();
  assert.equal(await page.getByLabel('Name').inputValue(), 'Ana Ruiz');
  assert.equal(await page.getByRole('button').textContent(), 'Book drop-off');
  ex.state.loseAnswers = 0;
  await press();
  await page.getByRole('heading', { name: 'You’re booked in' }).waitFor();
  assert.equal(ex.bookings.size, 1);
});

test('the browser sends a form twice by itself when the line drops: still one booking', async () => {
  let posts = 0;
  ex.server.on('request', (q) => { if (q.method === 'POST') posts++; });
  await fill();
  ex.state.loseAnswers = 1;
  await press();
  await page.getByRole('heading', { name: 'You’re booked in' }).waitFor();
  assert.equal(posts, 2, 'Chrome tried again without asking');
  assert.equal(ex.bookings.size, 1);
});

test('someone takes the last place first: you hear which field, and see the new list', async () => {
  await fill({ slot: 'b' });
  ex.slots[1].left = 0;
  await press();
  await page.locator('#slot-error').getByText('just filled up').waitFor();
  assert.equal(await page.locator('input[value=b]').isDisabled(), true);
  assert.equal(await page.getByLabel('Name').inputValue(), 'Ana Ruiz');
});

test('none left, and couldn’t load, each say what to do; trying again works', async () => {
  await page.goto(`${base}/?slots=none`);
  await page.getByText('No drop-off times left').waitFor();
  await page.goto(`${base}/?slots=error`);
  await page.getByLabel('Name').fill('Ana Ruiz');
  await page.getByRole('link', { name: 'Try again' }).click();
  await page.getByRole('group', { name: 'Drop-off time' }).waitFor();
  assert.equal(await page.getByLabel('Name').inputValue(), 'Ana Ruiz');
});

test('back from the last page, the button is ready again', async () => {
  await fill();
  await press();
  await page.getByRole('heading', { name: 'You’re booked in' }).waitFor();
  await page.goBack();
  await until(async () => (await page.getByRole('button').textContent()) === 'Book drop-off', 'button label');
});

test('fits a 320 px phone and 200% text, with 16 px fields and 24 px targets', async () => {
  await open({ viewport: { width: 320, height: 640 } });
  await press();
  for (const size of ['', '200%']) {
    await page.evaluate((s) => { document.documentElement.style.fontSize = s; }, size);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sideways scroll at ${size || '100%'}`);
  }
  const small = await page.evaluate(() => {
    document.documentElement.style.fontSize = '';
    return [...document.querySelectorAll('input:not([type=hidden]), button')].filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16 && e.type !== 'radio'
      || (e.closest('label') ?? e).getBoundingClientRect().height < 24).map((e) => e.name);
  });
  assert.deepEqual(small, []);
});

test('no accessibility errors in any state', async (t) => {
  let axe;
  try { axe = require.resolve('axe-core/axe.min.js'); } catch { return t.skip('axe-core isn’t installed'); }
  await open({ bypassCSP: true });
  const scan = async (name) => {
    await page.addScriptTag({ path: axe });
    const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes[0].html}`));
    assert.deepEqual(found, [], name);
  };
  await scan('empty form');
  await press(); await page.locator('.summary').waitFor(); await scan('with errors');
  for (const s of ['none', 'error']) { await page.goto(`${base}/?slots=${s}`); await scan(s); }
  await page.goto(base); await fill(); await press(); await page.getByRole('heading', { name: 'You’re booked in' }).waitFor(); await scan('done');
});
