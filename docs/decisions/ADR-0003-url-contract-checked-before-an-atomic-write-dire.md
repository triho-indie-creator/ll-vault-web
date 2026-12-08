# ADR-0003: URL contract checked before an atomic write; directory-index output

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9a5b6bgxwbpehsqeh340r8h)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9a5b6bgxwbpehsqeh340r8h), Product Owner via plan approval

## Context
A URL given to Apple can only change with the next app version. Cloudflare Pages serves /foo/index.html for /foo and /foo/.

## Options considered
- Write <path>.html files and rely on Pages' extension stripping
- Check the contract after writing and delete dist/ on failure

## Decision
published-urls.txt (one path per line starting with '/', '#' comments and blank lines ignored) is parsed and every path must be in the planned page map before anything is written. Pages except / and 404 are written as <path>/index.html. Output goes to a sibling temp directory, then replaces dist/; on any error the temp dir is removed and dist/ is untouched.

## Consequences
A failed build never breaks a previously good dist/. Trailing-slash behaviour on Pages itself is still only verified in m2.

<!-- LL Studio ADR draft art_01m9a9ytpkqpt3tfg6c1dpk228 -->
