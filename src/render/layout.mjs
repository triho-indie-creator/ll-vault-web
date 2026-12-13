// Page shell shared by every HTML page: lang="en", UTF-8, viewport, a non-empty
// title, optional noindex, the single inline <style>, header and footer.
import { html, raw } from './html.mjs';
import { STYLES, token } from './styles.mjs';
import { logoMark, logoShapes } from './art/logo.mjs';

/** Copy key header.tagbar: shown on the right of the header when there is no app nav. */
const TAGBAR = html`
    <p class="tagbar">Games · Apps · Web</p>`;

// The tab icon: the logo as a small SVG file, /favicon.svg, written by the build. Google Search
// only shows a favicon it can fetch at a URL (a data: URI is never used in results), so pages
// link the file. The file cannot read CSS custom properties, so the colours are the token values.
const fill = (name) => `fill="${token(name)}"`;
/** The /favicon.svg file: the "Sunrise LL" logo on a 48 × 48 grid. */
export const faviconSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">${
  logoShapes({ ink: fill('--text'), white: fill('--bg'), sun: fill('--sun') })}</svg>\n`;
export const FAVICON_PATH = '/favicon.svg';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

/** "2026-12-08" → "December 8, 2026" (input already validated as YYYY-MM-DD). */
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** <p class="updated">Last updated <time datetime="…">Month D, YYYY</time></p> */
export const lastUpdated = (iso) => html`<p class="updated">Last updated <time datetime="${iso}">${formatDate(iso)}</time></p>`;

function appNav(app, current) {
  if (!app) return '';
  const link = (key, label) => html`<a href="/${app.slug}/${key}/"${current === key ? raw(' aria-current="page"') : ''}>${label}</a>`;
  return html`
    <nav class="appnav" aria-label="${app.name}">
      <span class="label">${app.name}</span>
      ${link('privacy', 'Privacy')}
      ${link('support', 'Support')}
    </nav>`;
}

/**
 * @param {{ site: object, title: string, main: import('./html.mjs').Raw, description?: string,
 *   noindex?: boolean, app?: object, current?: 'privacy'|'support', footerCurrent?: 'home'|'privacy',
 *   mainClass?: string, path?: string }} opts
 *   path: the page's URL path ("/", "/privacy/"); gives og:url. Leave out for 404.
 * @returns {string}
 */
export function layout({ site, title, main, description, noindex = false, app, current, footerCurrent, mainClass = 'page single', path }) {
  const fullTitle = title ? `${title} · ${site.siteName}` : site.siteName;
  const aria = (key) => (footerCurrent === key ? raw(' aria-current="page"') : '');
  return `<!doctype html>\n${html`<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${noindex ? raw('<meta name="robots" content="noindex">\n') : ''}<title>${fullTitle}</title>
${path ? html`<link rel="canonical" href="${site.baseUrl}${path}">\n` : ''}
${description ? html`<meta name="description" content="${description}">\n` : ''}<meta name="color-scheme" content="light">
<meta property="og:site_name" content="${site.siteName}">
<meta property="og:type" content="website">
<meta property="og:title" content="${fullTitle}">
${description ? html`<meta property="og:description" content="${description}">\n` : ''}${path ? html`<meta property="og:url" content="${site.baseUrl}${path}">\n` : ''}${site.ogImage ? html`<meta property="og:image" content="${site.baseUrl}${site.ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${site.siteName}: Rivet the robot in front of a small industrial park">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${site.baseUrl}${site.ogImage}">
<meta name="twitter:image:alt" content="${site.siteName}: Rivet the robot in front of a small industrial park">` : raw('<meta name="twitter:card" content="summary">')}
<link rel="icon" type="image/svg+xml" href="${FAVICON_PATH}">
<style>${raw(STYLES)}</style>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="site">
  <div class="site-inner">
    <a class="brand" href="/">${logoMark()}${site.siteName}</a>${app ? appNav(app, current) : TAGBAR}
  </div>
</header>
<main id="content" class="${mainClass}">
${main}
</main>
<footer class="foot">
  <div class="foot-inner">
    <div class="foot-brand">
      <p>${site.siteName} · Games. Apps. Web.</p>
      <p class="foot-note">Independent studio, ${site.country}. No cookies, no trackers.</p>
    </div>
    <ul>
      <li><a href="/"${aria('home')}>All apps</a></li>
      <li><a href="/privacy/"${aria('privacy')}>Site privacy</a></li>
${(site.social ?? []).map((s) => html`      <li><a href="${s.url}" target="_blank" rel="me noopener">${s.label}<span class="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span></a></li>
`)}      <li><a href="mailto:${site.supportEmail}">${site.supportEmail}</a></li>
    </ul>
  </div>
</footer>
</body>
</html>
`}`;
}
