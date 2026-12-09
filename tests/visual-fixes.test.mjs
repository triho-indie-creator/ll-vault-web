// Visual review fixes for the Sunny Works pages: header tagbar, the puzzled Rivet and ink
// pill on 404, a pause switch that shows its checked state at once, and rail jumps that
// land the section heading near the top of the screen.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { STYLES } from '../src/render/styles.mjs';
import { mascotPuzzled } from '../src/render/art/mascot.mjs';
import { repoRoot } from './helpers/fixture.mjs';

let out;
const read = (rel) => readFileSync(path.join(out, 'dist', rel), 'utf8');
const header = (page) => /<header class="site">([\s\S]*?)<\/header>/.exec(page)[1];

before(() => {
  out = mkdtempSync(path.join(os.tmpdir(), 'llvault-visual-'));
  build({ root: repoRoot, outDir: path.join(out, 'dist') });
});
after(() => rmSync(out, { recursive: true, force: true }));

/** Declarations of every rule whose selector list holds `selector` exactly (top level or nested). */
function declsFor(css, selector) {
  const found = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (m[1].split(',').map((s) => s.trim()).includes(selector)) found.push(m[2]);
  }
  return found.join(';');
}

test('header: pages without an app nav show the "Games · Apps · Web" tagbar on the right', () => {
  for (const rel of ['index.html', 'privacy/index.html', '404.html']) {
    assert.match(header(read(rel)), /<\/a>\s*<p class="tagbar">Games · Apps · Web<\/p>\s*<\/div>/, rel);
  }
  for (const rel of ['stickerpost/privacy/index.html', 'stickerpost/support/index.html']) {
    const h = header(read(rel));
    assert.doesNotMatch(h, /tagbar/, `${rel}: the app nav takes the right side`);
    assert.match(h, /<nav class="appnav"/, rel);
  }
  assert.match(declsFor(STYLES, '.site-inner'), /justify-content:space-between/);
  assert.match(declsFor(STYLES, '.tagbar'), /color:var\(--muted\)/);
});

test('404: a decorative puzzled Rivet with a "?" bubble sits above the h1; only the blink moves', () => {
  const svg = String(mascotPuzzled());
  assert.match(svg, /^<svg viewBox="[^"]+" aria-hidden="true" focusable="false">/);
  assert.doesNotMatch(svg, /role="img"|<title/);
  assert.match(svg, /<text\b[^>]*>\?<\/text>/, 'the question-mark bubble');
  assert.match(svg, /class="f-sun o"/, 'the hard hat');
  assert.match(svg, /class="limb"/, 'the arm raised to the hat');
  const motion = [...svg.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/))
    .filter((c) => ['wave', 'lamp', 'idle', 'bob', 'gear', 'puff', 'wheel', 'spin', 'drift'].includes(c));
  assert.deepEqual(motion, [], 'no motion other than blink');
  assert.match(svg, /class="blink"/);
  assert.doesNotMatch(svg, /\s(?:fill|stroke|style)=/, 'colours come from paint classes');

  const page = read('404.html');
  assert.match(page, /<main id="content" class="page single lost">\s*<div class="head">\s*<div class="lost-art"><svg[^>]*aria-hidden="true"[\s\S]*?<\/svg><\/div>\s*<h1>Page not found<\/h1>/);
  assert.match(declsFor(STYLES, '.lost-art svg'), /width:100%/);
});

test('404: "Go to the home page" is the ink pill, plain black in print', () => {
  const pill = declsFor(STYLES, '.lost .cta');
  assert.match(pill, /background:var\(--text\);color:var\(--bg\)/);
  assert.match(pill, /min-height:52px/);
  const print = STYLES.slice(STYLES.indexOf('@media print{'));
  assert.match(declsFor(print, '.lost .cta'), /background:none;color:var\(--print-text\)/);
});

test('pause switch: checked state shows at once (knob right, warm label) with no transition on the switch', () => {
  assert.match(declsFor(STYLES, '.pause-input:checked~.motion-wrap>.motion-bar>.pause-label>.sw::after'), /transform:translateX\(16px\)/);
  assert.match(declsFor(STYLES, '.pause-input:checked~.motion-wrap>.motion-bar>.pause-label'), /background:var\(--surface-warm\)/);
  for (const sel of ['.pause-label', '.pause-label .sw', '.pause-label .sw::after']) {
    assert.doesNotMatch(declsFor(STYLES, sel), /transition/, `${sel} has no transition`);
  }
});

test('rail jumps: later sections land their heading --s5 below the top; smooth scroll only on home', () => {
  assert.match(declsFor(STYLES, '.body section+section'), /scroll-margin-top:calc\(var\(--s5\) - var\(--s6\)\)/,
    'the --s6 padding above the heading is taken out of the scroll margin');
  assert.match(declsFor(STYLES, '.body section+section'), /margin-top:var\(--s6\)/);
  assert.doesNotMatch(STYLES, /(?:^|[}\s])html\{scroll-behavior:smooth\}/, 'legal pages jump at once');
  assert.match(declsFor(STYLES, 'html:has(main.home)'), /scroll-behavior:smooth/);
});
