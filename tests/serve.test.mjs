// serve: the Pages-like local server (src/serve.mjs logic + scripts/serve.mjs CLI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { contentType, headersFor, parseHeadersFile, resolveRequest } from '../src/serve.mjs';
import { repoRoot, HEADERS } from './helpers/fixture.mjs';

// A tiny site tree: the shape dist/ has after a build.
const TREE = new Set(['index.html', '404.html', 'sitemap.xml', '_headers', 'privacy/index.html',
  'stickerpost/privacy/index.html', 'stickerpost/support/index.html']);
const kindOf = (rel) => {
  if (TREE.has(rel)) return 'file';
  if (rel === '' || [...TREE].some((f) => f.startsWith(`${rel}/`))) return 'dir';
  return null;
};
const resolve = (url, method = 'GET') => resolveRequest(method, url, kindOf);

test('serve: / and /path/ serve the directory index with 200', () => {
  assert.deepEqual(resolve('/'), { status: 200, file: 'index.html', urlPath: '/' });
  assert.equal(resolve('/stickerpost/privacy/').file, 'stickerpost/privacy/index.html');
  assert.equal(resolve('/privacy/?x=1').status, 200);
});

test('serve: /path redirects with 308 to /path/ when /path/index.html exists, keeping the query', () => {
  assert.deepEqual(resolve('/stickerpost/support'), { status: 308, location: '/stickerpost/support/', urlPath: '/stickerpost/support' });
  assert.equal(resolve('/privacy?a=b').location, '/privacy/?a=b');
});

test('serve: plain files are served as they are', () => {
  assert.deepEqual(resolve('/sitemap.xml'), { status: 200, file: 'sitemap.xml', urlPath: '/sitemap.xml' });
});

test('serve: unknown paths get 404.html with status 404', () => {
  for (const url of ['/stickerpost/privcy', '/nope/', '/stickerpost', '/stickerpost/', '/sitemap.xml/']) {
    assert.deepEqual(resolve(url), { status: 404, file: '404.html', urlPath: resolve(url).urlPath }, url);
  }
  assert.equal(resolveRequest('GET', '/x', () => null).file, null);
});

test('serve: no path traversal and no hidden or _ files', () => {
  for (const url of ['/../package.json', '/%2e%2e/%2e%2e/etc/passwd', '/stickerpost/../../site.json', '/_headers', '/.git/config']) {
    const r = resolve(url);
    assert.equal(r.status, 404, url);
    assert.equal(r.file, '404.html', url);
  }
  assert.equal(resolve('/a%5c..%5csite.json').status, 400);
  assert.equal(resolve('/a%00b').status, 400);
  assert.equal(resolve('/%E0%A4%A').status, 400);
  // A leading // must never become a redirect to another host.
  assert.equal(resolve('//evil.example/privacy').status, 404);
  assert.equal(resolve('//privacy').location, '/privacy/');
  assert.equal(resolve('///privacy?a=b').location, '/privacy/?a=b');
});

test('serve: only GET and HEAD are allowed', () => {
  assert.equal(resolve('/', 'HEAD').status, 200);
  assert.equal(resolve('/', 'POST').status, 405);
});

test('serve: parses _headers and applies the /* block to every path', () => {
  const rules = parseHeadersFile(HEADERS);
  assert.equal(rules.length, 1);
  assert.equal(rules[0].pattern, '/*');
  const names = headersFor(rules, '/stickerpost/privacy/').map(([n]) => n);
  assert.ok(names.includes('Content-Security-Policy'));
  assert.ok(names.includes('X-Frame-Options'));
  assert.deepEqual(headersFor(parseHeadersFile('/only\n  X-A: 1\n# c\n\n/*\n  X-B: 2\n'), '/other'), [['X-B', '2']]);
});

test('serve: content types', () => {
  assert.equal(contentType('a/index.html'), 'text/html; charset=utf-8');
  assert.equal(contentType('sitemap.xml'), 'application/xml; charset=utf-8');
  assert.equal(contentType('robots.txt'), 'text/plain; charset=utf-8');
  assert.equal(contentType('x.bin'), 'application/octet-stream');
});

// ---------- the CLI over real HTTP ----------

function startServer(dir, headersFile) {
  return new Promise((resolveStart, reject) => {
    const child = spawn(process.execPath, [path.join(repoRoot, 'scripts/serve.mjs'), '--dir', dir, '--headers', headersFile], {
      env: { ...process.env, PORT: '0', HOST: '127.0.0.1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    const timer = setTimeout(() => { child.kill(); reject(new Error(`server did not start: ${out}`)); }, 10000);
    child.stdout.on('data', (d) => {
      out += d;
      const m = out.match(/http:\/\/127\.0\.0\.1:(\d+)\//);
      if (m) { clearTimeout(timer); resolveStart({ child, base: `http://127.0.0.1:${m[1]}` }); }
    });
    child.stderr.on('data', (d) => { out += d; });
    child.on('exit', (code) => { clearTimeout(timer); reject(new Error(`server exited ${code}: ${out}`)); });
  });
}

test('serve CLI: 200, 308, 404 with 404.html and the _headers headers over HTTP', async () => {
  const tmp = mkdtempSync(path.join(tmpdir(), 'llvault-serve-'));
  const dist = path.join(tmp, 'dist');
  const headersFile = path.join(tmp, '_headers');
  let server;
  try {
    mkdirSync(path.join(dist, 'puzzle-garden', 'privacy'), { recursive: true });
    writeFileSync(path.join(dist, 'index.html'), '<!doctype html><title>Home</title>');
    writeFileSync(path.join(dist, '404.html'), '<!doctype html><title>Page not found</title>');
    writeFileSync(path.join(dist, 'puzzle-garden', 'privacy', 'index.html'), '<!doctype html><title>Puzzle Garden</title>');
    writeFileSync(path.join(tmp, 'secret.txt'), 'outside');
    writeFileSync(headersFile, HEADERS);
    server = await startServer(dist, headersFile);
    const { base } = server;

    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers.get('content-type'), /^text\/html/);
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
    assert.match(home.headers.get('content-security-policy'), /default-src 'none'/);

    const bare = await fetch(`${base}/puzzle-garden/privacy`, { redirect: 'manual' });
    assert.equal(bare.status, 308);
    assert.equal(bare.headers.get('location'), '/puzzle-garden/privacy/');
    const followed = await fetch(`${base}/puzzle-garden/privacy`);
    assert.equal(followed.status, 200);
    assert.match(await followed.text(), /Puzzle Garden/);

    const missing = await fetch(`${base}/puzzle-garden/privcy`);
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /Page not found/);
    assert.equal(missing.headers.get('x-frame-options'), 'DENY');

    const escape = await fetch(`${base}/%2e%2e/secret.txt`);
    assert.equal(escape.status, 404);
    assert.doesNotMatch(await escape.text(), /outside/);
  } finally {
    if (server) {
      server.child.removeAllListeners('exit');
      server.child.kill();
    }
    rmSync(tmp, { recursive: true, force: true });
  }
});
