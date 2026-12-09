# Architecture

## Stack

| Layer | Technology | Why |
|---|---|---|
| Runtime | Node.js ≥ 22, ES modules (`.mjs`) | built-ins are enough for reading JSON and writing files |
| Build | `scripts/build.mjs` → `src/build.mjs` | no framework, no bundler; output is plain HTML |
| Hosting | Cloudflare Pages, static only (`wrangler.toml`, `pages_build_output_dir = "dist"`) | no Functions, no bindings, no secrets |
| Unit tests | `node --test` (`tests/*.test.mjs`) | built in, no library |
| Browser tests | Playwright (`e2e/*.spec.mjs`), the only devDependency | proves the pages in a real browser at 390px and desktop |

### Dependencies

- `package.json` declares **no** `dependencies`. `devDependencies` contains only `@playwright/test`.
- Every import in `src/` and `scripts/` is a `node:` built-in or a relative path. Nothing under `src/` or `scripts/` imports `@playwright/test`.
- Enforced by `tests/conventions.test.mjs` (rules `imports`, `no-playwright`, `package`).

## Layers

```
site.json, apps/*.json, published-urls.txt   (owner-edited data)
            │
            ▼
        src/data  ──────►  src/build.mjs  ◄──────  src/render
   (read + validate,       (orchestrate: load →      (pure: values in,
    throws BuildError)      plan → check URL          strings out; no fs)
                            contract → atomic write)
            ▲
     scripts/build.mjs (CLI: prints errors, sets exit code)
```

- **src/data** — the only layer that reads project files (`node:fs`). Parses and validates `site.json`, `apps/*.json` and `published-urls.txt`. Throws `BuildError { file, field | line | url, message }`.
- **src/render** — pure functions. Never imports `node:fs` or `src/data`. The `html` tagged template escapes every interpolation; `raw()` only wraps fragments that are already rendered. `layout.mjs` writes `lang="en"`, charset, viewport, title and optional `noindex`. `styles.mjs` is the only file with colour values. Page modules: home, site privacy, app privacy, app support, not found; plus `sitemap.mjs`, `robots.mjs`.
- **src/build.mjs** — `build({ root, outDir })`: load → validate → plan a `Map<urlPath, { file, content }>` → check every `published-urls.txt` path is planned → write to a sibling temp dir → swap into `outDir`. Nothing touches `outDir` before every check passed; on error the temp dir is removed.
- **scripts/** — thin CLIs. They print and set exit codes; logic lives in `src/`.

Direction is enforced by `tests/conventions.test.mjs` (`render-pure`, `no-console`).

## Folder map

| Path | What and why |
|---|---|
| `site.json` | site-wide values: `baseUrl`, `siteName`, `seller`, `country`, `supportEmail`, `responseTime`, deletion/consent deadlines, `privacyLastUpdated` |
| `apps/<slug>.json` | one file per app: `slug` (= file name), `name`, `listed`, `lastUpdated`, `appPrivacyAnswer`, `dataCollected`, `thirdParties`, `retention`, `children` |
| `products/<slug>.json` | optional; one file per product that lives on its own website (Genlar): `slug`, `name`, `listed`, `order` (optional, 1 first), `kind`, `tagline`, `description`, `platforms`, `highlights`, `art`, `links[]` (https only). Home page card only, no generated page |
| `published-urls.txt` | URLs already given to Apple; only grows; the build fails if one is no longer generated |
| `site/_headers` | Cloudflare Pages security headers, copied verbatim to `dist/_headers` |
| `src/data/` | file reading and validation |
| `src/render/` | HTML/XML/text rendering, tokens in `styles.mjs` |
| `src/build.mjs` | orchestration and atomic output |
| `scripts/build.mjs` | `npm run build` |
| `scripts/serve.mjs` | local static server for `dist/` that mimics Pages (308 to trailing slash, 404.html with status 404) |
| `scripts/status.mjs` | session status for the SessionStart hook; always exit 0 |
| `tests/` | `node --test` unit tests and `conventions.test.mjs`; fixtures are built in code into `os.tmpdir()` |
| `e2e/` | Playwright specs |
| `docs/` | instruction layer, release steps, context and backlog |
| `dist/` | build output (ignored by git) |

## Where new code goes

| Kind | Place |
|---|---|
| New field in the data | validator in `src/data/`, docs in `README.md`, render in `src/render/` |
| New page | `src/render/pages/<name>.mjs` + an entry in the plan in `src/build.mjs` |
| New token (colour, spacing) | `src/render/styles.mjs` + `docs/STYLE_GUIDE.md` |
| New CLI | `scripts/<name>.mjs`, thin; logic in `src/` |
| New outside product | `products/<slug>.json` only; a new drawing goes in `src/render/art/products.mjs` (`PRODUCT_ART`) |
| New app | `apps/<slug>.json` only — no code change; add its URLs to `published-urls.txt` once given to Apple |
| New mechanical rule | `tests/conventions.test.mjs` |

## Data and runtime files

- Inputs: `site.json`, `apps/*.json`, `products/*.json`, `published-urls.txt`, `site/_headers` — all committed and owner-edited.
- Output: `dist/` (`index.html`, `privacy/index.html`, `<slug>/privacy/index.html`, `<slug>/support/index.html`, `404.html`, `sitemap.xml`, `robots.txt`, `llms.txt`, `_headers`, and `og.png` when `site/og.png` exists). Temporary `dist.tmp-*` dirs exist only during a build.
- Test output: `.llstudio-test-report.xml`, `test-results/`, `playwright-report/` — ignored by git.
