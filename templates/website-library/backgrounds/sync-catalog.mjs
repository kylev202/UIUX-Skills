#!/usr/bin/env node
// Regenerates catalog.js (used by demo.html when opened from disk) from index.json.
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const { backgrounds } = JSON.parse(readFileSync(new URL('index.json', here), 'utf8'));
writeFileSync(new URL('catalog.js', here), '// Generated from index.json by sync-catalog.mjs. Do not edit by hand.\nwindow.BACKGROUNDS = ' + JSON.stringify(backgrounds) + ';\n');
console.log(`catalog.js: ${backgrounds.length} backgrounds`);
