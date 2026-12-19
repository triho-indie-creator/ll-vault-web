// The only layer that reads project files. Loads site.json, apps/*.json, products/*.json,
// published-urls.txt and site/_headers, validates them and either returns the
// data or throws a BuildFailure listing every problem found.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { BuildError, BuildFailure } from './errors.mjs';
import { validateSite, validateApp, validateProduct, findDuplicateSlugs } from './validate.mjs';
import { parsePublishedUrls } from './published-urls.mjs';

export const SITE_FILE = 'site.json';
export const APPS_DIR = 'apps';
export const PRODUCTS_DIR = 'products';
export const PUBLISHED_FILE = 'published-urls.txt';
export const HEADERS_FILE = 'site/_headers';
/** The share picture (Open Graph), drawn by tools/og-image.mjs; optional. */
export const OG_IMAGE_FILE = 'site/og.png';

function readText(root, rel, errors) {
  const abs = path.join(root, rel);
  if (!existsSync(abs)) {
    errors.push(new BuildError({ file: rel, message: 'is missing.' }));
    return undefined;
  }
  try {
    return readFileSync(abs, 'utf8');
  } catch (err) {
    errors.push(new BuildError({ file: rel, message: `cannot be read: ${err.message}` }));
    return undefined;
  }
}

/** site/og.png as bytes, or undefined when there is none; anything but a 1200 × 630 PNG stops the build. */
function readOgImage(root, errors) {
  const abs = path.join(root, OG_IMAGE_FILE);
  if (!existsSync(abs)) return undefined;
  const bytes = readFileSync(abs);
  const png = bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47 && bytes.toString('ascii', 12, 16) === 'IHDR';
  if (!png || bytes.readUInt32BE(16) !== 1200 || bytes.readUInt32BE(20) !== 630) {
    errors.push(new BuildError({ file: OG_IMAGE_FILE, message: 'must be a 1200 × 630 PNG (run node tools/og-image.mjs).' }));
    return undefined;
  }
  return bytes;
}

function readJson(root, rel, errors) {
  const text = readText(root, rel, errors);
  if (text === undefined) return { ok: false };
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (err) {
    errors.push(new BuildError({ file: rel, field: '(json)', message: `is not valid JSON: ${err.message}` }));
    return { ok: false };
  }
}

/** Reads and validates every <dir>/*.json, in file-name order; a missing dir is empty. */
function loadDir(root, dir, validate, errors) {
  const abs = path.join(root, dir);
  const names = existsSync(abs)
    ? readdirSync(abs, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.json'))
      .map((e) => e.name)
      .sort()
    : [];
  const loaded = [];
  for (const name of names) {
    const rel = `${dir}/${name}`;
    const json = readJson(root, rel, errors);
    if (!json.ok) continue;
    errors.push(...validate(json.value, rel, name.slice(0, -'.json'.length)));
    loaded.push({ file: rel, app: json.value });
  }
  return loaded;
}

/**
 * Home page order of products: `order` ascending (1 first); products without one come after,
 * in file-name order. Pure; exported for tests.
 * @param {{ order?: number, file: string }[]} products
 */
export function sortProducts(products) {
  const key = (p) => (Number.isInteger(p.order) ? p.order : Infinity);
  return [...products].sort((a, b) => key(a) - key(b) || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}

/**
 * An app with a `card` as a home page product: its pitch, then the App Store link (outside,
 * once released) and its own support and privacy pages on this site. Pure; exported for tests.
 * @param {{ slug: string, name: string, listed: boolean, file: string, card: object }} app
 */
export function appAsProduct(app) {
  const { card } = app;
  return {
    slug: app.slug,
    name: app.name,
    listed: app.listed,
    file: app.file,
    kind: card.kind,
    tagline: card.tagline,
    description: card.description,
    platforms: card.platforms,
    highlights: card.highlights,
    ...(card.art === undefined ? {} : { art: card.art, artField: 'card.art' }),
    ...(card.order === undefined ? {} : { order: card.order }),
    links: [
      ...(card.storeUrl ? [{ label: 'App Store', url: card.storeUrl }] : []),
      { label: 'Support', url: `/${app.slug}/support/`, local: true },
      { label: 'Privacy policy', url: `/${app.slug}/privacy/`, local: true },
    ],
  };
}

/**
 * @param {string} root project directory
 * @returns {{ site: object, apps: object[], products: object[], publishedUrls: { path: string, line: number }[], headers: string }}
 */
export function loadProject(root) {
  const errors = [];

  const siteJson = readJson(root, SITE_FILE, errors);
  if (siteJson.ok) errors.push(...validateSite(siteJson.value, SITE_FILE));

  const loaded = loadDir(root, APPS_DIR, validateApp, errors);
  errors.push(...findDuplicateSlugs(loaded));
  // products/ is optional: products that live on their own website (home page cards only).
  const products = loadDir(root, PRODUCTS_DIR, validateProduct, errors);

  const publishedText = readText(root, PUBLISHED_FILE, errors);
  const published = publishedText === undefined ? { urls: [], errors: [] } : parsePublishedUrls(publishedText, PUBLISHED_FILE);
  errors.push(...published.errors);

  const headers = readText(root, HEADERS_FILE, errors);
  const ogImage = readOgImage(root, errors);

  if (errors.length > 0) throw new BuildFailure(errors);
  const apps = loaded.map(({ file, app }) => ({ ...app, file }));
  return {
    site: siteJson.value,
    apps,
    // Home page cards: products from products/ and apps with a card, in one `order`.
    products: sortProducts([
      ...products.map(({ file, app }) => ({ ...app, file })),
      ...apps.filter((a) => a.card).map(appAsProduct),
    ]),
    publishedUrls: published.urls,
    headers,
    ogImage,
  };
}
