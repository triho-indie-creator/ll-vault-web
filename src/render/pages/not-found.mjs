// /404.html — served by Pages for unknown paths. All links are root-absolute and there is
// no meta refresh or automatic redirect (AC25). A puzzled Rivet (decorative) sits above
// the heading; the way home is the ink pill.
import { html } from '../html.mjs';
import { layout } from '../layout.mjs';
import { mascotPuzzled } from '../art/mascot.mjs';

/** @returns {string} */
export function renderNotFound({ site, apps }) {
  const listed = apps.filter((a) => a.listed);
  const main = html`
  <div class="head">
    <div class="lost-art">${mascotPuzzled()}</div>
    <h1>Page not found</h1>
  </div>
  <div class="body">
    <p>There is no page at this address. If you came from an app or the App Store, the link may have a typo: app pages end in /privacy or /support.</p>
    ${listed.length === 0 ? '' : html`<h2>Looking for an app?</h2>
    <ul>${listed.map((a) => html`
      <li>${a.name}: <a href="/${a.slug}/privacy/">Privacy policy<span class="sr-only"> for ${a.name}</span></a> · <a href="/${a.slug}/support/">Support<span class="sr-only"> for ${a.name}</span></a></li>`)}
    </ul>`}
    <p><a class="cta" href="/">Go to the home page</a></p>
  </div>`;
  return layout({ site, main, title: 'Page not found', mainClass: 'page single lost' });
}
