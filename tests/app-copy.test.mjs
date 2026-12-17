// Optional per-app copy (about, dataNotes, purchase, faq): validated with file and field,
// rendered on the privacy and support pages, and absent when the fields are left out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import { validateApp } from '../src/data/validate.mjs';
import { makeProject, appFixture } from './helpers/fixture.mjs';

const FILE = 'apps/puzzle-garden.json';
const errorsOf = (app) => validateApp(app, FILE, 'puzzle-garden').map((e) => `${e.field}: ${e.message}`);

const COPY = {
  about: 'Puzzle Garden is a calm game about <growing> plants.',
  dataNotes: ['No servers at all.', 'No permissions.'],
  purchase: 'One optional purchase unlocks the greenhouse.',
  faq: [
    { question: 'How do I restore?', answer: 'Tap Restore.' },
    { question: 'Refunds?', answer: 'Ask Apple at', link: { label: 'reportaproblem.apple.com', url: 'https://reportaproblem.apple.com/' } },
  ],
};

function buildWith(app) {
  const p = makeProject({ apps: { 'puzzle-garden': app } });
  build({ root: p.root, outDir: p.dist });
  const read = (rel) => readFileSync(path.join(p.dist, rel), 'utf8');
  return { privacy: read('puzzle-garden/privacy/index.html'), support: read('puzzle-garden/support/index.html'), cleanup: p.cleanup };
}

test('app copy: valid optional fields pass, and leaving them out passes', () => {
  assert.deepEqual(errorsOf(appFixture(COPY)), []);
  assert.deepEqual(errorsOf(appFixture()), []);
});

test('app copy: bad optional fields name the field', () => {
  const errs = errorsOf(appFixture({
    about: '', purchase: 3, dataNotes: ['ok', ''],
    faq: [{ question: 'Q' }, 'x', { question: 'Q', answer: 'A', link: { label: 'L', url: 'http://example.com/' } }],
  }));
  for (const field of ['about', 'purchase', 'dataNotes[1]', 'faq[0].answer', 'faq[1]', 'faq[2].link.url']) {
    assert.ok(errs.some((e) => e.startsWith(`${field}:`)), `${field} reported in ${JSON.stringify(errs)}`);
  }
  assert.ok(errorsOf(appFixture({ faq: {} })).some((e) => e.startsWith('faq:')));
  assert.ok(errorsOf(appFixture({ dataNotes: 'x' })).some((e) => e.startsWith('dataNotes:')));
});

test('app copy: the privacy page shows the notes, and the purchase under third parties without an eighth section', () => {
  const b = buildWith(appFixture(COPY));
  try {
    assert.match(b.privacy, /<li>No servers at all\.<\/li>\s*<li>No permissions\.<\/li>/);
    const third = /<section id="third-parties"[^>]*>([\s\S]*?)<\/section>/.exec(b.privacy)[1];
    assert.match(third, /<h3>In-app purchase<\/h3>\s*<p>One optional purchase unlocks the greenhouse\.<\/p>/);
    assert.equal([...b.privacy.matchAll(/<section id=/g)].length, 7);
    assert.match(b.privacy, /<h2 id="h-retention">What stays on your device<\/h2>/);
    assert.equal([...b.privacy.matchAll(/<h1\b/g)].length, 1);
  } finally {
    b.cleanup();
  }
});

test('app copy: the support page shows the about lede (escaped) and every question, with outside links in a new tab', () => {
  const b = buildWith(appFixture(COPY));
  try {
    assert.match(b.support, /<p class="lede">Puzzle Garden is a calm game about &lt;growing&gt; plants\.<\/p>/);
    assert.match(b.support, /<h2 id="h-questions">Common questions<\/h2>/);
    assert.equal([...b.support.matchAll(/<div class="qa">/g)].length, 2);
    assert.match(b.support, /<h3>How do I restore\?<\/h3>\s*<p>Tap Restore\.<\/p>/);
    assert.match(b.support, /Ask Apple at <a href="https:\/\/reportaproblem\.apple\.com\/" target="_blank" rel="noopener">reportaproblem\.apple\.com<span class="sr-only"> \(opens in a new tab\)<\/span>/);
    assert.ok(b.support.indexOf('id="questions"') < b.support.indexOf('id="contact"'), 'questions come before contact');
    assert.match(b.support, /<meta name="description" content="Help with Puzzle Garden: answers to common questions/);
  } finally {
    b.cleanup();
  }
});

test('app copy: without the optional fields there is no lede, no questions and no purchase text', () => {
  const b = buildWith(appFixture());
  try {
    assert.doesNotMatch(b.support, /class="lede"|id="questions"/);
    assert.doesNotMatch(b.privacy, /In-app purchase/);
  } finally {
    b.cleanup();
  }
});
