// Conventions test: reads the source as text and enforces the mechanical rules of
// docs/ARCHITECTURE.md and docs/STYLE_GUIDE.md. Every failure names the rule,
// file:line and the fix. Rules with known debt would use a ceiling (ratchet);
// today every rule is at zero, so every ceiling is zero.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CODE_EXT = /\.(mjs|js|cjs)$/;
const ALLOWED_EMAIL = 'support@llvault.com';

// ---------- file discovery ----------

function walk(dir, filter = () => true) {
  const abs = path.join(root, dir);
  if (!existsSync(abs)) return [];
  const out = [];
  for (const entry of readdirSync(abs, { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(rel, filter));
    else if (entry.isFile() && filter(rel)) out.push(rel);
  }
  return out.sort();
}

const codeFiles = (dir) => walk(dir, (f) => CODE_EXT.test(f));

// Directories that are never committed (see .gitignore) or belong to LL Studio's runtime.
const NOT_COMMITTED = [
  /^\.git(\/|$)/, /^node_modules\//, /^dist(\/|$)/, /^dist\.tmp-/, /^coverage\//, /^test-results\//,
  /^playwright-report\//, /^\.llstudio-tmp\//, /^\.llstudio-artifacts\//, /^\.llstudio-ui\//,
  /^\.llstudio\/(state|cache|logs)\//, /^\.llstudio-test-report\.xml$/,
];

// Committed files plus new, not-ignored ones. Uses git when it is available;
// otherwise walks the tree, skipping what .gitignore leaves out.
function projectFiles() {
  const r = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
    cwd: root, encoding: 'utf8',
  });
  let files;
  if (r.status === 0 && r.stdout) files = r.stdout.split('\0').filter(Boolean);
  else {
    files = [];
    const rec = (dir) => {
      for (const entry of readdirSync(path.join(root, dir), { withFileTypes: true })) {
        const rel = dir ? `${dir}/${entry.name}` : entry.name;
        if (NOT_COMMITTED.some((re) => re.test(entry.isDirectory() ? `${rel}/` : rel))) continue;
        if (entry.isDirectory()) rec(rel);
        else if (entry.isFile()) files.push(rel);
      }
    };
    rec('');
  }
  return files.filter((f) => !NOT_COMMITTED.some((re) => re.test(f)) && existsSync(path.join(root, f))
    && statSync(path.join(root, f)).isFile()).sort();
}

const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const isBinary = (buf) => buf.subarray(0, 8000).includes(0);

// ---------- pure checkers (text in, findings out) ----------

const IMPORT_RES = [
  /\bimport\s+(?:[^'"`;]*?\s+from\s+)?['"]([^'"]+)['"]/g,
  /\bexport\s+(?:\*|\{[^}]*\})(?:\s+as\s+\w+)?\s+from\s+['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
];

/** Returns [{line, spec}] for every module specifier in the text. */
export function findImports(text) {
  const found = [];
  for (const re of IMPORT_RES) {
    for (const m of text.matchAll(re)) {
      found.push({ line: text.slice(0, m.index).split('\n').length, spec: m[1] });
    }
  }
  return found.sort((a, b) => a.line - b.line);
}

/** Lines (1-based) whose text matches re; comment-only lines are kept on purpose. */
function matchLines(text, re) {
  const out = [];
  text.split('\n').forEach((l, i) => { if (re.test(l)) out.push({ line: i + 1, text: l.trim() }); });
  return out;
}

// Hex colours; `&#039;` entities and `href="#fragment"` anchors are not colours.
const HEX = /(?<![\w&#])(?<!href=["']?)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/;
const COLOR_FN = /\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(/i;
export const findColourLiterals = (text) => matchLines(text, new RegExp(`${HEX.source}|${COLOR_FN.source}`, 'i'));
export const findConsole = (text) => matchLines(text, /\bconsole\s*\.\s*[a-z]+\s*\(/);
export const findScriptTags = (text) => matchLines(text, /<script\b/i);
export const findEventHandlers = (text) => matchLines(text, /<[a-z][^<>]*\son[a-z]+\s*=/i);
export const findStylesheetLinks = (text) => matchLines(text, /<link\b[^>]*\brel\s*=\s*["']?stylesheet/i);

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
export function findForeignEmails(text) {
  const out = [];
  text.split('\n').forEach((l, i) => {
    for (const m of l.matchAll(EMAIL)) if (m[0].toLowerCase() !== ALLOWED_EMAIL) out.push({ line: i + 1, text: m[0] });
  });
  return out;
}

const isAllowedSpec = (spec) => spec.startsWith('node:') || spec.startsWith('./') || spec.startsWith('../');

// ---------- reporting ----------

function report(rule, fix, violations) {
  const msg = violations.map((v) => `  ${v.where} — ${v.text}`).join('\n');
  return `Rule: ${rule}\n${msg}\nFix: ${fix}`;
}

function collect(files, finder) {
  const out = [];
  for (const f of files) for (const hit of finder(read(f), f)) out.push({ where: `${f}:${hit.line}`, text: hit.text ?? hit.spec });
  return out;
}

// ---------- rules on the repository ----------

test('rule imports: src/ and scripts/ import only node: built-ins or relative paths', () => {
  const files = [...codeFiles('src'), ...codeFiles('scripts')];
  const bad = collect(files, (t) => findImports(t).filter((i) => !isAllowedSpec(i.spec)));
  assert.deepEqual(bad, [], report(
    'imports (ARCHITECTURE.md §Dependencies)',
    'use a node: built-in (node:fs, node:path, …) or a relative path; the project has no runtime libraries',
    bad,
  ));
});

test('rule no-playwright: nothing under src/ or scripts/ imports @playwright/test', () => {
  const files = [...codeFiles('src'), ...codeFiles('scripts')];
  const bad = collect(files, (t) => findImports(t).filter((i) => i.spec.startsWith('@playwright/')));
  assert.deepEqual(bad, [], report(
    'no-playwright (ARCHITECTURE.md §Dependencies)',
    'browser tests live in e2e/*.spec.mjs; shipped code must run with node alone',
    bad,
  ));
});

test('rule package: no dependencies; devDependencies hold only @playwright/test', () => {
  const pkg = JSON.parse(read('package.json'));
  const problems = [];
  for (const key of ['dependencies', 'peerDependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies']) {
    if (pkg[key] !== undefined) problems.push(`package.json:1 — "${key}" is declared`);
  }
  const dev = Object.keys(pkg.devDependencies ?? {});
  if (dev.length !== 1 || dev[0] !== '@playwright/test') problems.push(`package.json:1 — devDependencies are [${dev.join(', ')}]`);
  assert.deepEqual(problems, [], `Rule: package (ARCHITECTURE.md §Dependencies)\n  ${problems.join('\n  ')}\nFix: remove the library; a new one needs the owner's approval in the design first`);
});

test('rule render-pure: src/render never imports node:fs or src/data', () => {
  const files = codeFiles('src/render');
  const bad = collect(files, (t, f) => findImports(t).filter((i) => {
    if (/^(node:)?fs(\/promises)?$/.test(i.spec)) return true;
    if (!i.spec.startsWith('.')) return false;
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), i.spec));
    return target === 'src/data' || target.startsWith('src/data/') || target === 'src/build.mjs';
  }));
  assert.deepEqual(bad, [], report(
    'render-pure (ARCHITECTURE.md §Layers: src/data → src/build.mjs ← src/render)',
    'pass the loaded data in as arguments from src/build.mjs; render functions take values and return strings',
    bad,
  ));
});

test('rule no-console: no console calls in src/', () => {
  const bad = collect(codeFiles('src'), findConsole);
  assert.deepEqual(bad, [], report(
    'no-console (ARCHITECTURE.md §Layers)',
    'throw a BuildError (or return a value) and let scripts/build.mjs print it',
    bad,
  ));
});

test('rule colour-tokens: colour literals only in src/render/styles.mjs', () => {
  const files = codeFiles('src').filter((f) => f !== 'src/render/styles.mjs');
  const bad = collect(files, findColourLiterals);
  assert.deepEqual(bad, [], report(
    'colour-tokens (STYLE_GUIDE.md §Colours)',
    'add or reuse a CSS custom property in src/render/styles.mjs and reference it with var(--name)',
    bad,
  ));
});

test('rule no-script: no <script>, inline on*= handlers or <link rel=stylesheet> in src/render', () => {
  const files = codeFiles('src/render');
  const bad = [
    ...collect(files, findScriptTags),
    ...collect(files, findEventHandlers),
    ...collect(files, findStylesheetLinks),
  ];
  assert.deepEqual(bad, [], report(
    'no-script (STYLE_GUIDE.md §Forbidden; CSP default-src \'none\')',
    'pages ship no JavaScript; use plain links and CSS, and put styles in the single inline <style> from styles.mjs',
    bad,
  ));
});

test('rule one-email: the only email address in project files is support@llvault.com', () => {
  const bad = [];
  for (const f of projectFiles()) {
    const buf = readFileSync(path.join(root, f));
    if (isBinary(buf)) continue;
    for (const hit of findForeignEmails(buf.toString('utf8'))) bad.push({ where: `${f}:${hit.line}`, text: hit.text });
  }
  assert.deepEqual(bad, [], report(
    'one-email (CLAUDE.md rule 3)',
    'use support@llvault.com (from site.json supportEmail); never commit a personal mailbox; build test addresses by concatenation at runtime',
    bad,
  ));
});

// ---------- the checkers catch what they should (self-tests) ----------

test('checkers: findImports sees static, re-export, dynamic and require specifiers', () => {
  const src = [
    "import fs from 'node:fs';",
    "import { x } from './x.mjs';",
    "import 'side-effect';",
    "export * from '../y.mjs';",
    "const m = await import('lodash');",
    "const r = require(\"@playwright/test\");",
  ].join('\n');
  assert.deepEqual(findImports(src).map((i) => i.spec), ['node:fs', './x.mjs', 'side-effect', '../y.mjs', 'lodash', '@playwright/test']);
  assert.deepEqual(findImports(src).filter((i) => !isAllowedSpec(i.spec)).map((i) => i.line), [3, 5, 6]);
});

test('checkers: colour, console, script, handler and stylesheet finders', () => {
  assert.equal(findColourLiterals('color: #0B1530;').length, 1);
  assert.equal(findColourLiterals('box-shadow: 0 0 1px rgba(1,2,3,.5)').length, 1);
  assert.equal(findColourLiterals('<a href="#data-collected">x</a> <a href="#face">').length, 0);
  assert.equal(findColourLiterals('&#039; var(--accent)').length, 0);
  assert.equal(findColourLiterals("const theme = { bg: '#fff' };").length, 1);
  assert.equal(findConsole('console.log("x")').length, 1);
  assert.equal(findConsole('const consoleish = 1').length, 0);
  assert.equal(findScriptTags('<SCRIPT src=x>').length, 1);
  assert.equal(findEventHandlers('<a href="/" onclick="go()">').length, 1);
  assert.equal(findEventHandlers('const one = 1; <p class="online">').length, 0);
  assert.equal(findStylesheetLinks('<link rel="stylesheet" href="a.css">').length, 1);
  assert.equal(findStylesheetLinks('<link rel="canonical" href="/">').length, 0);
});

test('checkers: findForeignEmails allows only the support address', () => {
  const other = ['someone', 'example.org'].join('@');
  assert.deepEqual(findForeignEmails(`mailto:${ALLOWED_EMAIL}`), []);
  assert.deepEqual(findForeignEmails(`a\ncontact ${other} now`), [{ line: 2, text: other }]);
  assert.deepEqual(findForeignEmails('"node_modules/@playwright/test": {}'), []);
});
