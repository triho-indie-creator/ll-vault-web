// Products that live on their own website (products/<slug>.json): validation, the home
// page card with outside links, and the rule that no page or sitemap entry is generated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { build, BuildFailure } from '../src/build.mjs';
import { validateProduct, isHttpsUrl } from '../src/data/validate.mjs';
import { sortProducts } from '../src/data/load.mjs';
import { PRODUCT_ART, VALUE_ICONS, appIcon, plainArt } from '../src/render/art/products.mjs';
import { repoRoot, makeProject, siteFixture } from './helpers/fixture.mjs';

const productFixture = (overrides = {}) => ({
  slug: 'moss-garden',
  name: 'Moss Garden',
  listed: true,
  kind: 'Game',
  tagline: 'Grow a quiet garden',
  description: 'Plant moss, water it and watch a small garden grow day by day.',
  platforms: ['Web', 'iPhone'],
  highlights: ['Free to play'],
  links: [
    { label: 'Play in your browser', url: 'https://moss.example.com/play/' },
    { label: 'Privacy policy', url: 'https://moss.example.com/privacy/' },
  ],
  ...overrides,
});

const fields = (errors) => errors.map((e) => e.field);
const mainOf = (markup) => /<main[^>]*>([\s\S]*?)<\/main>/.exec(markup)[1];

function buildWith(product, name = 'moss-garden') {
  const p = makeProject();
  p.write(`products/${name}.json`, product);
  return p;
}

test('products: isHttpsUrl accepts only absolute https URLs', () => {
  assert.ok(isHttpsUrl('https://example.com/'));
  assert.ok(isHttpsUrl('https://apps.apple.com/app/id1'));
  for (const bad of ['http://example.com/', '/play/', 'example.com', 'https://', 'https://a b.com', 'javascript:alert(1)', 5, null]) {
    assert.ok(!isHttpsUrl(bad), String(bad));
  }
});

test('products: a complete file is valid; every broken field is named', () => {
  assert.deepEqual(validateProduct(productFixture(), 'products/moss-garden.json', 'moss-garden'), []);
  const check = (overrides) => fields(validateProduct(productFixture(overrides), 'products/moss-garden.json', 'moss-garden'));
  assert.deepEqual(check({ slug: 'Moss_Garden' }), ['slug']);
  assert.deepEqual(check({ slug: 'moss' }), ['slug']);
  assert.deepEqual(check({ name: '' }), ['name']);
  assert.deepEqual(check({ listed: 'yes' }), ['listed']);
  assert.deepEqual(check({ platforms: [] }), ['platforms']);
  assert.deepEqual(check({ highlights: ['ok', ''] }), ['highlights[1]']);
  assert.deepEqual(check({ links: [] }), ['links']);
  assert.deepEqual(check({ links: [{ label: 'Site', url: 'http://moss.example.com/' }] }), ['links[0].url']);
  assert.deepEqual(check({ links: [{ url: 'https://moss.example.com/' }] }), ['links[0].label']);
  assert.deepEqual(check({ art: 7 }), ['art']);
  assert.deepEqual(fields(validateProduct([], 'products/x.json', 'x')), ['(root)']);
});

test('products: a bad product file stops the build, names file and field, and leaves dist/ untouched', () => {
  for (const [product, expected] of [
    [productFixture({ links: [{ label: 'Site', url: 'moss.example.com' }] }), 'products/moss-garden.json: links[0].url:'],
    [productFixture({ art: 'dragon' }), 'products/moss-garden.json: art: "dragon" is not a known drawing.'],
  ]) {
    const p = buildWith(product);
    try {
      assert.throws(() => build({ root: p.root, outDir: p.dist }), (err) => {
        assert.ok(err instanceof BuildFailure);
        assert.ok(err.errors.some((e) => e.format().includes(expected)), err.errors.map((e) => e.format()).join('\n'));
        return true;
      });
      assert.ok(!existsSync(p.dist), 'dist/ not written');
    } finally { p.cleanup(); }
  }
});

test('products: a listed product is a home card with escaped text and outside https links; no page, no sitemap entry', () => {
  const p = buildWith(productFixture({ tagline: 'Grow <b>moss</b> & more' }));
  try {
    build({ root: p.root, outDir: p.dist });
    const main = mainOf(readFileSync(path.join(p.dist, 'index.html'), 'utf8'));
    const card = main.slice(main.indexOf('<li class="feature"'), main.indexOf('class="cards"'));
    assert.match(card, /<p class="kind">Game · Web, iPhone<\/p>\s*<h3>Moss Garden<\/h3>/);
    assert.match(card, /Grow &lt;b&gt;moss&lt;\/b&gt; &amp; more/);
    assert.match(card, /<a class="pill solid" href="https:\/\/moss\.example\.com\/play\/" target="_blank" rel="noopener">Play in your browser<span class="sr-only"> for Moss Garden \(opens in a new tab\)<\/span>/);
    assert.match(card, /<a class="pill" href="https:\/\/moss\.example\.com\/privacy\/" target="_blank" rel="noopener">Privacy policy<span class="sr-only"> for Moss Garden \(opens in a new tab\)<\/span>/);
    assert.match(card, /<svg viewBox="0 0 400 300" aria-hidden="true" focusable="false">/, 'plain drawing when art is not set');
    for (const [a] of main.matchAll(/<a [^>]*>/g)) {
      const outside = /href="https?:/.test(a);
      assert.equal(/target="_blank"/.test(a), outside, `only outside links open in a new tab: ${a}`);
      if (outside) assert.match(a, /rel="[^"]*noopener/, a);
    }
    assert.ok(main.indexOf('class="features"') < main.indexOf('class="cards"'), 'products first, then the apps');
    assert.ok(!existsSync(path.join(p.dist, 'moss-garden')), 'no page is generated for a product');
    assert.doesNotMatch(readFileSync(path.join(p.dist, 'sitemap.xml'), 'utf8'), /moss/);
  } finally { p.cleanup(); }
});

test('products: listed=false keeps a product off the home page', () => {
  const p = buildWith(productFixture({ listed: false }));
  try {
    build({ root: p.root, outDir: p.dist });
    const home = readFileSync(path.join(p.dist, 'index.html'), 'utf8');
    assert.doesNotMatch(home, /Moss Garden|class="features"/);
  } finally { p.cleanup(); }
});

test('products: the committed Genlar card links to genlar.app, the App Store and Google Play', () => {
  const genlar = JSON.parse(readFileSync(path.join(repoRoot, 'products/genlar.json'), 'utf8'));
  assert.deepEqual(validateProduct(genlar, 'products/genlar.json', 'genlar'), []);
  assert.ok(genlar.art in PRODUCT_ART);
  const urls = genlar.links.map((l) => l.url);
  for (const u of ['https://genlar.app/', 'https://genlar.app/play/', 'https://genlar.app/privacy/']) assert.ok(urls.includes(u), u);
  assert.ok(urls.some((u) => u.startsWith('https://apps.apple.com/app/id')), 'App Store link');
  assert.ok(urls.includes('https://play.google.com/store/apps/details?id=com.hodoantri.genlar'), 'Google Play link');
  assert.ok(genlar.platforms.includes('Android'), 'Android platform');
});

test('products: order must be a whole number from 1', () => {
  const check = (order) => fields(validateProduct(productFixture({ order }), 'products/moss-garden.json', 'moss-garden'));
  for (const ok of [1, 2, 10]) assert.deepEqual(check(ok), [], String(ok));
  for (const bad of [0, -1, 1.5, '1', null]) assert.deepEqual(check(bad), ['order'], String(bad));
});

test('products: cards follow order (1 first), then products without one in file-name order', () => {
  const got = sortProducts([
    { file: 'products/a.json' }, { file: 'products/z.json', order: 1 },
    { file: 'products/m.json', order: 2 }, { file: 'products/b.json' },
  ]).map((p) => p.file);
  assert.deepEqual(got, ['products/z.json', 'products/m.json', 'products/a.json', 'products/b.json']);
});

test('products: the home page shows Genlar first, then CineTrack with its own drawing', () => {
  const p = makeProject();
  try {
    for (const slug of ['genlar', 'cinetrack']) p.write(`products/${slug}.json`, JSON.parse(readFileSync(path.join(repoRoot, `products/${slug}.json`), 'utf8')));
    build({ root: p.root, outDir: p.dist });
    const home = mainOf(readFileSync(path.join(p.dist, 'index.html'), 'utf8'));
    assert.ok(home.indexOf('Genlar') < home.indexOf('CineTrack'), 'Genlar before CineTrack');
  } finally { p.cleanup(); }
});

test('products: the committed CineTrack card links to cinetrack.tv and its privacy policy', () => {
  const ct = JSON.parse(readFileSync(path.join(repoRoot, 'products/cinetrack.json'), 'utf8'));
  assert.deepEqual(validateProduct(ct, 'products/cinetrack.json', 'cinetrack'), []);
  assert.ok(ct.art in PRODUCT_ART);
  const urls = ct.links.map((l) => l.url);
  for (const u of ['https://cinetrack.tv/en', 'https://cinetrack.tv/en/privacy']) assert.ok(urls.includes(u), u);
});

test('products: every drawing is decorative inline SVG painted only by classes that styles.mjs defines', () => {
  const css = readFileSync(path.join(repoRoot, 'src/render/styles.mjs'), 'utf8');
  const all = [...Object.values(PRODUCT_ART), ...Object.values(VALUE_ICONS), appIcon, plainArt].map((f) => String(f()));
  for (const svg of all) {
    assert.match(svg, /^<svg viewBox="[^"]+" aria-hidden="true" focusable="false">/);
    assert.doesNotMatch(svg, /role="img"|<title|<use\b|<image\b|url\(|\s(?:href|src|fill|stroke|style)=/);
    for (const m of svg.matchAll(/class="([^"]+)"/g)) {
      for (const c of m[1].split(/\s+/)) assert.match(css, new RegExp(`\\.${c}(?![\\w-])`), `.${c} has a rule in styles.mjs`);
    }
  }
});

test('home: the "Latest release" pill names the first shown product, escaped, and is absent when nothing is shown', () => {
  const p = buildWith(productFixture({ name: 'Moss <Garden>' }));
  try {
    build({ root: p.root, outDir: p.dist });
    const main = mainOf(readFileSync(path.join(p.dist, 'index.html'), 'utf8'));
    const pill = /<a class="latest" href="#apps">[\s\S]*?<\/a>/.exec(main)[0];
    assert.match(pill, /Latest release/);
    assert.match(pill, /Moss &lt;Garden&gt;/);
    assert.match(pill, /Grow a quiet garden/);
  } finally {
    p.cleanup();
  }
  const empty = makeProject();
  empty.write('apps/puzzle-garden.json', { ...JSON.parse(readFileSync(path.join(empty.root, 'apps/puzzle-garden.json'), 'utf8')), listed: false });
  try {
    build({ root: empty.root, outDir: empty.dist });
    assert.ok(!readFileSync(path.join(empty.dist, 'index.html'), 'utf8').includes('class="latest"'));
  } finally {
    empty.cleanup();
  }
});

test('seo: llms.txt, canonical links and schema.org microdata are built from the data', () => {
  const p = buildWith(productFixture());
  try {
    build({ root: p.root, outDir: p.dist });
    const llms = readFileSync(path.join(p.dist, 'llms.txt'), 'utf8');
    assert.match(llms, /^# LLVault Studio\n/);
    assert.match(llms, /- \[Moss Garden\]\(https:\/\/moss\.example\.com\/play\/\): Game, Web, iPhone\. Grow a quiet garden\./);
    assert.match(llms, /\[Website privacy policy\]\(https:\/\/[^)]+\/privacy\/\)/);
    const home = readFileSync(path.join(p.dist, 'index.html'), 'utf8');
    assert.ok(home.includes(`<link rel="canonical" href="${siteFixture().baseUrl}/">`), 'absolute canonical');
    assert.match(home, /itemtype="https:\/\/schema\.org\/Organization"/);
    assert.match(home, /itemtype="https:\/\/schema\.org\/VideoGame">\s*<meta itemprop="name" content="Moss Garden">/);
    const faq = /<section class="faq"[\s\S]*?<\/section>/.exec(home)[0];
    assert.match(faq, /itemtype="https:\/\/schema\.org\/FAQPage"/);
    assert.equal([...faq.matchAll(/itemtype="https:\/\/schema\.org\/Question"/g)].length, 4);
    assert.equal([...faq.matchAll(/itemprop="text"/g)].length, 4);
    assert.match(faq, /Our latest release is Moss Garden: grow a quiet garden\./);
    assert.ok(readFileSync(path.join(p.dist, 'privacy/index.html'), 'utf8').includes(`<link rel="canonical" href="${siteFixture().baseUrl}/privacy/">`));
  } finally {
    p.cleanup();
  }
});

test('og image: site/og.png that is not a 1200 × 630 PNG stops the build; without one, pages keep the small card', () => {
  const bad = makeProject();
  try {
    bad.write('site/og.png', 'not a picture');
    assert.throws(() => build({ root: bad.root, outDir: bad.dist }), (err) => err instanceof BuildFailure
      && err.errors.some((e) => e.file === 'site/og.png' && /1200 × 630 PNG/.test(e.message)));
  } finally {
    bad.cleanup();
  }
  const none = makeProject();
  try {
    build({ root: none.root, outDir: none.dist });
    const home = readFileSync(path.join(none.dist, 'index.html'), 'utf8');
    assert.doesNotMatch(home, /og:image/);
    assert.match(home, /<meta name="twitter:card" content="summary">/);
    assert.ok(!existsSync(path.join(none.dist, 'og.png')));
  } finally {
    none.cleanup();
  }
});

test('site.social: each profile is a footer link, a sameAs on the home page and a line in llms.txt; a bad url stops the build', () => {
  const ok = makeProject({ site: { ...siteFixture(), social: [{ label: '@Moss on X', url: 'https://x.com/Moss' }] } });
  try {
    build({ root: ok.root, outDir: ok.dist });
    for (const f of ['index.html', 'privacy/index.html', '404.html']) {
      const foot = /<footer class="foot">[\s\S]*<\/footer>/.exec(readFileSync(path.join(ok.dist, f), 'utf8'))[0];
      assert.match(foot, /<a href="https:\/\/x\.com\/Moss" target="_blank" rel="me noopener">@Moss on X<span class="sr-only"> \(opens in a new tab\)<\/span> <span aria-hidden="true">↗<\/span><\/a>/, f);
    }
    assert.match(readFileSync(path.join(ok.dist, 'index.html'), 'utf8'), /<meta itemprop="sameAs" content="https:\/\/x\.com\/Moss">/);
    assert.match(readFileSync(path.join(ok.dist, 'llms.txt'), 'utf8'), /^- @Moss on X: https:\/\/x\.com\/Moss$/m);
  } finally {
    ok.cleanup();
  }
  const bad = makeProject({ site: { ...siteFixture(), social: [{ label: 'X', url: 'http://x.com/Moss' }, 'x'] } });
  try {
    assert.throws(() => build({ root: bad.root, outDir: bad.dist }), (err) => err instanceof BuildFailure
      && err.errors.some((e) => e.field === 'social[0].url') && err.errors.some((e) => e.field === 'social[1]'));
  } finally {
    bad.cleanup();
  }
});
