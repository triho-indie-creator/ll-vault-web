# src/ — build library

## Hard rules

1. Imports: `node:` built-ins or relative paths only. Never `@playwright/test`.
2. `src/data/` is the only place that reads files. `src/render/` never imports `node:fs` or `src/data`; it takes values and returns strings.
3. No `console` anywhere in `src/`. Errors are `BuildError { file, field | line | url, message }`; `scripts/build.mjs` prints them.
4. Colours only in `src/render/styles.mjs` (CSS custom properties). No `<script>`, `on*=` or `<link rel=stylesheet>` in `src/render/`.
5. Every JSON value goes through the `html` tagged template (escaped). `raw()` only for fragments that are already rendered.
6. No literal seller name or email address: read `site.seller` and `site.supportEmail`.
7. `build({ root, outDir })` touches `outDir` only after every check passed (temp dir, then swap).

All of these are checked by `tests/conventions.test.mjs` except 5–7, which the build tests cover.

## Lessons (trap → cause → fix)

- Date "2026-02-30" passes → regex-only check → parse it and compare year, month and day back.
- A slug like `Sticker_Post` or one that differs from the file name breaks URLs → no check → `^[a-z0-9-]+$` and `slug === basename`.
- An attribute value breaks the markup → only `<` and `>` escaped → escape `& < > " '` in every interpolation.
- A `#fragment` flagged as a colour by the conventions test → an anchor id made only of hex letters (e.g. `#face`) outside `href="…"` → write fragments as `href="#id"` or choose an id with a non-hex letter.
