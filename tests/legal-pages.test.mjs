// AC5 (T6): the legal pages and 404 in the Sunny Works light theme keep their reading aids —
// the 'On this page' rail (seven sections in order, sticky beside the 42rem column from 64rem),
// the short-version note and the Data Not Collected chip — and print black on white with
// animations and decoration (mascot, scenes, pause control) hidden.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { STYLES } from '../src/render/styles.mjs';
import { repoRoot } from './helpers/fixture.mjs';

const LEGAL = {
  'site privacy': 'privacy/index.html',
  'app privacy': 'stickerpost/privacy/index.html',
  'app support': 'stickerpost/support/index.html',
  'not found': '404.html',
};
const APP_SECTIONS = ['data-collected', 'third-parties', 'retention', 'your-choices', 'children', 'responsible-party', 'changes'];

let out;
const read = (rel) => readFileSync(path.join(out, 'dist', rel), 'utf8');

before(() => {
  out = mkdtempSync(path.join(os.tmpdir(), 'llvault-legal-'));
  build({ root: repoRoot, outDir: path.join(out, 'dist') });
});
after(() => rmSync(out, { recursive: true, force: true }));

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

/** All declarations for rules whose selector list contains `selector` (exact item). */
function declsFor(css, selector) {
  const found = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (m[1].split(',').map((s) => s.trim()).includes(selector)) found.push(m[2]);
  }
  return found.join(';');
}

/** Class names that carry an animation in the motion block, e.g. "wave", "lamp". */
const animatedClasses = () => [...new Set([...media('(prefers-reduced-motion:no-preference)')
  .matchAll(/\.([\w-]+)(?:\.[\w-]+)*\{animation:/g)].map((m) => m[1]))];

test('AC5: the app privacy page keeps the rail of seven sections in page order with resolving anchors', () => {
  const page = read(LEGAL['app privacy']);
  assert.match(page, /<main id="content" class="page">/);
  const toc = /<aside class="toc">\s*<nav aria-labelledby="toc-title">\s*<h2 id="toc-title">On this page<\/h2>([\s\S]*?)<\/aside>/.exec(page);
  assert.ok(toc, 'the On this page rail is present');
  const anchors = [...toc[1].matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(anchors, APP_SECTIONS);
  const sections = [...page.matchAll(/<section id="([\w-]+)"/g)].map((m) => m[1]);
  assert.deepEqual(sections, APP_SECTIONS, 'sections appear in rail order');
  // The rail comes after the head and before the reading column.
  assert.ok(page.indexOf('class="head"') < page.indexOf('class="toc"'));
  assert.ok(page.indexOf('class="toc"') < page.indexOf('class="body"'));
});

test('AC5: the rail is sticky beside the 42rem reading column from 64rem and a box on phones', () => {
  const desktop = media('(min-width:64rem)');
  assert.match(declsFor(desktop, '.page'), /grid-template-columns:15rem minmax\(0,42rem\)/);
  assert.match(declsFor(desktop, '.page'), /grid-template-areas:"\. head" "toc body"/);
  assert.match(declsFor(desktop, '.toc nav'), /position:sticky;top:var\(--s5\)/);
  assert.match(declsFor(STYLES, '.body'), /max-width:42rem/);
  assert.match(declsFor(STYLES, '.toc nav'), /border:1px solid var\(--border\);border-radius:var\(--r2\)/);
  assert.match(declsFor(STYLES, '.toc a'), /min-height:44px/);
  assert.match(declsFor(STYLES, '.toc a::before'), /background:var\(--sun\)/, 'rail numbers sit in a sun badge');
  assert.match(declsFor(STYLES, '.body section'), /scroll-margin-top:var\(--s5\)/);
});

test('AC5: the short-version note and the Data Not Collected chip use the light theme', () => {
  const page = read(LEGAL['app privacy']);
  assert.match(page, /<div class="summary" role="note" aria-labelledby="short">\s*<h2 id="short">The short version<\/h2>[\s\S]*?<span class="chip">App Store privacy label: Data Not Collected<\/span>\s*<\/div>/);
  assert.match(read(LEGAL['site privacy']), /<div class="summary" role="note" aria-labelledby="short">/);
  const summary = declsFor(STYLES, '.summary');
  assert.match(summary, /background:var\(--surface-warm\)/);
  assert.match(summary, /border-left:4px solid var\(--sun\)/);
  const chip = declsFor(STYLES, '.chip');
  assert.match(chip, /background:var\(--bg\)/);
  assert.match(chip, /color:var\(--text\)/);
  assert.match(chip, /border-radius:999px/);
});

test('AC5: legal pages and 404 carry no animation outside hidden SVG art and no home decoration', () => {
  const classes = animatedClasses();
  assert.ok(classes.includes('wave') && classes.includes('item'), `animated classes: ${classes}`);
  for (const [name, file] of Object.entries(LEGAL)) {
    const page = read(file);
    assert.doesNotMatch(page, /id="motion-pause"|class="(?:stage|scene|story|motion-bar|bubble)[\s"]/, `${name}: no home decoration`);
    const outsideSvg = page.replace(/<svg[\s\S]*?<\/svg>/g, '');
    for (const m of outsideSvg.matchAll(/class="([^"]*)"/g)) {
      for (const c of m[1].split(/\s+/)) assert.ok(!classes.includes(c), `${name}: animated class .${c} outside an SVG`);
    }
  }
});

test('AC5: print renders black text on white with animation, art and navigation hidden', () => {
  const print = media('print');
  assert.match(declsFor(print, 'body'), /background:var\(--print-bg\);color:var\(--print-text\)/);
  for (const sel of ['svg', '.stage', '.scene', '.motion-bar', '.bubble', '.brand svg', '.skip', '.appnav', '.toc', '.foot ul']) {
    assert.match(declsFor(print, sel), /display:none/, `print hides ${sel}`);
  }
  for (const sel of ['a', '.updated time', '.chip', '.deadlines strong', '.muted', '.updated', '.eyebrow', '.facts dt', '.datatable th', '.summary h2', '.cta']) {
    assert.match(declsFor(print, sel), /color:var\(--print-text\)/, `print colours ${sel} black`);
  }
  for (const sel of ['.summary', '.deadlines', '.chip', '.cta', '.foot']) {
    assert.match(declsFor(print, sel), /background:none/, `print drops the ${sel} background`);
  }
  assert.match(declsFor(print, 'h1 .mark-word'), /background:none/);
  assert.match(declsFor(print, '.page'), /display:block/, 'print drops the rail grid');
  assert.match(declsFor(print, '.body a[href^="/"]::after'), /content:" \(llvault\.com" attr\(href\) "\)"/);
  // Animated elements are all inside SVGs, which print hides; nothing animates in print.
  assert.doesNotMatch(print, /animation|@keyframes|transition/);
});
