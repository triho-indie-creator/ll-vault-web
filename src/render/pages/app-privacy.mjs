// /<slug>/privacy/ — generated from apps/<slug>.json. T3 renders the frame and the
// data from the file; T4 completes the copy of every section (AC11–AC13).
import { html } from '../html.mjs';
import { layout, lastUpdated } from '../layout.mjs';

const yesNo = (b) => (b ? 'Yes' : 'No');

function dataSection(app) {
  if (app.appPrivacyAnswer === 'Data Not Collected') {
    return html`<p>${app.name} does not collect any data.</p>`;
  }
  return html`<table class="datatable">
      <caption>${app.name} collects:</caption>
      <thead><tr><th scope="col">Data type</th><th scope="col">Purpose</th><th scope="col">Linked to you</th><th scope="col">Used for tracking</th></tr></thead>
      <tbody>${app.dataCollected.map((d) => html`
        <tr><td>${d.category}</td><td>${d.purpose}</td><td>${yesNo(d.linkedToIdentity)}</td><td>${yesNo(d.usedForTracking)}</td></tr>`)}
      </tbody>
    </table>`;
}

function thirdPartiesSection(app) {
  if (app.thirdParties.length === 0) {
    return html`<p>${app.name} uses no outside services. There are no advertising, analytics or tracking services in the app.</p>`;
  }
  return html`<ul>${app.thirdParties.map((t) => html`<li><strong>${t.name}</strong>: ${t.purpose}</li>`)}</ul>`;
}

/** @returns {string} */
export function renderAppPrivacy({ site, app }) {
  const main = html`
  <div class="head">
    <p class="eyebrow">${app.name}</p>
    <h1>${app.name} Privacy Policy</h1>
    ${lastUpdated(app.lastUpdated)}
    <div class="summary" role="note" aria-labelledby="short">
      <h2 id="short">The short version</h2>
      <p>${app.appPrivacyAnswer === 'Data Not Collected'
    ? `${app.name} does not collect any data. Your progress stays on your device, and deleting the app deletes it.`
    : `${app.name} collects the data listed below, only for the purposes shown. You can ask us to delete it at any time.`}</p>
      <span class="chip">App Store privacy label: ${app.appPrivacyAnswer}</span>
    </div>
  </div>
  <div class="body">
    <section id="data-collected" aria-labelledby="h-data">
      <h2 id="h-data">Data collected</h2>
      ${dataSection(app)}
    </section>
    <section id="third-parties" aria-labelledby="h-third">
      <h2 id="h-third">Third parties</h2>
      ${thirdPartiesSection(app)}
    </section>
    <section id="retention" aria-labelledby="h-retention">
      <h2 id="h-retention">Retention and deletion</h2>
      <p>${app.retention}</p>
    </section>
    <section id="your-choices" aria-labelledby="h-choices">
      <h2 id="h-choices">Withdraw consent or request deletion</h2>
      <p>Email <a href="mailto:${site.supportEmail}">${site.supportEmail}</a>. More help is on the <a href="/${app.slug}/support/">${app.name} support page</a>.</p>
    </section>
    <section id="children" aria-labelledby="h-children">
      <h2 id="h-children">Children</h2>
      <p>${app.children}</p>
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
  return layout({
    site, app, current: 'privacy', main, noindex: !app.listed,
    title: `${app.name} Privacy Policy`,
    description: `How ${app.name} handles your data.`,
  });
}
