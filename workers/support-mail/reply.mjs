// Pure logic for the support-mail Email Worker: decide whether an incoming
// message gets the instant acknowledgement, and build that reply as raw MIME.
// No Cloudflare imports here, so node --test can cover it (tests/support-mail.test.mjs).

const MAX_REFERENCES = 90; // Cloudflare refuses replies past 100 References entries.

// Senders that must never get an automatic reply (RFC 3834 §2).
const ROBOT_LOCAL_PART = /^(mailer-daemon|postmaster|no-?reply|do-?not-?reply|bounces?|notifications?)([+.-]|$)/i;

const oneLine = (v) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim();

/**
 * @param {{ from: string, headers: { get(name: string): string | null }, site: object }} input
 * @returns {{ reply: boolean, reason: string }}
 */
export function decideAutoReply({ from, headers, site }) {
  const sender = oneLine(from).toLowerCase();
  const at = sender.lastIndexOf('@');
  if (at < 1) return { reply: false, reason: 'no sender address' };
  const ownDomain = site.supportEmail.split('@')[1].toLowerCase();
  if (sender.slice(at + 1) === ownDomain) return { reply: false, reason: 'sender is our own domain' };
  if (ROBOT_LOCAL_PART.test(sender.slice(0, at))) return { reply: false, reason: 'automated sender' };

  const h = (name) => (headers.get(name) ?? '').trim().toLowerCase();
  const auto = h('auto-submitted');
  if (auto && auto !== 'no') return { reply: false, reason: 'message is auto-submitted' };
  if (/^(bulk|list|junk)$/.test(h('precedence'))) return { reply: false, reason: 'bulk or list mail' };
  if (h('list-id') || h('list-unsubscribe')) return { reply: false, reason: 'mailing list' };
  if (/\b(all|oof|autoreply)\b/.test(h('x-auto-response-suppress'))) return { reply: false, reason: 'sender asked for no auto-reply' };
  if (!h('message-id')) return { reply: false, reason: 'no Message-ID to reply to' };
  const refs = h('references').split(/\s+/).filter(Boolean);
  if (refs.length > MAX_REFERENCES) return { reply: false, reason: 'thread too long' };
  return { reply: true, reason: 'ok' };
}

/** The acknowledgement text; every value comes from site.json. */
export function ackText(site) {
  return [
    'Hello,',
    '',
    `Thank you for writing to ${site.siteName}. We received your message and will reply within ${site.responseTime}.`,
    '',
    'If you asked us to delete your data or withdraw consent, this email confirms we received your request.',
    '',
    site.siteName,
    site.supportEmail,
  ].join('\r\n');
}

function replySubject(original) {
  const s = oneLine(original);
  // Printable ASCII only (RFC 2047 encoded words are ASCII); anything else gets a plain subject.
  if (!s || s.length > 200 || !/^[\x20-\x7e]+$/.test(s)) return 'We received your message';
  return /^re:/i.test(s) ? s : `Re: ${s}`;
}

/**
 * @param {{ to: string, headers: { get(name: string): string | null }, site: object, id: string, date: Date }} input
 * @returns {string} the raw message, CRLF line endings
 */
export function buildAutoReply({ to, headers, site, id, date }) {
  const domain = site.supportEmail.split('@')[1];
  const inReplyTo = oneLine(headers.get('message-id'));
  const references = [...oneLine(headers.get('references')).split(/\s+/).filter(Boolean), inReplyTo].join(' ');
  const lines = [
    `From: ${site.siteName} <${site.supportEmail}>`,
    `To: <${oneLine(to)}>`,
    `Subject: ${replySubject(headers.get('subject'))}`,
    `Date: ${date.toUTCString()}`,
    `Message-ID: <${id}@${domain}>`,
    `In-Reply-To: ${inReplyTo}`,
    `References: ${references}`,
    'Auto-Submitted: auto-replied',
    'X-Auto-Response-Suppress: All',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    ackText(site),
    '',
  ];
  return lines.join('\r\n');
}
