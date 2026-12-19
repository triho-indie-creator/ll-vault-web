// Orchestration: load → validate → plan every output file → check the published-URL
// contract → write to a sibling temp dir → swap into outDir. outDir is not touched
// until every check has passed; on any error the temp dir is removed.
import { mkdirSync, writeFileSync, renameSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { loadProject, PUBLISHED_FILE } from './data/load.mjs';
import { BuildError, BuildFailure } from './data/errors.mjs';
import { normalizeUrlPath } from './data/published-urls.mjs';
import { renderHome } from './render/pages/home.mjs';
import { renderSitePrivacy } from './render/pages/site-privacy.mjs';
import { renderAppPrivacy } from './render/pages/app-privacy.mjs';
import { renderAppSupport } from './render/pages/app-support.mjs';
import { renderNotFound } from './render/pages/not-found.mjs';
import { renderSitemap } from './render/sitemap.mjs';
import { renderRobots } from './render/robots.mjs';
import { renderLlms } from './render/llms.mjs';
import { PRODUCT_ART } from './render/art/products.mjs';
import { faviconSvg } from './render/layout.mjs';

export { BuildError, BuildFailure };

/** URL path → output file: "/" → index.html, "/a/b" → a/b/index.html. */
export function fileForPath(urlPath) {
  const p = normalizeUrlPath(urlPath);
  return p === '/' ? 'index.html' : `${p.slice(1)}/index.html`;
}

/**
 * Pure planning step: what to write, with no file access.
 * @returns {{ pages: Map<string, { file: string, content: string }>, files: Map<string, string>, notes: string[] }}
 *   pages: URL path (no trailing slash, "/" for home) → page; files: every output file → content.
 */
export function planSite({ site: data, apps, products = [], headers, ogImage }) {
  // The share picture's path rides along with the site values, so every page can name it.
  const site = ogImage ? { ...data, ogImage: '/og.png' } : data;
  const pages = new Map();
  const addPage = (urlPath, content) => pages.set(urlPath, { file: fileForPath(urlPath), content });

  addPage('/', renderHome({ site, apps, products }));
  addPage('/privacy', renderSitePrivacy({ site, apps }));
  for (const app of apps) {
    addPage(`/${app.slug}/privacy`, renderAppPrivacy({ site, app }));
    addPage(`/${app.slug}/support`, renderAppSupport({ site, app }));
  }

  const listed = apps.filter((a) => a.listed);
  const sitemapEntries = [
    { path: '/' },
    { path: '/privacy/', lastmod: site.privacyLastUpdated },
    ...listed.flatMap((a) => [
      { path: `/${a.slug}/privacy/`, lastmod: a.lastUpdated },
      { path: `/${a.slug}/support/` },
    ]),
  ];

  const files = new Map();
  for (const page of pages.values()) files.set(page.file, page.content);
  files.set('404.html', renderNotFound({ site, apps }));
  files.set('sitemap.xml', renderSitemap({ baseUrl: site.baseUrl, entries: sitemapEntries }));
  files.set('robots.txt', renderRobots({ baseUrl: site.baseUrl }));
  files.set('llms.txt', renderLlms({ site, apps, products }));
  files.set('_headers', headers);
  files.set('favicon.svg', faviconSvg());
  if (ogImage) files.set('og.png', ogImage);

  const notes = apps.filter((a) => !a.listed).map((a) => `Note: ${a.file} has listed=false: pages generated with noindex, left out of the home page and sitemap.`);
  if (listed.length === 0) {
    notes.push(products.some((p) => p.listed)
      ? 'Note: no app is listed; the home page shows only the products from products/.'
      : 'Note: no app is listed; the home page shows "No apps are listed yet."');
  }
  return { pages, files, notes };
}

/** Every published URL must be a planned page; returns the errors for those that are not. */
export function checkPublishedUrls(publishedUrls, pages) {
  return publishedUrls
    .filter(({ path: p }) => !pages.has(p))
    .map(({ path: p }) => new BuildError({
      file: PUBLISHED_FILE,
      url: p,
      message: 'is no longer generated. This URL was given to Apple and must keep working; restore the app file or its slug.',
    }));
}

/** A product's optional `art` must name a drawing in src/render/art/products.mjs. */
export function checkProductArt(products) {
  const known = Object.keys(PRODUCT_ART);
  return products
    .filter((p) => p.art !== undefined && !known.includes(p.art))
    .map((p) => new BuildError({
      file: p.file,
      field: p.artField ?? 'art',
      message: `"${p.art}" is not a known drawing. Use one of: ${known.join(', ')}; or remove the field for the plain icon.`,
    }));
}

const tempName = (outDir, tag) => `${outDir}.tmp-${tag}${process.pid}-${randomBytes(4).toString('hex')}`;

/**
 * Replaces outDir with tmpDir. If outDir exists it is first moved aside; if the
 * final rename fails it is moved back, so the previous output is never lost.
 * @param {{ rename?: typeof renameSync }} [ops] injectable for tests
 */
export function swapIntoPlace(tmpDir, outDir, { rename = renameSync } = {}) {
  let old = null;
  if (existsSync(outDir)) {
    old = tempName(outDir, 'old-');
    rename(outDir, old);
  }
  try {
    rename(tmpDir, outDir);
  } catch (err) {
    if (old) renameSync(old, outDir);
    throw err;
  }
  if (old) rmSync(old, { recursive: true, force: true });
}

/**
 * @param {{ root: string, outDir: string }} opts
 * @returns {{ outDir: string, baseUrl: string, pageCount: number, files: string[],
 *   publishedCount: number, notes: string[] }}
 * @throws {BuildFailure} on invalid data or a broken URL contract (outDir untouched)
 */
export function build({ root, outDir }) {
  const data = loadProject(root);
  const badArt = checkProductArt(data.products);
  if (badArt.length > 0) throw new BuildFailure(badArt);
  const plan = planSite(data);
  const missing = checkPublishedUrls(data.publishedUrls, plan.pages);
  if (missing.length > 0) throw new BuildFailure(missing);

  const target = path.resolve(outDir);
  mkdirSync(path.dirname(target), { recursive: true });
  const tmp = tempName(target, '');
  try {
    for (const [rel, content] of plan.files) {
      const abs = path.join(tmp, rel);
      mkdirSync(path.dirname(abs), { recursive: true });
      writeFileSync(abs, content);
    }
    swapIntoPlace(tmp, target);
  } catch (err) {
    rmSync(tmp, { recursive: true, force: true });
    throw err;
  }

  return {
    outDir: target,
    baseUrl: data.site.baseUrl,
    pageCount: plan.pages.size + 1,
    files: [...plan.files.keys()].sort(),
    publishedCount: data.publishedUrls.length,
    notes: plan.notes,
  };
}
