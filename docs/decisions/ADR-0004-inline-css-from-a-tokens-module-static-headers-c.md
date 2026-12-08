# ADR-0004: Inline CSS from a tokens module, static _headers copied from site/

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9a5b6bgxwbpehsqeh340r8h)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9a5b6bgxwbpehsqeh340r8h), Product Owner via plan approval

## Context
The required CSP is default-src 'none'; style-src 'unsafe-inline'; so a same-origin .css file would be blocked. Genlar's lesson: one /* block in _headers.

## Options considered
- A shared /assets/site.css (needs style-src 'self', a CSP change)
- Generate _headers from code

## Decision
Each page embeds one <style> generated from src/render/styles.mjs, the only file allowed to contain colour values (navy background, near-white text, gold accent, print styles black on white, system font stack). site/_headers holds the single /* block and is copied verbatim; robots.txt and sitemap.xml are generated from baseUrl.

## Consequences
About 2 KB of CSS repeated per page, acceptable for a handful of text pages. The headers are reviewable as a plain file.

<!-- LL Studio ADR draft art_01m9a9ytq3weh5aabcvzw04kds -->
