# ADR-0005: Browser tests with Playwright against a local server that mimics Pages

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9a5b6bgxwbpehsqeh340r8h)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9a5b6bgxwbpehsqeh340r8h), Product Owner via plan approval

## Context
AC15, AC19, AC26 and AC30 need a browser; AC2 allows @playwright/test as the only devDependency and forbids it in scripts/ and src/.

## Options considered
- No browser tests, HTML assertions only
- Puppeteer

## Decision
Add @playwright/test as the only devDependency. playwright.config.mjs runs `npm run build && node scripts/serve.mjs` as webServer; scripts/serve.mjs serves dist/ honouring PORT and HOST, sends the site/_headers headers, redirects /path to /path/ with 308 when a directory index exists and serves 404.html with status 404. Projects: iPhone-size 390px and desktop Chromium.

## Consequences
npm audit covers one dev dependency tree; browsers are installed by the runtime. The local redirect emulation is an approximation of Pages.

<!-- LL Studio ADR draft art_01m9a9ytqjwk5y0y2a6qgwtfwp -->
