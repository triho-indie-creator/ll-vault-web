# scripts/ — command-line entry points

## Hard rules

1. Thin CLIs: parse arguments, call `src/`, print, set `process.exitCode`. Logic belongs in `src/`.
2. Imports: `node:` built-ins or relative paths only; never `@playwright/test` (browser tests live in `e2e/`).
3. `console` and `process.stdout` are allowed here (unlike `src/`). Output has no colour codes so CI logs read the same.
4. `build.mjs`: exit 0 on success, 1 on any error; print "Build failed:", one "file: field: message" line per error, then "dist/ was left unchanged.".
5. `serve.mjs`: serves only files inside `dist/` (normalise and check the path), honours `PORT`/`HOST`, sends `site/_headers`, `/path` → 308 `/path/` when `/path/index.html` exists, unknown → `404.html` with status 404.
6. `status.mjs`: needs no network, never throws, always exits 0. `gh` is optional and skipped quietly; `--no-gh` and `--root <dir>` exist for tests.
7. No email address other than `support@llvault.com`, no seller name.

## Lessons (trap → cause → fix)

- Session start hangs → `gh pr list` waits on the network → spawn with a timeout and treat failure as "skip".
- Status script prints a stack trace outside a git checkout → `git` exits non-zero → wrap each call, show "(not a git checkout)".
