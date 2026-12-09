// Home page scroll story (AC12, AC4, AC15): hero with h1 and mascot, the no-JS pause
// control before the first scene, 3–5 story sections each with one h2 and one inline SVG
// scene, then the Apps section; dist/index.html stays under 120 KB.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { SCENES } from '../src/render/art/scenes.mjs';
import { MASCOT_TITLE } from '../src/render/art/mascot.mjs';
import { repoRoot, makeProject, appFixture } from './helpers/fixture.mjs';

const textOf = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const mainOf = (markup) => /<main[^>]*>([\s\S]*?)<\/main>/.exec(markup)[1];

let tmp;
let home;
let homePath;

before(() => {
  tmp = mkdtempSync(path.join(os.tmpdir(), 'llvault-home-'));
  const outDir = path.join(tmp, 'dist');
  build({ root: repoRoot, outDir });
  homePath = path.join(outDir, 'index.html');
  home = readFileSync(homePath, 'utf8');
});
after(() => rmSync(tmp, { recursive: true, force: true }));

/** Top-level blocks of <main>, in order, as { tag, markup, index }. */
function storySections(main) {
  return [...main.matchAll(/<section class="story[^"]*"[^>]*>([\s\S]*?)<\/section>/g)];
}

test('[AC12] main holds the hero (h1 site name + mascot), the running band, 3–5 stories, then Apps, in that order', () => {
  const main = mainOf(home);
  const h1 = main.indexOf('<h1>');
  const mascot = main.indexOf('aria-labelledby="rivet-t"');
  const pause = main.indexOf('<div class="marquee">');
  const stories = storySections(main);
  const apps = main.indexOf('<section class="apps" id="apps"');
  assert.ok(h1 >= 0 && mascot > h1, 'h1 then the mascot SVG in the hero');
  assert.equal(textOf(/<h1>([\s\S]*?)<\/h1>/.exec(main)[1]), 'LLVault Studio');
  assert.ok(main.includes(`<title id="rivet-t">${MASCOT_TITLE}</title>`), 'mascot has its title');
  assert.ok(pause > mascot, 'running band after the hero');
  assert.ok(stories.length >= 3 && stories.length <= 5, `${stories.length} story sections`);
  assert.ok(pause < stories[0].index, 'running band before the first station');
  assert.ok(apps > stories.at(-1).index, 'Apps after the last story');
  assert.equal(main.match(/<h1\b/g).length, 1, 'one h1');
});

test('[AC12] each story section has exactly one h2 and one inline SVG scene with role=img and a title', () => {
  const stories = storySections(mainOf(home));
  assert.equal(stories.length, SCENES.length);
  stories.forEach((m, i) => {
    const body = m[1];
    assert.equal(body.match(/<h2\b/g)?.length, 1, `story ${i + 1}: one h2`);
    assert.equal(textOf(/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(body)[1]), SCENES[i].heading);
    assert.equal(body.match(/<svg\b/g)?.length, 1, `story ${i + 1}: one svg`);
    assert.match(body, new RegExp(`<svg viewBox="0 0 640 420" role="img" aria-labelledby="${SCENES[i].id}-t">\\s*<title id="${SCENES[i].id}-t">`));
  });
});

// Owner decision 2026-12-09: the scenes always run; the 'Pause animation' control is gone.
test('the home page has no pause control, form or script; the running band repeats its list once, hidden from assistive technology', () => {
  const main = mainOf(home);
  assert.doesNotMatch(home, /<input\b|<form\b|<script\b|motion-pause|Pause animation/i);
  const band = /<div class="marquee">([\s\S]*?)<\/div>\s*<\/div>/.exec(main)[1];
  const lists = band.match(/<ul[^>]*>/g);
  assert.deepEqual(lists, ['<ul>', '<ul aria-hidden="true">']);
  assert.match(band, /<li>Games<\/li><li>Apps<\/li><li>Websites<\/li>/);
});

test('[AC12] dist/index.html is at most 120 KB', () => {
  const size = statSync(homePath).size;
  assert.ok(size <= 120 * 1024, `index.html is ${size} bytes`);
});

test('[AC4] the home h1 sits in the hero with the yellow marker on the last word', () => {
  assert.match(home, /<div class="head hero">\s*<h1>LLVault <span class="mark-word">Studio<\/span><\/h1>/);
});

test('[AC15] page text, SVG titles and the pause label have no about, blog or news', () => {
  const titles = [...home.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/g)].map((m) => m[1]).join(' ');
  assert.doesNotMatch(`${textOf(home.replace(/<style>[\s\S]*?<\/style>/, ''))} ${titles}`, /\b(about|blog|news)\b/i);
});

test('[AC12] with no listed app the stories still show and Apps gives the empty state', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture({ listed: false }) } });
  try {
    build({ root: p.root, outDir: p.dist });
    const main = mainOf(readFileSync(path.join(p.dist, 'index.html'), 'utf8'));
    assert.equal(storySections(main).length, SCENES.length);
    assert.match(main, /href="#apps"/);
    const apps = main.slice(main.indexOf('id="apps"'));
    assert.match(apps, /No apps are listed yet\./);
    assert.match(apps, /href="\/privacy\/"/);
    assert.doesNotMatch(apps, /class="cards"/);
  } finally {
    p.cleanup();
  }
});
