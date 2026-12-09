# CLAUDE.md

> Entry point for agents working in **LLVault Web** (Claude Code and LL Studio).
> Details live in `docs/`; this file only holds what matters most and where to look.

## Product

**llvault.com** is the static website of LLVault Studio, an independent app and game maker in Vietnam.
It exists so every released app has a stable **Privacy Policy URL** and **Support URL** for App Store Connect,
plus a home page that lists released apps, a site-wide `/privacy`, a 404 page, `sitemap.xml` and `robots.txt`.
Readers: Apple reviewers (usually on iPhone), app users asking about their data, and the owner, who edits JSON and runs the build.

A zero-dependency Node build turns `site.json` + `apps/<slug>.json` (+ `products/<slug>.json`: home cards for products on their own site, e.g. Genlar) into `dist/` for Cloudflare Pages.
Pages are English only and ship no JavaScript. First app: Sticker Post (`apps/stickerpost.json`, `listed: false` until it is released: an unreleased app is never shown publicly).

## Owner preferences

- Talk to the owner in **Vietnamese** (questions, summaries, reports). Product text, code, identifiers and commit messages stay in English.
- Quality is **measured**: a claim is backed by a command that ran green or a test, never by "should work".
- For any open decision: research first, then propose 2–3 options **with a recommendation**.
- Visual direction is chosen by the owner on boards (current look: "Sunny Works" — white page, ink text, sun/coral/mint/sky accents, 900-weight system headings, Rivet the hard-hat robot in an animated inline-SVG industrial park; concept in `docs/design/2026-12-09-redesign-sunny-works-concept.md`, Vault Night is superseded). A change of look is a new board, not a code tweak.

## At the start of a session

- `node scripts/status.mjs` prints the branch, last commit, open PRs (when `gh` is available) and `docs/CONTEXT.md`. The SessionStart hook runs it for you.
- What waits for the owner and notes for the next session: `docs/CONTEXT.md`. All work not done: `docs/BACKLOG.md`.

## Commands

```bash
npm run build                 # node scripts/build.mjs → dist/ (exit 1 + "file: field: message" on bad data)
npm test                      # node --test tests/**/*.test.mjs (includes tests/conventions.test.mjs)
npx playwright test           # browser tests in e2e/ against dist/ served by scripts/serve.mjs
npm run dev                   # build, then serve dist/ locally
node scripts/status.mjs       # session status, always exit 0
```

## The seven rules

1. **No runtime libraries.** `package.json` has no `dependencies`; `devDependencies` is only `@playwright/test`. Code in `src/` and `scripts/` imports only `node:` built-ins or relative paths. A new library is planned in the design and approved by the owner first.
2. **Layers point one way:** `src/data` (file I/O, validation) → `src/build.mjs` ← `src/render` (pure strings). `src/render` never imports `node:fs` or `src/data`; `src/` never calls `console`. See `docs/ARCHITECTURE.md`.
3. **One email address:** the only address on the site and in the repository is `support@llvault.com`, read from `site.json`. The seller name exists only in `site.json` (`seller`); never write it in code, docs or tests (tests read it from `site.json` or use a fixture name).
4. **Pages are static and self-contained:** no `<script>`, no `on*=` handlers, no external resource, no `<link rel=stylesheet>`. Colours live only in `src/render/styles.mjs`; art is inline SVG coloured by its classes. Motion is CSS only, inside `prefers-reduced-motion: no-preference`, transform/opacity only; it always runs (no pause control, owner decision 2026-12-09). Every JSON value is HTML-escaped by the `html` template. See `docs/STYLE_GUIDE.md`.
5. **URLs given to Apple never break.** `published-urls.txt` only grows; the build fails if a listed path is no longer generated. Pages other than `/` and 404 are written as `<path>/index.html`.
6. **Bad data stops the build and leaves `dist/` untouched.** Every error names the file and the field; output is written to a temp dir and swapped in only after every check passed.
7. **Privacy pages tell the truth of the declaration.** `/<slug>/privacy` is generated from the app's App Privacy answer; the build rejects an answer that contradicts `dataCollected`. No change-history list; the only date is "Last updated". Pages are not legal advice.

## Task → read

| Task | Read first |
|---|---|
| Any code change | `docs/ARCHITECTURE.md`, `docs/conventions/anti-patterns.md` |
| Data, validation, build output | `src/CLAUDE.md`, `docs/ARCHITECTURE.md` §Data files |
| Page markup, CSS, copy | `docs/STYLE_GUIDE.md`, `src/CLAUDE.md` |
| CLI scripts (build, serve, status) | `scripts/CLAUDE.md` |
| Tests (unit or browser) | `docs/conventions/testing.md` |
| Adding an app | `README.md`, `docs/ARCHITECTURE.md` §Data files |
| Release / deploy | `docs/RELEASE.md` (owner steps are the owner's) |
| What to do next | `docs/CONTEXT.md`, `docs/BACKLOG.md` |

## Definition of done

All of these are green on the working tree:

```bash
npm test                      # unit tests + tests/conventions.test.mjs
npm run build                 # exit 0, "Published URLs: k of k generated."
npx playwright test           # browser tests, 390px and desktop
```

A new rule that can be checked mechanically goes into `tests/conventions.test.mjs`; a rule the code still breaks gets its current count as a ceiling that may only go down, and an entry under known debt in `docs/conventions/anti-patterns.md`.

## Branches and pull requests

- `main` is the working branch and the release branch; Cloudflare Pages deploys `dist/` built from it.
- Changes arrive through LL Studio: each workflow works on its own branch `llstudio/<workflow>`, its checks must be green, and the runtime merges it into `main` after the owner approves. Agents never commit, push or switch branches themselves.
- Production deploys are done by the owner (`docs/RELEASE.md`).

## Updating this layer

New forbidden pattern → `docs/conventions/anti-patterns.md`. New token → `docs/STYLE_GUIDE.md` + `src/render/styles.mjs`. Folder rules → that folder's `CLAUDE.md`. Keep this file under 8,000 characters.
