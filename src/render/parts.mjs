// Fragments shared by the per-app privacy and support pages.
import { html } from './html.mjs';

/** mailto: URL with an optional encoded subject line (html`` escapes it again for the attribute). */
export const mailto = (email, subject) => (subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`);

/** The three data-request deadlines, values from site.json. */
export const deadlineList = (site) => html`<ul class="deadlines">
        <li><span>We confirm we received your request</span><strong>${site.deletionAckTime}</strong></li>
        <li><span>Deletion is completed</span><strong>${site.deletionCompleteTime}</strong></li>
        <li><span>Withdrawal of consent is completed</span><strong>${site.consentWithdrawalTime}</strong></li>
      </ul>`;
