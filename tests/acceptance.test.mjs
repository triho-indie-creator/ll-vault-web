// Acceptance tests, one per criterion, tagged [ACn]. Black-box: they run the real
// CLI (scripts/build.mjs) against the committed data or a fixture project under
// os.tmpdir() and inspect the files it writes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import {
  repoRoot, SUPPORT, makeProject, siteFixture, appFixture, collectedApp, runCli, snapshotText, htmlFiles,
} from './helpers/fixture.mjs';

const committedSite = JSON.parse(readFileSync(path.join(repoRoot, 'site.json'), 'utf8'));
const committedApp = JSON.parse(readFileSync(path.join(repoRoot, 'apps/stickerpost.json'), 'utf8'));

/** Builds the committed repository into a temp dir. */
function buildCommitted() {
  const out = mkdtempSync(path.join(os.tmpdir(), 'llvault-acc-'));
  const dist = path.join(out, 'dist');
  const r = runCli(repoRoot, ['--out', dist]);
  return {
    r, dist,
    read: (rel) => readFileSync(path.join(dist, rel), 'utf8'),
    cleanup: () => rmSync(out, { recursive: true, force: true }),
  };
}

/** Builds a fixture project and asserts success. */
function buildFixture(opts) {
  const p = makeProject(opts);
  const r = runCli(p.root);
  assert.equal(r.status, 0, `fixture build failed:\n${r.stderr}`);
  return { ...p, r, read: (rel) => readFileSync(path.join(p.dist, rel), 'utf8') };
}

/** Builds a valid fixture, mutates it, rebuilds: must fail with dist/ untouched. */
function expectRejected(mutate, { project, mentions = [] } = {}) {
  const p = makeProject(project);
  try {
    const ok = runCli(p.root);
    assert.equal(ok.status, 0, ok.stderr);
    const before = snapshotText(p.dist);
    mutate(p);
    const r = runCli(p.root);
    assert.notEqual(r.status, 0, `expected a non-zero exit\n${r.stdout}${r.stderr}`);
    for (const m of mentions) assert.ok(r.stderr.includes(m), `stderr should mention ${JSON.stringify(m)}:\n${r.stderr}`);
    assert.deepEqual(snapshotText(p.dist), before, 'previous dist/ must be unchanged');
    assert.ok(!readdirSync(p.root).some((n) => n.startsWith('dist.tmp')), 'no partial output left next to dist/');
    return r.stderr;
  } finally {
    p.cleanup();
  }
}

const textOf = (h) => h.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&ldquo;|&rdquo;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');

function sectionById(page, id) {
  const m = page.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`));
  assert.ok(m, `section #${id} missing`);
  return m[0];
}

const hrefs = (page) => [...page.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

// ---------- R1 ----------

test('[AC1] the committed data builds with exit 0 and writes all eight files', () => {
  const b = buildCommitted();
  try {
    assert.equal(b.r.status, 0, b.r.stderr);
    for (const f of ['index.html', 'privacy/index.html', 'stickerpost/privacy/index.html', 'stickerpost/support/index.html',
      '404.html', 'sitemap.xml', 'robots.txt', '_headers']) {
      assert.ok(existsSync(path.join(b.dist, f)), `missing dist/${f}`);
      assert.ok(statSync(path.join(b.dist, f)).size > 0, `empty dist/${f}`);
    }
  } finally {
    b.cleanup();
  }
});

function walk(dir, filter) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(abs, filter));
    else if (filter(abs)) out.push(abs);
  }
  return out;
}

test('[AC2] no dependencies, only @playwright/test as devDependency, src/ and scripts/ import node: or relative only', () => {
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
  assert.ok(!pkg.dependencies || Object.keys(pkg.dependencies).length === 0, 'dependencies must be empty');
  assert.deepEqual(Object.keys(pkg.devDependencies ?? {}), ['@playwright/test']);
  for (const key of ['peerDependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies']) {
    const v = pkg[key];
    assert.ok(!v || (Array.isArray(v) ? v.length === 0 : Object.keys(v).length === 0), `${key} must be empty`);
  }
  const files = ['src', 'scripts'].flatMap((d) => walk(path.join(repoRoot, d), (f) => /\.(m?js|cjs|ts)$/.test(f)));
  assert.ok(files.length > 5, 'source files found');
  const patterns = [
    /\bimport\s+[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g,
    /\bexport\s+[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g,
    /\bimport\s*['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]/g,
    /\brequire\s*\(\s*['"]([^'"]+)['"]/g,
  ];
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!src.includes('@playwright/test'), `${path.relative(repoRoot, f)} mentions @playwright/test`);
    for (const re of patterns) {
      for (const m of src.matchAll(re)) {
        const spec = m[1];
        assert.ok(spec.startsWith('node:') || spec.startsWith('./') || spec.startsWith('../'),
          `${path.relative(repoRoot, f)} imports "${spec}"`);
      }
    }
  }
});

/** Builds every kind of page: committed data plus a fixture with listed, unlisted and Data Collected apps. */
function allBuilds() {
  const committed = buildCommitted();
  assert.equal(committed.r.status, 0, committed.r.stderr);
  const fixture = buildFixture({
    apps: {
      'puzzle-garden': appFixture(),
      'trail-notes': collectedApp({ listed: false }),
    },
  });
  return {
    sites: [
      { dist: committed.dist, origin: committedSite.baseUrl },
      { dist: fixture.dist, origin: 'https://example.com' },
    ],
    cleanup: () => { committed.cleanup(); fixture.cleanup(); },
  };
}

function isSameOrigin(url, origin) {
  if (url.startsWith('data:')) return true;
  if (url.startsWith('//')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return url === origin || url.startsWith(`${origin}/`);
  return true; // root-relative, relative or fragment
}

test('[AC3] no generated page has a script, an inline handler or a resource from another origin', () => {
  const b = allBuilds();
  try {
    let pages = 0;
    for (const { dist, origin } of b.sites) {
      for (const rel of htmlFiles(dist)) {
        pages += 1;
        const page = readFileSync(path.join(dist, rel), 'utf8');
        assert.doesNotMatch(page, /<script\b/i, `${rel} has <script>`);
        assert.doesNotMatch(page, /<[a-z][^>]*\son[a-z]+\s*=/i, `${rel} has an inline handler`);
        for (const m of page.matchAll(/\s(?:src|srcset|poster|data)\s*=\s*["']([^"']*)["']/gi)) {
          assert.ok(isSameOrigin(m[1].trim(), origin), `${rel} loads ${m[1]}`);
        }
        for (const m of page.matchAll(/<link\b[^>]*\bhref\s*=\s*["']([^"']*)["']/gi)) {
          assert.ok(isSameOrigin(m[1].trim(), origin), `${rel} links ${m[1]}`);
        }
        for (const m of page.matchAll(/url\(\s*['"]?([^'")]+)/gi)) {
          assert.ok(isSameOrigin(m[1].trim(), origin), `${rel} CSS loads ${m[1]}`);
        }
        assert.doesNotMatch(page, /@import/i, `${rel} has a CSS @import`);
        assert.doesNotMatch(page, /<(iframe|object|embed)\b/i, `${rel} embeds content`);
      }
    }
    assert.ok(pages >= 11, `expected every page to be checked, got ${pages}`);
  } finally {
    b.cleanup();
  }
});

test('[AC4] invalid data exits non-zero, names file and field, and leaves dist/ unchanged', () => {
  // malformed JSON
  expectRejected((p) => p.write('apps/puzzle-garden.json', '{"slug": "puzzle-garden",'), { mentions: ['apps/puzzle-garden.json'] });
  expectRejected((p) => p.write('site.json', '{"baseUrl": '), { mentions: ['site.json'] });
  // missing required fields, in an app file and in site.json
  for (const field of ['name', 'listed', 'lastUpdated', 'appPrivacyAnswer', 'retention']) {
    const app = appFixture();
    delete app[field];
    expectRejected((p) => p.write('apps/puzzle-garden.json', app), { mentions: ['apps/puzzle-garden.json', field] });
  }
  for (const field of ['seller', 'supportEmail', 'baseUrl']) {
    const site = siteFixture();
    delete site[field];
    expectRejected((p) => p.write('site.json', site), { mentions: ['site.json', field] });
  }
  // slug not lowercase [a-z0-9-]
  for (const bad of ['PuzzleGarden', 'puzzle_garden', 'puzzle garden']) {
    expectRejected((p) => {
      p.remove('apps/puzzle-garden.json');
      p.write(`apps/${bad}.json`, appFixture({ slug: bad }));
      p.write('published-urls.txt', '');
    }, { mentions: [`apps/${bad}.json`, 'slug'] });
  }
  // slug not matching the file name
  expectRejected((p) => p.write('apps/puzzle-garden.json', appFixture({ slug: 'garden' })), {
    mentions: ['apps/puzzle-garden.json', 'slug'],
  });
  // lastUpdated not YYYY-MM-DD
  for (const bad of ['2026-12-1', '12/08/2026', '2026-13-01', 'December 8, 2026', '']) {
    expectRejected((p) => p.write('apps/puzzle-garden.json', appFixture({ lastUpdated: bad })), {
      mentions: ['apps/puzzle-garden.json', 'lastUpdated'],
    });
  }
  // duplicate slug
  expectRejected((p) => p.write('apps/puzzle-garden-2.json', appFixture()), { mentions: ['slug', 'puzzle-garden'] });
});

test('[AC5] the seller name lives only in site.json and changing it changes every responsible-party page', () => {
  const seller = 'Mai Anh Nguyen';
  const b = buildFixture({
    site: siteFixture({ seller }),
    apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp({ listed: false }) },
    published: '',
  });
  try {
    const responsible = ['privacy/index.html', 'puzzle-garden/privacy/index.html', 'trail-notes/privacy/index.html'];
    for (const rel of responsible) {
      const page = b.read(rel);
      assert.ok(textOf(sectionById(page, 'responsible-party')).includes(seller), `${rel} names the seller`);
    }
    for (const rel of htmlFiles(b.dist)) {
      assert.ok(!b.read(rel).includes('Example Seller'), `${rel} still has the old seller`);
    }
  } finally {
    b.cleanup();
  }
  const name = committedSite.seller;
  assert.ok(typeof name === 'string' && name.length > 0);
  const tracked = spawnSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(tracked.status, 0, tracked.stderr);
  const files = tracked.stdout.split('\0').filter(Boolean).filter((f) => f !== 'site.json' && existsSync(path.join(repoRoot, f)));
  assert.ok(files.length > 10);
  for (const f of files) {
    const text = readFileSync(path.join(repoRoot, f), 'utf8');
    assert.ok(!text.includes(name), `${f} contains the seller name`);
  }
});

test('[AC6] every page has lang=en, UTF-8, viewport and a title; JSON text is HTML-escaped', () => {
  const b = allBuilds();
  try {
    for (const { dist } of b.sites) {
      for (const rel of htmlFiles(dist)) {
        const page = readFileSync(path.join(dist, rel), 'utf8');
        assert.match(page, /<html\s+lang="en"[\s>]/, `${rel} lang`);
        assert.match(page, /<meta\s+charset="utf-8"\s*\/?>/i, `${rel} charset`);
        assert.match(page, /<meta\s+name="viewport"\s+content="[^"]*width=device-width[^"]*"/, `${rel} viewport`);
        const title = page.match(/<title>([\s\S]*?)<\/title>/);
        assert.ok(title && title[1].trim().length > 0, `${rel} title`);
      }
    }
  } finally {
    b.cleanup();
  }
  const x = buildFixture({
    site: siteFixture({ seller: 'Seller <b>Bold</b> & "Co"', siteName: 'Studio <b>X</b>' }),
    apps: { 'puzzle-garden': appFixture({ name: 'Puzzle <b>Garden</b>', retention: 'Kept <b>here</b> <img src=x onerror=alert(1)>' }) },
  });
  try {
    for (const rel of htmlFiles(x.dist)) {
      const page = x.read(rel);
      assert.ok(!page.includes('<b>'), `${rel} has an unescaped <b>`);
      assert.ok(!page.includes('<img src=x'), `${rel} has an unescaped <img>`);
    }
    const privacy = x.read('puzzle-garden/privacy/index.html');
    assert.ok(privacy.includes('Puzzle &lt;b&gt;Garden&lt;/b&gt;'));
    assert.ok(privacy.includes('Seller &lt;b&gt;Bold&lt;/b&gt; &amp;'));
  } finally {
    x.cleanup();
  }
});

test('[AC7] dist/_headers is a single /* block with every required security header', () => {
  const b = buildCommitted();
  try {
    const text = b.read('_headers');
    const lines = text.split(/\r?\n/).filter((l) => l.trim() && !l.trim().startsWith('#'));
    const paths = lines.filter((l) => !/^\s/.test(l));
    assert.deepEqual(paths, ['/*'], 'exactly one /* block');
    const headers = Object.fromEntries(lines.filter((l) => /^\s/.test(l)).map((l) => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()];
    }));
    assert.equal(headers['x-content-type-options'], 'nosniff');
    assert.match(headers['strict-transport-security'], /max-age=\d+/);
    assert.match(headers['strict-transport-security'], /\bpreload\b/);
    assert.equal(headers['x-frame-options'], 'DENY');
    assert.equal(headers['referrer-policy'], 'no-referrer');
    for (const f of ['camera', 'microphone', 'geolocation']) assert.match(headers['permissions-policy'], new RegExp(`\\b${f}=\\(\\)`));
    const csp = headers['content-security-policy'].split(';').map((d) => d.trim()).filter(Boolean);
    assert.deepEqual(csp, ["default-src 'none'", "style-src 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'",
      "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'"]);
  } finally {
    b.cleanup();
  }
});

// ---------- R2 ----------

test('[AC10] a contradictory or unknown appPrivacyAnswer stops the build naming the file', () => {
  expectRejected((p) => p.write('apps/puzzle-garden.json', appFixture({ dataCollected: collectedApp().dataCollected })), {
    mentions: ['apps/puzzle-garden.json'],
  });
  expectRejected((p) => p.write('apps/puzzle-garden.json', appFixture({ appPrivacyAnswer: 'Data Collected', dataCollected: [] })), {
    mentions: ['apps/puzzle-garden.json'],
  });
  for (const bad of ['data not collected', 'Data Linked to You', 'None', '', 'Data Not Collected ']) {
    expectRejected((p) => p.write('apps/puzzle-garden.json', appFixture({ appPrivacyAnswer: bad })), {
      mentions: ['apps/puzzle-garden.json', 'appPrivacyAnswer'],
    });
  }
  // the consistent "Data Collected" case still builds
  const ok = buildFixture({ apps: { 'puzzle-garden': collectedApp({ slug: 'puzzle-garden' }) } });
  ok.cleanup();
});

test('[AC11] /stickerpost/privacy has every required section with the committed data', () => {
  const b = buildCommitted();
  try {
    const page = b.read('stickerpost/privacy/index.html');
    assert.match(textOf(page), /Sticker Post Privacy Policy/);
    assert.match(textOf(sectionById(page, 'data-collected')), /Sticker Post does not collect any data/);
    const third = textOf(sectionById(page, 'third-parties'));
    assert.match(third, /Apple StoreKit/);
    assert.match(third, /non-consumable in-app purchase/);
    assert.match(third, /Apple processes the payment/);
    const retention = textOf(sectionById(page, 'retention'));
    assert.match(retention, /progress is stored on your device/i);
    assert.match(retention, /Deleting Sticker Post from your device deletes/);
    const choices = sectionById(page, 'your-choices');
    assert.match(textOf(choices), /withdraw consent/i);
    assert.match(textOf(choices), /delete/i);
    assert.ok(hrefs(choices).some((h) => /^\/stickerpost\/support\/?$/.test(h)), 'link to the support page');
    assert.ok(hrefs(choices).some((h) => h.startsWith(`mailto:${SUPPORT}`)), 'mailto link');
    const responsible = textOf(sectionById(page, 'responsible-party'));
    assert.ok(responsible.includes(committedSite.seller));
    assert.match(responsible, /Vietnam/);
    assert.ok(responsible.includes(SUPPORT));
    assert.match(textOf(sectionById(page, 'children')), /children/i);
    const updated = page.match(/Last updated\s*<time datetime="([^"]+)">/);
    assert.ok(updated, 'Last updated date');
    assert.equal(updated[1], committedApp.lastUpdated);
  } finally {
    b.cleanup();
  }
});

test('[AC12] a "Data Collected" app lists every entry with category, purpose, identity link and tracking', () => {
  const entries = [
    { category: 'Crash Data', purpose: 'App functionality', linkedToIdentity: false, usedForTracking: false },
    { category: 'Email Address', purpose: 'Account sync across devices', linkedToIdentity: true, usedForTracking: false },
    { category: 'Device ID', purpose: 'Third-party advertising', linkedToIdentity: false, usedForTracking: true },
  ];
  const b = buildFixture({ apps: { 'trail-notes': collectedApp({ dataCollected: entries }) }, published: '' });
  try {
    const section = sectionById(b.read('trail-notes/privacy/index.html'), 'data-collected');
    const rows = [...section.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => textOf(c[1]).trim()));
    const header = rows[0].join(' | ');
    assert.match(header, /Data type|Category/i);
    assert.match(header, /Purpose/i);
    assert.match(header, /Linked/i);
    assert.match(header, /tracking/i);
    assert.deepEqual(rows.slice(1), entries.map((e) => [e.category, e.purpose, e.linkedToIdentity ? 'Yes' : 'No', e.usedForTracking ? 'Yes' : 'No']));
    assert.doesNotMatch(textOf(section), /does not collect any data/);
  } finally {
    b.cleanup();
  }
});

test('[AC13] privacy pages have no change history; the only date shown is Last updated', () => {
  const b = allBuilds();
  try {
    const months = /(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}/g;
    for (const { dist } of b.sites) {
      const privacyPages = htmlFiles(dist).filter((f) => /(^|\/)privacy\/index\.html$/.test(f));
      assert.ok(privacyPages.length >= 2);
      for (const rel of privacyPages) {
        const page = readFileSync(path.join(dist, rel), 'utf8');
        const text = textOf(page);
        assert.doesNotMatch(text, /change history|changelog|change log|revision|version history|previous versions?|earlier versions?/i, rel);
        const shown = text.match(months) ?? [];
        assert.equal(shown.length, 1, `${rel} shows ${shown.length} dates`);
        assert.equal((text.match(/\b\d{4}-\d{2}-\d{2}\b/g) ?? []).length, 0, `${rel} shows an ISO date as text`);
        assert.equal((page.match(/<time\b/g) ?? []).length, 1, `${rel} has one <time>`);
        assert.match(text, new RegExp(`Last updated ${shown[0]}`));
      }
    }
  } finally {
    b.cleanup();
  }
});

// ---------- R3 ----------

test('[AC16] the support page has the mailto link and reply time from site.json', () => {
  const b = buildCommitted();
  try {
    const page = b.read('stickerpost/support/index.html');
    assert.ok(hrefs(page).some((h) => h === `mailto:${SUPPORT}` || h.startsWith(`mailto:${SUPPORT}?`)));
    assert.match(textOf(page), /within 5 business days/);
  } finally {
    b.cleanup();
  }
  const other = ['care', 'example.net'].join('@');
  const f = buildFixture({ site: siteFixture({ supportEmail: other, responseTime: '5 business days' }) });
  try {
    const page = f.read('puzzle-garden/support/index.html');
    assert.ok(hrefs(page).some((h) => h.startsWith(`mailto:${other}`)));
    assert.ok(!page.includes(SUPPORT));
    assert.match(textOf(sectionById(page, 'contact')), /within 5 business days/);
    assert.doesNotMatch(textOf(sectionById(page, 'contact')), /2 business days/);
  } finally {
    f.cleanup();
  }
});

test('[AC17] the support page explains deletion and consent withdrawal by email with the three deadlines', () => {
  const b = buildCommitted();
  try {
    const page = b.read('stickerpost/support/index.html');
    const req = sectionById(page, 'request');
    const t = textOf(req);
    assert.match(t, /delet/i);
    assert.match(t, /withdraw/i);
    assert.match(t, /consent/i);
    assert.ok(hrefs(req).some((h) => h.startsWith(`mailto:${SUPPORT}`)), 'by email');
    assert.match(t, /(acknowledg|confirm we received)[^.]*2 business days/i);
    assert.match(t, /delet[^.]*20 days|20 days[^.]*delet/i);
    assert.match(t, /withdraw[^.]*15 days|15 days[^.]*withdraw/i);
  } finally {
    b.cleanup();
  }
  const f = buildFixture({ site: siteFixture({ deletionAckTime: '3 business days', deletionCompleteTime: '30 days', consentWithdrawalTime: '10 days' }) });
  try {
    const t = textOf(sectionById(f.read('puzzle-garden/support/index.html'), 'request'));
    for (const v of ['3 business days', '30 days', '10 days']) assert.ok(t.includes(v), v);
    assert.ok(!t.includes('20 days') && !t.includes('15 days'));
  } finally {
    f.cleanup();
  }
});

test('[AC18] the on-device sentence appears for "Data Not Collected" only', () => {
  const b = buildFixture({
    apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp() },
    published: '',
  });
  try {
    const local = textOf(b.read('puzzle-garden/support/index.html'));
    assert.match(local, /keeps all of its data on your device/);
    assert.match(local, /Deleting the app deletes all of its data/);
    const collected = textOf(b.read('trail-notes/support/index.html'));
    assert.doesNotMatch(collected, /on your device/);
    assert.doesNotMatch(collected, /Deleting the app deletes/);
  } finally {
    b.cleanup();
  }
});

// ---------- R4 ----------

const listedAndUnlisted = () => buildFixture({
  apps: {
    'puzzle-garden': appFixture(),
    'harbor-lights': appFixture({ slug: 'harbor-lights', name: 'Harbor Lights', listed: false }),
  },
});

test('[AC20] the home page lists the listed app with its links, hides the unlisted one, and has no about, blog or news', () => {
  const b = listedAndUnlisted();
  try {
    const home = b.read('index.html');
    assert.ok(textOf(home).includes('Puzzle Garden'));
    const links = hrefs(home);
    assert.ok(links.includes('/puzzle-garden/privacy/'));
    assert.ok(links.includes('/puzzle-garden/support/'));
    assert.ok(!home.includes('Harbor Lights') && !home.includes('harbor-lights'), 'unlisted app mentioned');
    assert.ok(!links.some((h) => /\/(about|blog|news)\b/i.test(h)));
    const headings = [...home.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/g)].map((m) => textOf(m[1]));
    assert.ok(!headings.some((h) => /\b(about|blog|news)\b/i.test(h)), headings.join(' / '));
    assert.doesNotMatch(home, /id="(about|blog|news)"/i);
  } finally {
    b.cleanup();
  }
});

const NOINDEX = /<meta\s+name="robots"\s+content="noindex"\s*\/?>/;

test('[AC21] only the unlisted app pages carry the noindex meta', () => {
  const b = listedAndUnlisted();
  try {
    for (const rel of ['harbor-lights/privacy/index.html', 'harbor-lights/support/index.html']) assert.match(b.read(rel), NOINDEX, rel);
    for (const rel of ['puzzle-garden/privacy/index.html', 'puzzle-garden/support/index.html', 'index.html', 'privacy/index.html']) {
      assert.doesNotMatch(b.read(rel), /name="robots"/, rel);
    }
  } finally {
    b.cleanup();
  }
});

/** Minimal well-formedness check: balanced tags, one root. */
function assertWellFormedXml(xml) {
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  const body = xml.replace(/^<\?xml[^>]*\?>/, '').trim();
  assert.doesNotMatch(body.replace(/<[^>]+>/g, ''), /[<>]|&(?!amp;|lt;|gt;|quot;|apos;)/, 'stray markup or entity');
  const stack = [];
  let roots = 0;
  for (const m of body.matchAll(/<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g)) {
    if (m[1]) assert.equal(stack.pop(), m[2], `unbalanced </${m[2]}>`);
    else if (!m[3]) { if (stack.length === 0) roots += 1; stack.push(m[2]); }
  }
  assert.deepEqual(stack, []);
  assert.equal(roots, 1);
}

test('[AC22] sitemap.xml is valid XML with absolute https URLs of public pages only', () => {
  const b = buildFixture({
    site: siteFixture({ baseUrl: 'https://studio.example.org' }),
    apps: {
      'puzzle-garden': appFixture(),
      'harbor-lights': appFixture({ slug: 'harbor-lights', name: 'Harbor Lights', listed: false }),
    },
  });
  try {
    const xml = b.read('sitemap.xml');
    assertWellFormedXml(xml);
    assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
    const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    assert.deepEqual([...locs].sort(), [
      'https://studio.example.org/',
      'https://studio.example.org/privacy/',
      'https://studio.example.org/puzzle-garden/privacy/',
      'https://studio.example.org/puzzle-garden/support/',
    ].sort());
    assert.ok(!xml.includes('harbor-lights'));
    assert.ok(!xml.includes('404'));
  } finally {
    b.cleanup();
  }
  const c = buildCommitted();
  try {
    const locs = [...c.read('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    for (const l of locs) assert.ok(l.startsWith(`${committedSite.baseUrl}/`) && l.startsWith('https://'), l);
    // In the sitemap only while the owner has Sticker Post listed (released).
    const { listed } = JSON.parse(readFileSync(path.join(repoRoot, 'apps/stickerpost.json'), 'utf8'));
    assert.equal(locs.includes(`${committedSite.baseUrl}/stickerpost/privacy/`), listed);
  } finally {
    c.cleanup();
  }
});

test('[AC23] robots.txt blocks no public path and references the sitemap', () => {
  const b = listedAndUnlisted();
  try {
    const robots = b.read('robots.txt');
    const disallows = robots.split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim())
      .filter((l) => /^disallow\s*:/i.test(l)).map((l) => l.replace(/^disallow\s*:/i, '').trim()).filter(Boolean);
    const toRegex = (rule) => new RegExp(`^${rule.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);
    for (const p of ['/privacy', '/privacy/', '/puzzle-garden/', '/puzzle-garden/privacy/', '/harbor-lights/support/', '/']) {
      for (const rule of disallows) assert.ok(!toRegex(rule).test(p), `Disallow: ${rule} blocks ${p}`);
    }
    assert.match(robots, /^Sitemap:\s*https:\/\/example\.com\/sitemap\.xml\s*$/m);
  } finally {
    b.cleanup();
  }
});

test('[AC24] the site privacy page states cookies, analytics, hosting, responsible party, changes, Last updated and app links', () => {
  const b = listedAndUnlisted();
  try {
    const page = b.read('privacy/index.html');
    const t = textOf(page);
    assert.match(t, /no cookies/i);
    assert.match(t, /no analytics/i);
    assert.match(t, /tracking/i);
    assert.match(t, /Cloudflare/);
    assert.match(t, /access logs/i);
    const resp = textOf(sectionById(page, 'responsible-party'));
    assert.ok(resp.includes('Example Seller'));
    assert.match(resp, /Vietnam/);
    assert.ok(resp.includes(SUPPORT));
    assert.match(textOf(sectionById(page, 'changes')), /update this page/i);
    assert.match(page, /Last updated\s*<time datetime="2026-11-30">/);
    assert.ok(hrefs(page).includes('/puzzle-garden/privacy/'));
    assert.ok(!hrefs(page).some((h) => h.includes('harbor-lights')));
  } finally {
    b.cleanup();
  }
});

test('[AC25] 404.html is at the root, links home and has no meta refresh', () => {
  const b = buildCommitted();
  try {
    assert.ok(existsSync(path.join(b.dist, '404.html')));
    assert.ok(!existsSync(path.join(b.dist, '404/index.html')));
    const page = b.read('404.html');
    assert.ok(hrefs(page).includes('/'), 'link to the home page');
    assert.doesNotMatch(page, /http-equiv\s*=\s*["']?refresh/i);
    assert.match(textOf(page), /not found/i);
  } finally {
    b.cleanup();
  }
});

// ---------- R5 ----------

test('[AC27] published-urls.txt lists the Sticker Post URLs; comments and blanks are skipped; bad lines fail with the line number', () => {
  const lines = readFileSync(path.join(repoRoot, 'published-urls.txt'), 'utf8').split(/\r?\n/).map((l) => l.trim());
  const tracked = spawnSync('git', ['ls-files', '--error-unmatch', 'published-urls.txt'], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(tracked.status, 0, 'published-urls.txt is committed');
  const urls = lines.filter((l) => l && !l.startsWith('#')).map((l) => l.replace(/\/$/, ''));
  assert.ok(urls.includes('/stickerpost/privacy'));
  assert.ok(urls.includes('/stickerpost/support'));

  const ok = buildFixture({ published: '# URLs given to Apple\n\n/puzzle-garden/privacy\n   \n# support\n/puzzle-garden/support/\n' });
  ok.cleanup();

  const stderr = expectRejected((p) => p.write('published-urls.txt', '# given to Apple\n/puzzle-garden/privacy\n\npuzzle-garden/support\n'), {
    mentions: ['published-urls.txt'],
  });
  assert.match(stderr, /\b4\b/, 'names line 4');
  assert.match(stderr, /puzzle-garden\/support/);
});

test('[AC28] a published URL that is no longer generated stops the build, printed, with dist/ unchanged', () => {
  expectRejected((p) => p.remove('apps/puzzle-garden.json'), { mentions: ['/puzzle-garden/privacy', '/puzzle-garden/support'] });
  const stderr = expectRejected((p) => {
    p.remove('apps/puzzle-garden.json');
    p.write('apps/garden-puzzles.json', appFixture({ slug: 'garden-puzzles' }));
  }, { mentions: ['/puzzle-garden/privacy'] });
  assert.ok(!stderr.includes('/garden-puzzles/'), 'only the missing URLs are reported');
});

test('[AC29] every page other than home and 404 is written as <path>/index.html', () => {
  const b = buildCommitted();
  try {
    const html = htmlFiles(b.dist);
    assert.ok(html.length >= 5);
    for (const rel of html) {
      if (rel === 'index.html' || rel === '404.html') continue;
      assert.ok(rel.endsWith('/index.html'), `${rel} is not a directory index`);
    }
    for (const rel of ['stickerpost/privacy.html', 'stickerpost/support.html', 'privacy.html']) {
      assert.ok(!existsSync(path.join(b.dist, rel)), `${rel} must not exist`);
    }
    assert.ok(existsSync(path.join(b.dist, 'stickerpost/privacy/index.html')));
    assert.ok(existsSync(path.join(b.dist, 'stickerpost/support/index.html')));
  } finally {
    b.cleanup();
  }
});
