# ADR-0007: CSS-only motion with a no-JS pause checkbox

> **Amended 2026-12-09 (owner decision):** the pause checkbox was removed; animation always runs under `prefers-reduced-motion: no-preference`. The CSS-only, transform/opacity-only and reduced-motion parts of this decision still hold.

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9b21xha1mx4ghb8t0eytqec)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9b21xha1mx4ghb8t0eytqec), Product Owner via plan approval

## Context
R4 wants gently animated scenes without JavaScript, respecting prefers-reduced-motion and WCAG 2.2.2 (pause). form-action 'none' in the CSP must stay.

## Options considered
- Scroll-driven animations (animation-timeline) — limited Safari support, harder to pause
- A <details> toggle as the pause control (less obvious semantics)
- No pause control (fails WCAG 2.2.2 for motion longer than 5 s)

## Decision
All @keyframes and every animation/transition declaration sit inside @media (prefers-reduced-motion:no-preference); keyframes touch only transform and opacity; durations ≥ 2s. Home markup puts <input type=checkbox id="motion-pause" class="pause-input"> with a visible <label for> ('Pause animation') inside main before the story sections, and the rule #motion-pause:checked ~ .story * {animation-play-state:paused} pauses everything. The checkbox is not in a <form>, so no submission.

## Consequences
Works with JavaScript disabled and with the strict CSP; reduced-motion users see still pictures; the sibling order of checkbox and story sections becomes a markup contract guarded by a browser test.

<!-- LL Studio ADR draft art_01m9cb7rmj8astvx2fda2zwxqt -->
