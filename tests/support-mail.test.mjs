// workers/support-mail/reply.mjs: who gets the instant acknowledgement, and what it says.
// Addresses other than the support one are assembled at run time so the repository keeps one address.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decideAutoReply, buildAutoReply, ackText } from '../workers/support-mail/reply.mjs';

const site = JSON.parse(readFileSync(new URL('../site.json', import.meta.url), 'utf8'));
const addr = (local, domain = 'example.com') => [local, domain].join('@');
const reader = addr('reader');
const msgId = `<abc123${'@'}example.com>`;

const headersOf = (obj) => {
  const lower = Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));
  return { get: (name) => lower[name.toLowerCase()] ?? null };
};
const base = { 'Message-ID': msgId, Subject: 'Sticker Post question' };
const decide = (from, extra = {}) => decideAutoReply({ from, headers: headersOf({ ...base, ...extra }), site });

test('support-mail: a person writing in gets the acknowledgement', () => {
  assert.deepEqual(decide(reader), { reply: true, reason: 'ok' });
});

test('support-mail: robots, lists and auto-replies get none (RFC 3834)', () => {
  for (const from of [addr('MAILER-DAEMON'), addr('postmaster'), addr('no-reply'), addr('noreply'), addr('donotreply'), addr('bounces+x')]) {
    assert.equal(decide(from).reply, false, from);
  }
  assert.equal(decide(reader, { 'Auto-Submitted': 'auto-replied' }).reply, false);
  assert.equal(decide(reader, { 'Auto-Submitted': 'no' }).reply, true);
  assert.equal(decide(reader, { Precedence: 'bulk' }).reply, false);
  assert.equal(decide(reader, { 'List-Id': '<news.example.com>' }).reply, false);
  assert.equal(decide(reader, { 'List-Unsubscribe': '<https://example.com/u>' }).reply, false);
  assert.equal(decide(reader, { 'X-Auto-Response-Suppress': 'OOF, AutoReply' }).reply, false);
});

test('support-mail: no reply to our own domain, to a missing sender or without a Message-ID', () => {
  assert.equal(decide(site.supportEmail).reply, false);
  assert.equal(decide('').reply, false);
  assert.equal(decideAutoReply({ from: reader, headers: headersOf({}), site }).reply, false);
});

test('support-mail: no reply deep in a long thread', () => {
  const refs = Array.from({ length: 91 }, (_, i) => `<r${i}${'@'}example.com>`).join(' ');
  assert.equal(decide(reader, { References: refs }).reply, false);
});

test('support-mail: the reply comes from the support address and threads onto the message', () => {
  const raw = buildAutoReply({
    to: reader, headers: headersOf({ ...base, References: '<prev@x>' }), site,
    id: 'fixed-id', date: new Date('2026-12-09T15:00:00Z'),
  });
  const cut = raw.indexOf('\r\n\r\n');
  const h = raw.slice(0, cut).split('\r\n');
  const body = raw.slice(cut + 4);
  assert.ok(h.includes(`From: ${site.siteName} <${site.supportEmail}>`));
  assert.ok(h.includes(`To: <${reader}>`));
  assert.ok(h.includes('Subject: Re: Sticker Post question'));
  assert.ok(h.includes(`In-Reply-To: ${msgId}`));
  assert.ok(h.includes(`References: <prev@x> ${msgId}`));
  assert.ok(h.includes(`Message-ID: <fixed-id${'@'}${site.supportEmail.split('@')[1]}>`));
  assert.ok(h.includes('Auto-Submitted: auto-replied'));
  assert.ok(h.includes('Date: Wed, 09 Dec 2026 15:00:00 GMT'));
  assert.ok(body.startsWith(ackText(site)));
  assert.ok(!/(^|[^\r])\n/.test(raw), 'every line ends in CRLF');
});

test('support-mail: the text states the reply time from site.json and confirms data requests', () => {
  const t = ackText(site);
  assert.ok(t.includes(`will reply within ${site.responseTime}.`));
  assert.ok(t.includes('this email confirms we received your request'));
  assert.ok(t.includes(site.supportEmail));
});

test('support-mail: header injection through the subject or Message-ID is flattened', () => {
  const raw = buildAutoReply({
    to: reader, site, id: 'i', date: new Date(0),
    headers: headersOf({ 'Message-ID': `${msgId}\r\nBcc: x`, Subject: 'hi\r\nBcc: victim' }),
  });
  const head = raw.split('\r\n\r\n')[0];
  assert.ok(!/^Bcc:/m.test(head));
  assert.ok(head.includes('Subject: We received your message') || head.includes('Subject: Re: hi Bcc: victim'));
});

test('support-mail: a non-ASCII or empty subject gets a plain one', () => {
  for (const Subject of ['Câu hỏi', '', undefined]) {
    const raw = buildAutoReply({ to: reader, site, id: 'i', date: new Date(0), headers: headersOf({ 'Message-ID': msgId, ...(Subject === undefined ? {} : { Subject }) }) });
    assert.ok(raw.includes('\r\nSubject: We received your message\r\n'), String(Subject));
  }
});
