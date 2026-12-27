#!/usr/bin/env node
// messages-check.mjs: compares translation files with the main language.
//
//   node messages-check.mjs messages/en.json messages/hu.json messages/vi.json
//
// The first file is the main one. Files are JSON, nested or flat, with ICU messages ("{count, plural, …}"),
// as next-intl and most libraries use. Finds: missing and leftover keys, lost {placeholders}, plural forms the
// language needs, text nobody translated, and broken braces.
import { readFileSync, realpathSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';

export const flatten = (o, prefix = '') => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[prefix + k, String(v)]]);

/** Reads an ICU message into its arguments: [{ name, type, options: { one: '…' } }]. Throws if braces don't match. */
export function parse(message) {
  const args = [];
  const read = (i, depth) => {
    for (; i < message.length; i++) {
      const c = message[i];
      if (c === "'" && message[i + 1] === "'") i++; // '' is an apostrophe
      else if (c === "'" && /[{}#]/.test(message[i + 1] ?? '')) { const end = message.indexOf("'", i + 1); if (end < 0) return message.length; i = end; } // '{' is quoted text
      else if (c === '}') { if (!depth) throw new Error('a } without its {'); return i; }
      else if (c === '{') i = argument(i + 1);
    }
    if (depth) throw new Error('a { that is never closed');
    return i;
  };
  const argument = (i) => {
    const head = /^\s*([\w.-]+)\s*(?:,\s*(\w+)\s*(,?))?/.exec(message.slice(i));
    if (!head) throw new Error('an empty or odd {}');
    const arg = { name: head[1], type: head[2] ?? 'text', options: {} };
    args.push(arg);
    i += head[0].length;
    if (/^(plural|selectordinal|select)$/.test(arg.type)) {
      for (let m; (m = /^\s*(?:offset:\d+\s*)?(=\d+|[\w-]+)\s*\{/.exec(message.slice(i))); ) {
        const start = i + m[0].length;
        const end = read(start, 1);
        arg.options[m[1]] = message.slice(start, end);
        i = end + 1;
      }
      i += /^\s*/.exec(message.slice(i))[0].length;
      if (message[i] !== '}') throw new Error('a { that is never closed');
      return i;
    }
    const end = message.indexOf('}', i);
    if (end < 0) throw new Error('a { that is never closed');
    return end;
  };
  read(0, 0);
  return args;
}

/** Asks the runtime which plural forms a language has: Hungarian 2, Vietnamese 1, Polish 4, Arabic 6. */
const forms = (locale, type) => new Intl.PluralRules(locale, { type }).resolvedOptions().pluralCategories;

export function compare(main, other, locale) {
  const out = [];
  const a = new Map(flatten(main)), b = new Map(flatten(other));
  for (const [key, text] of a) {
    const theirs = b.get(key);
    if (theirs === undefined || !theirs.trim()) { out.push(['missing', key, '']); continue; }
    let mine, args;
    try { mine = parse(text); } catch { continue; } // reported when the main file is checked
    try { args = parse(theirs); } catch (e) { out.push(['broken', key, e.message]); continue; }
    const names = (list) => [...new Set(list.map((x) => x.name))].sort().join(', ');
    if (names(mine) !== names(args)) out.push(['placeholders', key, `main has {${names(mine)}}, this has {${names(args)}}`]);
    out.push(...plurals(key, args, locale));
    if (theirs === text && /\p{L}{4,}.*\s.*\p{L}{3,}/u.test(text.replace(/\{[^}]*\}/g, ''))) out.push(['untranslated', key, text.slice(0, 60)]);
  }
  for (const key of b.keys()) if (!a.has(key)) out.push(['leftover', key, 'not in the main file']);
  return out;
}

const plurals = (key, args, locale) => args.filter((x) => /^(plural|selectordinal)$/.test(x.type)).flatMap((x) => {
  const need = forms(locale, x.type === 'plural' ? 'cardinal' : 'ordinal');
  const lost = need.filter((f) => !(f in x.options) && f !== 'many' || (f === 'other' && !('other' in x.options)));
  // "many" is only used for very large round numbers in es, fr, it, pt, but for everyday ones in pl, ru, ar.
  if (need.includes('many') && !('many' in x.options) && need.length > 3) lost.push('many');
  return lost.length ? [['plural', key, `{${x.name}} needs: ${[...new Set(lost)].join(', ')}`]] : [];
});

export const checkMain = (main, locale) => flatten(main).flatMap(([key, text]) => {
  try { return plurals(key, parse(text), locale); } catch (e) { return [['broken', key, e.message]]; }
});

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const files = process.argv.slice(2);
  if (!files.length) { console.error('Usage: node messages-check.mjs <main.json> <other.json> …'); process.exit(2); }
  const load = (f) => ({ locale: basename(f, '.json'), data: JSON.parse(readFileSync(f, 'utf8')) });
  const main = load(files[0]);
  let total = 0;
  for (const [i, file] of files.entries()) {
    const it = load(file);
    const found = i ? compare(main.data, it.data, it.locale) : checkMain(it.data, it.locale);
    total += found.length;
    console.log(`${file}: ${found.length || 'nothing'} to fix`);
    for (const [kind, key, note] of found) console.log(`  ${kind.padEnd(12)} ${key}${note ? `  (${note})` : ''}`);
  }
  process.exitCode = total ? 1 : 0;
}
