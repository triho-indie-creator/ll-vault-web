// Visual design guard: the pages must keep the approved "Vault Night" look
// (concept direction A, ADR-0026) and the UX specification's accessibility rules.
// The screenshots are reviewed by eye; these tests stop the look drifting between reviews.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { STYLES } from '../src/render/styles.mjs';
import { repoRoot } from './helpers/fixture.mjs';

// Direction A tokens exactly as approved on the board.
const CONCEPT_TOKENS = {
  '--bg': '#0B1530', '--surface': '#14224A', '--text': '#F3F1EA', '--muted': '#B8C0D6',
  '--accent': '#F2C14E', '--on-accent': '#0B1530', '--border': '#5A6A9A',
  '--s1': '4px', '--s2': '8px', '--s3': '12px', '--s4': '16px', '--s5': '24px',
  '--s6': '32px', '--s7': '48px', '--s8': '64px', '--r1': '6px', '--r2': '12px',
};

const tokens = () => {
  const root = /:root\{([^}]*)\}/.exec(STYLES);
  assert.ok(root, 'styles.mjs has no :root block');
  return Object.fromEntries([...root[1].matchAll(/(--[\w-]+):([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};

/** WCAG 2 contrast ratio between two #RRGGBB colours. */
function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Declarations of the first rule whose selector list is exactly `selector`. */
function rule(css, selector) {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`(?:^|[}\\s])${esc}\\{([^}]*)\\}`, 'm').exec(css);
  assert.ok(m, `missing CSS rule for ${selector}`);
  return m[1];
}

/** CSS inside the first `@media <query>{ … }` block (balanced braces). */
function media(query) {
  const start = STYLES.indexOf(`@media ${query}{`);
  assert.ok(start >= 0, `missing @media ${query}`);
  let i = STYLES.indexOf('{', start) + 1;
  const from = i;
  for (let depth = 1; depth > 0; i += 1) {
    if (STYLES[i] === '{') depth += 1;
    if (STYLES[i] === '}') depth -= 1;
  }
  return STYLES.slice(from, i - 1);
}

function buildCommitted() {
  const outDir = path.join(mkdtempSync(path.join(os.tmpdir(), 'llvault-design-')), 'dist');
  build({ root: repoRoot, outDir });
  return {
    read: (rel) => readFileSync(path.join(outDir, rel), 'utf8'),
    cleanup: () => rmSync(path.dirname(outDir), { recursive: true, force: true }),
  };
}

const PAGES = {
  home: 'index.html',
  'site privacy': 'privacy/index.html',
  'app privacy': 'stickerpost/privacy/index.html',
  'app support': 'stickerpost/support/index.html',
  'not found': '404.html',
};

test('design: colour, spacing and radius tokens are the approved Vault Night values', () => {
  const t = tokens();
  for (const [name, value] of Object.entries(CONCEPT_TOKENS)) {
    assert.equal(t[name]?.toUpperCase(), value.toUpperCase(), `${name} drifted from the approved concept`);
  }
});

test('design: token colour pairs keep the contrast promised in the UX specification', () => {
  const t = tokens();
  const pairs = [
    ['--text', '--bg', 15], ['--muted', '--bg', 9], ['--accent', '--bg', 10],
    ['--accent', '--surface', 9], ['--text', '--surface', 13], ['--on-accent', '--accent', 10],
    ['--border', '--bg', 3],
  ];
  for (const [fg, bg, min] of pairs) {
    const ratio = contrast(t[fg], t[bg]);
    assert.ok(ratio >= min, `${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ≥ ${min}:1`);
  }
});

test('design: focus ring, 44px touch targets and page shell follow the concept', () => {
  assert.match(rule(STYLES, 'a:focus-visible'), /outline:3px solid var\(--accent\);outline-offset:2px/);
  for (const sel of ['.brand', '.appnav a', '.toc a', '.cta', '.foot a']) {
    assert.match(rule(STYLES, sel), /min-height:44px/, `${sel} must be at least 44px tall`);
  }
  assert.match(rule(STYLES, 'body'), /background:var\(--bg\);color:var\(--text\)/);
  assert.match(rule(STYLES, 'body'), /overflow-wrap:break-word/);
  assert.match(rule(STYLES, '.summary'), /border-left:4px solid var\(--accent\)/);
  assert.match(rule(STYLES, '.chip'), /border-radius:999px/);
  assert.match(rule(STYLES, '.appnav a[aria-current="page"]'), /box-shadow:inset 0 -2px 0 var\(--accent\)/);
});

test('design: desktop shows the sticky "On this page" rail beside a 42rem reading column', () => {
  const desktop = media('(min-width:64rem)');
  assert.match(rule(desktop, '.page'), /grid-template-columns:15rem minmax\(0,42rem\)/);
  assert.match(rule(desktop, '.page'), /grid-template-areas:"\. head" "toc body"/);
  assert.match(rule(desktop, '.toc nav'), /position:sticky/);
  // Mobile (default) stacks head, toc and body in one column.
  assert.match(rule(STYLES, '.page'), /grid-template-columns:minmax\(0,1fr\);grid-template-areas:"head" "toc" "body"/);
});

test('design: motion only under prefers-reduced-motion: no-preference; print is black on white', () => {
  const withoutMotionBlock = STYLES.replace(media('(prefers-reduced-motion:no-preference)'), '');
  assert.doesNotMatch(withoutMotionBlock, /transition:|scroll-behavior:smooth|animation:/);
  const print = media('print');
  assert.match(rule(print, 'body'), /background:var\(--print-bg\);color:var\(--print-text\)/);
  assert.equal(tokens()['--print-bg'].toUpperCase(), '#FFFFFF');
  assert.equal(tokens()['--print-text'].toUpperCase(), '#000000');
  assert.match(print, /\.skip,\.appnav,\.toc,\.foot ul,\.mark\{display:none\}/);
});

test('design: every page has the shared shell — skip link first, landmarks, one H1', () => {
  const b = buildCommitted();
  try {
    for (const [name, file] of Object.entries(PAGES)) {
      const page = b.read(file);
      const body = /<body>([\s\S]*)<\/body>/.exec(page)[1];
      const firstFocusable = /<(a|button|input|select|textarea)\b[^>]*>/.exec(body)[0];
      assert.equal(firstFocusable, '<a class="skip" href="#content">', `${name}: skip link must come first`);
      assert.match(page, /<header class="site">[\s\S]*<a class="brand" href="\/"><span class="mark" aria-hidden="true"><\/span>/, `${name}: wordmark`);
      assert.match(page, /<main id="content"/, `${name}: main#content`);
      assert.match(page, /<footer class="foot">/, `${name}: footer`);
      assert.equal(page.match(/<h1[\s>]/g)?.length, 1, `${name}: exactly one H1`);
      assert.match(page, /<title>[^<]+ · LLVault Studio<\/title>|<title>LLVault Studio<\/title>/, `${name}: title`);
    }
  } finally { b.cleanup(); }
});

test('design: app pages carry the app nav with the current page marked', () => {
  const b = buildCommitted();
  try {
    const privacy = b.read(PAGES['app privacy']);
    const support = b.read(PAGES['app support']);
    assert.match(privacy, /<nav class="appnav" aria-label="Sticker Post">[\s\S]*href="\/stickerpost\/privacy\/" aria-current="page">Privacy<\/a>/);
    assert.match(support, /<nav class="appnav" aria-label="Sticker Post">[\s\S]*href="\/stickerpost\/support\/" aria-current="page">Support<\/a>/);
    assert.doesNotMatch(b.read(PAGES.home), /class="appnav"/, 'home has no app nav');
  } finally { b.cleanup(); }
});

test('design: the app privacy rail lists the seven sections in page order and every anchor resolves', () => {
  const b = buildCommitted();
  try {
    const page = b.read(PAGES['app privacy']);
    const toc = /<aside class="toc">([\s\S]*?)<\/aside>/.exec(page)[1];
    const anchors = [...toc.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
    const sections = [...page.matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]);
    assert.equal(anchors.length, 7);
    assert.deepEqual(anchors, sections);
    assert.match(page, /<div class="summary" role="note" aria-labelledby="short">[\s\S]*<span class="chip">App Store privacy label: Data Not Collected<\/span>/);
  } finally { b.cleanup(); }
});

test('short pages keep the footer at the bottom of the window; print stays a plain block', () => {
  // body is a full-height column and main.page takes the spare height, so the
  // footer of the home and 404 pages sits at the bottom instead of mid-screen.
  assert.match(rule(STYLES, 'body'), /display:flex;flex-direction:column;min-height:100vh/);
  const page = rule(STYLES, '.page');
  assert.match(page, /width:100%/, '.page must keep its full width inside the flex column');
  assert.match(page, /flex:1 0 auto/);
  assert.match(page, /align-content:start/, 'grid rows must not stretch to fill the spare height');
  assert.match(rule(media('print'), 'body'), /display:block;min-height:0/);
});
