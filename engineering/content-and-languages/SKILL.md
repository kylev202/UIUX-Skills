---
name: content-and-languages
description: "Let people who don't code change the content, and publish in several languages without broken text: choosing a CMS, content models, previews, translated addresses, plurals, dates and money, right-to-left, fonts and longer words. Includes messages-check.mjs, which finds missing translations, lost placeholders and wrong plural forms. Use when adding a CMS, a blog, a second language or a language switcher, or when translations break."
---

# Content and languages

Checked **2026-12-27** against the Next.js 16.5 docs, npm, and the plural rules built into Node.

```bash
node scripts/messages-check.mjs messages/en.json messages/hu.json messages/vi.json     # the first file is the main one
```

## 1. Who edits, and how often?

| Situation | Use |
|---|---|
| You change it, a few times a year | Files in the project (Markdown, JSON). Free, fast, with history |
| The owner changes opening hours and prices | A CMS, limited to exactly those fields |
| Editors, drafts, planning, several people | Sanity 7 (hosted) or Payload 3 (in your own Next.js app and database) |
| Hundreds of articles in Astro | Content collections, with files or a CMS behind them |

## 2. Model the content, not the page

- Fields by meaning ("price", "duration", "teacher"), not by look ("left column text").
- Limits in the form: longest title, picture shape, alt text required. Good limits keep the design alive.
- One place per fact. An opening hour used on five pages is one field.
- Preview before publishing, and a published change visible within a minute: the CMS calls a webhook, you check its signature
  and refresh only the pages it touches.
- Text from a CMS can carry HTML. Clean it or render it from structured blocks.
- Design with real text: the longest name, the missing picture, the empty list.

## 3. A second language

**Decide first:** which languages, who translates, who checks, and what happens to a page that isn't translated yet (hide it, or
show the main language and say so).

- Each language has its own address: `/hu/orak`. Not only a cookie: search engines and shared links need it.
- Guess the language only on the first visit to `/`. Then respect the choice. Never redirect by country: a Hungarian in Vienna
  still reads Hungarian.
- The switcher shows names in their own language ("Magyar", "Tiếng Việt"), no flags, and stays on the same page.
- `<html lang="hu">`, `hreflang` links between versions, translated titles and alt text. See `production/seo-metadata`.
- Next.js 16: put pages under `app/[lang]`. `next/root-params` gives the language to any server code without passing it down.
  `next-intl` 4 adds messages and formats.

## 4. Text that survives translation

| Don't | Do |
|---|---|
| `"You have " + n + " classes"` | One message with a placeholder. Word order differs |
| `n === 1 ? 'class' : 'classes'` | `{n, plural, one {# class} other {# classes}}`. Vietnamese has 1 form, Hungarian 2, Polish 4, Arabic 6 |
| "Book" as a key for both the noun and the verb | Keys by meaning: `nav.book`, `book.title`, with a note for the translator |
| `toFixed(2) + ' €'` | `Intl.NumberFormat(lang, { style: 'currency', currency })` |
| `12/05/2026` | `Intl.DateTimeFormat`, month as a word. Always say which time zone when the place is elsewhere |
| Sorting with `<` | `Intl.Collator(lang)` |
| Text inside pictures | Real text on top |

Machine translation is a first draft. A native speaker checks buttons, errors, prices and legal text.

## 5. The design has to stretch

- Short English labels can double in length. No fixed widths on buttons and menus. Test with `[ŧħïş ïş å łøñğ ţëxţ one two]`.
- Check that the font has the letters: ő and ű for Hungarian; stacked accents like ế and ữ for Vietnamese, which also need more
  line height, or they are cut off.
- Right-to-left: use `margin-inline-start` and `text-align: start` instead of left and right. Arrows turn around, logos and
  numbers don't. Set `dir="rtl"`.
- All capitals and letter-spacing don't work in many scripts.
- Forms: one name field, addresses without a required "state", phone with country code.

## Not covered

Translation-agency tools, Chinese and Japanese typography, moving from one CMS to another.

## Related

`production/seo-metadata`, `core-design/unslop/references/library/typography.md`, `engineering/forms-and-states`.
