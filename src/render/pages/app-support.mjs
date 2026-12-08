// /<slug>/support/ — contact, reply time and data requests. T4 completes the copy (AC16–AC18).
import { html } from '../html.mjs';
import { layout } from '../layout.mjs';

/** @returns {string} */
export function renderAppSupport({ site, app }) {
  const main = html`
  <div class="head">
    <p class="eyebrow">${app.name}</p>
    <h1>${app.name} Support</h1>
  </div>
  <div class="body">
    <section id="contact" aria-labelledby="h-contact">
      <h2 id="h-contact">Contact us</h2>
      <p>Email ${site.supportEmail} and we will reply within ${site.responseTime}.</p>
      <p><a class="cta" href="mailto:${site.supportEmail}">Email ${site.supportEmail}</a></p>
    </section>
    <section id="request" aria-labelledby="h-request">
      <h2 id="h-request">Request deletion or withdraw consent</h2>
      <ul class="deadlines">
        <li><span>We confirm we received your request</span><strong>${site.deletionAckTime}</strong></li>
        <li><span>Deletion is completed</span><strong>${site.deletionCompleteTime}</strong></li>
        <li><span>Withdrawal of consent is completed</span><strong>${site.consentWithdrawalTime}</strong></li>
      </ul>
    </section>
    <p><a href="/${app.slug}/privacy/">Read the ${app.name} privacy policy</a></p>
  </div>`;
  return layout({ site, app, current: 'support', main, noindex: !app.listed, title: `${app.name} Support` });
}
