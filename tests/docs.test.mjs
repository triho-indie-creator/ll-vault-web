// Owner documentation (AC31, AC32, AC14): README.md documents the build, the tests and
// every data field; docs/RELEASE.md separates owner steps from studio steps.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const readme = read('README.md');
const release = read('docs/RELEASE.md');
const site = JSON.parse(read('site.json'));

// Text of the "## <title>" section up to the next "## " heading.
function section(md, title) {
  const start = md.indexOf(`\n## ${title}`);
  assert.ok(start >= 0, `missing section "## ${title}"`);
  const next = md.indexOf('\n## ', start + 1);
  return md.slice(start, next < 0 ? undefined : next);
}

test('docs (AC31): README gives the build, test and browser-test commands', () => {
  for (const cmd of ['npm run build', 'npm test', 'npx playwright test', 'npm run dev']) {
    assert.ok(readme.includes(`\`${cmd}\``), `README.md must show \`${cmd}\``);
  }
});

test('docs (AC31): README describes every field of site.json', () => {
  const part = section(readme, '`site.json`');
  const missing = Object.keys(site).filter((k) => !part.includes(`| \`${k}\` |`));
  assert.deepEqual(missing, [], 'add a table row for each site.json field');
});

test('docs (AC31): README describes every field of apps/<slug>.json, nested ones included', () => {
  const part = section(readme, '`apps/<slug>.json`');
  const fields = new Set(['dataCollected[].category', 'dataCollected[].purpose', 'dataCollected[].linkedToIdentity',
    'dataCollected[].usedForTracking', 'thirdParties[].name', 'thirdParties[].purpose']);
  for (const f of readdirSync(path.join(root, 'apps')).filter((n) => n.endsWith('.json'))) {
    for (const k of Object.keys(JSON.parse(read(`apps/${f}`)))) fields.add(k);
  }
  const missing = [...fields].filter((k) => !part.includes(`| \`${k}\` |`));
  assert.deepEqual(missing, [], 'add a table row for each app field');
});

test('docs (AC31): README explains listed=false, the growing URL list and that pages are not legal advice', () => {
  const unlisted = section(readme, '`apps/<slug>.json`');
  assert.match(unlisted, /listed: false/);
  assert.match(unlisted, /noindex/);
  assert.match(unlisted, /sitemap\.xml/);
  const urls = section(readme, '`published-urls.txt`');
  assert.match(urls, /must only grow/);
  assert.match(urls, /never remove/);
  assert.match(readme, /not legal advice/i);
});

test('docs (AC32): RELEASE separates owner steps from studio steps', () => {
  const owner = section(release, 'Owner steps');
  const studio = section(release, 'Studio steps');
  assert.doesNotMatch(owner, /\[studio\]/, 'owner steps hold only [owner] items');
  assert.doesNotMatch(studio, /\[owner\]/, 'studio steps hold only [studio] items');
  for (const [what, re] of [
    ['domain on Cloudflare', /Cloudflare Registrar|nameservers/],
    ['auto-renew', /auto-renew/i],
    ['Pages project', /wrangler pages project create llvault/],
    ['llvault.com and www', /`llvault\.com`, then `www\.llvault\.com`/],
    ['Email Routing', /Email Routing/],
    ['verify the destination mailbox', /verify the\s+destination/],
    ['production deploy command', /npx wrangler pages deploy dist --project-name llvault --branch main/],
  ]) assert.match(owner, re, `owner steps must cover: ${what}`);
  for (const re of [/npm run build/, /npm test/, /dist\//, /pull request/]) assert.match(studio, re);
});

test('docs (AC32): RELEASE says to type the Privacy Policy URL and Support URL into App Store Connect by hand', () => {
  const asc = section(release, 'App Store Connect URLs');
  assert.match(asc, /by hand/);
  assert.match(asc, /Privacy Policy URL[^\n]*https:\/\/llvault\.com\/stickerpost\/privacy/);
  assert.match(asc, /Support URL[^\n]*https:\/\/llvault\.com\/stickerpost\/support/);
  for (const p of ['/stickerpost/privacy', '/stickerpost/support']) {
    assert.ok(read('published-urls.txt').split('\n').includes(p), `${p} documented and published`);
  }
});

test('docs (AC14): RELEASE has the owner pre-submission checklist recorded as "confirmed"', () => {
  const check = section(release, 'Before submitting an app to App Review');
  assert.match(check, /\[owner\]/);
  for (const re of [/appPrivacyAnswer/, /dataCollected/, /thirdParties/, /PrivacyInfo\.xcprivacy/, /`confirmed`/, /\| Sticker Post \|/]) {
    assert.match(check, re);
  }
});

test('docs: README and RELEASE name no seller and no address but the support one', () => {
  for (const [name, text] of [['README.md', readme], ['docs/RELEASE.md', release]]) {
    assert.ok(!text.includes(site.seller), `${name} must refer to the seller field, not the name`);
    const emails = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g) ?? [];
    assert.deepEqual([...new Set(emails)].filter((e) => e !== site.supportEmail), [], name);
  }
});

test('docs (AC901): README has Run, Test and Build headings with the real commands', () => {
  for (const [heading, cmd] of [['Run', 'npm run dev'], ['Test', 'npm test'], ['Build', 'npm run build']]) {
    const m = readme.match(new RegExp(`^#{2,3} ${heading}\\s*$`, 'm'));
    assert.ok(m, `README.md must have a "${heading}" heading`);
    const rest = readme.slice(m.index + m[0].length);
    const next = rest.search(/^#{2,3} /m);
    const body = next < 0 ? rest : rest.slice(0, next);
    assert.ok(body.includes(cmd), `"${heading}" section must show ${cmd}`);
  }
  assert.ok(JSON.parse(read('package.json')).scripts.dev, 'package.json must define the dev script');
});
