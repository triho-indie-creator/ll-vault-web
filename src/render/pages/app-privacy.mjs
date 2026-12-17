// /<slug>/privacy/ — generated from apps/<slug>.json (AC11–AC13). The page must
// match the app's App Store privacy label; the only date shown is 'Last updated'.
import { html } from '../html.mjs';
import { layout, lastUpdated } from '../layout.mjs';
import { guardRivet } from '../art/products.mjs';
import { mailto, deadlineList } from '../parts.mjs';

const NOT_COLLECTED = 'Data Not Collected';
const yesNo = (b) => (b ? 'Yes' : 'No');

/** The seven section ids and headings in page order (AC5). */
function sections(app) {
  return [
    ['data-collected', 'Data collected'],
    ['third-parties', 'Third parties'],
    ['retention', app.appPrivacyAnswer === NOT_COLLECTED ? 'What stays on your device' : 'Retention and deletion'],
    ['your-choices', 'Withdraw consent or request deletion'],
    ['children', 'Children'],
    ['responsible-party', 'Who is responsible'],
    ['changes', 'Changes to this policy'],
  ];
}

/** The app's own words on its in-app purchase, shown with the third parties. */
const purchase = (app) => (app.purchase ? html`
      <h3>In-app purchase</h3>
      <p>${app.purchase}</p>` : '');

const notes = (app) => (app.dataNotes?.length ? html`
      <ul>${app.dataNotes.map((n) => html`<li>${n}</li>`)}</ul>` : '');

function dataSection(app) {
  if (app.appPrivacyAnswer === NOT_COLLECTED) {
    return html`<p>${app.name} does not collect any data. The app has no account, no sign-in, no analytics, no advertising and no crash reporting that identifies you.</p>${notes(app)}
      <p>When Apple says an app &ldquo;collects&rdquo; data, it means the data leaves your device and is kept by the developer or a partner. ${app.name} sends nothing off your device, which is why its App Store privacy label reads <strong>Data Not Collected</strong>.</p>`;
  }
  return html`<table class="datatable">
      <caption>${app.name} collects:</caption>
      <thead><tr><th scope="col">Data type</th><th scope="col">Purpose</th><th scope="col">Linked to you</th><th scope="col">Used for tracking</th></tr></thead>
      <tbody>${app.dataCollected.map((d) => html`
        <tr><td>${d.category}</td><td>${d.purpose}</td><td>${yesNo(d.linkedToIdentity)}</td><td>${yesNo(d.usedForTracking)}</td></tr>`)}
      </tbody>
    </table>${notes(app)}`;
}

function thirdPartiesSection(app) {
  if (app.thirdParties.length === 0) {
    return html`<p>${app.name} uses no outside services. There are no advertising, analytics or tracking services in the app.</p>`;
  }
  const list = html`<p>${app.name} works with ${app.thirdParties.length === 1 ? 'one outside service' : 'these outside services'}:</p>
      <ul>${app.thirdParties.map((t) => html`<li><strong>${t.name}</strong>: ${t.purpose}</li>`)}</ul>`;
  if (app.appPrivacyAnswer !== NOT_COLLECTED) return list;
  return html`${list}
      <p>There are no advertising, analytics or tracking services in the app.</p>`;
}

/** @returns {string} */
export function renderAppPrivacy({ site, app }) {
  const notCollected = app.appPrivacyAnswer === NOT_COLLECTED;
  const list = sections(app);
  const title = Object.fromEntries(list);
  const main = html`
  <div class="head-art">${guardRivet()}</div>
  <div class="head">
    <p class="eyebrow">${app.name}</p>
    <h1>${app.name} Privacy Policy</h1>
    ${lastUpdated(app.lastUpdated)}
    <div class="summary" role="note" aria-labelledby="short">
      <h2 id="short">The short version</h2>
      <p>${notCollected
    ? `${app.name} does not collect any data. Nothing you do in the app is sent to us or to anyone else, your progress stays on your device, and deleting the app deletes it.`
    : `${app.name} collects the data listed below, only for the purposes shown. You can ask us to delete it at any time.`}</p>
      <span class="chip">App Store privacy label: ${app.appPrivacyAnswer}</span>
    </div>
  </div>
  <aside class="toc">
    <nav aria-labelledby="toc-title">
      <h2 id="toc-title">On this page</h2>
      <ol>${list.map(([id, label]) => html`
        <li><a href="#${id}">${label}</a></li>`)}
      </ol>
    </nav>
  </aside>
  <div class="body">
    <section id="data-collected" aria-labelledby="h-data">
      <h2 id="h-data">Data collected</h2>
      ${dataSection(app)}
    </section>
    <section id="third-parties" aria-labelledby="h-third">
      <h2 id="h-third">Third parties</h2>
      ${thirdPartiesSection(app)}${purchase(app)}
    </section>
    <section id="retention" aria-labelledby="h-retention">
      <h2 id="h-retention">${title.retention}</h2>
      <p>${app.retention}</p>
    </section>
    <section id="your-choices" aria-labelledby="h-choices">
      <h2 id="h-choices">Withdraw consent or request deletion</h2>
      <p>${notCollected ? 'Deleting the app removes your data straight away. If you still want' : 'You can'} to ask us to delete data or to withdraw consent, email us and we will answer within these times:</p>
      ${deadlineList(site)}
      <p><a class="cta" href="${mailto(site.supportEmail, `${app.name} data request`)}">Email ${site.supportEmail}</a></p>
      <p>More help is on the <a href="/${app.slug}/support/">${app.name} support page</a>.</p>
    </section>
    <section id="children" aria-labelledby="h-children">
      <h2 id="h-children">Children</h2>
      <p>${app.children}</p>
      <p>A parent or guardian with a question can write to <a href="${mailto(site.supportEmail)}">${site.supportEmail}</a>.</p>
    </section>
    <section id="responsible-party" aria-labelledby="h-responsible">
      <h2 id="h-responsible">Who is responsible</h2>
      <p>${app.name} is made and sold on the App Store by:</p>
      <dl class="facts">
        <dt>Seller</dt><dd>${site.seller}</dd>
        <dt>Country</dt><dd>${site.country}</dd>
        <dt>Contact</dt><dd><a href="${mailto(site.supportEmail)}">${site.supportEmail}</a></dd>
        <dt>Reply time</dt><dd>Within ${site.responseTime}</dd>
      </dl>
    </section>
    <section id="changes" aria-labelledby="h-changes">
      <h2 id="h-changes">Changes to this policy</h2>
      <p>${notCollected
    ? `If ${app.name} ever starts to collect data, we will update this page and its App Store privacy label before that version is released, and change the “Last updated” date at the top.`
    : `If ${app.name} changes the data it collects, we will update this page and its App Store privacy label before that version is released, and change the “Last updated” date at the top.`}</p>
      <p class="muted">This policy covers the ${app.name} app. The website ${new URL(site.baseUrl).host} has its own <a href="/privacy/">site privacy policy</a>.</p>
    </section>
  </div>`;
  return layout({
    path: `/${app.slug}/privacy/`,
    site, app, current: 'privacy', main, noindex: !app.listed, mainClass: 'page',
    title: `${app.name} Privacy Policy`,
    description: notCollected
      ? `How ${app.name} handles your data: it does not collect any. Progress stays on your device.`
      : `What data ${app.name} collects, why, and how to ask for it to be deleted.`,
  });
}
