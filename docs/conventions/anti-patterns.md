# Anti-patterns

Format: ❌ wrong → ✅ right — why. Mechanical ones are enforced by `tests/conventions.test.mjs`.

## Architecture

- ❌ Adding an npm package for templating, Markdown or validation → ✅ write it with `node:` built-ins — the build must run with no runtime libraries (AC2); a library needs the owner's approval in the design.
- ❌ `import { readFileSync } from 'node:fs'` in `src/render/` → ✅ load in `src/data/`, pass values in from `src/build.mjs` — render stays pure and testable without files.
- ❌ `console.log` / `console.error` in `src/` → ✅ throw `BuildError`, print in `scripts/build.mjs` — one place decides the output format and exit code.
- ❌ Logic in `scripts/*.mjs` → ✅ keep CLIs thin; logic in `src/` — tests call `build({ root, outDir })` directly.
- ❌ Hard-coding an app slug or name in code (`if (slug === 'stickerpost')`) → ✅ drive everything from `apps/<slug>.json` — adding an app must be one JSON file.

## Data

- ❌ Writing the seller name anywhere but `site.json` → ✅ read `site.seller` — renaming the seller must change every page and nothing else (AC5).
- ❌ Writing a personal mailbox in code, docs or tests → ✅ `support@llvault.com` from `site.json`; build fake addresses by concatenation in tests — a committed personal address is published forever (AC9).
- ❌ `appPrivacyAnswer: "Data Not Collected"` with a non-empty `dataCollected` → ✅ the build rejects it — the page would contradict the App Store label.
- ❌ Removing or renaming a path in `published-urls.txt` → ✅ the file only grows — Apple holds those URLs and a broken one fails review.
- ❌ Accepting `"2026-02-30"` because it matches `YYYY-MM-DD` → ✅ check it is a real calendar date.

## UI

- ❌ `<script>`, `onclick=`, an external font or image → ✅ static HTML with one inline `<style>` — the CSP is `default-src 'none'` and pages promise no tracking.
- ❌ `<link rel="stylesheet">` → ✅ the inline `<style>` from `styles.mjs` — no extra request, and the CSP has no `style-src 'self'`.
- ❌ A hex or `rgba()` value outside `src/render/styles.mjs` → ✅ `var(--token)` — one source of colour.
- ❌ String concatenation of JSON values into HTML → ✅ the `html` tagged template, `raw()` only for rendered fragments — owner data must render as text.
- ❌ Repeated "Privacy policy" links with the same accessible name → ✅ add the visually hidden " for <App>" suffix.
- ❌ A change-history list on a privacy page → ✅ only "Last updated" (AC13).
- ❌ `<meta http-equiv="refresh">` on 404 → ✅ plain links to the home page and the apps.

## Testing

- ❌ Fixtures that copy the owner's real seller name → ✅ a fixture seller such as "Example Seller", or read `site.json` at runtime.
- ❌ Building into the repository's `dist/` from a unit test → ✅ build into a temp dir under `os.tmpdir()` and remove it.
- ❌ Changing a test so it passes → ✅ fix the code; a test change needs a stated reason.
- ❌ Browser tests with invented data → ✅ run against the real committed data built into `dist/`.

## Security

- ❌ Relaxing `site/_headers` (CSP, HSTS, frame options) to make something work → ✅ change the page instead — the headers are an acceptance criterion (AC7).
- ❌ `scripts/serve.mjs` joining the request path without normalising → ✅ resolve and check the path stays inside `dist/` — no path traversal even locally.
- ❌ Functions, R2/KV bindings or secrets in `wrangler.toml` → ✅ static output only (AC33).

## Performance

- ❌ Web fonts, images or icon sets → ✅ system font stack and inline SVG art coloured by classes from `styles.mjs` — one response renders the page.
- ❌ A `@keyframes` or `animation` outside `@media (prefers-reduced-motion: no-preference)`, or animating colour, size or position properties → ✅ transform/opacity only, ≥ 2 s loops; the visitor's reduced-motion setting is the only switch (no pause control since 2026-12-09) — motion must be optional and cheap.
- ❌ `listed: true` for an app that is not on the App Store yet → ✅ `listed: false` until release — an unreleased app is not shown publicly (owner, 2026-12-09); its URLs still work for Apple.

## Known debt (ratchets)

None. Every rule in `tests/conventions.test.mjs` is at zero.

## Lessons accepted by the owner

