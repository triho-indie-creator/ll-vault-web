// Guards for the light-theme redesign (workflow wf_01m9b21xha1mx4ghb8t0eytqec), written
// before any visual change so the redesign can only change presentation:
//   AC19 — the visible legal text of /privacy/, /stickerpost/privacy/, /stickerpost/support/
//          equals the base snapshot in tests/fixtures/legal-text-base.json;
//   AC18 — site/_headers and dist/_headers are byte-identical to the base; no page has a
//          script, an on*= handler, a stylesheet link or an external resource;
//   AC9  — the reference studio's name and domain appear in no project file nor in dist/;
//   AC20 — the build exits 0 and prints "Published URLs: k of k generated.".
// The seller name is never written here: it is read from site.json.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { repoRoot, runCli, snapshot, htmlFiles } from './helpers/fixture.mjs';
import { mainText, decodeEntities, LEGAL_PAGES, SELLER_PLACEHOLDER } from './helpers/legal-text.mjs';

const site = JSON.parse(readFileSync(path.join(repoRoot, 'site.json'), 'utf8'));
const base = JSON.parse(readFileSync(path.join(repoRoot, 'tests/fixtures/legal-text-base.json'), 'utf8'));

/** sha256 of site/_headers at the base commit (5714ccb), before the redesign. */
const BASE_HEADERS_SHA256 = '250dd57e29be2089045285a276f6838e6a7fc8addbde24e0ebb24d8a10a6720f';

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

let out;
let dist;
let cli;
const read = (rel) => readFileSync(path.join(dist, rel), 'utf8');

before(() => {
  out = mkdtempSync(path.join(os.tmpdir(), 'llvault-guard-'));
  dist = path.join(out, 'dist');
  cli = runCli(repoRoot, ['--out', dist]);
});

after(() => rmSync(out, { recursive: true, force: true }));

// ---------- AC20 ----------

test('[AC20] the committed data builds with exit 0 and every published URL is generated', () => {
  assert.equal(cli.status, 0, cli.stderr);
  const m = cli.stdout.match(/Published URLs: (\d+) of (\d+) generated\./);
  assert.ok(m, `missing the published-URL line:\n${cli.stdout}`);
  assert.equal(m[1], m[2], 'k of k');
  assert.ok(Number(m[2]) >= 2, 'the Sticker Post URLs are listed');
});

// ---------- AC19: legal text unchanged ----------

test('[AC19] mainText keeps only the visible text of <main>, normalised, with the seller replaced', () => {
  const page = '<html><body><header>Brand</header><main id="content">\n  <style>p{color:red}</style>'
    + '<h1>Title</h1><svg role="img"><title>Art</title><rect/></svg><p>A &amp; B &ldquo;q&rdquo; &#39;x&#x27;\n\n by Example Seller.</p>'
    + '</main><footer>Foot</footer></body></html>';
  assert.equal(mainText(page, 'Example Seller'), `Title A & B “q” 'x' by ${SELLER_PLACEHOLDER}.`);
  assert.equal(decodeEntities('&unknown; &lt;b&gt;'), '&unknown; <b>');
  assert.throws(() => mainText('<p>no main</p>'));
});

test('[AC19] the snapshot covers the three legal pages and never names the seller', () => {
  const keys = LEGAL_PAGES.map((p) => `/${p.replace(/index\.html$/, '')}`);
  assert.deepEqual(Object.keys(base.pages), keys);
  for (const k of keys) assert.ok(base.pages[k].length > 200, `${k} snapshot has text`);
  const raw = readFileSync(path.join(repoRoot, 'tests/fixtures/legal-text-base.json'), 'utf8');
  assert.ok(!raw.includes(site.seller), 'the snapshot writes the seller as a placeholder');
  assert.ok(base.pages['/privacy/'].includes(SELLER_PLACEHOLDER), 'site privacy names the responsible party');
});

test('[AC19] the visible text in <main> of /privacy/, /stickerpost/privacy/ and /stickerpost/support/ equals the base', () => {
  assert.equal(cli.status, 0, cli.stderr);
  for (const p of LEGAL_PAGES) {
    const key = `/${p.replace(/index\.html$/, '')}`;
    assert.equal(mainText(read(p), site.seller), base.pages[key], `${key}: legal text changed`);
  }
});

// ---------- AC18: headers and page hygiene ----------

test('[AC18] site/_headers and the built dist/_headers are byte-identical to the base commit', () => {
  assert.equal(cli.status, 0, cli.stderr);
  assert.equal(sha256(readFileSync(path.join(repoRoot, 'site/_headers'))), BASE_HEADERS_SHA256, 'site/_headers changed');
  assert.equal(sha256(readFileSync(path.join(dist, '_headers'))), BASE_HEADERS_SHA256, 'dist/_headers changed');
});

/** Findings that break the static, self-contained page rule for one HTML page. */
export function pageFindings(markup) {
  const found = [];
  if (/<script\b/i.test(markup)) found.push('<script>');
  for (const m of markup.matchAll(/<[a-z][^<>]*?\s(on[a-z]+)\s*=/gi)) found.push(`event handler ${m[1]}`);
  for (const m of markup.matchAll(/<link\b[^>]*>/gi)) if (/\brel\s*=\s*["']?[^"'>]*\bstylesheet\b/i.test(m[0])) found.push('link rel=stylesheet');
  const local = (url) => url.startsWith('data:') || url.startsWith('#') || (url.startsWith('/') && !url.startsWith('//'))
    || (url !== '' && !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('//'));
  for (const m of markup.matchAll(/\s(?:src|srcset|poster|data|xlink:href)\s*=\s*["']?([^"'\s>]*)/gi)) if (!local(m[1])) found.push(`resource ${m[1]}`);
  // rel=canonical loads nothing: it names the page's own absolute URL.
  for (const m of markup.matchAll(/<(?:link|use|image|iframe|object|embed)\b[^>]*\shref\s*=\s*["']?([^"'\s>]*)[^>]*>/gi)) {
    if (!/^<link\b[^>]*\srel="canonical"/i.test(m[0]) && !local(m[1])) found.push(`resource ${m[1]}`);
  }
  for (const m of markup.matchAll(/url\(\s*["']?([^"')\s]*)/gi)) if (!local(m[1])) found.push(`url(${m[1]})`);
  for (const m of markup.matchAll(/@import\b/gi)) found.push(`@import at ${m.index}`);
  return found;
}

test('[AC18] the page checker flags scripts, handlers, stylesheet links and external resources', () => {
  assert.deepEqual(pageFindings('<a href="https://example.com/">x</a><a href="mailto:a">m</a><svg><rect/></svg><img src="data:image/png;base64,AA">'), []);
  assert.equal(pageFindings('<script>x</script>').length, 1);
  assert.equal(pageFindings('<label for="x"\n  onclick="y()">').length, 1);
  assert.equal(pageFindings('<link rel="stylesheet" href="/a.css">').length, 1);
  assert.equal(pageFindings('<img src="https://cdn.example/a.png">').length, 1);
  assert.equal(pageFindings('<img src="//cdn.example/a.png">').length, 1);
  assert.equal(pageFindings('<svg><use href="https://cdn.example/s.svg#a"/></svg>').length, 1);
  assert.equal(pageFindings('<style>.a{background:url(https://cdn.example/a.png)}</style>').length, 1);
  assert.equal(pageFindings('<style>@import "/x.css";</style>').length, 1);
  assert.deepEqual(pageFindings('<link rel="canonical" href="https://llvault.com/">'), []);
  assert.equal(pageFindings('<link rel="icon" href="https://cdn.example/i.svg">').length, 1);
});

test('[AC18] no generated HTML page has a script, an on*= handler, a stylesheet link or an external resource', () => {
  assert.equal(cli.status, 0, cli.stderr);
  const files = htmlFiles(dist);
  for (const f of ['index.html', '404.html', ...LEGAL_PAGES]) assert.ok(files.includes(f), `dist/${f} built`);
  for (const f of files) assert.deepEqual(pageFindings(read(f)), [], f);
});

// ---------- AC9: the reference studio is never named ----------

// Built from char codes so the forbidden strings are never written in this file.
const word = (...codes) => String.fromCharCode(...codes);
const W1 = word(114, 111, 99, 107, 101, 116);
const W2 = word(103, 97, 109, 101);
const W3 = word(115, 116, 117, 100, 105, 111);
/** The studio name with any spacing or separator, and its domain (which the joined form covers). */
const FORBIDDEN = new RegExp(`${W1}[\\s_.-]*${W2}[\\s_.-]*${W3}`, 'i');

export const namesReference = (text) => FORBIDDEN.test(text);

test('[AC9] the reference-name matcher catches the name and the domain in any case', () => {
  assert.ok(namesReference(`Made like ${W1.toUpperCase()} ${W2} ${W3[0].toUpperCase()}${W3.slice(1)}`));
  assert.ok(namesReference(`https://${W1}${W2}${W3}.com/en`));
  assert.ok(namesReference(`${W1}-${W2}_${W3}`));
  assert.ok(!namesReference(`a ${W1} and a ${W2} in a ${W3}`));
  assert.ok(!readFileSync(new URL(import.meta.url), 'utf8').match(FORBIDDEN), 'this file never writes it');
});

test('[AC9] no file under src/, scripts/, site/, apps/, tests/ or site.json names the reference studio', () => {
  const r = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--',
    'src', 'scripts', 'site', 'apps', 'tests', 'site.json'], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(r.status, 0, 'git ls-files');
  const files = r.stdout.split('\0').filter(Boolean)
    .filter((f) => existsSync(path.join(repoRoot, f)) && statSync(path.join(repoRoot, f)).isFile());
  assert.ok(files.includes('site.json') && files.some((f) => f.startsWith('src/')) && files.includes('tests/redesign-guards.test.mjs'));
  const bad = files.filter((f) => namesReference(readFileSync(path.join(repoRoot, f), 'utf8')));
  assert.deepEqual(bad, [], 'the reference studio must not be named');
});

test('[AC9] no file in the built dist/ names the reference studio', () => {
  assert.equal(cli.status, 0, cli.stderr);
  const files = snapshot(dist);
  assert.ok(files.size >= 8, 'dist/ built');
  const bad = [...files].filter(([, buf]) => namesReference(buf.toString('utf8'))).map(([f]) => f);
  assert.deepEqual(bad, [], 'the reference studio must not be named');
});
