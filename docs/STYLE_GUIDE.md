# Style guide — "Vault Night"

The look chosen by the owner on the board (direction A, 2026-12-08): navy background, near-white text, gold accents.
A change of look is a new board. Tokens live in **`src/render/styles.mjs`** as CSS custom properties — the only file
allowed to contain colour values (enforced by `tests/conventions.test.mjs`, rule `colour-tokens`).

## Tokens

### Colours

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0B1530` navy | page background |
| `--surface` | `#14224A` | summary note, hover background |
| `--text` | `#F3F1EA` near-white | body text (15.9:1 on `--bg`) |
| `--muted` | `#B8C0D6` | eyebrows, labels, "Last updated" (9.9:1) |
| `--accent` | `#F2C14E` gold | links, focus ring, chip, deadlines (10.7:1 on `--bg`, 9.2:1 on `--surface`) |
| `--on-accent` | `#0B1530` | text on gold (CTA, skip link) |
| `--border` | `#5A6A9A` | borders and dividers (3.4:1, non-text only) |
| divider | `rgba(90,106,154,.45)` | hairlines between rows |
| print | `#FFFFFF` / `#000000` | print stylesheet: black on white |

### Spacing and radius

`--s1` 4px · `--s2` 8px · `--s3` 12px · `--s4` 16px · `--s5` 24px · `--s6` 32px · `--s7` 48px · `--s8` 64px.
Radius: `--r1` 6px (buttons, nav), `--r2` 12px (cards, notes), chips 999px.

### Type

System stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. No web fonts.

| Role | Size / line-height / weight |
|---|---|
| Body | 1.0625rem / 1.6 / 400 |
| H1 | 1.75rem (2.25rem from 40rem) / 1.15 / 700 |
| H2 | 1.25rem / 1.3 / 600 |
| Eyebrow, TOC title | .8125rem, 600, uppercase, letter-spacing .08em |
| Small (nav, footer, "Last updated") | .9375rem |

### Motion

Only 150ms colour transitions and smooth anchor scrolling, both inside `@media (prefers-reduced-motion: no-preference)`.

## Surfaces and components

- **Header**: CSS vault mark + "LLVault Studio" wordmark (link to `/`); app pages add the app nav "Privacy | Support" with `aria-current="page"` and a gold underline bar.
- **Summary note** ("The short version"): `--surface`, `--border`, 4px gold left border, `role="note"`. App pages add the chip "App Store privacy label: …".
- **On this page**: numbered anchor list, 44px rows; from 64rem a sticky left rail (CSS only).
- **Deadline list**: bordered list, label left, gold tabular value right.
- **CTA**: gold background, navy text, 44px min height; the visible text holds the full email address.
- **Facts** (`<dl>`): one column on phones, 11rem label column from 40rem.
- **Data table** (Data Collected apps): `<caption>`, `<th scope="col">`, Yes/No as words.
- **Footer**: "LLVault Studio · Games. Apps. Web.", links All apps, Site privacy, support email.
- Layout: single column, max body width 42rem, page max 72rem; rem units, no fixed widths.

## Accessibility floors

- Targets: wordmark, nav, TOC rows, footer links and CTAs at least **44px** high.
- Contrast: **WCAG AA** at least; text tokens above are all ≥ 9:1 on navy. Body links are always underlined.
- Focus: `:focus-visible` 3px solid `--accent` outline, 2px offset; never removed. Skip link "Skip to content" is the first focusable element.
- One H1 per page, no skipped heading levels; landmarks header / nav / main#content / footer.
- `<html lang="en">`, UTF-8, viewport without `maximum-scale` or `user-scalable=no`.
- No horizontal scroll at 320px or 200% zoom; long addresses wrap (`overflow-wrap: break-word`).
- Print: black on white, navigation hidden, internal links followed by their llvault.com path.

## Forbidden

- `<script>` elements and inline `on*=` handlers (CSP `default-src 'none'`).
- External resources of any kind: fonts, images, stylesheets, analytics.
- `<link rel="stylesheet">` — styles come only from the single inline `<style>`.
- Colour values outside `src/render/styles.mjs`.
- `<meta http-equiv="refresh">`, change-history lists, about/blog/news sections.
