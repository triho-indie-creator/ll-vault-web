// Programmatic fixtures for build tests: a fresh project dir under os.tmpdir().
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const SUPPORT = ['support', 'llvault.com'].join('@');

export const HEADERS = readFileSync(path.join(repoRoot, 'site/_headers'), 'utf8');

export function siteFixture(overrides = {}) {
  return {
    baseUrl: 'https://example.com',
    siteName: 'LLVault Studio',
    seller: 'Example Seller',
    country: 'Vietnam',
    supportEmail: SUPPORT,
    responseTime: '2 business days',
    deletionAckTime: '2 business days',
    deletionCompleteTime: '20 days',
    consentWithdrawalTime: '15 days',
    privacyLastUpdated: '2026-11-30',
    ...overrides,
  };
}

export function appFixture(overrides = {}) {
  return {
    slug: 'puzzle-garden',
    name: 'Puzzle Garden',
    listed: true,
    lastUpdated: '2026-12-01',
    appPrivacyAnswer: 'Data Not Collected',
    dataCollected: [],
    thirdParties: [{ name: 'Apple StoreKit', purpose: 'Handles the one-time in-app purchase.' }],
    retention: 'Your progress is stored on your device only.',
    children: 'Puzzle Garden does not collect data from anyone, including children.',
    ...overrides,
  };
}

export const collectedApp = (overrides = {}) => appFixture({
  slug: 'trail-notes',
  name: 'Trail Notes',
  appPrivacyAnswer: 'Data Collected',
  dataCollected: [
    { category: 'Crash Data', purpose: 'App functionality', linkedToIdentity: false, usedForTracking: false },
    { category: 'Email Address', purpose: 'Account sync', linkedToIdentity: true, usedForTracking: false },
  ],
  ...overrides,
});

/**
 * Creates a project dir. `apps` maps file base name → object or raw string.
 * @returns {{ root: string, dist: string, write: (rel: string, value: unknown) => void, remove: (rel: string) => void, cleanup: () => void }}
 */
export function makeProject({ site = siteFixture(), apps = { 'puzzle-garden': appFixture() }, published = '/puzzle-garden/privacy\n/puzzle-garden/support\n', headers = HEADERS } = {}) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'llvault-build-'));
  const write = (rel, value) => {
    const abs = path.join(root, rel);
    mkdirSync(path.dirname(abs), { recursive: true });
    writeFileSync(abs, typeof value === 'string' ? value : `${JSON.stringify(value, null, 2)}\n`);
  };
  write('site.json', site);
  mkdirSync(path.join(root, 'apps'), { recursive: true });
  for (const [name, value] of Object.entries(apps)) write(`apps/${name}.json`, value);
  write('published-urls.txt', published);
  write('site/_headers', headers);
  return {
    root,
    dist: path.join(root, 'dist'),
    write,
    remove: (rel) => rmSync(path.join(root, rel), { force: true }),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

/** Runs the real CLI against a project root. */
export function runCli(root, extra = []) {
  return spawnSync(process.execPath, [path.join(repoRoot, 'scripts/build.mjs'), '--root', root, ...extra], { encoding: 'utf8' });
}

/** Map of relative file path → bytes (Buffer) for every file under dir. */
export function snapshot(dir) {
  const out = new Map();
  if (!existsSync(dir)) return out;
  const rec = (rel) => {
    for (const e of readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) rec(r);
      else out.set(r, readFileSync(path.join(dir, r)));
    }
  };
  rec('');
  return out;
}

/** Plain object of path → base64 content for deepEqual comparisons. */
export const snapshotText = (dir) => Object.fromEntries([...snapshot(dir)].map(([k, v]) => [k, v.toString('base64')]));

export const htmlFiles = (dir) => [...snapshot(dir).keys()].filter((f) => f.endsWith('.html'));
