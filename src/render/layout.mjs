// Page shell shared by every HTML page: lang="en", UTF-8, viewport, a non-empty
// title, optional noindex, the single inline <style>, header and footer.
import { html, raw } from './html.mjs';
import { STYLES } from './styles.mjs';
import { mascotHead } from './art/mascot.mjs';

/** Copy key header.tagbar: shown on the right of the header when there is no app nav. */
const TAGBAR = html`
    <p class="tagbar">Games · Apps · Web</p>`;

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
 *   mainClass?: string }} opts
 * @returns {string}
 */
export function layout({ site, title, main, description, noindex = false, app, current, footerCurrent, mainClass = 'page single' }) {
  const fullTitle = title ? `${title} · ${site.siteName}` : site.siteName;
  const aria = (key) => (footerCurrent === key ? raw(' aria-current="page"') : '');
  return `<!doctype html>\n${html`<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${noindex ? raw('<meta name="robots" content="noindex">\n') : ''}<title>${fullTitle}</title>
${description ? html`<meta name="description" content="${description}">\n` : ''}<style>${raw(STYLES)}</style>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="site">
  <div class="site-inner">
    <a class="brand" href="/">${mascotHead()}${site.siteName}</a>${app ? appNav(app, current) : TAGBAR}
  </div>
</header>
<main id="content" class="${mainClass}">
${main}
</main>
<footer class="foot">
  <div class="foot-inner">
    <p>${site.siteName} · Games. Apps. Web.</p>
    <ul>
      <li><a href="/"${aria('home')}>All apps</a></li>
      <li><a href="/privacy/"${aria('privacy')}>Site privacy</a></li>
      <li><a href="mailto:${site.supportEmail}">${site.supportEmail}</a></li>
    </ul>
  </div>
</footer>
</body>
</html>
`}`;
}
