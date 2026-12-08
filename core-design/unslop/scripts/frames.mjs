#!/usr/bin/env node
// Usage: node frames.mjs <file-or-url> <out.png> <selector> "<js to trigger>" [frames=10] [gapMs=45] [width=1120]
// Records a motion strip: screenshots one element every gapMs after running the trigger, then tiles them
// into a contact sheet (needs Python 3 + Pillow for the sheet; otherwise leaves the frames in <out>-frames/).
// Example: node frames.mjs page.html nav.png "[data-bar=slide]" "document.querySelector('[data-bar=slide] button').click()"
import { createRequire } from 'node:module';
import { resolve, dirname, basename, join } from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const [target, out, selector, trigger, n = '10', gap = '45', width = '1120'] = process.argv.slice(2);
if (!target || !out || !selector || !trigger) {
  console.error('usage: frames.mjs <file-or-url> <out.png> <selector> "<js trigger>" [frames] [gapMs] [width]');
  process.exit(1);
}
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('playwright not found. Install it or run where it is preinstalled.'); process.exit(1); }

const url = /^https?:\/\//.test(target) ? target : 'file://' + resolve(target);
const dir = join(dirname(resolve(out)), basename(out, '.png') + '-frames');
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +width, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(url);
await page.waitForTimeout(800);
const el = await page.$(selector);
if (!el) { console.error('selector not found: ' + selector); await browser.close(); process.exit(1); }
await el.scrollIntoViewIfNeeded();
await page.waitForTimeout(200);
const b = await el.boundingBox();
const clip = { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: b.width + 16, height: b.height + 16 };
await page.evaluate(trigger);
const files = [];
for (let i = 0; i < +n; i++) {
  const f = join(dir, String(i).padStart(2, '0') + '.png');
  await page.screenshot({ path: f, clip });
  files.push(f);
  await page.waitForTimeout(+gap);
}
await browser.close();
const py = `import sys\nfrom PIL import Image, ImageDraw\nfs=sys.argv[2:]; ims=[Image.open(f) for f in fs]; w,h=ims[0].size; c=4 if len(ims)>4 else len(ims); r=(len(ims)+c-1)//c\ns=Image.new('RGB',(c*w,r*h),'white'); d=ImageDraw.Draw(s)\nfor i,im in enumerate(ims): s.paste(im,((i%c)*w,(i//c)*h)); d.text(((i%c)*w+6,(i//c)*h+4),str(i),fill='red')\ns.save(sys.argv[1])`;
try {
  const tmp = join(dir, 'sheet.py'); writeFileSync(tmp, py);
  execFileSync('python3', [tmp, resolve(out), ...files]);
  console.log(`motion strip: ${out} (${files.length} frames, ${gap}ms apart)`);
} catch { console.log(`frames in ${dir} (install Pillow to tile them)`); }
if (errors.length) console.log('console errors:\n' + errors.join('\n'));
