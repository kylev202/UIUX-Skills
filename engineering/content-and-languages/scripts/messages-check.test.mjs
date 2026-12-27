import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkMain, compare, parse } from './messages-check.mjs';

const EN = { nav: { book: 'Book a class' }, places: '{count, plural, one {# place left} other {# places left}}', hi: 'Hello {name}', it: "It''s on '{'sale'}'" };
const kinds = (other, locale) => compare(EN, { ...EN, nav: { book: 'x' }, ...other }, locale).map(([k, key]) => `${k} ${key}`);

test('a good translation passes', () => {
  assert.deepEqual(compare(EN, { nav: { book: 'Foglalás' }, places: '{count, plural, one {# hely} other {# hely}}', hi: 'Szia {name}', it: 'Akciós' }, 'hu'), []);
  assert.deepEqual(checkMain(EN, 'en'), []);
});

test('missing, empty, leftover and untranslated text', () => {
  assert.deepEqual(kinds({ hi: undefined, nav: {}, old: 'Old' }, 'en').filter((k) => /missing|leftover/.test(k)), ['missing nav.book', 'leftover old']);
  assert.deepEqual(kinds({ hi: '' }, 'en'), ['missing hi']);
  assert.deepEqual(kinds({ nav: { book: 'Book a class' } }, 'en'), ['untranslated nav.book']);
});

test('a lost or renamed placeholder', () => {
  assert.deepEqual(kinds({ hi: 'Szia' }, 'hu'), ['placeholders hi']);
  assert.deepEqual(kinds({ hi: 'Szia {nev}' }, 'hu'), ['placeholders hi']);
});

test('each language needs its own plural forms', () => {
  assert.deepEqual(kinds({ places: '{count, plural, other {còn # chỗ}}' }, 'vi'), []);
  const pl = compare(EN, { ...EN, nav: { book: 'x' }, places: '{count, plural, one {# miejsce} other {# miejsca}}' }, 'pl');
  assert.deepEqual(pl.map(([k, , n]) => [k, n]), [['plural', '{count} needs: few, many']]);
  assert.deepEqual(kinds({ places: '{count, plural, one {# plaza} other {# plazas}}' }, 'es'), [], '"many" is for millions in Spanish');
  assert.deepEqual(kinds({ places: '{count, plural, one {# hely}}' }, 'hu'), ['plural places']);
});

test('broken braces are found; quoted ones are text', () => {
  assert.deepEqual(kinds({ hi: 'Szia {name' }, 'hu'), ['broken hi']);
  assert.deepEqual(kinds({ hi: 'Szia name}' }, 'hu'), ['broken hi']);
  assert.deepEqual(parse("It''s '{'x'}' {a}").map((x) => x.name), ['a']);
  assert.deepEqual(parse('{n, plural, one {{who} came} other {# came with {who}}}').map((x) => x.name), ['n', 'who', 'who']);
});
