# Context

Overwritten each session; not a log.

## Waiting for the owner

- 2026-12-08 — Before submitting Sticker Post: confirm `apps/stickerpost.json` (appPrivacyAnswer, dataCollected, third parties) matches the App Privacy answer in App Store Connect and the SDKs in the build (AC14).
- 2026-12-08 — Buy or move llvault.com to Cloudflare, create the Pages project, enable Email Routing for support@llvault.com (steps in `docs/RELEASE.md` once written).

## In progress

- Milestone m1 (static site with privacy and support pages for Sticker Post). Done: T1 scaffold and data, T2 instruction layer, T3 core build (validation, URL contract, atomic output, sitemap, robots, headers; page modules render a basic frame), T4 per-app privacy and support pages (full copy, TOC rail, shared parts in src/render/parts.mjs), T5 home, site privacy (TOC rail, hosting, rights, changes) and 404 with tests/site-pages.test.mjs. Next: T6 local server and browser tests, T7 README and RELEASE.md.

## Notes for the next session

- `npm run build` is the real build (T3). All five page kinds are complete (T4, T5); copy follows the UX spec.
- `npm run dev` needs `scripts/serve.mjs` (T6). `npx playwright test` finds no tests until T6 adds `playwright.config.mjs` with `testDir: 'e2e'`.
