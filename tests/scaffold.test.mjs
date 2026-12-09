import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');

test('package.json: ESM, node>=22, no dependencies, only @playwright/test as devDependency', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.engines.node, '>=22');
  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(Object.keys(pkg.devDependencies), ['@playwright/test']);
  assert.equal(pkg.scripts.build, 'node scripts/build.mjs');
  assert.match(pkg.scripts.test, /--test-reporter-destination=\.llstudio-test-report\.xml/);
});

test('wrangler.toml (AC33): name llvault, output dist, no functions, bindings or secrets', () => {
  const toml = read('wrangler.toml');
  const lines = toml.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  assert.ok(lines.includes('name = "llvault"'));
  assert.ok(lines.includes('pages_build_output_dir = "dist"'));
  assert.ok(lines.some((l) => /^compatibility_date = "\d{4}-\d{2}-\d{2}"$/.test(l)));
  // Only plain top-level keys: no [section] / [[array]] tables (functions, r2_buckets, kv, vars, secrets).
  assert.ok(lines.every((l) => !l.startsWith('[')), 'no tables allowed');
  const body = lines.join('\n');
  assert.doesNotMatch(body, /functions|r2_buckets|kv_namespaces|d1_databases|vars|secret/i);
});

test('site/_headers (AC7): single /* block with the required security headers', () => {
  const text = read('site/_headers');
  const rules = text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#') && !/^\s/.test(l));
  assert.deepEqual(rules, ['/*']);
  const headers = new Map(
    text.split('\n').filter((l) => /^\s+\S/.test(l)).map((l) => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()];
    }),
  );
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.match(headers.get('strict-transport-security'), /max-age=\d+.*\bpreload\b/);
  assert.equal(headers.get('x-frame-options'), 'DENY');
  assert.equal(headers.get('referrer-policy'), 'no-referrer');
  const pp = headers.get('permissions-policy');
  for (const f of ['camera', 'microphone', 'geolocation']) assert.match(pp, new RegExp(`\\b${f}=\\(\\)`));
  assert.equal(
    headers.get('content-security-policy'),
    "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  );
});

test('committed data: site.json and apps/stickerpost.json hold the owner-supplied values', () => {
  const site = JSON.parse(read('site.json'));
  assert.equal(site.baseUrl, 'https://llvault.com');
  assert.equal(site.supportEmail, 'support@llvault.com');
  assert.equal(site.country, 'Vietnam');
  assert.equal(site.responseTime, '2 business days');
  assert.equal(typeof site.seller, 'string');
  assert.ok(site.seller.length > 0);
  const app = JSON.parse(read('apps/stickerpost.json'));
  assert.equal(app.slug, 'stickerpost');
  assert.equal(typeof app.listed, 'boolean'); // false until the owner releases the app
  assert.equal(app.appPrivacyAnswer, 'Data Not Collected');
  assert.deepEqual(app.dataCollected, []);
  assert.ok(app.thirdParties.some((t) => t.name === 'Apple StoreKit'));
});

test('published-urls.txt lists the Sticker Post privacy and support URLs', () => {
  const urls = read('published-urls.txt').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  assert.ok(urls.includes('/stickerpost/privacy'));
  assert.ok(urls.includes('/stickerpost/support'));
});

test('placeholder build script exits 0', () => {
  const r = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
