// /<slug>/support/ — contact, reply time and data requests (AC16–AC18). Email,
// reply time and deadlines come from site.json; the on-device sentence appears
// only for apps whose App Store label is "Data Not Collected".
import { html } from '../html.mjs';
import { layout } from '../layout.mjs';
import { helpRivet } from '../art/products.mjs';
import { mailto, deadlineList } from '../parts.mjs';

function yourData(app) {
  if (app.appPrivacyAnswer === 'Data Not Collected') {
    return html`<p>${app.name} keeps all of its data on your device and sends nothing to us. Deleting the app deletes all of its data.</p>`;
  }
  return html`<p>The data ${app.name} collects is listed in the <a href="/${app.slug}/privacy/">${app.name} privacy policy</a>. You can ask us to delete it at any time.</p>`;
}

/** A link from an answer to an outside page, opened in a new tab like other outside links. */
const outside = (l) => html` <a href="${l.url}" target="_blank" rel="noopener">${l.label}<span class="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>`;

/** Common questions from apps/<slug>.json, shown before the contact details. */
function faq(app) {
  if (!app.faq?.length) return '';
  return html`<section id="questions" aria-labelledby="h-questions">
      <h2 id="h-questions">Common questions</h2>
      <div class="qa-list">${app.faq.map((qa) => html`
        <div class="qa">
          <h3>${qa.question}</h3>
          <p>${qa.answer}${qa.link ? html`${outside(qa.link)}.` : ''}</p>
        </div>`)}
      </div>
    </section>`;
}

/** @returns {string} */
export function renderAppSupport({ site, app }) {
  const main = html`
  <div class="head-art">${helpRivet()}</div>
  <div class="head">
    <p class="eyebrow">${app.name}</p>
    <h1>${app.name} Support</h1>
    ${app.about ? html`<p class="lede">${app.about}</p>` : ''}
  </div>
  <div class="body">
    ${faq(app)}
    <section id="contact" aria-labelledby="h-contact">
      <h2 id="h-contact">Contact us</h2>
      <p>Email ${site.supportEmail} and we will reply within ${site.responseTime}.</p>
      <p><a class="cta" href="${mailto(site.supportEmail, `${app.name} support`)}">Email ${site.supportEmail}</a></p>
      <p>To help us answer quickly, include:</p>
      <ul>
        <li>your device model and iOS version;</li>
        <li>what you expected and what happened;</li>
        <li>a screenshot, if you have one.</li>
      </ul>
    </section>
    <section id="your-data" aria-labelledby="h-data">
      <h2 id="h-data">Your data</h2>
      ${yourData(app)}
    </section>
    <section id="request" aria-labelledby="h-request">
      <h2 id="h-request">Request deletion or withdraw consent</h2>
      <p>Email ${site.supportEmail} with the subject &ldquo;${app.name} data request&rdquo; and tell us whether you want your data deleted or your consent withdrawn. We will answer within these times:</p>
      ${deadlineList(site)}
      <p><a class="tap" href="${mailto(site.supportEmail, `${app.name} data request`)}">Email about your data</a></p>
    </section>
    <p><a class="tap" href="/${app.slug}/privacy/">Read the ${app.name} privacy policy</a></p>
  </div>`;
  return layout({
    path: `/${app.slug}/support/`,
    site, app, current: 'support', main, noindex: !app.listed,
    title: `${app.name} Support`,
    description: app.faq?.length
      ? `Help with ${app.name}: answers to common questions, how to contact support, and how to ask about your data.`
      : `Contact ${app.name} support, and ask for your data to be deleted or your consent withdrawn.`,
  });
}
