# LLVault Web

The static website of LLVault Studio at **llvault.com**. It gives every released app a stable
**Privacy Policy URL** (`/<slug>/privacy`) and **Support URL** (`/<slug>/support`) for App Store Connect,
plus a home page that lists released apps, a site-wide `/privacy`, a `404.html`, `sitemap.xml` and `robots.txt`.

A zero-dependency Node build reads `site.json` and `apps/*.json` and writes plain HTML to `dist/`
for Cloudflare Pages. Pages are English only and ship no JavaScript.

> **Not legal advice.** These pages describe what each app actually does with data, as declared in its
> JSON file. They are not legal advice, and nothing in this repository is. If you are unsure what a law
> requires of an app, ask a lawyer before you publish.

## Requirements

- Node.js 22 or later (`node --version`). The build and the unit tests need nothing else.
- For the browser tests only: the one dev dependency, `@playwright/test`, installed with `npm install`
  (or `npm ci`), and its Chromium browser (`npx playwright install chromium`).

## Commands

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/`. Exit 0 on success; exit 1 with `Build failed:` and one `file: field: message` line per error on bad data. `dist/` is left unchanged when the build fails. |
| `npm test` | Runs the unit tests (`node --test tests/**/*.test.mjs`), including the conventions test that checks the repository rules. |
| `npx playwright test` | Builds, serves `dist/` locally and runs the browser tests in `e2e/` at 390 × 844 (iPhone size) and 1280 × 800. |
| `npm run dev` | Builds, then serves `dist/` at http://127.0.0.1:4173/ the way Cloudflare Pages does (`/path` redirects to `/path/`, unknown paths get `404.html` with status 404). `PORT` and `HOST` override the address. |
| `node scripts/status.mjs` | Prints the branch, the last commit and `docs/CONTEXT.md`. Always exits 0. |

A successful build prints, for example:

```text
Built dist/ for https://llvault.com: 5 pages, sitemap.xml, robots.txt, _headers.
Published URLs: 2 of 2 generated.
```

`npm run build -- --root <dir> --out <dir>` builds another project folder into another output folder
(the tests use this with fixtures in a temporary directory).

### Run

```sh
npm install      # once, after a clean checkout (installs @playwright/test only)
npm run dev      # builds dist/ and serves it at http://127.0.0.1:4173/
```

Open http://127.0.0.1:4173/, http://127.0.0.1:4173/stickerpost/privacy and
http://127.0.0.1:4173/stickerpost/support. Stop the server with Ctrl+C.
`PORT=8080 HOST=0.0.0.0 npm run dev` serves on another address.

### Test

```sh
npm test                           # unit tests with node --test (no dependencies needed)
npx playwright install chromium    # once, for the browser tests
npx playwright test                # browser tests against the locally served dist/
```

### Build

```sh
npm run build    # writes the static site to dist/ (exit 1 and dist/ unchanged on bad data)
```

Deploy the contents of `dist/` to Cloudflare Pages; see [docs/RELEASE.md](docs/RELEASE.md).

## What the build writes

| File in `dist/` | URL |
|---|---|
| `index.html` | `/` — the home page, one card per app with `listed: true` |
| `privacy/index.html` | `/privacy/` — the website's own privacy policy |
| `<slug>/privacy/index.html` | `/<slug>/privacy/` — the app's privacy policy |
| `<slug>/support/index.html` | `/<slug>/support/` — the app's support page |
| `404.html` | any unknown path |
| `sitemap.xml`, `robots.txt` | generated from `baseUrl` |
| `site/og.png` | the link-preview picture, copied to `dist/og.png`; redraw with `node tools/og-image.mjs` (must stay 1200 × 630 PNG) |
| `llms.txt` | a Markdown map of the studio, shown products, listed apps and policies for AI answer engines (llmstxt.org), from the same data as the pages |
| `_headers` | copied unchanged from `site/_headers` (security headers for Cloudflare Pages) |

Every page except `/` and the 404 page is written as `<path>/index.html`, so it opens both with and
without the trailing `/`.

## `site.json`: values for the whole site

Every field is required. Text fields must be non-empty strings.

| Field | Example | Meaning |
|---|---|---|
| `baseUrl` | `"https://llvault.com"` | The site's address: `https://`, no trailing `/`. Used for absolute URLs in `sitemap.xml` and `robots.txt`. The build does not need the domain to exist. |
| `siteName` | `"LLVault Studio"` | The studio name shown in the header, in page titles and on the home page. |
| `seller` | (see `site.json`) | The seller as shown on the App Store: the responsible party named on every privacy page. This is the **only** place the seller name is written; code, docs and tests read it from here. Changing it changes every page. |
| `country` | `"Vietnam"` | The seller's country, shown next to the seller as the responsible party. |
| `supportEmail` | `"support@llvault.com"` | The one contact address on the site, used for every `mailto:` link. Never put a personal mailbox here. |
| `responseTime` | `"5 business days"` | How soon support replies. Shown on the support pages and in the policies. |
| `deletionAckTime` | `"2 business days"` | How soon we confirm that a deletion or consent-withdrawal request was received. |
| `deletionCompleteTime` | `"20 days"` | How soon a data deletion request is completed. |
| `consentWithdrawalTime` | `"15 days"` | How soon a withdrawal of consent is completed. |
| `social` | `[{ "label": "@LLVaultStudio on X", "url": "https://x.com/LLVaultStudio" }]` | Optional. The studio's own profiles elsewhere: each is a footer link (`rel="me"`), a schema.org `sameAs` on the home page and a line in `llms.txt`. `url` must be https. |
| `privacyLastUpdated` | `"2026-12-08"` | The "Last updated" date of the site-wide `/privacy` page, written `YYYY-MM-DD` (must be a real date). Change it whenever that page's content changes. |

## `apps/<slug>.json`: one file per app

Each app is exactly one JSON file in `apps/`. Every field is required, except the four optional copy fields at the end of the table.

| Field | Example | Meaning |
|---|---|---|
| `slug` | `"stickerpost"` | The app's URL segment. Lowercase letters, digits and `-` only, and it must equal the file name (`apps/stickerpost.json` → `stickerpost`). Two files may not use the same slug. **Never rename a slug once its URLs were given to Apple** (see `published-urls.txt`). |
| `name` | `"Sticker Post"` | The app's name as on the App Store. Used in headings such as "Sticker Post Privacy Policy". |
| `listed` | `true` | `true` when the app is released: it appears on the home page and in `sitemap.xml`. `false` before release (see below). |
| `lastUpdated` | `"2026-12-08"` | The "Last updated" date of the app's privacy policy, `YYYY-MM-DD`. It is the only date on the page; there is no change history. Change it whenever this file's privacy content changes. |
| `appPrivacyAnswer` | `"Data Not Collected"` | The app's answer in App Store Connect → App Privacy: exactly `"Data Not Collected"` or `"Data Collected"`. Any other value stops the build. |
| `dataCollected` | `[]` | The data types the app collects, as declared in App Store Connect. Must be empty when the answer is `"Data Not Collected"` and must have at least one entry when it is `"Data Collected"`; a contradiction stops the build. Each entry has the four fields below. |
| `dataCollected[].category` | `"Crash Data"` | The data type, using Apple's App Privacy names. |
| `dataCollected[].purpose` | `"App functionality"` | Why it is collected, using Apple's purpose names. |
| `dataCollected[].linkedToIdentity` | `false` | `true` if the data is linked to the user's identity. Shown as "Linked to you: Yes/No". |
| `dataCollected[].usedForTracking` | `false` | `true` if the data is used for tracking. Shown as "Used for tracking: Yes/No". |
| `thirdParties` | `[{ "name": "Apple StoreKit", "purpose": "…" }]` | Every outside service or SDK in the app (payments, analytics, ads, crash reporting). May be empty, and then the page says the app uses no outside services. |
| `thirdParties[].name` | `"Apple StoreKit"` | The service's name. |
| `thirdParties[].purpose` | `"Handles the one-time, non-consumable in-app purchase. …"` | What it does in the app and who processes what, in one or two plain sentences. |
| `retention` | `"Your progress is stored on your device only. …"` | Where the app's data is kept, for how long, and how it is deleted. |
| `children` | `"Sticker Post is made for all ages, including children. …"` | What the app does about children's data. |
| `dataNotes` | `["No servers: …", "No permissions: …"]` | Optional. Extra facts listed under "Data collected" on the privacy page. |
| `purchase` | `"Chapter 1 is free. …"` | Optional. The in-app purchase in plain words, shown under "Third parties" as "In-app purchase". |
| `about` | `"Sticker Post is a calm puzzle game …"` | Optional. One paragraph about the app, at the top of its support page. |
| `faq` | `[{ "question": "…", "answer": "…" }]` | Optional. Common questions on the support page, before the contact details. Answers name no email address: the contact section gives it. |
| `faq[].question` | `"How do I restore my purchase?"` | The question, as a reader would ask it. |
| `faq[].answer` | `"Open the offer page …"` | The answer, in one to three plain sentences. |
| `faq[].link` | `{ "label": "reportaproblem.apple.com", "url": "https://reportaproblem.apple.com/" }` | Optional. An outside https link shown after the answer, opened in a new tab. |
| `card` | `{ "kind": "Game", "tagline": "…", … }` | Optional. The app's big card in "Apps and games" on the home page, shown among the products of `products/` in one `order`, with an App Store button and the app's own Support and Privacy policy pages. Without it a listed app gets the small card. |
| `card.kind` | `"Game"` | What it is, shown above the name. |
| `card.tagline` | `"A calm sticker puzzle with a pigeon postman"` | One line under the name; also the "Latest release" line when the card is first. |
| `card.description` | `"A pigeon postman walks across your notebook …"` | Two plain sentences about the app. |
| `card.platforms` | `["iPhone", "iPad"]` | At least one platform. |
| `card.highlights` | `["First notebook free", "No ads"]` | Short tags; may be empty. Only claims that are true of the released app. |
| `card.art` | `"post-page"` | Optional. A drawing from `PRODUCT_ART` in `src/render/art/products.mjs`; without it the plain drawing. |
| `card.order` | `1` | Optional. Place among all cards, 1 first; shared with `products/<slug>.json` `order`. |
| `card.storeUrl` | `"https://apps.apple.com/app/id…"` | The App Store link. Required once `listed` is `true`: an app is never shown before it is released. |

### Add an app

1. Create `apps/<slug>.json` with all the required fields above. Copy the answers from App Store Connect → App Privacy;
   do not guess them.
2. Run `npm run build` and fix any `apps/<slug>.json: <field>: …` error it prints.
3. Run `npm run dev` and open `/<slug>/privacy/` and `/<slug>/support/`.
4. Add `/<slug>/privacy` and `/<slug>/support` to `published-urls.txt` in the same change, so the two URLs
   are protected before they are typed into App Store Connect.

No code changes are needed to add an app.

### Unreleased apps: `listed: false`

An app that is not released yet still needs working URLs, because App Store Connect asks for them before
review. With `"listed": false`:

- `/<slug>/privacy/` and `/<slug>/support/` are generated as usual, and anyone with the link can open them;
- the pages carry `<meta name="robots" content="noindex">`, so search engines leave them out;
- the app is left out of the home page, the site-wide `/privacy` list and `sitemap.xml`;
- `robots.txt` never blocks them (a blocked page could not be read by the crawler to see the `noindex`);
- the build prints a `Note:` line saying so.

On release, set `"listed": true` and build again. It is a one-field change with no code change.

## `products/<slug>.json`: products with their own website

A product that lives on its own website (first one: Genlar, on genlar.app) gets a card on the home page with
outside links. The build generates **no page** and no sitemap entry for it; its privacy policy and support stay
on its own site. The folder is optional.

| Field | Example | Meaning |
|---|---|---|
| `slug` | `genlar` | Lowercase letters, digits and `-`; must equal the file name. |
| `name` | `Genlar` | Card heading. |
| `listed` | `true` | `false` keeps the card off the home page. |
| `order` | `1` | Optional. Home page position, 1 first; products without it follow in file-name order. |
| `kind` | `Game` | Small label above the name, followed by the platforms. |
| `tagline` | `Cute creature breeding in a whole galaxy` | One bold line under the name. |
| `description` | (two sentences) | Short pitch. Do not use the words the home page bans (see `docs/specs/home-and-site-pages`). |
| `platforms` | `["Web", "iPhone", "iPad"]` | At least one. |
| `highlights` | `["Free to play", "No ads"]` | Small chips; may be empty. Only write what is true today. |
| `art` | `hatchling` | Optional (`hatchling`, `cinema`). Names a drawing in `src/render/art/products.mjs`; leave out for the plain icon. |
| `links[].label` | `Play in your browser` | Link text. The first link is the main (filled) button. |
| `links[].url` | `https://genlar.app/play/` | Absolute `https://` URL. Links open in a new tab. |

A bad value stops the build with `products/<slug>.json: <field>: …`, like any other data file.

## `published-urls.txt`: URLs given to Apple must keep working

`published-urls.txt` lists every path already typed into App Store Connect (or given out anywhere else),
one per line, for example `/stickerpost/privacy`. Blank lines and lines starting with `#` are ignored; any
other line must start with `/`, or the build stops and names the line number.

The build checks that every path in this file is still generated **before** it writes anything. If one is
missing (an app file was removed or its slug renamed), the build prints the missing URL, exits 1 and
leaves `dist/` unchanged.

**This file must only grow.** Add a line when a URL is given to Apple; never remove or change a line to make
the build pass. Restore the app file or its slug instead. Apple and users keep using the old links long
after an app update.

## Other files

| Path | What |
|---|---|
| `site/_headers` | Security headers for Cloudflare Pages (CSP, HSTS, `X-Frame-Options`, …), copied as is to `dist/_headers`. |
| `wrangler.toml` | Cloudflare Pages project `llvault`, output `dist`. Static only: no Functions, no bindings, no secrets. |
| `docs/RELEASE.md` | How a release goes live, with the steps only the owner performs. |
| `CLAUDE.md`, `docs/` | Rules and architecture for agents working in this repository. |

## Release

See [`docs/RELEASE.md`](docs/RELEASE.md). Production deploys, the domain, the Cloudflare account and
Email Routing are the owner's steps; the studio builds, checks `dist/` and opens the pull request.
