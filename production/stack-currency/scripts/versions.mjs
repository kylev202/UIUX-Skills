#!/usr/bin/env node
// versions.mjs: the latest version of each package on npm, with its publish date.
// Run inside a project to compare with the ranges in its package.json.
//
//   node versions.mjs                 core frontend packages
//   node versions.mjs --backend       core server packages
//   node versions.mjs next astro zod  only these
//   node versions.mjs --json          machine-readable
//
// Needs Node 18+ (global fetch) and access to registry.npmjs.org.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const CORE = ['next', 'react', 'react-dom', 'astro', 'vite', '@sveltejs/kit', 'nuxt', 'react-router', '@tanstack/react-router',
  'tailwindcss', 'typescript', 'shadcn', 'radix-ui', '@base-ui/react', 'motion', 'gsap', 'zod', 'react-hook-form',
  '@tanstack/react-query', 'style-dictionary', 'storybook', '@playwright/test', 'vitest', 'axe-core', '@axe-core/playwright',
  'lighthouse', '@lhci/cli', 'web-vitals', 'sharp', 'eslint', '@biomejs/biome'];
// Server side: node versions.mjs --backend
const BACKEND = ['pg', 'drizzle-orm', 'drizzle-kit', 'prisma', '@prisma/client', 'kysely', 'better-auth', 'next-auth', '@simplewebauthn/server',
  'stripe', 'resend', 'react-email', 'pg-boss', 'bullmq', 'hono', 'fastify', 'pino', '@vercel/otel', '@sentry/nextjs', 'next-intl', 'ai', '@modelcontextprotocol/sdk'];

const args = process.argv.slice(2);
const json = args.includes('--json');
const names = args.filter(a => !a.startsWith('--'));
const list = names.length ? names : args.includes('--backend') ? BACKEND : CORE;

let deps = {};
const pj = join(process.cwd(), 'package.json');
if (existsSync(pj)) { try { const p = JSON.parse(readFileSync(pj, 'utf8')); deps = { ...p.dependencies, ...p.devDependencies }; } catch {} }
const listFinal = names.length ? list : [...new Set([...list, ...Object.keys(deps).filter(d => !d.startsWith('@types/'))])];

async function info(name) {
  const res = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2F')}`, { headers: { accept: 'application/vnd.npm.install-v1+json; q=1.0, application/json; q=0.8' } });
  if (!res.ok) return { name, error: `HTTP ${res.status}` };
  const d = await res.json();
  const latest = d['dist-tags']?.latest;
  // The abbreviated document has `modified` but not per-version times; fetch the full one only for the date.
  let published = null, deprecated = d.versions?.[latest]?.deprecated || null;
  try { const full = await (await fetch(`https://registry.npmjs.org/${name.replace('/', '%2F')}`)).json(); published = full.time?.[latest]?.slice(0, 10) || null; deprecated = full.versions?.[latest]?.deprecated || deprecated; } catch {}
  return { name, latest, published, deprecated, next: d['dist-tags']?.next || null };
}

const major = v => { const m = String(v || '').match(/(\d+)\.(\d+)?/); return m ? (m[1] === '0' ? `0.${m[2]}` : m[1]) : null; };
const out = [];
const queue = [...listFinal];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) { const n = queue.shift(); try { out.push(await info(n)); } catch (e) { out.push({ name: n, error: e.message }); } } }));
out.sort((a, b) => listFinal.indexOf(a.name) - listFinal.indexOf(b.name));
for (const r of out) {
  r.installed = deps[r.name] || null;
  r.behind = r.installed && r.latest && major(r.installed.replace(/^[^\d]*/, '')) !== major(r.latest);
}

if (json) { console.log(JSON.stringify({ checked: new Date().toISOString(), packages: out }, null, 2)); process.exit(0); }
const w = Math.max(...out.map(r => r.name.length), 7);
console.log(`npm registry, ${new Date().toISOString().slice(0, 10)}${existsSync(pj) ? ` (comparing with ${pj})` : ''}\n`);
console.log(`${'package'.padEnd(w)}  ${'latest'.padEnd(12)}  ${'published'.padEnd(10)}  ${existsSync(pj) ? 'project' : ''}`);
for (const r of out) {
  if (r.error) { console.log(`${r.name.padEnd(w)}  error: ${r.error}`); continue; }
  const flag = r.behind ? '  ← behind a major' : '';
  const dep = r.deprecated ? `  (deprecated: ${String(r.deprecated).slice(0, 60)})` : '';
  console.log(`${r.name.padEnd(w)}  ${String(r.latest).padEnd(12)}  ${String(r.published || '').padEnd(10)}  ${r.installed || ''}${flag}${dep}`);
}
if (out.some(r => r.behind)) console.log('\nBefore crossing a major, read that package\'s migration guide and run its codemod (see references/changes-2025-2026.md).');
