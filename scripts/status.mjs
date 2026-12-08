// Session status for Claude Code (run by the SessionStart hook): the branch, the last
// commit, open pull requests when the GitHub CLI is available, and docs/CONTEXT.md.
// It needs no network, never throws and always exits 0.
//
// Usage: node scripts/status.mjs [--root <dir>] [--no-gh]
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { root: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), gh: true };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root' && argv[i + 1]) opts.root = path.resolve(argv[(i += 1)]);
    else if (argv[i] === '--no-gh') opts.gh = false;
  }
  return opts;
}

function run(cmd, args, cwd, timeout = 3000) {
  try {
    const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', timeout, stdio: ['ignore', 'pipe', 'ignore'] });
    return r.status === 0 ? r.stdout.trim() : null;
  } catch {
    return null;
  }
}

function status(opts) {
  const lines = ['# LLVault Web — session status', ''];
  const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD'], opts.root);
  const last = run('git', ['log', '-1', '--format=%h %s (%cr)'], opts.root);
  const dirty = run('git', ['status', '--porcelain'], opts.root);
  lines.push(`Branch: ${branch ?? '(not a git checkout)'}`);
  lines.push(`Last commit: ${last ?? '(none)'}`);
  if (dirty !== null) lines.push(`Working tree: ${dirty ? `${dirty.split('\n').length} changed file(s)` : 'clean'}`);

  if (opts.gh && run('gh', ['--version'], opts.root, 2000) !== null) {
    const prs = run('gh', ['pr', 'list', '--state', 'open', '--limit', '10'], opts.root, 5000);
    if (prs !== null) lines.push('', 'Open pull requests:', prs || '(none)');
  }

  lines.push('', '--- docs/CONTEXT.md ---');
  try {
    lines.push(readFileSync(path.join(opts.root, 'docs', 'CONTEXT.md'), 'utf8').trim());
  } catch {
    lines.push('(docs/CONTEXT.md not found)');
  }
  lines.push('', 'Backlog: docs/BACKLOG.md · Rules: CLAUDE.md');
  return lines.join('\n');
}

try {
  process.stdout.write(`${status(parseArgs(process.argv.slice(2)))}\n`);
} catch (err) {
  process.stdout.write(`status: ${err && err.message ? err.message : 'unavailable'}\n`);
}
process.exitCode = 0;
