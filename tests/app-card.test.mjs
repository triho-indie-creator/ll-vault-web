// An app's optional home page card (apps/<slug>.json → card): validated with file and field,
// shown among the products in one `order`, with the App Store link outside and the app's own
// support and privacy pages inside; never shown while the app is unlisted or has no store link.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { build, BuildFailure } from '../src/build.mjs';
import { validateApp } from '../src/data/validate.mjs';
import { appAsProduct } from '../src/data/load.mjs';
import { makeProject, appFixture } from './helpers/fixture.mjs';

const STORE = 'https://apps.apple.com/app/id123';
const card = (overrides = {}) => ({
  kind: 'Game',
  tagline: 'A calm garden puzzle',
  description: 'Grow a garden one tile at a time.',
  platforms: ['iPhone', 'iPad'],
  highlights: ['No ads'],
  storeUrl: STORE,
  ...overrides,
});
const product = (overrides = {}) => ({
  slug: 'moss-garden', name: 'Moss Garden', listed: true, kind: 'Game', tagline: 'Grow a quiet garden',
  description: 'Plant moss.', platforms: ['Web'], highlights: [],
  links: [{ label: 'Play', url: 'https://moss.example.com/' }],
  ...overrides,
});
const fieldsOf = (app) => validateApp(app, 'apps/puzzle-garden.json', 'puzzle-garden').map((e) => e.field);

function buildWith(app, products = {}) {
  const p = makeProject({ apps: { 'puzzle-garden': app } });
  for (const [name, value] of Object.entries(products)) p.write(`products/${name}.json`, value);
  build({ root: p.root, outDir: p.dist });
  const read = (rel) => readFileSync(path.join(p.dist, rel), 'utf8');
  return { home: read('index.html'), llms: read('llms.txt'), cleanup: p.cleanup };
}

test('app card: a complete card is valid; every broken field is named', () => {
  assert.deepEqual(fieldsOf(appFixture({ card: card() })), []);
  assert.deepEqual(fieldsOf(appFixture({ card: card({ kind: '' }) })), ['card.kind']);
  assert.deepEqual(fieldsOf(appFixture({ card: card({ platforms: [] }) })), ['card.platforms']);
  assert.deepEqual(fieldsOf(appFixture({ card: card({ platforms: 'iPhone' }) })), ['card.platforms']);
  assert.deepEqual(fieldsOf(appFixture({ card: card({ highlights: ['ok', ''] }) })), ['card.highlights[1]']);
  assert.deepEqual(fieldsOf(appFixture({ card: card({ order: 0 }) })), ['card.order']);
  assert.deepEqual(fieldsOf(appFixture({ card: card({ storeUrl: 'http://apps.apple.com/app/id1' }) })), ['card.storeUrl']);
  assert.deepEqual(fieldsOf(appFixture({ card: 'yes' })), ['card']);
});

test('app card: a listed app with a card needs its App Store link; an unlisted one does not', () => {
  const { storeUrl, ...noStore } = card();
  assert.deepEqual(fieldsOf(appFixture({ listed: true, card: noStore })), ['card.storeUrl']);
  assert.deepEqual(fieldsOf(appFixture({ listed: false, card: noStore })), []);
  const p = makeProject({ apps: { 'puzzle-garden': appFixture({ listed: true, card: noStore }) } });
  try {
    assert.throws(() => build({ root: p.root, outDir: p.dist }), (e) => e instanceof BuildFailure
      && e.errors.some((x) => x.file === 'apps/puzzle-garden.json' && x.field === 'card.storeUrl'));
  } finally {
    p.cleanup();
  }
});

test('app card: links are the App Store (outside) then support and privacy (this site)', () => {
  const item = appAsProduct({ ...appFixture({ card: card({ art: 'hatchling', order: 2 }) }), file: 'apps/puzzle-garden.json' });
  assert.deepEqual(item.links, [
    { label: 'App Store', url: STORE },
    { label: 'Support', url: '/puzzle-garden/support/', local: true },
    { label: 'Privacy policy', url: '/puzzle-garden/privacy/', local: true },
  ]);
  assert.equal(item.art, 'hatchling');
  assert.equal(item.artField, 'card.art');
  assert.equal(item.order, 2);
  const { storeUrl, ...noStore } = card();
  assert.equal(appAsProduct({ ...appFixture({ listed: false, card: noStore }), file: 'x' }).links[0].label, 'Support');
});

test('app card: the home page shows the app as a feature card, first by order, and as the latest release', () => {
  const b = buildWith(appFixture({ card: card({ order: 1 }) }), { 'moss-garden': product({ order: 2 }) });
  try {
    const features = [...b.home.matchAll(/<li class="feature"[\s\S]*?<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
    assert.deepEqual(features, ['Puzzle Garden', 'Moss Garden']);
    assert.match(b.home, /<span class="latest-name">Puzzle Garden<span class="latest-line"> · A calm garden puzzle<\/span>/);
    assert.match(b.home, /<a class="pill solid" href="https:\/\/apps\.apple\.com\/app\/id123" target="_blank" rel="noopener">App Store<span class="sr-only"> for Puzzle Garden \(opens in a new tab\)<\/span>/);
    assert.match(b.home, /<a class="pill" href="\/puzzle-garden\/support\/">Support<span class="sr-only"> for Puzzle Garden<\/span><\/a>/);
    assert.match(b.home, /<a class="pill" href="\/puzzle-garden\/privacy\/">Privacy policy<span class="sr-only"> for Puzzle Garden<\/span><\/a>/);
    assert.doesNotMatch(b.home, /href="\/puzzle-garden\/[a-z]+\/" target=/, 'own pages open in the same tab');
    assert.doesNotMatch(b.home, /<li class="card">/, 'no plain card as well');
    assert.doesNotMatch(b.home, /itemprop="sameAs" content="\/puzzle-garden/, 'sameAs only for outside links');
    assert.match(b.llms, /- \[Puzzle Garden\]\(https:\/\/apps\.apple\.com\/app\/id123\): Game, iPhone, iPad\./);
    assert.match(b.llms, /  - \[Support\]\(https:\/\/[^)]+\/puzzle-garden\/support\/\)/);
    assert.equal((b.llms.match(/Puzzle Garden/g) || []).length, 1, 'listed once in llms.txt');
  } finally {
    b.cleanup();
  }
});

test('app card: an unlisted app with a card is not on the home page or in llms.txt', () => {
  const { storeUrl, ...noStore } = card();
  const b = buildWith(appFixture({ listed: false, card: { ...noStore, order: 1 } }), { 'moss-garden': product({ order: 2 }) });
  try {
    assert.doesNotMatch(b.home, /Puzzle Garden/);
    assert.doesNotMatch(b.llms, /Puzzle Garden/);
    assert.match(b.home, /<span class="latest-name">Moss Garden/);
  } finally {
    b.cleanup();
  }
});

test('app card: an unknown drawing stops the build with the app file and field', () => {
  const p = makeProject({ apps: { 'puzzle-garden': appFixture({ card: card({ art: 'nope' }) }) } });
  try {
    assert.throws(() => build({ root: p.root, outDir: p.dist }), (e) => e instanceof BuildFailure
      && e.errors.some((x) => x.file === 'apps/puzzle-garden.json' && x.field === 'card.art'));
  } finally {
    p.cleanup();
  }
});

test('validator: a list field given as an object is reported, not a crash', () => {
  assert.deepEqual(fieldsOf(appFixture({ thirdParties: {} })), ['thirdParties']);
  assert.deepEqual(fieldsOf(appFixture({ dataNotes: 'x' })), ['dataNotes']);
});

test('app card: the committed Sticker Post card is valid, hidden until released, and drawn from the game art', async () => {
  const { repoRoot } = await import('./helpers/fixture.mjs');
  const { PRODUCT_ART } = await import('../src/render/art/products.mjs');
  const app = JSON.parse(readFileSync(path.join(repoRoot, 'apps/stickerpost.json'), 'utf8'));
  assert.deepEqual(fieldsOf({ ...app, slug: 'puzzle-garden' }), []);
  assert.ok(app.card.art in PRODUCT_ART, `${app.card.art} is a known drawing`);
  if (!app.listed) assert.equal(app.card.storeUrl, undefined, 'no App Store link before release');
  const svg = String(PRODUCT_ART[app.card.art]());
  // The pigeon's body path from the game (StickerPost src/art/pigeon.tsx), inside the .sp colour scope.
  assert.ok(svg.includes('M7 31 Q6 18 19 17 Q17 6 28 5 Q40 5 40 17'), 'the game pigeon');
  assert.match(svg, /<g class="sp">/);
});
