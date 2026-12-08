# Testing

## Test types

| Type | Tool | Location | Covers |
|---|---|---|---|
| Unit / build | `node --test` | `tests/*.test.mjs` | validation errors, rendered HTML, sitemap, robots, headers, URL contract, atomic output |
| Conventions | `node --test` | `tests/conventions.test.mjs` | mechanical rules from `docs/ARCHITECTURE.md` and `docs/STYLE_GUIDE.md` |
| Scripts | `node --test` | `tests/status.test.mjs`, … | CLIs run with `spawnSync(process.execPath, …)` |
| Browser | Playwright | `e2e/*.spec.mjs` | pages served from `dist/` by `scripts/serve.mjs`, 390 × 844 and 1280 × 800 |

`npm test` runs every `tests/**/*.test.mjs`. `npx playwright test` builds, starts the local server and runs `e2e/`.

## Naming

- Unit files: `tests/<area>.test.mjs` (`build.test.mjs`, `app-privacy.test.mjs`).
- Test names start with the area or rule and say the behaviour: `'validate: slug must match the file name'`.
- Tests tied to a criterion mention it: `'(AC10) contradiction stops the build'`.
- Browser specs: `e2e/<flow>.spec.mjs`.

## Data

- Unit tests write fixtures in code into a fresh dir under `os.tmpdir()` and build there; never into the repository's `dist/`. Remove the temp dir in `finally`.
- Fixture seller: a neutral name such as "Example Seller". Tests that check the real seller read it from `site.json` at runtime; the literal never appears in a test.
- Fixture apps use realistic names and data (an app called "Puzzle Garden", a "Data Collected" app with real-looking categories such as "Crash Data"). No random suffixes like `app-x7f3`.
- Fake email addresses are built by concatenation at runtime so no other address is committed.
- Browser tests and screenshots use the real committed data (Sticker Post, `support@llvault.com`, the real dates) at the real viewports.

## Before done

All green:

```bash
npm test
npm run build
npx playwright test
```

A test failure means fix the code. Changing an existing test needs a written reason in the summary.
