# Context

Overwritten each session; not a log.

## Waiting for the owner

- 2026-12-08 — Before submitting Sticker Post: confirm `apps/stickerpost.json` (appPrivacyAnswer, dataCollected, third parties) matches the App Privacy answer in App Store Connect and the SDKs in the build (AC14).
- 2026-12-08 — Buy or move llvault.com to Cloudflare, create the Pages project, enable Email Routing for support@llvault.com (steps in `docs/RELEASE.md` once written).

## In progress

- Milestone m1 (static site with privacy and support pages for Sticker Post). Done: T1 scaffold and data, T2 instruction layer, T3 core build (validation, URL contract, atomic output, sitemap, robots, headers), T4 per-app privacy and support pages, T5 home, site privacy and 404, T6 local Pages-like server (scripts/serve.mjs + pure logic in src/serve.mjs) and Playwright browser tests in e2e/. Next: T7 README and RELEASE.md.

## Notes for the next session

- `npm run build` is the real build (T3). All five page kinds are complete (T4, T5); copy follows the UX spec.
- `npm run dev` builds and serves dist/ at http://127.0.0.1:4173/ (PORT/HOST override; `--dir`, `--headers` for tests). `npx playwright test` builds, starts the server on port 4173 (E2E_PORT overrides) and runs e2e/*.spec.mjs in projects mobile-390 and desktop.
