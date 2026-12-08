// `node scripts/serve.mjs`: serves dist/ the way Cloudflare Pages does, for local
// checks and the browser tests. Honours PORT (default 4173, 0 = any free port)
// and HOST (default 127.0.0.1). Options: --dir <dist dir>, --headers <_headers file>.
// Sends the site/_headers headers, answers /path with 308 → /path/ when
// /path/index.html exists, and unknown paths with 404.html and status 404.
import http from 'node:http';
import path from 'node:path';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { contentType, headersFor, parseHeadersFile, resolveRequest } from '../src/serve.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const opts = { dir: path.join(repoRoot, 'dist'), headers: path.join(repoRoot, 'site', '_headers') };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--dir') opts.dir = path.resolve(argv[(i += 1)]);
    else if (argv[i] === '--headers') opts.headers = path.resolve(argv[(i += 1)]);
  }
  return opts;
}

const { dir, headers } = parseArgs(process.argv.slice(2));
const port = Number.parseInt(process.env.PORT ?? '4173', 10);
const host = process.env.HOST || '127.0.0.1';

if (!existsSync(path.join(dir, 'index.html'))) {
  console.error(`Nothing to serve: ${dir}/index.html is missing. Run npm run build first.`);
  process.exit(1);
}
const rules = existsSync(headers) ? parseHeadersFile(readFileSync(headers, 'utf8')) : [];

// Absolute path for a site-relative path, or null if it would leave dir.
function inside(rel) {
  const abs = path.resolve(dir, rel);
  return abs === dir || abs.startsWith(dir + path.sep) ? abs : null;
}

function kindOf(rel) {
  const abs = inside(rel);
  if (!abs) return null;
  try {
    const st = statSync(abs);
    return st.isFile() ? 'file' : st.isDirectory() ? 'dir' : null;
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) => {
  const r = resolveRequest(req.method, req.url, kindOf);
  for (const [name, value] of headersFor(rules, r.urlPath ?? '/')) res.setHeader(name, value);

  if (r.status === 308) {
    res.writeHead(308, { Location: r.location, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(req.method === 'HEAD' ? undefined : `Redirecting to ${r.location}\n`);
    return;
  }
  if (r.status === 400 || r.status === 405) {
    if (r.status === 405) res.setHeader('Allow', 'GET, HEAD');
    res.writeHead(r.status, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(r.status === 405 ? 'Method not allowed\n' : 'Bad request\n');
    return;
  }
  const abs = r.file ? inside(r.file) : null;
  const body = abs ? readFileSync(abs) : Buffer.from('Not found\n');
  res.writeHead(r.status, {
    'Content-Type': abs ? contentType(abs) : 'text/plain; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
});

server.listen(port, host, () => {
  const addr = server.address();
  const shown = path.relative(process.cwd(), dir) || '.';
  console.log(`Serving ${shown}/ at http://${host}:${addr.port}/`);
});
