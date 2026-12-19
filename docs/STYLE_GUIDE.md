# Style guide — "Sunny Works"

The look chosen by the owner on the board (direction A, 2026-12-09): a bright, young, minimalist light theme —
white page, ink text, sunny yellow / coral / mint / sky accents, very bold system-font headings, and Rivet, the
studio's hard-hat worker robot, in an animated inline-SVG industrial park. Concept: `docs/design/2026-12-09-redesign-sunny-works-concept.md`
(+ `.html`). It supersedes "Vault Night" (2026-12-08) and the paused "Vault Night Foundry" direction.
A change of look is a new board. Tokens live in **`src/render/styles.mjs`** as CSS custom properties — the only file
allowed to contain colour values (enforced by `tests/conventions.test.mjs`, rule `colour-tokens`; values pinned by `tests/design.test.mjs`).

## Tokens

### Colours — text and surfaces

| Token | Value | Use |
|---|---|---|
| `--bg` | `#FFFFFF` | page background, cards, `.f-white` in art |
| `--surface` | `#F5F7FB` | alternate story bands, footer, nav hover |
| `--surface-warm` | `#FFF6DE` | "The short version" note, home chip, pause-on state |
| `--text` | `#0E1630` ink | body text, headings, art outlines (17.6:1 on `--bg`) |
| `--muted` | `#4A5470` | eyebrows, taglines, labels, "Last updated" (7.5:1) |
| `--accent` | `#1F4FE0` | links, focus ring, support CTA, card pills (6.5:1 on `--bg`, 6.0:1 on `--surface-warm`) |
| `--on-accent` | `#FFFFFF` | text on accent (CTA, skip link; 6.5:1) |
| `--border` | `#7A8499` | UI boundaries: note, rail box, chip, pause pill (3.75:1, non-text only) |
| `--divider` | `#E3E7EF` | hairlines between rows, header and band borders (decorative) |
| `--print-bg` / `--print-text` | `#FFFFFF` / `#000000` | print stylesheet: black on white |

### Colours — art (fills only, never body text)

`--sun #FFC83D` (hard hat, badges, marker under "Studio", rail numbers; ink on sun 11.5:1) ·
`--coral #FF5A4E` · `--mint #16C2A3` · `--sky #59B7FF` · `--sky-soft #E6F3FF` (scene sky) ·
`--steel #C9D2E3` · `--ground #EEF1F6` · `--shadow #DCE2EC`.
SVG shapes take colour only from paint classes: `.f-ink .f-sun .f-coral .f-mint .f-sky .f-skysoft .f-white .f-steel .f-ground .f-shadow .f-warm .f-accent`, outlines `.o` (4px) `.o3` (3px), lines `.ln .ln3 .ln-w`, arms `.limb .limb-in`, text `.t-label .t-big .t-sm .t-w`, layer opacities `.far .hl .shade`.

### Spacing and radius

`--s1` 4px · `--s2` 8px · `--s3` 12px · `--s4` 16px · `--s5` 24px · `--s6` 32px · `--s7` 48px · `--s8` 64px · `--s9` 96px.
Radius: `--r1` 10px (skip link, nav), `--r2` 16px (cards, notes, rail box, speech bubble), `--r3` 28px (scene frames); pills and chips 999px.

### Type

System stack (`--font`): `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. No web fonts, no `@font-face`.
`--display` is 900, the heading weight.

| Role | Size / line-height / weight |
|---|---|
| Body | 1.0625rem / 1.6 / 400 |
| Home H1 (`.hero h1`) | clamp(2.75rem, 10vw, 6rem) / 1 / 900, letter-spacing −.045em, sun marker under "Studio" |
| H1 (legal, 404) | clamp(2.25rem, 6vw, 3rem) / 1.05 / 900 |
| Story H2 | clamp(2rem, 5.5vw, 3.25rem) / 1.02 / 900 |
| Apps H2 | clamp(2.25rem, 6vw, 3.5rem) / 1 / 900 |
| H2 (legal) | 1.5rem / 1.25 / 800 |
| Eyebrow, station, rail title | .8125rem, 800, uppercase, letter-spacing .12em |
| Small (nav, footer, "Last updated") | .9375rem |

## Motion

- Every `@keyframes`, `animation` and `transition` rule sits inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce` nothing moves and every scene is a still picture (`tests/design.test.mjs`, `e2e/redesign.spec.mjs`).
- Keyframes change **only `transform` and `opacity`**. Loops last **at least 2 s** (today 2.2–90 s). Nothing flashes more than 3 times per second; glows fade over ≥ 2.4 s.
- **No pause control** (owner decision, 2026-12-09): the scenes always run for visitors who allow motion; the only switch is the visitor's own reduced-motion setting. No rule sets `animation-play-state`.
- Animation classes (`.wave .blink .lamp .bob .drift .jib .win .spin .wheel .gear .orbit .item .press .puff .scan .tick .fly .idle`, delays `.d2 .d3`) go only on shapes inside an `<svg>` in `<main>` of the home page; the running band (`.marquee-track`, 40 s) is the one animated HTML element. Legal pages and 404 have no animated element; header and footer art stays still.
- Colour transitions are 150ms; cards lift 2px on hover (transform, 150ms), also only under `no-preference`. Only the home page scrolls smoothly (`html:has(main.home)`), and only under `no-preference`. On legal pages a rail link jumps straight to its section: every `.body section` has `scroll-margin-top: var(--s5)` and no top padding, so the heading lands 24px below the top; dividers sit at the bottom of each section but the last.

## Mascot and SVG art

- **Rivet** is the studio's mascot: a friendly worker robot with a yellow hard hat (with a lamp), white head, ink eyes, coral cheeks, mint body with three lamps, caterpillar tracks. It is original studio art; nothing is copied from another studio (no image, name, mascot, character, text or scene). The scenes show the studio as an industrial park that makes webs, apps and games: drawing office, assembly line, quality control, shipping dock.
- Art is **inline `<svg>` built in code** by pure modules: `src/render/art/mascot.mjs` (`mascot()`, `mascotHead()`), `src/render/art/scenes.mjs` (`SCENES`) and `src/render/art/products.mjs` (product drawings, app icon, promise icons; all decorative). No image or font files in `dist/` except `og.png` (share picture) and `favicon.svg` (tab and search icon, built from `logo.mjs`), no `<img>`, no `<use>`, no `href` or `url()` inside an SVG, no `fill`/`stroke`/`style` attributes — colours come from the paint classes above.
- A meaningful SVG has `role="img"` and `aria-labelledby` pointing to its first-child `<title id>` describing what it shows (hero mascot, each scene). A decorative SVG (header head mark, card icon, 404 art, any duplicate) has `aria-hidden="true" focusable="false"`. Enforced by `tests/art.test.mjs`.
- Flat look: 2–4px ink outlines, flat fills, no gradients or 3D shading. Depth comes from flat layers only: a pale far skyline (`.far`, 30%), soft cast shadows (`.shade`, 10% ink) and white highlights (`.hl`, 60%). A small Rivet (`miniRivet`) works in every station. Scene frames tilt ±0.8°. Art takes no pointer events, so its `<title>` never shows as a browser tooltip. Scene frames: 2px ink border, `--r3` radius, 6px offset ink shadow.

### A product's own art

A product's card drawing may use the product's own colours when it copies the product's real art, so the card matches its store icon and screenshots. Sticker Post (`src/render/art/stickerpost.mjs`) copies the game's vector pigeon, rainbow and spring stickers and stamp from its repository (`src/art/*.tsx`, colours from `src/art/palette.ts`). Those colours are `--sp-*` custom properties on the drawing's `.sp` group in `src/render/styles.mjs`, never on `:root`; `.p-name` fills, `.s-name` strokes (stroke width on the shape). The site's own tokens stay as above.

## Surfaces and components

- **Header**: decorative logo mark (`logoMark()`) + "LLVault Studio" wordmark (link to `/`, 48px); home shows "Games · Apps · Web"; app pages add the app nav "Privacy | Support" with `aria-current="page"` and a 3px sun underline bar.
- **Hero** (home): eyebrow with coral/sun/mint dots, h1, tagline, ink pill `.btn` "See our apps ↓" (52px) and white `.btn.ghost` "Contact us", a faint steel dot grid fading out behind Rivet, Rivet on a warm circle with the aria-hidden speech bubble "Hi! I'm Rivet.".
- **Latest release pill** (`.latest`): under the hero buttons, a sun tag plus the first shown product or app name and tagline (tagline hidden under 520px); links to `#apps`. Absent when nothing is shown.
- **Search and answer engines** (2026-12-09, owner request): every page with a path has `<link rel="canonical">` with an absolute href (`site.baseUrl` + path, as Google and Lighthouse require; the no-foreign-resource guards skip rel=canonical because it loads nothing); structured data is schema.org **microdata** (`itemscope`, `itemprop` on `<meta>` tags) because pages carry no `<script>`, so no JSON-LD: an Organization on the hero, a VideoGame or SoftwareApplication per product card, a FAQPage on Common questions. Every answer is visible text built from `site.json` and the data, never a claim the site cannot back. `dist/llms.txt` lists the studio, products and policies.
- **Share picture and social images** (owner decision 2026-12-09): `site/og.png` (1200 × 630) is the one image file the site ships, copied to `dist/og.png` and named only in `og:image` / `summary_large_image`; no page loads it. It and the X profile pictures in `brand/x/` (profile 1000 × 1000, header 3000 × 1000) are drawn from the site's own art and tokens by `node tools/og-image.mjs` and `node tools/x-images.mjs`; run them again after a change of logo, mascot or look. `tools/` may use `@playwright/test`; the build never runs it.
- **Common questions** (`.faq`, `.qa`): 2-column cards from 48rem (1 column on phones), ink outline, a sun "Q" disc before each question.
- **Promise cards** (`.value`): icon left, outlined number right (`.value-num`), coloured hard shadow per card.
- **Contact card art**: `postRivet()` in `src/render/art/products.mjs` (Rivet holding a letter on a white disc), shown from tablet width up.
- **Station scenes** (redrawn 2026-12-09, owner request): outdoor scenes (stations one and four) stand on a street with kerb and dashed road in front of horizon haze, pale hills and the far skyline; indoor scenes (two and three) have a panelled back wall, tall windows on the far skyline, a tiled floor and safety tape. Light falls from the upper left: right-hand faces carry a `.shade` strip. White lettering on ink signs uses `.t-label .t-w`.
- **Legal pages and 404** (upgraded 2026-12-09, owner request; visible text unchanged): a short sun bar under the `h1`, a sun square before each section `h2`, a sun offset shadow on `.summary` and `.deadlines`, and `.cta` as the ink pill (accent on hover) like `.btn`. From 64rem a still, decorative Rivet sits beside the heading (`.head-art`: `guardRivet()` with a shield on privacy pages, `helpRivet()` with a letter on support; `miniRivet(..., { still: true })` drops every motion class). 404: the puzzled Rivet beside a two-way signpost, with outlined "404" numerals behind the heading (CSS content).
- **Logo** (`src/render/art/logo.mjs`, "Sunrise LL", owner request 2026-12-09): an ink tile with two white L's stepped like factory roofs and the sun over the shorter one. One geometry serves the header mark (`logoMark`), the tab icon (token values) and liveries inside drawings (`logoBadge`, e.g. the truck). Rivet stays the mascot, no longer the mark.
- **Running band** (`.marquee`): ink band under the hero with white 900-weight words and sun ✦ marks; two identical lists slide by half the track (the second is `aria-hidden`); still under reduced motion.
- **Skyline** (`.skyline`): the whole park in one decorative strip above the footer (`src/render/art/skyline.mjs`), cropped to its middle on phones.
- **Header on home**: sticky, translucent white with a blur; other pages keep the plain header so rail jumps land where they should.
- **Story band** (`section.story`, `.alt` on surface): a huge outlined station number behind the text (CSS counter), station badge (sun number pill), h2, one line, three small `.tags` chips, scene figure; text/scene alternate sides from 64rem.
- **Product card** (`li.feature`, from `products/`): `--r3` frame with the 6px ink shadow; ink art panel with a decorative drawing (`PRODUCT_ART`), then kind · platforms, h3, bold pitch, muted description, warm highlight chips and `.pill` links (first one `.solid` ink, the rest accent outline, each with "↗" and the hidden " for <Product>" suffix). Outside links open in a new tab (owner decision 2026-12-13): `target="_blank" rel="noopener"` and a visually hidden "(opens in a new tab)". Links inside the site, `#` jumps and `mailto:` stay in the same tab.
- **Promises** (`section.values` on surface): three white tiles with a 48px decorative icon, h3 and one true sentence each.
- **Contact card**: sun-yellow `--r3` card with the ink shadow, h2, reply time from `site.json`, ink pill with the full email address; Rivet's head on a white disc from 64rem.
- **Apps cards**: 4px ink shadow, 2px ink border, h3 app name, chip "App Store privacy label: …", accent-bordered pill links with the visually hidden " for <App>" suffix.
- **Summary note** ("The short version", `role="note"`): `--surface-warm`, `--border`, 4px sun left bar, white chip.
- **On this page**: numbered rows (sun number badges), 44px; a bordered box on phones, a sticky left rail from 64rem (CSS only).
- **Deadline list**: bordered list, label left, bold tabular value right. **CTA**: accent pill, white text, 44px, full email address visible.
- **Facts** (`<dl>`): one column on phones, 11rem label column from 40rem. **Data table**: `<caption>`, `<th scope="col">`, Yes/No as words.
- **Tab icon**: the "Sunrise LL" logo as `/favicon.svg`, written by the build from `faviconSvg()` in `layout.mjs` with the token values (`token()` in `styles.mjs`). A file, not a `data:` URI, because Google Search shows only a favicon it can fetch at a URL. Every page also carries Open Graph title/description/url meta.
- **Footer** (on `--surface`): "LLVault Studio · Games. Apps. Web.", a muted line with the country and "No cookies, no trackers.", All apps, Site privacy, one link per `site.social` profile (label and ↗, `rel="me"`, new tab), support email.
- Layout: page max 72rem, legal reading column max 42rem; rem units, no fixed widths.

## Accessibility floors

- Targets: wordmark, nav, rail rows, pause toggle, card pills, CTAs, footer links and standalone legal links (`.tap`) at least **44px** high.
- Contrast: **WCAG AA** — body text pairs ≥ 4.5:1, large headings and UI boundaries (accent, focus ring, border) ≥ 3:1. Body links are always underlined.
- Focus: `:focus-visible` 3px solid `--accent` outline, 3px offset; never removed. Skip link "Skip to content" is the first focusable element.
- One H1 per page, no skipped heading levels; landmarks header / nav / main#content / footer.
- `<html lang="en">`, UTF-8, viewport without `maximum-scale` or `user-scalable=no`.
- No horizontal scroll at 320px or 200% zoom; long addresses wrap (`overflow-wrap: break-word`).
- Print: black on white, navigation, rail, motion bar and all SVG art hidden, no animation, internal links followed by their llvault.com path.

## Forbidden

- `<script>` elements and inline `on*=` handlers (CSP `default-src 'none'`); JavaScript-driven or scroll-driven animation.
- External resources of any kind: fonts, images, stylesheets, analytics; image or font files in `dist/`.
- `<link rel="stylesheet">` — styles come only from the single inline `<style>`.
- Colour values outside `src/render/styles.mjs`; colour attributes on SVG shapes.
- Animating anything other than `transform` and `opacity`; motion outside `prefers-reduced-motion: no-preference`; loops faster than 2 s; flashing.
- Copying another studio's name, mascot, characters, art, text or layout.
- `<meta http-equiv="refresh">`, change-history lists, about/blog/news sections.
