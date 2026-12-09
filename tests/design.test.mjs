// Visual design guard: the pages must keep the approved "Sunny Works" look
// (board direction A, chosen 2026-12-09) and the UX specification's accessibility rules.
// The screenshots are reviewed by eye; these tests stop the look drifting between reviews.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { STYLES } from '../src/render/styles.mjs';
import { repoRoot } from './helpers/fixture.mjs';

// Direction A "Sunny Works" tokens exactly as approved on the board.
const CONCEPT_TOKENS = {
  '--bg': '#FFFFFF', '--surface': '#F5F7FB', '--surface-warm': '#FFF6DE',
  '--text': '#0E1630', '--muted': '#4A5470', '--accent': '#1F4FE0', '--on-accent': '#FFFFFF',
  '--border': '#7A8499', '--divider': '#E3E7EF',
  '--sun': '#FFC83D', '--coral': '#FF5A4E', '--mint': '#16C2A3', '--sky': '#59B7FF', '--sky-soft': '#E6F3FF',
  '--steel': '#C9D2E3', '--ground': '#EEF1F6', '--shadow': '#DCE2EC',
  '--s1': '4px', '--s2': '8px', '--s3': '12px', '--s4': '16px', '--s5': '24px',
  '--s6': '32px', '--s7': '48px', '--s8': '64px', '--s9': '96px', '--r1': '10px', '--r2': '16px', '--r3': '28px',
};

const SYSTEM_STACK = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';

const tokens = () => {
  const root = /:root\{([^}]*)\}/.exec(STYLES);
  assert.ok(root, 'styles.mjs has no :root block');
  return Object.fromEntries([...root[1].matchAll(/(--[\w-]+):([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};

/** WCAG 2 relative luminance of a #RRGGBB colour. */
function luminance(hex) {
  const [r, g, bl] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

/** WCAG 2 contrast ratio between two #RRGGBB colours. */
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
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

/** Every `@keyframes name{…}` in `css`: name → body (balanced braces). */
function keyframes(css) {
  const out = {};
  for (const m of css.matchAll(/@keyframes ([\w-]+)\{/g)) {
    let i = m.index + m[0].length;
    const from = i;
    for (let depth = 1; depth > 0; i += 1) {
      if (css[i] === '{') depth += 1;
      if (css[i] === '}') depth -= 1;
    }
    out[m[1]] = css.slice(from, i - 1);
  }
  return out;
}

/** Seconds from a CSS time such as `3.2s` or `800ms`. */
const seconds = (t) => (t.endsWith('ms') ? Number.parseFloat(t) / 1000 : Number.parseFloat(t));

/** rem value of a clamp(min, preferred vw, max) at a viewport width in px (1rem = 16px). */
function clampAt(expr, widthPx) {
  const m = /^clamp\(([\d.]+)rem,([\d.]+)vw,([\d.]+)rem\)$/.exec(expr);
  assert.ok(m, `not a clamp(rem,vw,rem): ${expr}`);
  const [min, vw, max] = m.slice(1).map(Number);
  return Math.min(max, Math.max(min, (vw * widthPx) / 100 / 16));
}

function buildCommitted() {
  const outDir = path.join(mkdtempSync(path.join(os.tmpdir(), 'llvault-design-')), 'dist');
  build({ root: repoRoot, outDir });
  return {
    outDir,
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

test('design: colour, spacing and radius tokens are the approved Sunny Works values', () => {
  const t = tokens();
  for (const [name, value] of Object.entries(CONCEPT_TOKENS)) {
    assert.equal(t[name]?.toUpperCase(), value.toUpperCase(), `${name} drifted from the approved concept`);
  }
});

test('design (AC3): the page background is light (relative luminance ≥ 0.85)', () => {
  const t = tokens();
  for (const name of ['--bg', '--surface', '--surface-warm']) {
    assert.ok(luminance(t[name]) >= 0.85, `${name} luminance is ${luminance(t[name]).toFixed(3)}, needs ≥ 0.85`);
  }
});

test('design (AC3): token colour pairs keep the contrast promised in the UX specification', () => {
  const t = tokens();
  // Body text and links on every surface they sit on: ≥ 4.5:1.
  const body = [
    ['--text', '--bg'], ['--muted', '--bg'], ['--accent', '--bg'],
    ['--text', '--surface'], ['--muted', '--surface'], ['--accent', '--surface'],
    ['--text', '--surface-warm'], ['--muted', '--surface-warm'], ['--accent', '--surface-warm'],
    ['--on-accent', '--accent'], ['--bg', '--text'], ['--text', '--sun'],
  ];
  for (const [fg, bg] of body) {
    const ratio = contrast(t[fg], t[bg]);
    assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ≥ 4.5:1`);
  }
  // Large headings, focus ring and UI boundaries: ≥ 3:1.
  for (const [fg, bg] of [['--accent', '--bg'], ['--accent', '--surface'], ['--accent', '--surface-warm'], ['--border', '--bg'], ['--text', '--bg']]) {
    const ratio = contrast(t[fg], t[bg]);
    assert.ok(ratio >= 3, `${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ≥ 3:1`);
  }
  assert.equal(t['--print-bg'].toUpperCase(), '#FFFFFF');
  assert.equal(t['--print-text'].toUpperCase(), '#000000');
});

test('design: focus ring, 44px touch targets and page shell follow the concept', () => {
  assert.match(rule(STYLES, 'a:focus-visible'), /outline:3px solid var\(--accent\);outline-offset:3px/);
  assert.match(rule(STYLES, '.pause-input:focus-visible+.pause-label'), /outline:3px solid var\(--accent\);outline-offset:3px/);
  for (const sel of ['.brand', '.appnav a', '.toc a', '.cta', '.btn', '.foot a', '.card li a', '.pause-label']) {
    const h = /min-height:(\d+)px/.exec(rule(STYLES, sel));
    assert.ok(h && Number(h[1]) >= 44, `${sel} must be at least 44px tall`);
  }
  assert.match(rule(STYLES, 'body'), /background:var\(--bg\);color:var\(--text\)/);
  assert.match(rule(STYLES, 'body'), /overflow-wrap:break-word/);
  assert.match(rule(STYLES, '.summary'), /background:var\(--surface-warm\)/);
  assert.match(rule(STYLES, '.summary'), /border-left:4px solid var\(--sun\)/);
  assert.match(rule(STYLES, '.chip'), /border-radius:999px/);
  assert.match(rule(STYLES, '.appnav a[aria-current="page"]'), /box-shadow:inset 0 -3px 0 var\(--sun\)/);
});

test('design (AC4): h1 uses the system font stack at weight 800–900; the home hero h1 is ≥ 2.5rem at 390px and ≥ 4rem at 1280px', () => {
  const t = tokens();
  assert.equal(t['--font'], SYSTEM_STACK);
  assert.match(rule(STYLES, 'body'), /font:400 1\.0625rem\/1\.6 var\(--font\)/);
  const h1 = rule(STYLES, 'h1');
  assert.match(h1, /font-family:var\(--font\)/);
  const weight = /font-weight:var\(--display\)/.test(h1) ? Number(t['--display']) : Number(/font-weight:(\d+)/.exec(h1)?.[1]);
  assert.ok(weight >= 800 && weight <= 900, `h1 weight is ${weight}`);
  const hero = /font-size:(clamp\([^;]+\))/.exec(rule(STYLES, '.hero h1'))[1];
  assert.ok(clampAt(hero, 390) >= 2.5, `home h1 at 390px is ${clampAt(hero, 390)}rem`);
  assert.ok(clampAt(hero, 1280) >= 4, `home h1 at 1280px is ${clampAt(hero, 1280)}rem`);
  assert.doesNotMatch(STYLES, /@font-face|@import|url\(/);
  const b = buildCommitted();
  try {
    assert.match(b.read(PAGES.home), /<div class="head hero">\s*<h1>/, 'home h1 sits in the hero');
    const files = readdirSync(b.outDir, { recursive: true }).map(String);
    assert.deepEqual(files.filter((f) => /\.(woff2?|ttf|otf|eot)$/i.test(f)), [], 'no font file in dist/');
  } finally { b.cleanup(); }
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
  assert.doesNotMatch(withoutMotionBlock, /transition:|scroll-behavior:smooth|animation:|animation-[\w-]+:|@keyframes/);
  const print = media('print');
  assert.match(rule(print, 'body'), /background:var\(--print-bg\);color:var\(--print-text\)/);
  const hidden = /(?:^|\})\s*([^{}]*)\{display:none\}/.exec(print)[1].split(',');
  for (const sel of ['.skip', '.appnav', '.toc', '.foot ul', '.mark', '.motion-bar', '.stage', '.scene', 'svg']) {
    assert.ok(hidden.includes(sel), `print must hide ${sel}`);
  }
});

test('design (AC16): keyframes animate only transform and opacity, cycles last ≥ 2s, nothing flashes > 3 times per second', () => {
  const motion = media('(prefers-reduced-motion:no-preference)');
  const frames = keyframes(motion);
  assert.ok(Object.keys(frames).length > 0, 'the motion block defines keyframes');
  assert.deepEqual(Object.keys(keyframes(STYLES)), Object.keys(frames), 'every @keyframes sits in the motion block');
  for (const [name, body] of Object.entries(frames)) {
    const props = [...body.matchAll(/([\w-]+):[^;{}]+/g)].map((m) => m[1]);
    for (const p of props) assert.ok(p === 'transform' || p === 'opacity', `@keyframes ${name} animates ${p}`);
  }
  const used = [...motion.matchAll(/animation:([\w-]+) ([\d.]+m?s)/g)];
  assert.ok(used.length > 0);
  const cycle = {};
  for (const [, name, time] of used) {
    assert.ok(frames[name], `animation uses unknown keyframes ${name}`);
    assert.ok(seconds(time) >= 2, `animation ${name} loops every ${time}, needs ≥ 2s`);
    cycle[name] = Math.min(cycle[name] ?? Infinity, seconds(time));
  }
  for (const [, time] of motion.matchAll(/animation-duration:([\d.]+m?s)/g)) {
    assert.ok(seconds(time) >= 2, `animation-duration ${time} is shorter than 2s`);
  }
  // Flashes: count the opacity dips (a fall followed by a rise) in one cycle.
  for (const [name, body] of Object.entries(frames)) {
    const stops = [];
    for (const m of body.matchAll(/([\d%,\s]+|to|from)\{([^}]*)\}/g)) {
      const op = /opacity:([\d.]+)/.exec(m[2]);
      if (!op) continue;
      for (const k of m[1].split(',')) {
        const at = k.trim() === 'to' ? 100 : k.trim() === 'from' ? 0 : Number.parseFloat(k);
        stops.push([at, Number(op[1])]);
      }
    }
    stops.sort((a, b) => a[0] - b[0]);
    let dips = 0;
    for (let i = 1; i < stops.length - 1; i += 1) {
      if (stops[i][1] < stops[i - 1][1] && stops[i][1] < stops[i + 1][1]) dips += 1;
    }
    if (dips > 0 && cycle[name]) {
      assert.ok(dips / cycle[name] <= 3, `@keyframes ${name} flashes ${dips / cycle[name]} times per second`);
    }
  }
});

test('design: the pause control pauses every animation without JavaScript', () => {
  const motion = media('(prefers-reduced-motion:no-preference)');
  assert.match(motion, /main:has\(#motion-pause:checked\) \*,#motion-pause:checked~\.story \*\{animation-play-state:paused\}/);
});


test('design: every page has the shared shell — skip link first, landmarks, one H1', () => {
  const b = buildCommitted();
  try {
    for (const [name, file] of Object.entries(PAGES)) {
      const page = b.read(file);
      const body = /<body>([\s\S]*)<\/body>/.exec(page)[1];
      const firstFocusable = /<(a|button|input|select|textarea)\b[^>]*>/.exec(body)[0];
      assert.equal(firstFocusable, '<a class="skip" href="#content">', `${name}: skip link must come first`);
      assert.match(page, /<header class="site">[\s\S]*<a class="brand" href="\/"><svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">[\s\S]*?<\/svg>LLVault Studio<\/a>/, `${name}: wordmark with the decorative robot-head mark`);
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
