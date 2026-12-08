// sitemap.xml: absolute https URLs of public pages only (home, /privacy/, listed apps).
import { escapeHtml } from './html.mjs';

/**
 * @param {{ baseUrl: string, entries: { path: string, lastmod?: string }[] }} opts
 *   path is root-relative with a trailing slash, e.g. "/privacy/".
 * @returns {string}
 */
export function renderSitemap({ baseUrl, entries }) {
  const urls = entries.map(({ path, lastmod }) => [
    '  <url>',
    `    <loc>${escapeHtml(baseUrl + path)}</loc>`,
    ...(lastmod ? [`    <lastmod>${escapeHtml(lastmod)}</lastmod>`] : []),
    '  </url>',
  ].join('\n'));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
