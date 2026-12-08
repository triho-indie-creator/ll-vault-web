// published-urls.txt: one path per line, starting with "/". Blank lines and lines
// starting with "#" are ignored. The list only grows: every path must keep working.
import { BuildError } from './errors.mjs';

/** Strips a trailing "/" (except for the root) so "/a/b/" and "/a/b" compare equal. */
export function normalizeUrlPath(p) {
  return p.length > 1 ? p.replace(/\/+$/, '') || '/' : p;
}

/**
 * @param {string} text
 * @param {string} file
 * @returns {{ urls: { path: string, line: number }[], errors: BuildError[] }}
 */
export function parsePublishedUrls(text, file = 'published-urls.txt') {
  const urls = [];
  const errors = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) return;
    if (!line.startsWith('/')) {
      errors.push(new BuildError({ file, line: i + 1, message: `"${line}" must start with "/".` }));
      return;
    }
    if (/\s/.test(line)) {
      errors.push(new BuildError({ file, line: i + 1, message: `"${line}" must be a single path with no spaces.` }));
      return;
    }
    urls.push({ path: normalizeUrlPath(line), line: i + 1 });
  });
  return { urls, errors };
}
