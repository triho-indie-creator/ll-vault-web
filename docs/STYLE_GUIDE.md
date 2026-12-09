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
SVG shapes take colour only from paint classes: `.f-ink .f-sun .f-coral .f-mint .f-sky .f-skysoft .f-white .f-steel .f-ground .f-shadow .f-warm .f-accent`, outlines `.o` (4px) `.o3` (3px), lines `.ln .ln3 .ln-w`, arms `.limb .limb-in`, text `.t-label .t-big .t-sm`.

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
- Keyframes change **only `transform` and `opacity`**. Loops last **at least 2 s** (today 2.2–18 s). Nothing flashes more than 3 times per second; glows fade over ≥ 2.4 s.
- **Pause control**: a native `<input type="checkbox" id="motion-pause" class="pause-input">` with a visible `<label for>` "Pause animation", a direct child of `<main>` before the first animated scene, not in a `<form>`, no JavaScript. `main:has(#motion-pause:checked) *, #motion-pause:checked ~ .story *` sets `animation-play-state: paused`; the sibling rule keeps it working without `:has()`. The input is visually hidden but focusable; its focus ring is drawn on the label.
- Animation classes (`.wave .blink .lamp .bob .drift .jib .win .spin .wheel .gear .item .press .puff .scan .tick .fly .idle`, delays `.d2 .d3`) go only on shapes inside an `<svg>` in `<main>` of the home page. Legal pages and 404 have no animated element; header and footer art stays still.
- Colour transitions are 150ms. Only the home page scrolls smoothly (`html:has(main.home)`), and only under `no-preference`. On legal pages a rail link jumps straight to its section: every `.body section` has `scroll-margin-top: var(--s5)` and no top padding, so the heading lands 24px below the top; dividers sit at the bottom of each section but the last.

## Mascot and SVG art

- **Rivet** is the studio's mascot: a friendly worker robot with a yellow hard hat (with a lamp), white head, ink eyes, coral cheeks, mint body with three lamps, caterpillar tracks. It is original studio art; nothing is copied from another studio (no image, name, mascot, character, text or scene). The scenes show the studio as an industrial park that makes webs, apps and games: drawing office, assembly line, quality control, shipping dock.
- Art is **inline `<svg>` built in code** by pure modules: `src/render/art/mascot.mjs` (`mascot()`, `mascotHead()`) and `src/render/art/scenes.mjs` (`SCENES`). No image or font files in `dist/`, no `<img>`, no `<use>`, no `href` or `url()` inside an SVG, no `fill`/`stroke`/`style` attributes — colours come from the paint classes above.
- A meaningful SVG has `role="img"` and `aria-labelledby` pointing to its first-child `<title id>` describing what it shows (hero mascot, each scene). A decorative SVG (header head mark, card icon, 404 art, any duplicate) has `aria-hidden="true" focusable="false"`. Enforced by `tests/art.test.mjs`.
- Flat look: 2–4px ink outlines, flat fills, no gradients or 3D shading. Scene frames: 2px ink border, `--r3` radius, 6px offset ink shadow.

## Surfaces and components

- **Header**: decorative robot-head mark + "LLVault Studio" wordmark (link to `/`, 48px); home shows "Games · Apps · Web"; app pages add the app nav "Privacy | Support" with `aria-current="page"` and a 3px sun underline bar.
- **Hero** (home): eyebrow with coral/sun/mint dots, h1, tagline, ink pill `.btn` "See our apps ↓" (52px), Rivet on a warm circle with the aria-hidden speech bubble "Hi! I'm Rivet.".
- **Motion bar**: "Scroll to tour the park" + the pause switch pill (steel track, sun when on, warm label background).
- **Story band** (`section.story`, `.alt` on surface): station badge (sun number pill), h2, one line, scene figure; text/scene alternate sides from 64rem.
- **Apps cards**: 2px ink border, h3 app name, chip "App Store privacy label: …", accent-bordered pill links with the visually hidden " for <App>" suffix.
- **Summary note** ("The short version", `role="note"`): `--surface-warm`, `--border`, 4px sun left bar, white chip.
- **On this page**: numbered rows (sun number badges), 44px; a bordered box on phones, a sticky left rail from 64rem (CSS only).
- **Deadline list**: bordered list, label left, bold tabular value right. **CTA**: accent pill, white text, 44px, full email address visible.
- **Facts** (`<dl>`): one column on phones, 11rem label column from 40rem. **Data table**: `<caption>`, `<th scope="col">`, Yes/No as words.
- **Footer** (on `--surface`): "LLVault Studio · Games. Apps. Web.", All apps, Site privacy, support email.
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
