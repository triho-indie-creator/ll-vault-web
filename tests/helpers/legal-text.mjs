// Visible text of a page's <main>, whitespace-normalised, used by the redesign guard
// (tests/redesign-guards.test.mjs) and to take the base snapshot in
// tests/fixtures/legal-text-base.json. Styles and inline SVG art are not visible text.

/** The legal pages whose text must not change in a redesign. */
export const LEGAL_PAGES = ['privacy/index.html', 'stickerpost/privacy/index.html', 'stickerpost/support/index.html'];

/** Placeholder written in the snapshot instead of the seller name (which lives only in site.json). */
export const SELLER_PLACEHOLDER = '{{seller}}';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', middot: '·', mdash: '—', ndash: '–', hellip: '…' };

/** Decodes the HTML entities the html template and the page copy use. */
export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (all, e) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return String.fromCodePoint(code);
    }
    return NAMED[e.toLowerCase()] ?? all;
  });
}

/**
 * Returns the whitespace-normalised visible text inside <main>…</main>.
 * The seller name, when given, is replaced by SELLER_PLACEHOLDER.
 * @param {string} page full HTML document
 * @param {string} [seller]
 */
export function mainText(page, seller) {
  const m = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!m) throw new Error('no <main> element');
  let text = m[1]
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  text = decodeEntities(text).replace(/\s+/g, ' ').trim();
  if (seller) text = text.split(seller).join(SELLER_PLACEHOLDER);
  return text;
}
