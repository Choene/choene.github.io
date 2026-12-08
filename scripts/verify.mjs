#!/usr/bin/env node
/**
 * Static checks for the generated site. No dependencies.
 *
 *   node scripts/verify.mjs
 *
 * Checks: generated files are current, JSON content parses, no duplicate ids,
 * every in-page anchor has a target, every local asset exists, required SEO tags
 * are present, no long dashes, no placeholder text, external links are https
 * with rel="noopener", and images have alt text.
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const fail = (m) => failures.push(m);

/* 1. generated output is current */
const built = spawnSync(process.execPath, [join(root, 'scripts', 'build.mjs'), '--check'], { encoding: 'utf8' });
if (built.status !== 0) fail('index.html or sitemap.xml is out of date: run node scripts/build.mjs');

/* 2. content parses; long dashes banned in content, page and docs */
const contentDir = join(root, 'content');
for (const f of readdirSync(contentDir)) {
  const text = readFileSync(join(contentDir, f), 'utf8');
  try { JSON.parse(text); } catch (e) { fail(`content/${f}: invalid JSON (${e.message})`); }
}
const dashFiles = ['index.html', '404.html', 'README.md','assets/js/site.js', 'assets/css/site.css', 'scripts/build.mjs']
  .concat(readdirSync(contentDir).map((f) => `content/${f}`));
for (const f of dashFiles) {
  const p = join(root, f);
  if (!existsSync(p)) continue;
  const t = readFileSync(p, 'utf8');
  if (/[—–]/.test(t)) fail(`${f}: contains an em or en dash (use "-")`);
}

/* 3. HTML checks */
const html = readFileSync(join(root, 'index.html'), 'utf8');

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const seen = new Set();
for (const id of ids) {
  if (seen.has(id)) fail(`duplicate id: ${id}`);
  seen.add(id);
}

for (const m of html.matchAll(/href="#([^"]*)"/g)) {
  if (m[1] && !seen.has(m[1])) fail(`broken in-page link: #${m[1]}`);
}

const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
for (const r of refs) {
  if (/^(https?:|mailto:|#|data:)/.test(r)) continue;
  const p = join(root, r.split('#')[0].split('?')[0]);
  if (!existsSync(p)) fail(`missing local file: ${r}`);
}

const externals = [...html.matchAll(/<a\b[^>]*href="(https?:[^"]+)"[^>]*>/g)];
for (const m of externals) {
  if (!m[1].startsWith('https://')) fail(`non-https link: ${m[1]}`);
  if (/target="_blank"/.test(m[0]) && !/rel="[^"]*noopener/.test(m[0])) fail(`target=_blank without noopener: ${m[1]}`);
}

for (const m of html.matchAll(/<img\b[^>]*>/g)) {
  if (!/\salt="/.test(m[0])) fail(`image without alt: ${m[0].slice(0, 80)}`);
}

const required = [
  ['<title>', 'title'],
  ['name="description"', 'meta description'],
  ['rel="canonical"', 'canonical link'],
  ['property="og:title"', 'og:title'],
  ['property="og:description"', 'og:description'],
  ['property="og:image"', 'og:image'],
  ['name="twitter:card"', 'twitter:card'],
  ['application/ld+json', 'JSON-LD'],
  ['class="skip-link"', 'skip link'],
  ['<main', 'main landmark']
];
for (const [needle, label] of required) if (!html.includes(needle)) fail(`missing ${label}`);

if ((html.match(/<h1[\s>]/g) || []).length !== 1) fail('page must contain exactly one h1');

for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
  try { JSON.parse(m[1]); } catch { fail('JSON-LD is not valid JSON'); }
}

if (/lorem ipsum|placeholder|TODO|FIXME|you@example\.com|Jane Doe/i.test(html)) fail('placeholder text found in index.html');
if (/<style[\s>]| style="/.test(html)) fail('inline styles found (conflicts with the page CSP)');
if (/<script(?![^>]*(src=|type="application\/ld\+json"))[^>]*>/.test(html)) fail('inline script found (conflicts with the page CSP)');

/* 4. og image exists and is a PNG of the declared size */
const og = join(root, 'assets', 'img', 'og-image.png');
if (!existsSync(og)) fail('assets/img/og-image.png missing');
else {
  const b = readFileSync(og);
  const isPng = b.subarray(1, 4).toString() === 'PNG';
  if (!isPng) fail('og-image.png is not a PNG');
  else if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630) fail('og-image.png must be 1200x630');
}

/* 5. no private files tracked or present in publishable folders */
const walk = (d) => readdirSync(d).flatMap((n) => {
  if (n === '.git' || n === 'node_modules') return [];
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const f of walk(root)) {
  if (['.docx', '.psd', '.php'].includes(extname(f).toLowerCase()) && !/CV/i.test(f)) fail(`unexpected file type in repo: ${f}`);
}
const gi = readFileSync(join(root, '.gitignore'), 'utf8');
if (!gi.includes('*.docx')) fail('.gitignore must exclude *.docx');
if (!gi.includes('/docs/')) fail('.gitignore must exclude /docs/ (private notes)');

if (failures.length) {
  console.error(`verify: ${failures.length} problem(s)`);
  for (const f of failures) console.error(' - ' + f);
  process.exit(1);
}
console.log(`verify: OK (${ids.length} ids, ${refs.length} references, ${externals.length} external links checked)`);
