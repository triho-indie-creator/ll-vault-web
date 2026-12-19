# Context

Overwritten each session; not a log.

## Waiting for the owner

- 2026-12-19 — Look at the live home page and the two Sticker Post pages on iPhone Safari (`docs/RELEASE.md` step 9).
- 2026-12-19 — Sticker Post row in `docs/RELEASE.md` filled for 1.0.0 (3), not yet `confirmed` (AC14): send a fresh test to support@llvault.com (last recorded test: 2026-12-09), then write `confirmed`.

## In progress

- Milestone m1 (static site with privacy and support pages for Sticker Post). Done: T1 scaffold and data, T2 instruction layer, T3 core build (validation, URL contract, atomic output, sitemap, robots, headers), T4 per-app privacy and support pages, T5 home, site privacy and 404, T6 local Pages-like server (scripts/serve.mjs + pure logic in src/serve.mjs) and Playwright browser tests in e2e/, T7 README.md and docs/RELEASE.md (guarded by tests/docs.test.mjs). Nothing left in m1 except the owner's steps above.

## Notes for the next session

- 2026-12-17 — Sticker Post privacy and support copy rewritten from the owner's fact sheet (optional app fields `about`, `dataNotes`, `purchase`, `faq`; README documents them). Privacy keeps the seven sections (AC5), so the in-app purchase sits under "Third parties". Legal text snapshot regenerated for the two Sticker Post pages. Seller set to the App Store name (owner, 2026-12-17), site privacy "Last updated" moved to 2026-12-17. Open for the owner: a separate "In-app purchase" section would need the three seven-section tests changed.

- 2026-12-09 — Home page upgrade inside Sunny Works (owner request, committed on `dev`): Genlar product card from `products/genlar.json`, redrawn station scenes with Rivet in each, running band, station chips, "Three promises", contact card, skyline, tab icon and Open Graph meta, new "Sunrise LL" logo, redrawn station scenes, upgraded legal pages and 404. Owner decisions the same day: no pause control (animation always runs), and Sticker Post is `listed: false` until it is on the App Store. Waiting for the owner's look at `npm run dev`.
- 2026-12-09 — SEO/GEO/AEO: canonical links, schema.org microdata, a Common questions section, `llms.txt`, and the share picture `og.png` (owner approved one image file). X profile pictures in `brand/x/`. Owner steps for Search Console, Bing and Cloudflare bots: `docs/RELEASE.md` step 5.
- 2026-12-09 — Support mail: reply time is now 5 business days (deployed). Email Worker `llvault-support-mail` (`workers/support-mail/`) is deployed and the `support` routing rule points to it; it forwards to the owner's mailbox (secret `FORWARD_TO`) and sends the acknowledgement from support@llvault.com. Tested from iCloud: forwarded and acknowledged. Manual replies go out as support@llvault.com through Resend (Gmail "Send mail as"). Mailjet was removed, DNS cleaned. Redeploy the Worker whenever `responseTime` or `siteName` changes.
- 2026-12-17 — Sticker Post home card prepared (`card` in `apps/stickerpost.json`, order 1; Genlar 2, CineTrack 3), hidden while `listed: false`. Round 1 drawings turned down; round 2 copies the game's vector art (`src/render/art/stickerpost.mjs`). The owner chose C (`sp-stamp`, the App Store icon) on `docs/design/2026-12-17-stickerpost-home-card-board.html`; D was dropped.
- 2026-12-19 — Sticker Post 1.0.0 is on the App Store and the site that lists it is live: pull request #5 merged into `main` and deployed to production at the owner's request; the live pages were byte-identical to `dist/`.
- 2026-12-19 — Sticker Post privacy wording (owner): "No third-party SDKs" became "No analytics, advertising or tracking SDKs…", because the build links open-source libraries (React Native, Expo, Skia, AsyncStorage, expo-iap). None declares collected data and the game code calls only Apple StoreKit for the purchase. "Last updated" moved to 2026-12-19.
- 2026-12-19 — Sticker Post listed: `listed: true`, `card.storeUrl` set, `/privacy/` legal text snapshot updated. The card took `index.html` over its 120 KB limit, so unused `.p-*`/`.s-*` classes were removed and the stamp holes became round-cap dots. The page is now 121,910 of 122,880 bytes: the next home page card needs room made first.

- `npm run build` is the real build (T3). All five page kinds are complete (T4, T5); copy follows the UX spec.
- `npm run dev` builds and serves dist/ at http://127.0.0.1:4173/ (PORT/HOST override; `--dir`, `--headers` for tests). `npx playwright test` builds, starts the server on port 4173 (E2E_PORT overrides) and runs e2e/*.spec.mjs in projects mobile-390 and desktop.
