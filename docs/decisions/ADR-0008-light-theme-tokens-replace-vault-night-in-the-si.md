# ADR-0008: Light-theme tokens replace Vault Night in the single stylesheet

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9b21xha1mx4ghb8t0eytqec)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9b21xha1mx4ghb8t0eytqec), Product Owner via plan approval

## Context
R2 requires a light theme with contrast guarantees, system-font headings at 800–900 and keeping the legal-page rail, summary, chip and print rules.

## Options considered
- A second stylesheet for the home page (breaks single inline <style> rule)
- Self-hosted display font (owner chose system fonts; adds font files)

## Decision
src/render/styles.mjs keeps the same token names (--bg, --surface, --text, --muted, --accent, --on-accent, --border, --divider, --print-bg, --print-text) with the chosen board's light values, plus new art tokens (e.g. --sun, --mint, --sky, --steel) and a --display font weight; h1 uses clamp() to reach ≥ 2.5rem at 390px and ≥ 4rem at 1280px on the home hero. The design tests pin the new values and contrast pairs.

## Consequences
Legal pages get the new palette without markup changes; one place to change colours; existing selectors for rail/summary/chip stay, so their tests keep working.

<!-- LL Studio ADR draft art_01m9cb7rn190ckqf3pzeehx10x -->
