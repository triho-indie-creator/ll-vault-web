// Realistic fixture data for the browser screenshots: the committed site.json plus
// apps shaped like real LLVault releases. Builds go to a fresh dir under os.tmpdir().
import { readFileSync, rmSync, mkdtempSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import path from 'node:path';
import { makeProject } from '../../tests/helpers/fixture.mjs';

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const site = JSON.parse(readFileSync(path.join(repoRoot, 'site.json'), 'utf8'));
export const stickerPost = JSON.parse(readFileSync(path.join(repoRoot, 'apps/stickerpost.json'), 'utf8'));

/** A released-later app that collects nothing and uses no outside services. */
export const pocketTide = {
  slug: 'pocket-tide',
  name: 'Pocket Tide',
  listed: false,
  lastUpdated: '2026-11-21',
  appPrivacyAnswer: 'Data Not Collected',
  dataCollected: [],
  thirdParties: [],
  retention: 'Your tide charts, saved harbours and reminder times are stored on your device only. Deleting Pocket Tide from your device deletes all of its data, and nothing is kept anywhere else.',
  children: 'Pocket Tide does not collect data from anyone, including children under 13. The app has no chat, no accounts, no public profiles and no advertising.',
};

/**
 * The same app in a later version that declares 'Data Collected': the support
 * page's empty state, where the on-device sentence is replaced by a pointer to
 * the privacy policy (appSupport.data.collected, AC18).
 */
export const pocketTideCollected = {
  ...pocketTide,
  appPrivacyAnswer: 'Data Collected',
  dataCollected: [
    { category: 'Crash Data', purpose: 'App functionality', linkedToIdentity: false, usedForTracking: false },
  ],
};

/** An unreleased studio whose only other app collects data (app-support empty state). */
export const collectedStudio = () => buildProject({
  apps: { stickerpost: { ...stickerPost, listed: false }, 'pocket-tide': pocketTideCollected },
  published: '# URLs given to Apple\n/stickerpost/privacy\n/stickerpost/support\n',
});

/** Writes a project, runs the real CLI, returns its output and the dist dir. */
export function buildProject({ apps, published = '', siteOverrides = {} }) {
  const p = makeProject({
    site: { ...site, ...siteOverrides },
    apps: Object.fromEntries(Object.entries(apps).map(([k, v]) => [k, v])),
    published,
  });
  const r = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/build.mjs'), '--root', p.root], { encoding: 'utf8' });
  return {
    status: r.status,
    stdout: r.stdout,
    stderr: r.stderr,
    dist: p.dist,
    read: (rel) => readFileSync(path.join(p.dist, rel), 'utf8'),
    cleanup: p.cleanup,
  };
}

/** The site before any app is released: Sticker Post and Pocket Tide both unlisted. */
export const emptyStudio = () => buildProject({
  apps: { stickerpost: { ...stickerPost, listed: false }, 'pocket-tide': pocketTide },
  published: '# URLs given to Apple\n/stickerpost/privacy\n/stickerpost/support\n',
});

/** A terminal-style page for CLI output screenshots. */
export function terminalPage(title, command, output, failed) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
<style>
body{margin:0;background:#1b1d22;color:#e6e6e6;font:14px/1.55 ui-monospace,Menlo,Consolas,monospace}
main{padding:24px;max-width:1100px}
h1{font:600 15px/1.4 system-ui,sans-serif;color:#9aa4b2;margin:0 0 16px}
pre{white-space:pre-wrap;word-break:break-word;margin:0}
.cmd{color:#7fd1a8}.err{color:#ff9b8f}.exit{margin-top:16px;color:${failed ? '#ff9b8f' : '#7fd1a8'}}
</style></head><body><main><h1>${esc(title)}</h1>
<pre><span class="cmd">$ ${esc(command)}</span>
<span class="${failed ? 'err' : ''}">${esc(output)}</span></pre>
<p class="exit">exit code ${failed ? 1 : 0}</p></main></body></html>`;
}

export const listDist = (dist) => {
  const out = [];
  const rec = (rel) => {
    for (const e of readdirSync(path.join(dist, rel), { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) rec(r); else out.push(r);
    }
  };
  rec('');
  return out.sort();
};

export const tmpDir = () => mkdtempSync(path.join(os.tmpdir(), 'llvault-e2e-'));
export const removeDir = (d) => rmSync(d, { recursive: true, force: true });
