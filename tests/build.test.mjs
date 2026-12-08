// Core build: validation errors, URL contract, atomic output, layout, sitemap,
// robots and headers. Every fixture is a fresh project under os.tmpdir().
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, renameSync as renameSyncReal,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build, swapIntoPlace, BuildFailure } from '../src/build.mjs';
import { html, raw, escapeHtml } from '../src/render/html.mjs';
import { isIsoDate } from '../src/data/validate.mjs';
import { parsePublishedUrls } from '../src/data/published-urls.mjs';
import {
  repoRoot, HEADERS, makeProject, siteFixture, appFixture, collectedApp, runCli, snapshotText, htmlFiles,
} from './helpers/fixture.mjs';

const readOut = (dist, rel) => readFileSync(path.join(dist, rel), 'utf8');

/** Builds a valid project, then applies `mutate`, runs the CLI and checks the failure. */
function expectFailure(mutate, { includes = [], project } = {}) {
  const p = makeProject(project);
  try {
    const first = runCli(p.root);
    assert.equal(first.status, 0, first.stderr);
    const before = snapshotText(p.dist);
    assert.ok(Object.keys(before).length > 0);
    mutate(p);
    const r = runCli(p.root);
    assert.equal(r.status, 1, `expected exit 1\n${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /^Build failed:/);
    assert.match(r.stderr, /dist\/ was left unchanged\./);
    for (const s of includes) assert.ok(r.stderr.includes(s), `stderr should include ${JSON.stringify(s)}:\n${r.stderr}`);
    assert.deepEqual(snapshotText(p.dist), before, 'dist/ must be byte-identical after a failed build');
    assert.deepEqual(readdirSync(p.root).filter((n) => n.startsWith('dist.tmp-')), [], 'no temp dir left behind');
    return r.stderr;
  } finally {
    p.cleanup();
  }
}

// ---------- AC1 / AC29: output layout ----------

test('build (AC1): committed data builds every expected file into a temp out dir', () => {
  const out = mkdtempSync(path.join(os.tmpdir(), 'llvault-real-'));
  try {
    const r = runCli(repoRoot, ['--out', path.join(out, 'dist')]);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^Built .*dist\/ for https:\/\/llvault\.com: 5 pages, sitemap\.xml, robots\.txt, _headers\.$/m);
    assert.match(r.stdout, /^Published URLs: 2 of 2 generated\.$/m);
    const dist = path.join(out, 'dist');
    for (const f of ['index.html', 'privacy/index.html', 'stickerpost/privacy/index.html', 'stickerpost/support/index.html',
      '404.html', 'sitemap.xml', 'robots.txt', '_headers']) {
      assert.ok(existsSync(path.join(dist, f)), `missing ${f}`);
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('build (AC29): pages are written as <path>/index.html; home and 404 at the root; no <path>.html', () => {
  const out = mkdtempSync(path.join(os.tmpdir(), 'llvault-real-'));
  try {
    const result = build({ root: repoRoot, outDir: path.join(out, 'dist') });
    const files = result.files.filter((f) => f.endsWith('.html'));
    for (const f of files) {
      if (f === 'index.html' || f === '404.html') continue;
      assert.match(f, /\/index\.html$/, `${f} must be a directory index`);
    }
    assert.ok(!existsSync(path.join(out, 'dist/stickerpost/privacy.html')));
    assert.ok(!existsSync(path.join(out, 'dist/stickerpost/support.html')));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

// ---------- AC7: headers ----------

test('build (AC7): dist/_headers is site/_headers byte for byte, a single /* block with every security header', () => {
  const out = mkdtempSync(path.join(os.tmpdir(), 'llvault-real-'));
  try {
    build({ root: repoRoot, outDir: path.join(out, 'dist') });
    const text = readFileSync(path.join(out, 'dist/_headers'), 'utf8');
    assert.equal(text, HEADERS);
    const blocks = text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#') && !/^\s/.test(l));
    assert.deepEqual(blocks, ['/*']);
    assert.match(text, /^\s+X-Content-Type-Options: nosniff$/m);
    assert.match(text, /^\s+Strict-Transport-Security: .*\bpreload\b/m);
    assert.match(text, /^\s+X-Frame-Options: DENY$/m);
    assert.match(text, /^\s+Referrer-Policy: no-referrer$/m);
    assert.match(text, /^\s+Permissions-Policy: .*camera=\(\).*microphone=\(\).*geolocation=\(\)/m);
    assert.ok(text.includes("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

// ---------- AC4: invalid data ----------

test('validate (AC4): malformed JSON in an app file names the file', () => {
  expectFailure((p) => p.write('apps/puzzle-garden.json', '{ "slug": "puzzle-garden", '), {
    includes: ['apps/puzzle-garden.json: (json): is not valid JSON'],
  });
});

test('validate (AC4): malformed JSON in site.json names the file', () => {
  expectFailure((p) => p.write('site.json', '{ baseUrl: nope }'), { includes: ['site.json: (json): is not valid JSON'] });
});

test('validate (AC4): a missing required field names file and field', () => {
  const app = appFixture();
  delete app.name;
  expectFailure((p) => p.write('apps/puzzle-garden.json', app), { includes: ['apps/puzzle-garden.json: name: is required'] });
});

test('validate (AC4): a missing site.json field names file and field', () => {
  const site = siteFixture();
  delete site.privacyLastUpdated;
  expectFailure((p) => p.write('site.json', site), { includes: ['site.json: privacyLastUpdated: is required'] });
});

test('validate (AC4): a slug that is not lowercase [a-z0-9-] is rejected', () => {
  expectFailure((p) => {
    p.remove('apps/puzzle-garden.json');
    p.write('apps/Puzzle_Garden.json', appFixture({ slug: 'Puzzle_Garden' }));
    p.write('published-urls.txt', '');
  }, { includes: ['apps/Puzzle_Garden.json: slug: must use only lowercase letters, digits and "-"'] });
});

test('validate (AC4): a slug that does not match the file name is rejected', () => {
  expectFailure((p) => p.write('apps/puzzle-garden.json', appFixture({ slug: 'puzzle-garden-2' })), {
    includes: ['apps/puzzle-garden.json: slug: is "puzzle-garden-2" but the file is named "puzzle-garden.json"'],
  });
});

test('validate (AC4): lastUpdated must be a real YYYY-MM-DD date', () => {
  expectFailure((p) => p.write('apps/puzzle-garden.json', appFixture({ lastUpdated: '08/12/2026' })), {
    includes: ['apps/puzzle-garden.json: lastUpdated: must be a real date written as YYYY-MM-DD'],
  });
  expectFailure((p) => p.write('apps/puzzle-garden.json', appFixture({ lastUpdated: '2026-02-30' })), {
    includes: ['apps/puzzle-garden.json: lastUpdated:'],
  });
});

test('validate (AC4): a duplicate slug names both the file and the field', () => {
  expectFailure((p) => p.write('apps/puzzle-garden-copy.json', appFixture()), {
    includes: ['apps/puzzle-garden.json: slug: "puzzle-garden" is a duplicate: apps/puzzle-garden-copy.json already uses it.'],
  });
});

test('validate (AC4): every error is reported, one line each', () => {
  const stderr = expectFailure((p) => {
    p.write('apps/puzzle-garden.json', appFixture({ listed: 'yes', lastUpdated: 'soon' }));
  });
  assert.ok(stderr.includes('apps/puzzle-garden.json: listed: must be true or false'));
  assert.ok(stderr.includes('apps/puzzle-garden.json: lastUpdated:'));
});

test('validate: isIsoDate accepts real dates only', () => {
  assert.equal(isIsoDate('2024-02-29'), true);
  assert.equal(isIsoDate('2026-02-29'), false);
  assert.equal(isIsoDate('2026-13-01'), false);
  assert.equal(isIsoDate('2026-1-01'), false);
  assert.equal(isIsoDate(20261208), false);
});

// ---------- AC10: answer vs list ----------

test('validate (AC10): "Data Not Collected" with a non-empty dataCollected stops the build', () => {
  expectFailure((p) => p.write('apps/puzzle-garden.json', appFixture({ dataCollected: collectedApp().dataCollected.slice(0, 1) })), {
    includes: ['apps/puzzle-garden.json: appPrivacyAnswer: is "Data Not Collected" but dataCollected has 1 entry.'],
  });
});

test('validate (AC10): "Data Collected" with an empty dataCollected stops the build', () => {
  expectFailure((p) => p.write('apps/puzzle-garden.json', appFixture({ appPrivacyAnswer: 'Data Collected' })), {
    includes: ['apps/puzzle-garden.json: appPrivacyAnswer: is "Data Collected" but dataCollected is empty.'],
  });
});

test('validate (AC10): any other appPrivacyAnswer is rejected', () => {
  for (const answer of ['Data not collected', 'Unknown', '', null]) {
    expectFailure((p) => p.write('apps/puzzle-garden.json', appFixture({ appPrivacyAnswer: answer })), {
      includes: ['apps/puzzle-garden.json: appPrivacyAnswer: must be "Data Not Collected" or "Data Collected"'],
    });
  }
});

test('validate (AC10): a consistent "Data Collected" app builds', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp() } });
  try {
    const r = runCli(p.root);
    assert.equal(r.status, 0, r.stderr);
  } finally {
    p.cleanup();
  }
});

// ---------- AC6: page shell and escaping ----------

test('layout (AC6): every page has lang=en, UTF-8, viewport and a non-empty title', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp({ listed: false }) } });
  try {
    assert.equal(runCli(p.root).status, 0);
    const pages = htmlFiles(p.dist);
    assert.equal(pages.length, 7);
    for (const f of pages) {
      const text = readOut(p.dist, f);
      assert.match(text, /^<!doctype html>\n<html lang="en">/, f);
      assert.match(text, /<meta charset="utf-8">/i, f);
      assert.match(text, /<meta name="viewport" content="width=device-width, initial-scale=1">/, f);
      assert.doesNotMatch(text, /maximum-scale|user-scalable/, f);
      const title = /<title>([^<]*)<\/title>/.exec(text);
      assert.ok(title && title[1].trim().length > 0, `${f} needs a non-empty <title>`);
      assert.doesNotMatch(text, /<script\b/i, f);
      assert.doesNotMatch(text, /<[a-z][^<>]*\son[a-z]+\s*=/i, f);
    }
  } finally {
    p.cleanup();
  }
});

test('layout (AC6): user text from the JSON files is HTML-escaped', () => {
  const p = makeProject({
    site: siteFixture({ seller: 'Example <i>Seller</i> & Co' }),
    apps: { 'puzzle-garden': appFixture({ name: 'Puzzle <b>Garden</b> "Deluxe"', retention: '<img src=x>' }) },
  });
  try {
    assert.equal(runCli(p.root).status, 0);
    for (const f of htmlFiles(p.dist)) {
      const text = readOut(p.dist, f);
      assert.doesNotMatch(text, /<b>Garden<\/b>/, f);
      assert.doesNotMatch(text, /<i>Seller<\/i>/, f);
      assert.doesNotMatch(text, /<img\b/, f);
    }
    const privacy = readOut(p.dist, 'puzzle-garden/privacy/index.html');
    assert.ok(privacy.includes('Puzzle &lt;b&gt;Garden&lt;/b&gt; &quot;Deluxe&quot; Privacy Policy'));
    assert.ok(privacy.includes('Example &lt;i&gt;Seller&lt;/i&gt; &amp; Co'));
    assert.ok(privacy.includes('&lt;img src=x&gt;'));
  } finally {
    p.cleanup();
  }
});

test('html: escapes every interpolation, keeps raw() and nested html``, joins arrays', () => {
  assert.equal(escapeHtml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  assert.equal(String(html`<p title="${'"x"'}">${'<b>'}</p>`), '<p title="&quot;x&quot;">&lt;b&gt;</p>');
  assert.equal(String(html`<ul>${['<1>', html`<li>${'&'}</li>`]}</ul>`), '<ul>&lt;1&gt;<li>&amp;</li></ul>');
  assert.equal(String(html`${raw('<hr>')}${null}${undefined}${false}${0}`), '<hr>0');
});

test('layout (AC21 groundwork): unlisted app pages carry noindex, listed ones do not', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp({ listed: false }) } });
  try {
    const r = runCli(p.root);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /Note: apps\/trail-notes\.json has listed=false/);
    const noindex = '<meta name="robots" content="noindex">';
    assert.ok(readOut(p.dist, 'trail-notes/privacy/index.html').includes(noindex));
    assert.ok(readOut(p.dist, 'trail-notes/support/index.html').includes(noindex));
    for (const f of ['index.html', 'privacy/index.html', 'puzzle-garden/privacy/index.html', 'puzzle-garden/support/index.html']) {
      assert.ok(!readOut(p.dist, f).includes(noindex), f);
    }
  } finally {
    p.cleanup();
  }
});

// ---------- AC22 / AC23: sitemap and robots ----------

/** Minimal well-formedness check: balanced tags, escaped ampersands, one root. */
function assertWellFormedXml(text) {
  assert.match(text, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n/);
  const body = text.replace(/^<\?xml[^>]*\?>/, '');
  assert.doesNotMatch(body, /&(?!(amp|lt|gt|quot|apos|#\d+);)/);
  const stack = [];
  for (const m of body.matchAll(/<(\/?)([A-Za-z][\w:.-]*)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) assert.equal(stack.pop(), m[2], `unbalanced </${m[2]}>`);
    else stack.push(m[2]);
  }
  assert.deepEqual(stack, []);
  assert.equal(body.replace(/<[^>]+>[\s\S]*<\/[^>]+>/, '').trim(), '');
}

test('sitemap (AC22): valid XML with absolute https URLs of public pages only', () => {
  const p = makeProject({
    site: siteFixture({ baseUrl: 'https://example.com' }),
    apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp({ listed: false }) },
  });
  try {
    assert.equal(runCli(p.root).status, 0);
    const xml = readOut(p.dist, 'sitemap.xml');
    assertWellFormedXml(xml);
    assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
    const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    assert.deepEqual(locs, [
      'https://example.com/',
      'https://example.com/privacy/',
      'https://example.com/puzzle-garden/privacy/',
      'https://example.com/puzzle-garden/support/',
    ]);
    assert.doesNotMatch(xml, /trail-notes/);
    assert.doesNotMatch(xml, /404/);
  } finally {
    p.cleanup();
  }
});

test('robots (AC23): no Disallow matching /privacy or app paths; references the sitemap', () => {
  const p = makeProject();
  try {
    assert.equal(runCli(p.root).status, 0);
    const txt = readOut(p.dist, 'robots.txt');
    for (const line of txt.split('\n')) {
      const m = /^\s*Disallow:\s*(\S*)/i.exec(line);
      if (!m || m[1] === '') continue;
      for (const target of ['/privacy', '/privacy/', '/puzzle-garden/', '/puzzle-garden/privacy/']) {
        assert.ok(!target.startsWith(m[1]), `Disallow ${m[1]} blocks ${target}`);
      }
    }
    assert.match(txt, /^Sitemap: https:\/\/example\.com\/sitemap\.xml$/m);
  } finally {
    p.cleanup();
  }
});

// ---------- AC27 / AC28: published URL contract ----------

test('published-urls (AC27): the committed file lists both Sticker Post URLs', () => {
  const { urls, errors } = parsePublishedUrls(readFileSync(path.join(repoRoot, 'published-urls.txt'), 'utf8'));
  assert.deepEqual(errors, []);
  const paths = urls.map((u) => u.path);
  assert.ok(paths.includes('/stickerpost/privacy'));
  assert.ok(paths.includes('/stickerpost/support'));
});

test('published-urls (AC27): blank and # lines are ignored; trailing slashes are normalised', () => {
  const { urls, errors } = parsePublishedUrls('# comment\n\n   \n/a/privacy/\r\n  # indented comment\n/a/support\n');
  assert.deepEqual(errors, []);
  assert.deepEqual(urls, [{ path: '/a/privacy', line: 4 }, { path: '/a/support', line: 6 }]);
});

test('published-urls (AC27): a line that does not start with / stops the build naming the line number', () => {
  expectFailure((p) => p.write('published-urls.txt', '# given to Apple\n/puzzle-garden/privacy\n\nhttps://example.com/puzzle-garden/support\n'), {
    includes: ['published-urls.txt:4: "https://example.com/puzzle-garden/support" must start with "/".'],
  });
});

test('published-urls (AC28): a removed app file stops the build, printing the missing URLs', () => {
  expectFailure((p) => p.remove('apps/puzzle-garden.json'), {
    includes: [
      'published-urls.txt: /puzzle-garden/privacy is no longer generated.',
      'published-urls.txt: /puzzle-garden/support is no longer generated.',
    ],
  });
});

test('published-urls (AC28): a renamed slug stops the build, printing the missing URL', () => {
  expectFailure((p) => {
    p.remove('apps/puzzle-garden.json');
    p.write('apps/garden-puzzles.json', appFixture({ slug: 'garden-puzzles' }));
  }, { includes: ['published-urls.txt: /puzzle-garden/privacy is no longer generated.'] });
});

test('published-urls (AC28): build() throws a BuildFailure with url set and never creates outDir', () => {
  const p = makeProject({ published: '/puzzle-garden/privacy\n/old-app/support\n' });
  try {
    assert.throws(() => build({ root: p.root, outDir: p.dist }), (err) => {
      assert.ok(err instanceof BuildFailure);
      assert.deepEqual(err.errors.map((e) => [e.file, e.url]), [['published-urls.txt', '/old-app/support']]);
      return true;
    });
    assert.ok(!existsSync(p.dist));
  } finally {
    p.cleanup();
  }
});

// ---------- atomic output ----------

test('atomic: a successful build replaces stale files in dist/', () => {
  const p = makeProject();
  try {
    mkdirSync(p.dist, { recursive: true });
    writeFileSync(path.join(p.dist, 'stale.html'), 'old');
    assert.equal(runCli(p.root).status, 0);
    assert.ok(!existsSync(path.join(p.dist, 'stale.html')));
    assert.ok(existsSync(path.join(p.dist, 'index.html')));
    assert.deepEqual(readdirSync(p.root).filter((n) => n.startsWith('dist.tmp-')), []);
  } finally {
    p.cleanup();
  }
});

test('atomic: if the final rename fails, the previous dist/ is restored intact', () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'llvault-swap-'));
  try {
    const out = path.join(dir, 'dist');
    const tmp = path.join(dir, 'dist.tmp-new');
    mkdirSync(out);
    writeFileSync(path.join(out, 'index.html'), 'previous');
    mkdirSync(tmp);
    writeFileSync(path.join(tmp, 'index.html'), 'next');
    let calls = 0;
    const rename = (from, to) => {
      calls += 1;
      if (calls === 2) throw new Error('simulated rename failure');
      return renameSyncReal(from, to);
    };
    assert.throws(() => swapIntoPlace(tmp, out, { rename }), /simulated rename failure/);
    assert.equal(readFileSync(path.join(out, 'index.html'), 'utf8'), 'previous');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

