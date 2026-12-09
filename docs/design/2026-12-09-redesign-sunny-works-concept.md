# Concept: Redesign — bright industrial park ("Sunny Works")

**Current concept.** **Direction A — Sunny Works**, chosen by the owner (the recommendation) on the board, 2026-12-09, workflow wf_01m9b21xha1mx4ghb8t0eytqec.
It supersedes **Vault Night** (`2026-12-08-milestone-m1-site-t-nh-v-i-trang-privacy-v-suppo-concept.md`) and the paused **Vault Night Foundry** direction, which was never built and is not reused.

White page with sunny yellow, coral, mint and sky accents, ink outlines and offset shadows. Very bold 900-weight system-font headings, with a yellow marker under "Studio". Rivet, the studio's hard-hat worker robot, waves next to the hero, and four alternating station bands show animated inline-SVG scenes of the industrial park where games, apps and websites are made. It favours brand delight and long-form readability on white. It gives up some page lightness, since the scenes are richer.

Build to this look: its layout, hierarchy, density, colours and type, with the project's tokens (`src/render/styles.mjs`, documented in `docs/STYLE_GUIDE.md`). Do not re-derive it; a change of look is a new board. The board page is `2026-12-09-redesign-sunny-works-concept.html` next to this file (open it at 390px and desktop). All art is original and drawn by the studio; the board copies nothing from any other studio.

## What the board fixes

- **Palette**: `--bg #FFFFFF`, `--surface #F5F7FB`, `--surface-warm #FFF6DE`, `--text #0E1630` (ink), `--muted #4A5470`, `--accent #1F4FE0`, `--on-accent #FFFFFF`, `--border #7A8499`, `--divider #E3E7EF`; art colours `--sun #FFC83D`, `--coral #FF5A4E`, `--mint #16C2A3`, `--sky #59B7FF`, `--sky-soft #E6F3FF`, `--steel #C9D2E3`, `--ground #EEF1F6`, `--shadow #DCE2EC`.
- **Type**: system font stack only; headings weight 900 with tight negative letter-spacing; home h1 `clamp(2.75rem, 10vw, 6rem)`; story h2 `clamp(2rem, 5.5vw, 3.25rem)`.
- **Home**: header (robot-head mark + "LLVault Studio", "Games · Apps · Web") → hero (eyebrow with three colour dots, h1, tagline, ink pill "See our apps ↓", Rivet on a warm circle with a speech bubble) → motion bar ("Scroll to tour the park", "Pause animation" switch) → four stations (01 The drawing office, 02 The assembly line, 03 Quality control, 04 Shipping dock), alternating white and surface bands, scene in a 2px ink frame, 28px radius, 6px offset shadow → Apps cards (chip with the App Store privacy label, pill links) → footer on surface.
- **Legal pages and 404**: same palette and type; warm "The short version" note with a sun left bar, white chip, numbered sun badges in the "On this page" rail. Their text is unchanged.
- **Mascot**: Rivet — a friendly mint-bodied worker robot on caterpillar tracks, white head with ink eyes and coral cheeks, a yellow hard hat with a lamp. Header uses its head as a small decorative mark.
- **Motion**: CSS only, inside `prefers-reduced-motion: no-preference`; keyframes on transform and opacity only; loops 2.2–18 s; no flashing; a no-JS native checkbox pauses everything.

## Mock-up data

The board uses Sticker Post, the support address `support@llvault.com` and, where a responsible party appears in a mock-up, the fixture seller name `Example Seller` — the real seller name lives only in `site.json`.
