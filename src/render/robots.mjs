// robots.txt: allow everything (unlisted apps rely on meta noindex, which crawlers
// can only see if they may fetch the page) and point at the sitemap.

/** @returns {string} */
export function renderRobots({ baseUrl }) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`;
}
