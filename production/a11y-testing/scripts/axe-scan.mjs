#!/usr/bin/env node
// axe-scan.mjs: automated accessibility scan with axe-core in a real browser, at phone and
// desktop widths, against WCAG 2.2 A and AA. Also checks that keyboard focus is visible.
//
//   npm i -D axe-core playwright          (or have them installed globally)
//   node axe-scan.mjs page.html https://example.com/ [--widths 390,1440] [--json]
//
// Automated tools find roughly a third to half of real WCAG problems. A clean scan is the
// start of the audit, not the end: do the manual pass in references/manual-pass.md.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { existsSync } from 'node:fs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const wi = args.indexOf('--widths');
const widths = wi >= 0 ? args[wi + 1].split(',').map(Number) : [390, 1440];
const targets = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--widths');
if (!targets.length) { console.log('usage: node axe-scan.mjs <file.html | url> [...] [--widths 390,1440] [--json]'); process.exit(1); }

// Find packages in the project first, then next to this script, then globally.
function need(name) {
  for (const base of [process.cwd(), import.meta.dirname || '.', '/opt/node-tools']) {
    try { return createRequire(join(base, 'x.js'))(name); } catch {}
  }
  console.error(`${name} is not installed. Run: npm i -D ${name}`); process.exit(2);
}
const { chromium } = need('playwright');
const axePath = (() => { for (const b of [process.cwd(), import.meta.dirname || '.']) { try { return createRequire(join(b, 'x.js')).resolve('axe-core/axe.min.js'); } catch {} } need('axe-core'); })();

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const browser = await chromium.launch();
const report = [];
for (const t of targets) {
  const url = /^https?:/.test(t) ? t : pathToFileURL(resolve(t)).href;
  for (const w of widths) {
    const page = await browser.newPage({ viewport: { width: w, height: w < 600 ? 844 : 900 }, reducedMotion: 'reduce' });
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 30000 }); await page.waitForTimeout(500);
      await page.addScriptTag({ path: axePath });
      const res = await page.evaluate(async tags => {
        const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
        const slim = v => ({ id: v.id, impact: v.impact, help: v.help, url: v.helpUrl, tags: v.tags.filter(x => /^wcag\d/.test(x)), nodes: v.nodes.slice(0, 4).map(n => ({ target: n.target.join(' '), summary: (n.failureSummary || '').split('\n').slice(1, 3).join(' ').trim() })), count: v.nodes.length });
        return { violations: r.violations.map(slim), incomplete: r.incomplete.length };
      }, TAGS);
      // Keyboard: tab through the first 25 stops and check each shows a focus indicator.
      const focus = [];
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => {
          const el = document.activeElement; if (!el || el === document.body) return null;
          // Visible focus = something about the element looks different focused vs blurred.
          const snap = () => { const c = getComputedStyle(el); return [c.outlineStyle, c.outlineWidth, c.outlineColor, c.boxShadow, c.borderColor, c.backgroundColor, c.color, c.textDecorationLine].join('|'); };
          const focused = snap(); el.blur(); const blurred = snap(); el.focus({ focusVisible: true });
          const r = el.getBoundingClientRect();
          return { tag: el.tagName.toLowerCase(), text: (el.getAttribute('aria-label') || el.textContent || el.getAttribute('name') || '').trim().slice(0, 40), visible: focused !== blurred, small: r.width < 24 || r.height < 24 };
        });
        if (!f) break; focus.push(f);
      }
      report.push({ target: t, width: w, ...res, focusStops: focus.length, noFocusStyle: focus.filter(f => !f.visible), smallTargets: focus.filter(f => f.small) });
    } catch (e) { report.push({ target: t, width: w, error: e.message.split('\n')[0] }); }
    await page.close();
  }
}
await browser.close();

if (json) { console.log(JSON.stringify(report, null, 2)); }
else for (const r of report) {
  console.log(`\n${r.target} @ ${r.width}px`);
  if (r.error) { console.log(`  could not scan: ${r.error}`); continue; }
  if (!r.violations.length) console.log('  axe: no violations');
  for (const v of r.violations) {
    console.log(`  ${v.impact.padEnd(8)} ${v.id} (${v.count}) ${v.help} [${v.tags.join(', ') || 'best practice'}]`);
    for (const n of v.nodes) console.log(`           ${n.target}${n.summary ? ' → ' + n.summary.slice(0, 140) : ''}`);
  }
  if (r.incomplete) console.log(`  ${r.incomplete} check(s) need a human (colour on images, etc.): see the manual pass`);
  console.log(`  keyboard: ${r.focusStops} tab stops checked; ${r.noFocusStyle.length} without a visible focus style${r.noFocusStyle.length ? ': ' + r.noFocusStyle.slice(0, 4).map(f => `${f.tag} "${f.text}"`).join(', ') : ''}`);
  if (r.smallTargets.length) console.log(`  ${r.smallTargets.length} focusable target(s) under 24×24 px (WCAG 2.5.8 needs 24 px or enough spacing): ${r.smallTargets.slice(0, 4).map(f => `${f.tag} "${f.text}"`).join(', ')}`);
}
const serious = report.reduce((n, r) => n + (r.violations || []).filter(v => v.impact === 'serious' || v.impact === 'critical').length, 0);
if (!json) console.log(`\n${report.length} scan(s): ${serious} serious or critical violation type(s)`);
process.exit(serious ? 1 : 0);
