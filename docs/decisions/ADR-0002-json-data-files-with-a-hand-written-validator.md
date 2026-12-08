# ADR-0002: JSON data files with a hand-written validator

**Status:** Accepted (2026-12-08, approved with the plan of workflow wf_01m9a5b6bgxwbpehsqeh340r8h)
**Date:** 2026-12-08
**Deciders:** planner (LL Studio workflow wf_01m9a5b6bgxwbpehsqeh340r8h), Product Owner via plan approval

## Context
Each app needs one data file holding its App Privacy declaration; the seller and deadlines live in one place. Node has JSON.parse but no YAML parser.

## Options considered
- Markdown with YAML front matter (needs a parser library)
- JSON Schema validated by ajv (a dependency)

## Decision
site.json holds baseUrl (https, no trailing slash), siteName, seller, country, supportEmail, responseTime, deletionAckTime, deletionCompleteTime, consentWithdrawalTime, privacyLastUpdated. apps/<slug>.json holds slug (=file name, [a-z0-9-]+), name, listed (boolean), lastUpdated (YYYY-MM-DD, real calendar date), appPrivacyAnswer ('Data Not Collected' | 'Data Collected'), dataCollected [{category, purpose, linkedToIdentity, usedForTracking}], thirdParties [{name, purpose}], retention, children. src/data/validate.mjs checks types, required fields, duplicate slugs and answer/list consistency and names file and field in every error.

## Consequences
No dependency; error messages are tailored. Adding a field means updating the validator and README.

<!-- LL Studio ADR draft art_01m9a9ytp3svp5htp9sv3sypx3 -->
