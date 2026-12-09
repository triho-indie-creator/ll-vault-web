// / — studio name and the listed apps (listed=true) with their legal links (AC20).
// No about, blog or news section.
import { html } from '../html.mjs';
import { layout } from '../layout.mjs';

/** @returns {string} */
export function renderHome({ site, apps }) {
  const listed = apps.filter((a) => a.listed);
  const list = listed.length === 0
    ? html`<p>No apps are listed yet.</p>
    <p><a href="/privacy/">Read the site privacy policy</a></p>`
    : html`<ul class="cards">${listed.map((a) => html`
      <li class="card">
        <h3>${a.name}</h3>
        <ul>
          <li><a href="/${a.slug}/privacy/">Privacy policy<span class="sr-only"> for ${a.name}</span></a></li>
          <li><a href="/${a.slug}/support/">Support<span class="sr-only"> for ${a.name}</span></a></li>
        </ul>
      </li>`)}
    </ul>`;
  const main = html`
  <div class="head hero">
    <h1>${site.siteName}</h1>
    <p class="tagline">Games. Apps. Web. Made by LLStudio.</p>
  </div>
  <div class="body">
    <section aria-labelledby="h-apps">
      <h2 id="h-apps">Apps</h2>
      ${list}
    </section>
  </div>`;
  return layout({
    site, main, title: '', footerCurrent: 'home',
    description: `${site.siteName}: privacy policies and support for our apps.`,
  });
}
