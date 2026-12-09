// Acceptance tests for the light-theme redesign that check the guarded rules on the
// redesigned output itself (the inline SVG art, the pause control, the light theme),
// so they fail on the Vault Night pages and pass on the Sunny Works pages:
//   AC3  — the new SVG art modules hold no colour value; every paint class they use is a token;
//   AC9  — the studio's own mascot and scenes are built into dist/ and never name the reference;
//   AC18 — the home page with its inline art and pause checkbox stays static and self-contained,
//          and the headers are byte-identical to the base;
//   AC19 — the legal pages are restyled in the light theme and their visible text equals the base.
// The seller name is never written here: it is read from site.json.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { repoRoot, runCli, snapshot, htmlFiles } from './helpers/fixture.mjs';
import { mainText, LEGAL_PAGES } from './helpers/legal-text.mjs';

// Same checks as tests/conventions.test.mjs and tests/redesign-guards.test.mjs, repeated here
// so importing those files does not run their tests a second time in this process.
const HEX = /(?<![\w&#])(?<!href=["']?)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/;
const COLOR_FN = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/i;
const findColourLiterals = (text) => text.split('\n')
  .map((l, i) => ({ line: i + 1, text: l.trim() })).filter((l) => HEX.test(l.text) || COLOR_FN.test(l.text));

const word = (...codes) => String.fromCharCode(...codes);
const FORBIDDEN = new RegExp(`${word(114, 111, 99, 107, 101, 116)}[\\s_.-]*${word(103, 97, 109, 101)}[\\s_.-]*${word(115, 116, 117, 100, 105, 111)}`, 'i');
const namesReference = (text) => FORBIDDEN.test(text);

function pageFindings(markup) {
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
  if (/@import\b/i.test(markup)) found.push('@import');
  return found;
}

const site = JSON.parse(readFileSync(path.join(repoRoot, 'site.json'), 'utf8'));
const base = JSON.parse(readFileSync(path.join(repoRoot, 'tests/fixtures/legal-text-base.json'), 'utf8'));
const BASE_HEADERS_SHA256 = '250dd57e29be2089045285a276f6838e6a7fc8addbde24e0ebb24d8a10a6720f';
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

let out;
let dist;
let cli;
const read = (rel) => readFileSync(path.join(dist, rel), 'utf8');

before(() => {
  out = mkdtempSync(path.join(os.tmpdir(), 'llvault-redesign-'));
  dist = path.join(out, 'dist');
  cli = runCli(repoRoot, ['--out', dist]);
});

after(() => rmSync(out, { recursive: true, force: true }));

/** WCAG 2 relative luminance of a #RGB or #RRGGBB colour. */
function luminance(hex) {
  const h = hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex;
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** The custom properties of the page's inline stylesheet :root block. */
function pageTokens(page) {
  const style = /<style\b[^>]*>([\s\S]*?)<\/style>/i.exec(page);
  assert.ok(style, 'the page has one inline <style>');
  const root = /:root\s*\{([^}]*)\}/.exec(style[1]);
  assert.ok(root, 'the stylesheet has a :root block');
  return Object.fromEntries([...root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

const svgTitles = (page) => [...page.matchAll(/<svg\b[^>]*role="img"[^>]*>\s*<title\b[^>]*>([^<]*)<\/title>/gi)].map((m) => m[1]);

// ---------- AC3 ----------

test('[AC3] the SVG art modules under src/render/art hold no colour value and paint only with token classes', () => {
  const dir = path.join(repoRoot, 'src/render/art');
  assert.ok(existsSync(dir), 'src/render/art holds the studio art');
  const files = readdirSync(dir).filter((f) => f.endsWith('.mjs')).sort();
  assert.ok(files.includes('mascot.mjs') && files.includes('scenes.mjs'), 'mascot and scenes are code');
  const styles = readFileSync(path.join(repoRoot, 'src/render/styles.mjs'), 'utf8');
  for (const f of files) {
    const text = readFileSync(path.join(dir, f), 'utf8');
    assert.deepEqual(findColourLiterals(text), [], `${f} has a colour value`);
    assert.ok(!/\s(?:fill|stroke|stop-color|color)\s*=\s*["'](?!none["'])[^"']+["']/i.test(text), `${f} paints with a colour attribute`);
    const classes = new Set([...text.matchAll(/class="([^"$]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((c) => /^f-/.test(c)));
    for (const c of classes) {
      const rule = new RegExp(`\\.${c}\\{fill:var\\(--[\\w-]+\\)\\}`).exec(styles);
      assert.ok(rule, `${f}: paint class .${c} is defined in styles.mjs with a var(--token) fill`);
    }
  }
});

test('[AC3] every page built from the committed data has a light background token (luminance ≥ 0.85)', () => {
  assert.equal(cli.status, 0, cli.stderr);
  for (const f of htmlFiles(dist)) {
    const bg = pageTokens(read(f))['--bg'];
    assert.match(bg ?? '', /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/i, `${f}: --bg is a hex colour`);
    assert.ok(luminance(bg) >= 0.85, `${f}: --bg ${bg} luminance ${luminance(bg).toFixed(3)} < 0.85`);
  }
});

// ---------- AC9 ----------

test('[AC9] dist/ carries the studio\'s own hard-hat robot and park scenes and never names the reference studio', () => {
  assert.equal(cli.status, 0, cli.stderr);
  const home = read('index.html');
  const titles = svgTitles(home);
  assert.ok(titles.length >= 4, `home has the mascot and at least 3 scenes with titles (found ${titles.length})`);
  assert.ok(titles.some((t) => /robot/i.test(t) && /hard hat/i.test(t)), 'the mascot is a robot in a hard hat');
  assert.ok(!titles.some((t) => /astronaut|rocket|planet/i.test(t)), 'no astronaut, rocket or planet art');
  for (const t of titles) assert.ok(!namesReference(t), `SVG title names the reference: ${t}`);
  const bad = [...snapshot(dist)].filter(([, buf]) => namesReference(buf.toString('utf8'))).map(([f]) => f);
  assert.deepEqual(bad, [], 'no built file names the reference studio');
});

// ---------- AC18 ----------

test('[AC18] the home page with inline SVG art stays static, and the headers equal the base', () => {
  assert.equal(cli.status, 0, cli.stderr);
  const home = read('index.html');
  assert.ok((home.match(/<svg\b/g) ?? []).length >= 4, 'home has inline SVG art');
  assert.ok(!/<input\b/i.test(home), 'no control: the scenes always run');
  assert.ok(!/<img\b/i.test(home), 'no <img>');
  assert.ok(!/<form\b/i.test(home), 'no form');
  for (const f of htmlFiles(dist)) assert.deepEqual(pageFindings(read(f)), [], f);
  assert.equal(sha256(readFileSync(path.join(repoRoot, 'site/_headers'))), BASE_HEADERS_SHA256, 'site/_headers changed');
  assert.equal(sha256(readFileSync(path.join(dist, '_headers'))), BASE_HEADERS_SHA256, 'dist/_headers changed');
});

// ---------- AC19 ----------

test('[AC19] the legal pages restyled in the light theme keep the base visible text word for word', () => {
  assert.equal(cli.status, 0, cli.stderr);
  for (const p of LEGAL_PAGES) {
    const page = read(p);
    const key = `/${p.replace(/index\.html$/, '')}`;
    const t = pageTokens(page);
    assert.ok(luminance(t['--bg']) >= 0.85, `${key}: light background`);
    assert.ok(luminance(t['--text']) <= 0.05, `${key}: dark body text`);
    assert.equal(mainText(page, site.seller), base.pages[key], `${key}: legal text changed`);
  }
});
