# ADR-0009: Guard snapshots committed before the redesign

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9b21xha1mx4ghb8t0eytqec)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9b21xha1mx4ghb8t0eytqec), Product Owner via plan approval

## Context
R5 requires the legal text and _headers to stay identical to the base commit; tests cannot rely on git history at run time.

## Options considered
- Compare against git show <base>:… at test time (needs git, fragile in CI worktrees)
- Rely on review only

## Decision
Before any visual change, commit tests/fixtures/legal-text-base.json (whitespace-normalised visible text of <main> for /privacy/, /stickerpost/privacy/, /stickerpost/support/ built from committed data) and the sha256 of site/_headers inside a new tests/redesign-guards.test.mjs; the test compares the current build to them, and also enforces the reference-name ban built from char codes.

## Consequences
Any later legal text change needs a deliberate snapshot update, visible in review.

<!-- LL Studio ADR draft art_01m9cb7rnhs22ngg0154rkcbm9 -->
