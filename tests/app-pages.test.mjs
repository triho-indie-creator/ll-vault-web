// Per-app privacy and support pages (AC11–AC13, AC16–AC18), seller single source
// (AC5) and no scripts or foreign resources in any generated page (AC3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import {
  repoRoot, SUPPORT, makeProject, siteFixture, appFixture, collectedApp, htmlFiles,
} from './helpers/fixture.mjs';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", ldquo: '“', rdquo: '”', rsquo: '’' };

/** Visible text of an HTML fragment: no <style>, no tags, entities decoded, spaces collapsed. */
function textOf(markup) {
  return markup.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|ldquo|rdquo|rsquo);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
}

/** Inner HTML of <section id="id">…</section>. */
function section(markup, id) {
  const m = new RegExp(`<section id="${id}"[^>]*>([\\s\\S]*?)</section>`).exec(markup);
  assert.ok(m, `missing section #${id}`);
  return m[1];
}

/** Builds the committed data into a temp dir and returns { read, dist, cleanup }. */
function buildCommitted() {
  const out = mkdtempSync(path.join(os.tmpdir(), 'llvault-app-pages-'));
  const dist = path.join(out, 'dist');
  build({ root: repoRoot, outDir: dist });
  return { dist, read: (rel) => readFileSync(path.join(dist, rel), 'utf8'), cleanup: () => rmSync(out, { recursive: true, force: true }) };
}

/** Builds a fixture project with build() and returns { read, dist, cleanup }. */
function buildFixture(opts) {
  const p = makeProject(opts);
  build({ root: p.root, outDir: p.dist });
  return { dist: p.dist, read: (rel) => readFileSync(path.join(p.dist, rel), 'utf8'), cleanup: p.cleanup };
}

const committedSite = JSON.parse(readFileSync(path.join(repoRoot, 'site.json'), 'utf8'));
const committedApp = JSON.parse(readFileSync(path.join(repoRoot, 'apps/stickerpost.json'), 'utf8'));

// ---------- AC11: Sticker Post privacy page ----------

test('app privacy (AC11): /stickerpost/privacy has every required section with the committed data', () => {
  const b = buildCommitted();
  try {
    const page = b.read('stickerpost/privacy/index.html');
    assert.match(page, /<h1>Sticker Post Privacy Policy<\/h1>/);

    const data = textOf(section(page, 'data-collected'));
    assert.match(data, /^Data collected /);
    assert.match(data, /Sticker Post does not collect any data\./);

    const third = textOf(section(page, 'third-parties'));
    assert.match(third, /Apple StoreKit/);
    assert.match(third, /non-consumable in-app purchase/);
    assert.match(third, /Apple processes the payment/);

    const retention = textOf(section(page, 'retention'));
    assert.match(retention, /progress is stored on your device/);
    assert.match(retention, /Deleting Sticker Post from your device deletes all of its data/);

    const choicesHtml = section(page, 'your-choices');
    assert.match(textOf(choicesHtml), /withdraw consent/i);
    assert.match(textOf(choicesHtml), /delete data/);
    assert.match(choicesHtml, /href="\/stickerpost\/support\/"/);
    assert.ok(choicesHtml.includes(`href="mailto:${SUPPORT}`), 'mailto link to the support email');

    const responsibleHtml = section(page, 'responsible-party');
    const responsible = textOf(responsibleHtml);
    assert.ok(responsible.includes(`Seller ${committedSite.seller}`), 'seller name from site.json');
    assert.match(responsible, /Country Vietnam/);
    assert.ok(responsible.includes(`Contact ${SUPPORT}`));

    assert.match(textOf(section(page, 'children')), /children/i);
    assert.ok(page.includes(`Last updated <time datetime="${committedApp.lastUpdated}">`), 'Last updated = apps/stickerpost.json lastUpdated');
    assert.match(textOf(page), /App Store privacy label: Data Not Collected/);
  } finally {
    b.cleanup();
  }
});

test('app privacy: the "On this page" nav links to every section, and every link target exists', () => {
  const b = buildCommitted();
  try {
    const page = b.read('stickerpost/privacy/index.html');
    const nav = /<aside class="toc">([\s\S]*?)<\/aside>/.exec(page);
    assert.ok(nav, 'toc rail');
    const ids = [...nav[1].matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids, ['data-collected', 'third-parties', 'retention', 'your-choices', 'children', 'responsible-party', 'changes']);
    for (const id of ids) assert.ok(page.includes(`<section id="${id}"`), `#${id} target`);
    assert.match(page, /<main id="content" class="page">/);
  } finally {
    b.cleanup();
  }
});

test('app privacy: deadlines on the privacy page come from site.json', () => {
  const b = buildFixture({ site: siteFixture({ deletionAckTime: '3 business days', deletionCompleteTime: '25 days', consentWithdrawalTime: '10 days' }) });
  try {
    const choices = textOf(section(b.read('puzzle-garden/privacy/index.html'), 'your-choices'));
    assert.match(choices, /We confirm we received your request 3 business days/);
    assert.match(choices, /Deletion is completed 25 days/);
    assert.match(choices, /Withdrawal of consent is completed 10 days/);
  } finally {
    b.cleanup();
  }
});

// ---------- AC12: Data Collected fixture ----------

test('app privacy (AC12): a "Data Collected" app lists every entry with category, purpose, identity link and tracking', () => {
  const app = collectedApp({
    dataCollected: [
      { category: 'Crash Data', purpose: 'App functionality', linkedToIdentity: false, usedForTracking: false },
      { category: 'Email Address', purpose: 'Account sync', linkedToIdentity: true, usedForTracking: false },
      { category: 'Device ID', purpose: 'Third-party advertising', linkedToIdentity: false, usedForTracking: true },
    ],
  });
  const b = buildFixture({ apps: { 'trail-notes': app }, published: '' });
  try {
    const page = b.read('trail-notes/privacy/index.html');
    const data = section(page, 'data-collected');
    assert.match(data, /<caption>Trail Notes collects:<\/caption>/);
    const head = [...data.matchAll(/<th scope="col">([^<]+)<\/th>/g)].map((m) => m[1]);
    assert.deepEqual(head, ['Data type', 'Purpose', 'Linked to you', 'Used for tracking']);
    const rows = [...data.matchAll(/<tr><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g)].map((m) => m.slice(1));
    assert.deepEqual(rows, [
      ['Crash Data', 'App functionality', 'No', 'No'],
      ['Email Address', 'Account sync', 'Yes', 'No'],
      ['Device ID', 'Third-party advertising', 'No', 'Yes'],
    ]);
    assert.doesNotMatch(textOf(page), /does not collect any data/);
    assert.match(textOf(page), /App Store privacy label: Data Collected/);
  } finally {
    b.cleanup();
  }
});

test('app privacy: an app with no third parties says it uses no outside services', () => {
  const b = buildFixture({ apps: { 'puzzle-garden': appFixture({ thirdParties: [] }) } });
  try {
    const third = textOf(section(b.read('puzzle-garden/privacy/index.html'), 'third-parties'));
    assert.match(third, /Puzzle Garden uses no outside services\./);
  } finally {
    b.cleanup();
  }
});

// ---------- AC13: no change history ----------

test('app privacy (AC13): no change-history or revision list; the only date is "Last updated"', () => {
  const b = buildFixture({ apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp() }, published: '' });
  const real = buildCommitted();
  try {
    const pages = [
      b.read('puzzle-garden/privacy/index.html'), b.read('trail-notes/privacy/index.html'),
      real.read('stickerpost/privacy/index.html'),
    ];
    const MONTH = '(January|February|March|April|May|June|July|August|September|October|November|December)';
    for (const page of pages) {
      const text = textOf(page);
      assert.doesNotMatch(text, /change history|changelog|revision|previous versions?|version history/i);
      assert.equal([...page.matchAll(/<time\b/g)].length, 1, 'exactly one <time>');
      assert.equal([...text.matchAll(new RegExp(`${MONTH} \\d{1,2}, \\d{4}`, 'g'))].length, 1, 'one written date');
      assert.equal([...text.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)].length, 0, 'no ISO dates in visible text');
      assert.match(text, new RegExp(`Last updated ${MONTH} \\d{1,2}, \\d{4}`));
    }
  } finally {
    b.cleanup();
    real.cleanup();
  }
});

// ---------- AC16 / AC17: support page ----------

test('app support (AC16): /stickerpost/support has the mailto support link and a 5-business-day reply', () => {
  const b = buildCommitted();
  try {
    const page = b.read('stickerpost/support/index.html');
    assert.match(page, /<h1>Sticker Post Support<\/h1>/);
    assert.ok(page.includes(`href="mailto:${SUPPORT}`), 'mailto link');
    assert.match(textOf(section(page, 'contact')), /reply within 5 business days/);
    assert.match(page, /href="\/stickerpost\/privacy\/"/);
  } finally {
    b.cleanup();
  }
});

test('app support (AC16): email and reply time come from site.json', () => {
  const other = ['help', 'example.org'].join('@');
  const b = buildFixture({ site: siteFixture({ supportEmail: other, responseTime: '3 business days' }) });
  try {
    const page = b.read('puzzle-garden/support/index.html');
    assert.ok(page.includes(`href="mailto:${other}`));
    assert.ok(!page.includes(SUPPORT), 'the default address is gone');
    assert.match(textOf(section(page, 'contact')), /reply within 3 business days/);
    assert.doesNotMatch(textOf(section(page, 'contact')), /2 business days/);
  } finally {
    b.cleanup();
  }
});

test('app support (AC17): explains requesting deletion or withdrawing consent by email, with the three deadlines', () => {
  const b = buildCommitted();
  try {
    const req = section(b.read('stickerpost/support/index.html'), 'request');
    const text = textOf(req);
    assert.match(text, /Request deletion or withdraw consent/);
    assert.ok(text.includes(`Email ${SUPPORT} with the subject “Sticker Post data request”`));
    assert.match(text, /data deleted or your consent withdrawn/);
    assert.match(text, /We confirm we received your request 2 business days/);
    assert.match(text, /Deletion is completed 20 days/);
    assert.match(text, /Withdrawal of consent is completed 15 days/);
    assert.ok(req.includes(`href="mailto:${SUPPORT}?subject=Sticker%20Post%20data%20request"`));
  } finally {
    b.cleanup();
  }
});

// ---------- AC18: on-device sentence ----------

const ON_DEVICE = /keeps all of its data on your device and sends nothing to us\. Deleting the app deletes all of its data\./;

test('app support (AC18): the on-device sentence appears for "Data Not Collected" and not for "Data Collected"', () => {
  const b = buildFixture({ apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp() }, published: '' });
  const real = buildCommitted();
  try {
    assert.match(textOf(real.read('stickerpost/support/index.html')), ON_DEVICE);
    assert.match(textOf(b.read('puzzle-garden/support/index.html')), ON_DEVICE);
    const collected = b.read('trail-notes/support/index.html');
    assert.doesNotMatch(textOf(collected), ON_DEVICE);
    assert.doesNotMatch(textOf(collected), /on your device/);
    assert.match(textOf(section(collected, 'your-data')), /The data Trail Notes collects is listed in the Trail Notes privacy policy/);
  } finally {
    b.cleanup();
    real.cleanup();
  }
});

// ---------- noindex for unlisted apps ----------

test('app pages: listed=false privacy and support pages carry noindex and otherwise render the same', () => {
  const b = buildFixture({ apps: { 'puzzle-garden': appFixture(), 'hidden-app': appFixture({ slug: 'hidden-app', listed: false }) } });
  try {
    const noindex = '<meta name="robots" content="noindex">';
    for (const kind of ['privacy', 'support']) {
      const hidden = b.read(`hidden-app/${kind}/index.html`);
      const shown = b.read(`puzzle-garden/${kind}/index.html`);
      assert.ok(hidden.includes(noindex));
      assert.ok(!shown.includes(noindex));
      assert.equal(hidden.replace(`${noindex}\n`, '').replaceAll('hidden-app', 'puzzle-garden'), shown);
    }
  } finally {
    b.cleanup();
  }
});

// ---------- AC5: the seller name lives only in site.json ----------

test('seller (AC5): changing seller in site.json changes every page that names the responsible party', () => {
  const b = buildFixture({
    site: siteFixture({ seller: 'Another Maker' }),
    apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp() },
    published: '',
  });
  try {
    const naming = [];
    for (const f of htmlFiles(b.dist)) {
      const text = textOf(b.read(f));
      assert.ok(!text.includes('Example Seller'), `${f} still names the fixture default seller`);
      if (/Seller Another Maker/.test(text)) naming.push(f);
    }
    for (const f of ['puzzle-garden/privacy/index.html', 'trail-notes/privacy/index.html']) {
      assert.ok(naming.includes(f), `${f} must name the seller from site.json`);
    }
  } finally {
    b.cleanup();
  }
});

test('seller (AC5): no committed source or data file other than site.json contains the seller name', () => {
  const seller = committedSite.seller;
  assert.ok(typeof seller === 'string' && seller.trim().length > 0, 'site.json seller');
  const r = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(r.status, 0, 'git ls-files');
  const files = r.stdout.split('\0').filter(Boolean)
    .filter((f) => f !== 'site.json' && !/^(\.llstudio|\.llstudio-tmp|\.llstudio-artifacts|node_modules|dist)\//.test(f))
    .filter((f) => existsSync(path.join(repoRoot, f)) && statSync(path.join(repoRoot, f)).isFile());
  assert.ok(files.length > 10);
  const bad = files.filter((f) => readFileSync(path.join(repoRoot, f), 'utf8').includes(seller));
  assert.deepEqual(bad, [], 'read the seller from site.json instead of writing it');
});

// ---------- AC3: no scripts, no foreign resources ----------

/** Returns findings for one HTML page. */
function scriptAndOriginFindings(markup) {
  const found = [];
  if (/<script\b/i.test(markup)) found.push('<script>');
  for (const m of markup.matchAll(/<[a-z][^<>]*?\s(on[a-z]+)\s*=/gi)) found.push(`event handler ${m[1]}`);
  const sameOrigin = (url) => url.startsWith('data:') || (url.startsWith('/') && !url.startsWith('//')) || /^[#?.a-z0-9_-]/i.test(url) && !/^[a-z][a-z0-9+.-]*:/i.test(url);
  for (const m of markup.matchAll(/\ssrc\s*=\s*["']?([^"'\s>]*)/gi)) if (!sameOrigin(m[1])) found.push(`src=${m[1]}`);
  // rel=canonical loads nothing: it names the page's own absolute URL.
  for (const m of markup.matchAll(/<link\b[^>]*\shref\s*=\s*["']?([^"'\s>]*)[^>]*>/gi)) if (!/\srel="canonical"/.test(m[0]) && !sameOrigin(m[1])) found.push(`link href=${m[1]}`);
  for (const m of markup.matchAll(/url\(\s*["']?([^"')\s]*)/gi)) if (!sameOrigin(m[1])) found.push(`url(${m[1]})`);
  for (const m of markup.matchAll(/@import\s+["']?([^"';\s]*)/gi)) found.push(`@import ${m[1]}`);
  return found;
}

test('pages (AC3): the checker flags scripts, handlers and foreign resources', () => {
  assert.deepEqual(scriptAndOriginFindings('<p>ok</p><a href="https://example.com/">x</a><img src="/a.png"><img src="data:image/png;base64,AA">'), []);
  assert.equal(scriptAndOriginFindings('<script>x</script>').length, 1);
  assert.equal(scriptAndOriginFindings('<a href="/" onclick="x()">x</a>').length, 1);
  assert.equal(scriptAndOriginFindings('<img src="https://cdn.example/a.png">').length, 1);
  assert.equal(scriptAndOriginFindings('<img src="//cdn.example/a.png">').length, 1);
  assert.equal(scriptAndOriginFindings('<link rel="stylesheet" href="https://fonts.example/x.css">').length, 1);
  assert.equal(scriptAndOriginFindings('<link rel="icon" href="https://cdn.example/i.svg">').length, 1);
  assert.deepEqual(scriptAndOriginFindings('<link rel="canonical" href="https://llvault.com/privacy/">'), []);
  assert.equal(scriptAndOriginFindings('<style>@font-face{src:url(https://fonts.example/f.woff2)}</style>').length, 1);
  assert.equal(scriptAndOriginFindings('<style>@import "https://fonts.example/x.css";</style>').length, 1);
});

test('pages (AC3): no generated HTML has a script, an inline handler or a resource from another origin', () => {
  const real = buildCommitted();
  const b = buildFixture({
    apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp({ listed: false }) },
    published: '',
  });
  try {
    for (const [label, out] of [['committed', real], ['fixture', b]]) {
      const files = htmlFiles(out.dist);
      assert.ok(files.length >= 5, `${label}: pages built`);
      for (const f of files) assert.deepEqual(scriptAndOriginFindings(out.read(f)), [], `${label}: ${f}`);
    }
  } finally {
    real.cleanup();
    b.cleanup();
  }
});
