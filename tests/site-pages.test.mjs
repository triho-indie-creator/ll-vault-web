// Home page, site-wide privacy, 404 and noindex (AC20, AC21, AC24, AC25) and the
// full committed-data build (AC1). AC3 for these pages: tests/app-pages.test.mjs
// scans every generated HTML file, and the last test here repeats it for home/privacy/404.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { repoRoot, SUPPORT, makeProject, siteFixture, appFixture, collectedApp, htmlFiles } from './helpers/fixture.mjs';

const NOINDEX = '<meta name="robots" content="noindex">';
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", ldquo: '“', rdquo: '”', rsquo: '’' };
const textOf = (markup) => markup.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&(amp|lt|gt|quot|#39|ldquo|rdquo|rsquo);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
/** Markup between <main …> and </main> (excludes header and footer). */
const mainOf = (markup) => /<main[^>]*>([\s\S]*?)<\/main>/.exec(markup)[1];
function section(markup, id) {
  const m = new RegExp(`<section id="${id}"[^>]*>([\\s\\S]*?)</section>`).exec(markup);
  assert.ok(m, `missing section #${id}`);
  return m[1];
}

/** One listed app (Puzzle Garden) and one unlisted app (Trail Notes). */
function buildMixed(siteOverrides = {}) {
  const p = makeProject({
    site: siteFixture(siteOverrides),
    apps: { 'puzzle-garden': appFixture(), 'trail-notes': collectedApp({ listed: false }) },
  });
  build({ root: p.root, outDir: p.dist });
  return { ...p, read: (rel) => readFileSync(path.join(p.dist, rel), 'utf8') };
}

// ---------- AC20: home page ----------

test('home (AC20): lists the listed app with privacy and support links and never the unlisted app', () => {
  const b = buildMixed();
  try {
    const home = b.read('index.html');
    assert.match(home, /<h3>Puzzle Garden<\/h3>/);
    assert.match(home, /href="\/puzzle-garden\/privacy\/"/);
    assert.match(home, /href="\/puzzle-garden\/support\/"/);
    assert.doesNotMatch(home, /Trail Notes/);
    assert.doesNotMatch(home, /trail-notes/);
    assert.match(textOf(home), /Privacy policy for Puzzle Garden/);
    assert.match(textOf(home), /Support for Puzzle Garden/);
  } finally {
    b.cleanup();
  }
});

test('home (AC20): no about, blog or news section', () => {
  const b = buildMixed();
  try {
    const main = mainOf(b.read('index.html'));
    const headings = [...main.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => textOf(m[2]));
    assert.deepEqual(headings, ['LLVault Studio', 'The drawing office', 'The assembly line', 'Quality control', 'Shipping dock', 'Apps and games', 'Puzzle Garden',
      'Three promises', 'Private by default', 'Light and fast', 'A person replies',
      'Common questions', 'What does LLVault Studio make?', 'Where is LLVault Studio based?',
      'Do your apps and games collect personal data?', 'How do I get help or ask for my data to be deleted?',
      'Questions? Write to us.']);
    assert.doesNotMatch(textOf(b.read('index.html')), /\b(about|blog|news)\b/i);
  } finally {
    b.cleanup();
  }
});

test('home (AC20): with no listed app it says so and links to the site privacy policy', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture({ listed: false }) } });
  try {
    build({ root: p.root, outDir: p.dist });
    const home = readFileSync(path.join(p.dist, 'index.html'), 'utf8');
    assert.match(home, /No apps are listed yet\./);
    assert.match(mainOf(home), /href="\/privacy\/"/);
    assert.doesNotMatch(home, /Puzzle Garden/);
  } finally {
    p.cleanup();
  }
});

// ---------- AC21: noindex ----------

test('noindex (AC21): every page of an unlisted app has it; listed app pages, home, /privacy and 404 do not', () => {
  const b = buildMixed();
  try {
    for (const f of ['trail-notes/privacy/index.html', 'trail-notes/support/index.html']) {
      assert.ok(b.read(f).includes(NOINDEX), `${f} has noindex`);
    }
    for (const f of ['index.html', 'privacy/index.html', 'puzzle-garden/privacy/index.html', 'puzzle-garden/support/index.html', '404.html']) {
      assert.ok(!/name="robots"/.test(b.read(f)), `${f} has no robots meta`);
    }
  } finally {
    b.cleanup();
  }
});

// ---------- AC24: site privacy ----------

test('site privacy (AC24): states cookies, analytics, hosting, responsible party, changes and Last updated', () => {
  const b = buildMixed({ privacyLastUpdated: '2026-11-30' });
  try {
    const page = b.read('privacy/index.html');
    assert.match(page, /<h1>Website Privacy Policy<\/h1>/);

    const cookies = textOf(section(page, 'cookies'));
    assert.match(cookies, /sets no cookies/);
    assert.match(cookies, /no analytics, advertising or tracking scripts/);

    const hosting = textOf(section(page, 'hosting'));
    assert.match(hosting, /hosted by Cloudflare/);
    assert.match(hosting, /standard access logs/);

    const responsibleHtml = section(page, 'responsible-party');
    const responsible = textOf(responsibleHtml);
    assert.ok(responsible.includes('Seller Example Seller'), 'seller from site.json');
    assert.match(responsible, /Country Vietnam/);
    assert.ok(responsible.includes(`Contact ${SUPPORT}`));
    assert.ok(responsibleHtml.includes(`href="mailto:${SUPPORT}"`));

    assert.match(textOf(section(page, 'changes')), /we update this page and the “Last updated” date/);
    assert.match(page, /Last updated <time datetime="2026-11-30">November 30, 2026<\/time>/);
    assert.match(textOf(section(page, 'your-rights')), /We reply within 2 business days\./);
  } finally {
    b.cleanup();
  }
});

test('site privacy (AC24): links to each listed app privacy page and not to unlisted ones', () => {
  const p = makeProject({
    apps: {
      'puzzle-garden': appFixture(),
      'moon-maze': appFixture({ slug: 'moon-maze', name: 'Moon Maze' }),
      'trail-notes': collectedApp({ listed: false }),
    },
  });
  try {
    build({ root: p.root, outDir: p.dist });
    const apps = section(readFileSync(path.join(p.dist, 'privacy/index.html'), 'utf8'), 'apps');
    assert.match(apps, /href="\/puzzle-garden\/privacy\/"/);
    assert.match(apps, /href="\/moon-maze\/privacy\/"/);
    assert.doesNotMatch(apps, /trail-notes|Trail Notes/);
  } finally {
    p.cleanup();
  }
});

test('site privacy (AC24): with no listed app the apps section explains it', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture({ listed: false }) } });
  try {
    build({ root: p.root, outDir: p.dist });
    const apps = textOf(section(readFileSync(path.join(p.dist, 'privacy/index.html'), 'utf8'), 'apps'));
    assert.match(apps, /No apps are listed yet\./);
  } finally {
    p.cleanup();
  }
});

// ---------- AC25: 404 ----------

test('404 (AC25): exists at the root, links home, lists listed apps and has no meta refresh', () => {
  const b = buildMixed();
  try {
    assert.ok(existsSync(path.join(b.dist, '404.html')));
    assert.ok(!existsSync(path.join(b.dist, '404/index.html')));
    const page = b.read('404.html');
    assert.match(page, /<h1>Page not found<\/h1>/);
    assert.match(mainOf(page), /<a class="cta" href="\/">Go to the home page<\/a>/);
    assert.doesNotMatch(page, /http-equiv/i);
    assert.doesNotMatch(page, /refresh/i);
    assert.match(page, /href="\/puzzle-garden\/privacy\/"/);
    assert.doesNotMatch(page, /trail-notes/);
    for (const m of page.matchAll(/href="([^"]*)"/g)) {
      // data: is the inline tab icon; like a root-absolute path it resolves the same at any depth.
      assert.ok(/^(\/|#|mailto:|data:)/.test(m[1]), `404 link ${m[1]} is root-absolute`);
    }
  } finally {
    b.cleanup();
  }
});

// ---------- AC1: full committed-data build ----------

const AC1_FILES = ['index.html', 'privacy/index.html', 'stickerpost/privacy/index.html', 'stickerpost/support/index.html',
  '404.html', 'sitemap.xml', 'robots.txt', '_headers'];

test('build (AC1): the CLI with the committed data exits 0 and writes all eight files', () => {
  const out = mkdtempSync(path.join(os.tmpdir(), 'llvault-ac1-'));
  const dist = path.join(out, 'dist');
  try {
    const r = spawnSync(process.execPath, [path.join(repoRoot, 'scripts/build.mjs'), '--out', dist], { cwd: repoRoot, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    for (const f of AC1_FILES) assert.ok(existsSync(path.join(dist, f)), `dist/${f}`);
    const home = readFileSync(path.join(dist, 'index.html'), 'utf8');
    // Sticker Post is on the home page only while the owner has it listed (released).
    const { listed } = JSON.parse(readFileSync(path.join(repoRoot, 'apps/stickerpost.json'), 'utf8'));
    assert.equal(/href="\/stickerpost\/privacy\/"/.test(home), listed);
    assert.equal(/href="\/stickerpost\/support\/"/.test(home), listed);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

// ---------- AC3 for the pages added here ----------

test('pages (AC3): home, /privacy and 404 have no script, handler or foreign resource', () => {
  const b = buildMixed();
  try {
    assert.ok(htmlFiles(b.dist).length >= 7);
    for (const f of ['index.html', 'privacy/index.html', '404.html']) {
      const page = b.read(f);
      assert.doesNotMatch(page, /<script\b/i, f);
      assert.doesNotMatch(page, /<[a-z][^<>]*\son[a-z]+\s*=/i, f);
      for (const m of page.matchAll(/\ssrc\s*=\s*["']?([^"'\s>]*)/gi)) assert.ok(/^(\/[^/]|data:)/.test(m[1]), `${f} src ${m[1]}`);
      // rel=canonical names the page's own absolute URL and loads nothing, so it is not a resource.
      for (const m of page.matchAll(/<link\b[^>]*\shref\s*=\s*["']?([^"'\s>]*)[^>]*>/gi)) {
        if (/\srel="canonical"/.test(m[0])) assert.ok(m[1].startsWith('https://'), `${f} canonical ${m[1]}`);
        else assert.ok(/^(\/(?!\/)|data:)/.test(m[1]), `${f} link ${m[1]}`);
      }
      assert.doesNotMatch(page, /url\(\s*["']?(https?:)?\/\//i, f);
    }
  } finally {
    b.cleanup();
  }
});
