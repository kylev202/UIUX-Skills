#!/usr/bin/env node
// prelaunch.mjs: run the three automated production checks on built pages and summarise.
//   1. production/seo-metadata/scripts/meta-audit.mjs   (head, previews, icons, JSON-LD)
//   2. production/a11y-testing/scripts/axe-scan.mjs     (WCAG 2.2 AA scan + keyboard focus)
//   3. production/web-performance/scripts/lab-vitals.mjs (LCP, CLS, blocking time, bytes)
//
//   node prelaunch.mjs dist/index.html dist/about/index.html
//   node prelaunch.mjs https://staging.example.com/ https://staging.example.com/pricing
//
// Needs playwright and axe-core for steps 2 and 3 (npm i -D playwright axe-core).
// Exit code 1 if any step reports errors. The manual passes still have to be done by a person.
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const prod = join(here, '..', '..');
const targets = process.argv.slice(2);
if (!targets.length) { console.log('usage: node prelaunch.mjs <built page or URL> [...]'); process.exit(1); }

const steps = [
  ['SEO and sharing', join(prod, 'seo-metadata/scripts/meta-audit.mjs'), []],
  ['Accessibility', join(prod, 'a11y-testing/scripts/axe-scan.mjs'), []],
  ['Performance (lab)', join(prod, 'web-performance/scripts/lab-vitals.mjs'), ['--runs', '3']],
];
const summary = [];
for (const [name, script, extra] of steps) {
  console.log(`\n=== ${name} ===`);
  const r = spawnSync(process.execPath, [script, ...targets, ...extra], { stdio: 'inherit' });
  summary.push([name, r.status === 0 ? 'passed' : r.status === 2 ? 'skipped (missing dependency)' : 'needs fixes']);
}
console.log('\n=== Summary ===');
for (const [n, s] of summary) console.log(`  ${n.padEnd(20)} ${s}`);
console.log('  Manual: keyboard and screen reader pass, share previews, real-device check (see launch-checklist SKILL.md)');
process.exit(summary.some(([, s]) => s === 'needs fixes') ? 1 : 0);
