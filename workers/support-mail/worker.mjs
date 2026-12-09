// Cloudflare Email Worker for support@llvault.com (Email Routing → "Send to a Worker").
// 1. Forwards every message to the owner's mailbox (secret FORWARD_TO, never in this repository).
// 2. Answers the original sender at once, from support@llvault.com, with the acknowledgement
//    built in reply.mjs. Gmail filters cannot do this: they reply from the Gmail address and
//    to Cloudflare's rewritten (SRS) sender, so the reply never arrives (tested 2026-12-09).
import { EmailMessage } from 'cloudflare:email';
import site from '../../site.json' with { type: 'json' };
import { decideAutoReply, buildAutoReply } from './reply.mjs';

export default {
  async email(message, env) {
    // Forward first: if anything below fails, the owner still gets the message.
    await message.forward(env.FORWARD_TO);

    const decision = decideAutoReply({ from: message.from, headers: message.headers, site });
    if (!decision.reply) {
      console.log(`no auto-reply: ${decision.reason}`);
      return;
    }
    const raw = buildAutoReply({
      to: message.from, headers: message.headers, site, id: crypto.randomUUID(), date: new Date(),
    });
    try {
      await message.reply(new EmailMessage(site.supportEmail, message.from, raw));
    } catch (err) {
      // Cloudflare refuses replies to mail that fails DMARC; the forward above already happened.
      console.log(`auto-reply refused: ${err && err.message}`);
    }
  },
};
