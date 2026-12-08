// /privacy/ — the website's own policy. T5 completes the copy (AC24).
import { html } from '../html.mjs';
import { layout, lastUpdated } from '../layout.mjs';

/** @returns {string} */
export function renderSitePrivacy({ site, apps }) {
  const listed = apps.filter((a) => a.listed);
  const main = html`
  <div class="head">
    <p class="eyebrow">llvault.com</p>
    <h1>Website Privacy Policy</h1>
    ${lastUpdated(site.privacyLastUpdated)}
  </div>
  <div class="body">
    <section id="cookies" aria-labelledby="h-cookies">
      <h2 id="h-cookies">Cookies and analytics</h2>
      <p>This website sets no cookies and runs no analytics, advertising or tracking scripts.</p>
    </section>
    <section id="apps" aria-labelledby="h-apps">
      <h2 id="h-apps">App privacy policies</h2>
      ${listed.length === 0
    ? html`<p>No apps are listed yet.</p>`
    : html`<ul>${listed.map((a) => html`<li><a href="/${a.slug}/privacy/">${a.name} Privacy Policy</a></li>`)}</ul>`}
    </section>
    <section id="responsible-party" aria-labelledby="h-responsible">
      <h2 id="h-responsible">Who is responsible</h2>
      <dl class="facts">
        <dt>Seller</dt><dd>${site.seller}</dd>
        <dt>Country</dt><dd>${site.country}</dd>
        <dt>Contact</dt><dd><a href="mailto:${site.supportEmail}">${site.supportEmail}</a></dd>
      </dl>
    </section>
  </div>`;
  return layout({ site, main, title: 'Website Privacy Policy', footerCurrent: 'privacy' });
}
