// /privacy/ — the website's own policy (AC24): no cookies, no analytics, Cloudflare
// hosting logs, app policies, rights, responsible party, changes and 'Last updated'.
import { html } from '../html.mjs';
import { layout, lastUpdated } from '../layout.mjs';
import { guardRivet } from '../art/products.mjs';
import { mailto } from '../parts.mjs';

const SECTIONS = [
  ['cookies', 'Cookies and analytics'],
  ['hosting', 'Hosting'],
  ['apps', 'App privacy policies'],
  ['your-rights', 'Your rights'],
  ['responsible-party', 'Who is responsible'],
  ['changes', 'Changes to this policy'],
];

/** @returns {string} */
export function renderSitePrivacy({ site, apps }) {
  const listed = apps.filter((a) => a.listed);
  const host = new URL(site.baseUrl).host;
  const email = html`<a href="${mailto(site.supportEmail)}">${site.supportEmail}</a>`;
  const main = html`
  <div class="head-art">${guardRivet()}</div>
  <div class="head">
    <p class="eyebrow">${host}</p>
    <h1>Website Privacy Policy</h1>
    ${lastUpdated(site.privacyLastUpdated)}
    <div class="summary" role="note" aria-labelledby="short">
      <h2 id="short">The short version</h2>
      <p>${host} sets no cookies and runs no analytics or tracking scripts. Each app has its own privacy policy, linked below.</p>
    </div>
  </div>
  <aside class="toc">
    <nav aria-labelledby="toc-title">
      <h2 id="toc-title">On this page</h2>
      <ol>${SECTIONS.map(([id, label]) => html`
        <li><a href="#${id}">${label}</a></li>`)}
      </ol>
    </nav>
  </aside>
  <div class="body">
    <section id="cookies" aria-labelledby="h-cookies">
      <h2 id="h-cookies">Cookies and analytics</h2>
      <p>This website sets no cookies and runs no analytics, advertising or tracking scripts. Pages load nothing from other websites.</p>
    </section>
    <section id="hosting" aria-labelledby="h-hosting">
      <h2 id="h-hosting">Hosting</h2>
      <p>The site is hosted by Cloudflare. Like any web host, Cloudflare keeps standard access logs, such as IP address, browser type and the page requested, to deliver and protect the site under its own privacy policy.</p>
    </section>
    <section id="apps" aria-labelledby="h-apps">
      <h2 id="h-apps">App privacy policies</h2>
      ${listed.length === 0
    ? html`<p>No apps are listed yet. Apps that are not yet released still have their own policy at the address given to the App Store.</p>`
    : html`<p>Each app made by ${site.siteName} has its own privacy policy, which matches its App Store privacy label:</p>
      <ul>${listed.map((a) => html`
        <li><a class="tap" href="/${a.slug}/privacy/">${a.name} Privacy Policy</a></li>`)}
      </ul>`}
    </section>
    <section id="your-rights" aria-labelledby="h-rights">
      <h2 id="h-rights">Your rights</h2>
      <p>You can ask what data we hold about you, or ask us to delete it, by emailing ${email}. We reply within ${site.responseTime}.</p>
    </section>
    <section id="responsible-party" aria-labelledby="h-responsible">
      <h2 id="h-responsible">Who is responsible</h2>
      <p>This website is run by:</p>
      <dl class="facts">
        <dt>Seller</dt><dd>${site.seller}</dd>
        <dt>Country</dt><dd>${site.country}</dd>
        <dt>Contact</dt><dd>${email}</dd>
      </dl>
    </section>
    <section id="changes" aria-labelledby="h-changes">
      <h2 id="h-changes">Changes to this policy</h2>
      <p>When this policy changes, we update this page and the &ldquo;Last updated&rdquo; date at the top.</p>
    </section>
  </div>`;
  return layout({
    path: '/privacy/',
    site, main, mainClass: 'page', footerCurrent: 'privacy',
    title: 'Website Privacy Policy',
    description: `How ${host} handles your data: no cookies, no analytics, no tracking.`,
  });
}
