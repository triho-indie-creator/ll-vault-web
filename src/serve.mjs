// Pure request logic for scripts/serve.mjs, the local server that mimics
// Cloudflare Pages for dist/. No I/O here: the caller passes the file lookup in.
import path from 'node:path';

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

/** Content-Type for a file name; unknown extensions are served as bytes. */
export function contentType(file) {
  return CONTENT_TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream';
}

/**
 * Parses a Pages `_headers` file into [{pattern, headers: [[name, value]]}].
 * A line starting at column 0 opens a block (a path pattern); indented
 * `Name: value` lines belong to it. Blank lines and `#` comments are ignored.
 */
export function parseHeadersFile(text) {
  const rules = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: [] };
      rules.push(current);
    } else if (current) {
      const i = line.indexOf(':');
      if (i > 0) current.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
    }
  }
  return rules;
}

function patternToRegExp(pattern) {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`);
}

/** Headers of every rule whose pattern matches the URL path, in file order. */
export function headersFor(rules, urlPath) {
  const out = [];
  for (const rule of rules) if (patternToRegExp(rule.pattern).test(urlPath)) out.push(...rule.headers);
  return out;
}

/**
 * Decides how to answer a request, the way Pages does for a static site.
 * `kindOf(rel)` returns 'file', 'dir' or null for a path relative to the site root
 * (posix, no leading slash). Returns one of:
 *   { status: 200, file, urlPath }        serve that file
 *   { status: 308, location, urlPath }    add the trailing slash
 *   { status: 404, file: '404.html' | null, urlPath }
 *   { status: 400 | 405, urlPath }
 * The resolved file is always inside the root: `..` segments are collapsed at
 * the root, and names starting with `_` or `.` (e.g. `_headers`) are never served.
 */
export function resolveRequest(method, rawUrl, kindOf) {
  if (method !== 'GET' && method !== 'HEAD') return { status: 405, urlPath: null };
  // Split by hand: new URL() would read a leading `//host` as another host.
  const cut = String(rawUrl).search(/[?#]/);
  const rawPath = cut === -1 ? String(rawUrl) : String(rawUrl).slice(0, cut);
  const search = cut !== -1 && String(rawUrl)[cut] === '?' ? String(rawUrl).slice(cut).split('#')[0] : '';
  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return { status: 400, urlPath: null };
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return { status: 400, urlPath: null };

  const urlPath = path.posix.normalize(`/${decoded}`).replace(/^\/+/, '/');
  const notFound = { status: 404, file: kindOf('404.html') === 'file' ? '404.html' : null, urlPath };
  const rel = urlPath.slice(1).replace(/\/$/, '');
  if (rel.split('/').some((seg) => seg.startsWith('_') || seg.startsWith('.'))) return notFound;

  if (urlPath.endsWith('/')) {
    const index = rel ? `${rel}/index.html` : 'index.html';
    return kindOf(index) === 'file' ? { status: 200, file: index, urlPath } : notFound;
  }
  if (kindOf(rel) === 'file') return { status: 200, file: rel, urlPath };
  if (kindOf(`${rel}/index.html`) === 'file') {
    return { status: 308, location: `${urlPath}/${search}`, urlPath };
  }
  return notFound;
}
