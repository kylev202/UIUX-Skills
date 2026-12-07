#!/usr/bin/env node
// thumbs.mjs: first-viewport thumbnails for the gallery grid.
// Usage: NODE_PATH=<dir with playwright+sharp> node thumbs.mjs [--all | <id> ...]
// Writes site/assets/thumbs/<id>-d.jpg (1440x900 viewport -> 960x600) and <id>-m.jpg (390x844 -> 300x650).
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '..', 'site');
const out = join(site, 'assets', 'thumbs');
mkdirSync(out, { recursive: true });

const args = process.argv.slice(2);
const all = !args.length || args[0] === '--all';
const ids = all ? readdirSync(join(site, 't')).filter((d) => statSync(join(site, 't', d)).isDirectory() && existsSync(join(site, 't', d, 'index.html'))) : args;

const shots = [
  { suffix: 'd', width: 1440, height: 900, outW: 960 },
  { suffix: 'm', width: 390, height: 844, outW: 300 },
];

const browser = await chromium.launch();
for (const id of ids) {
  const url = pathToFileURL(join(site, 't', id, 'index.html')).href;
  for (const s of shots) {
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await page.waitForTimeout(500);
    const buf = await page.screenshot({ type: 'png' });
    await sharp(buf).resize({ width: s.outW }).jpeg({ quality: 80, mozjpeg: true }).toFile(join(out, `${id}-${s.suffix}.jpg`));
    await ctx.close();
  }
  console.log(`thumbs: ${id}`);
}
await browser.close();
