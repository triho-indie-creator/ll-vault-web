import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(root, 'scripts', 'status.mjs');
const runStatus = (args, cwd = root) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', timeout: 20000 });

test('status: prints branch, last commit and docs/CONTEXT.md, exit 0', () => {
  const r = runStatus(['--no-gh']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Branch: /m);
  assert.match(r.stdout, /^Last commit: /m);
  assert.match(r.stdout, /--- docs\/CONTEXT\.md ---\n# Context/);
});

test('status: outside a git checkout and without CONTEXT.md it still exits 0', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'llvault-status-'));
  try {
    const r = runStatus(['--root', dir, '--no-gh'], dir);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /\(docs\/CONTEXT\.md not found\)/);
    assert.equal(r.stderr, '');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('status: reads CONTEXT.md from the given root', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'llvault-status-'));
  try {
    mkdirSync(path.join(dir, 'docs'));
    writeFileSync(path.join(dir, 'docs', 'CONTEXT.md'), '# Context\n\nFixture note for the next session.\n');
    const r = runStatus(['--root', dir, '--no-gh'], dir);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /Fixture note for the next session\./);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
