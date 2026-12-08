# ADR-0001: Three-layer zero-dependency static build

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9a5b6bgxwbpehsqeh340r8h)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9a5b6bgxwbpehsqeh340r8h), Product Owner via plan approval

## Context
The brief requires a Node build script with no libraries and no browser JS, deployed to Cloudflare Pages like Genlar. The build must validate data, enforce the URL contract and never leave a partial dist/.

## Options considered
- A single build-site.mjs script as in Genlar
- A static site generator such as Eleventy (a dependency, refused by the brief)

## Decision
Split the build into src/data (file I/O and validation), src/render (pure string rendering, no fs) and src/build.mjs (orchestration and atomic output), with thin CLIs in scripts/. The entry point is `npm run build` → node scripts/build.mjs; build({root, outDir}) is exported so tests build fixtures into temp dirs.

## Consequences
Rendering is unit-testable without the file system and the layer rule is checkable by the conventions test. Slightly more files than Genlar's single script.

<!-- LL Studio ADR draft art_01m9a9ytnmn88heam1mqr818ga -->
