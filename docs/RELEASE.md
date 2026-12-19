# Release

How llvault.com goes live and how an app's URLs reach App Store Connect.

Every step is tagged with who does it:

- **[owner]** — accounts, money, the domain, Cloudflare settings, the production deploy, App Store Connect
  and every decision. Only the owner does these; the studio never logs in to Cloudflare or App Store Connect
  and never runs the production deploy.
- **[studio]** — build, checks of `dist/`, documentation and the pull request.

The pages are not legal advice (see `README.md`).

## Owner steps

### One-time setup

1. **[owner] Domain.** Buy `llvault.com` at Cloudflare Registrar, or buy it elsewhere and move it to
   Cloudflare by changing its nameservers to the ones Cloudflare gives. The zone must be on Cloudflare:
   Pages custom domains on the root domain and Email Routing both need it. Turn on **auto-renew** for the
   domain (Cloudflare dashboard → Domain Registration → Manage → Auto renew, or at the other registrar)
   and keep a valid payment method on the account. An expired domain breaks every URL given to Apple.
2. **[owner] Create the Pages project** (once, from this repository's folder):

   ```bash
   npx wrangler login
   npx wrangler pages project create llvault --production-branch main
   ```

   The name `llvault` and the output folder `dist` match `wrangler.toml`. If this wrangler version refuses
   because of `wrangler.toml`, add `--force` to this one command only.
3. **[owner] Attach the domains.** Cloudflare dashboard → Workers & Pages → `llvault` → Custom domains:
   add `llvault.com`, then `www.llvault.com`. Redirect `www.llvault.com` to `https://llvault.com` with a 301
   (Rules → Redirect Rules, or a Bulk Redirect), so there is one address. Type the URLs in the rule by hand:
   a pasted one can carry an invisible character and the form then says the protocol is missing. Leave Web
   Analytics **off**: the site privacy policy says the site runs no analytics. It can also be on at the
   zone: Web Analytics → `llvault.com` → Real User Measurements (RUM) must be **Disable**, not "Enable"
   (which injects a JS snippet).
   Turn **Email Address Obfuscation off** (`llvault.com` → Security → Settings, or Scrape Shield). It is on
   by default: Cloudflare rewrites every address into "[email protected]" and injects a decoding script,
   which the site's CSP blocks, so visitors and App Review see no address and the mail buttons break (seen
   2026-12-09). Leave Bot Fight Mode, Rocket Loader and anything else that injects a script off too. Check:
   the live `index.html`, `privacy/index.html` and each app's pages must be byte-identical to `dist/`.
4. **[owner] Email Routing.** Cloudflare dashboard → `llvault.com` → Email → Email Routing: enable it and
   let Cloudflare add its MX and TXT records. Add a custom address `support` that forwards to your own
   mailbox. Cloudflare sends a verification message to that destination mailbox: open it and **verify the
   destination**; until then nothing is forwarded. Then send a test message to support@llvault.com from
   another account and check that it arrives. Your own mailbox address stays in Cloudflare only: it is never
   written in this repository or on the site.
   **Instant acknowledgement** (covers the 2-business-day `deletionAckTime` without you doing anything)
   comes from the Email Worker in `workers/support-mail/`: it forwards each message to your mailbox and
   replies to the sender at once from support@llvault.com, with text built from `site.json`. Do not use a
   Gmail filter auto-reply: it answers from your Gmail address and to Cloudflare's rewritten sender, so it
   never arrives (tested 2026-12-09). Set up, from the repository root:

   ```bash
   npx wrangler deploy -c workers/support-mail/wrangler.toml
   npx wrangler secret put FORWARD_TO -c workers/support-mail/wrangler.toml   # type your mailbox address
   ```

   Then Cloudflare dashboard → `llvault.com` → Email → Email Routing → Routing rules → `support` → Edit →
   action **Send to a Worker** → `llvault-support-mail`. Test from another account: the message reaches
   your mailbox and the sender gets the acknowledgement from support@llvault.com. Redeploy the Worker after
   changing `responseTime` or `siteName`. Cloudflare only allows the reply when the incoming mail passes
   DMARC; mail that fails is still forwarded, just not acknowledged. Logs: `npx wrangler tail -c
   workers/support-mail/wrangler.toml`.
   **Reply as support@llvault.com**, not as your own mailbox: Email Routing only receives. Add a free SMTP
   sender (for example Resend or Brevo) with llvault.com verified, then in Gmail → Settings → Accounts →
   "Send mail as" add support@llvault.com with that SMTP. Test: reply to a test message and check the
   From line shows support@llvault.com.

5. **[owner] Search engines** (once the site is live). Google Search Console: add the **Domain** property
   `llvault.com`, verify with the DNS TXT record (Cloudflare dashboard → DNS → add TXT on `@`), then submit
   `https://llvault.com/sitemap.xml`. Bing Webmaster Tools: import the site from Search Console. Cloudflare →
   Caching → Configuration → **Crawler Hints** on (tells IndexNow engines when pages change; injects nothing).
   Security → Bots: **Block AI bots** and **AI Labyrinth** off, and "Manage robots.txt" off, so answer engines
   may read the pages and `robots.txt` stays the built file.

### Each release

6. **[owner] Review and merge** the studio's pull request into `main` once its checks are green.
7. **[owner] Preview deploy** (optional, recommended for a new app or a new page), from an up-to-date
   `main` after `npm run build`:

   ```bash
   npx wrangler pages deploy dist --project-name llvault --branch preview
   ```

   Open `https://preview.llvault.pages.dev/<slug>/privacy` and `/<slug>/support` on iPhone Safari and check
   the heading, the "Last updated" date and the support@llvault.com link.
8. **[owner] Production deploy**, from `main`, right after the build and the checks in "Studio steps":

   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name llvault --branch main
   ```

9. **[owner] After the deploy.** Open `https://llvault.com/<slug>/privacy` and `/<slug>/support` on iPhone
   Safari, with and without the trailing `/`. If the release removed files, purge the cache (Cloudflare
   dashboard → `llvault.com` → Caching → Configuration → Purge Everything). Delete old deployments you do not
   want public: `npx wrangler pages deployment list --project-name llvault`, then
   `npx wrangler pages deployment delete <id> --project-name llvault`.

## Studio steps

1. **[studio] Change the data or the code** on the workflow branch, with tests.
2. **[studio] Build and test:**

   ```bash
   npm test
   npm run build                 # must end with "Published URLs: k of k generated."
   npx playwright test
   ```

3. **[studio] Check `dist/`:** it holds `index.html`, `privacy/index.html`, `<slug>/privacy/index.html` and
   `<slug>/support/index.html` for every app, `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt` and `_headers`; no
   `dist/<slug>/privacy.html`. Run `npm run dev` and open the changed pages at 390 px wide.
4. **[studio] Open the pull request** with what changed and the command output above. It is merged after
   the owner approves; the studio never deploys.

## Before submitting an app to App Review

The privacy page is generated from `apps/<slug>.json`, so that file must say exactly what the build being
submitted does. Apple compares the policy with the App Privacy answer.

**[owner] Pre-submission checklist** — for every build you submit:

- [ ] `appPrivacyAnswer` in `apps/<slug>.json` equals the answer in App Store Connect → the app → App Privacy
      ("Data Not Collected" or "Data Collected").
- [ ] `dataCollected` lists exactly the data types (with purpose, linked to you, used for tracking) that
      App Privacy shows; it is empty for "Data Not Collected".
- [ ] `thirdParties` names every SDK and service linked into the build being submitted (Xcode → the target →
      General → Frameworks, Libraries and Embedded Content, plus Swift packages), and nothing that is not.
- [ ] The app's `PrivacyInfo.xcprivacy` (and those of its SDKs) agrees with the above: no collected data type
      or tracking domain the JSON does not declare.
- [ ] `lastUpdated` changed if anything above changed, and the site was built and deployed after that.
- [ ] The live `https://llvault.com/<slug>/privacy` shows the result.
- [ ] Support mail is ready (step 4): a test message to support@llvault.com arrives, gets the instant
      auto-reply, and a reply to it shows support@llvault.com in the From line ("Send mail as" with an SMTP
      sender; if that sender's DNS records are added, edit the one SPF record instead of adding a second).

When every box is checked, record it below in the same change as any data fix, with the date, the app
version and build number, and the word `confirmed`. Do not submit while an item is unchecked.

| Date | App | Version (build) | Result |
|---|---|---|---|
| 2026-12-19 | Sticker Post | 1.0.0 (3) | Checked after release, against the submitted archive and the App Store page: App Privacy answer, collected data, privacy manifests and live pages agree. Third-party SDK wording corrected the same day. Open for the owner: a fresh support mail test |

## App Store Connect URLs

**[owner]** In App Store Connect, type the URLs **by hand**; do not paste them from a chat, a document or this
file, because pasted text can carry invisible characters or a wrong address. Type them exactly as below,
then open each one from App Store Connect to check that it loads.

| App Store Connect field | Where | Value for Sticker Post |
|---|---|---|
| Privacy Policy URL | the app → App Privacy → Privacy Policy | `https://llvault.com/stickerpost/privacy` |
| Support URL | the app → the iOS version being submitted → Support URL | `https://llvault.com/stickerpost/support` |

For another app, replace `stickerpost` with its slug.

**[studio]** In the same pull request that adds an app, add its two paths to `published-urls.txt`, so they
are protected before the owner types them into App Store Connect. A path in that file stays there for good
(the file only grows; see `README.md`).

## Add a new app

1. **[studio]** Add `apps/<slug>.json` (with `listed: false` until release) and its two paths in
   `published-urls.txt`; build, test, pull request.
2. **[owner]** Merge, preview deploy, check the pages on iPhone, production deploy.
3. **[owner]** Type the Privacy Policy URL and Support URL into App Store Connect (above) and run the
   pre-submission checklist.
4. **[studio]** On release, set `listed: true` in a new pull request; **[owner]** merge and deploy.
