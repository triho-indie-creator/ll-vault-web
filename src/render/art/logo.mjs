// The LLVault Studio logo, "Sunrise LL": two L's stepped like factory roofs on an ink
// tile, with the sun rising over the shorter one. Pure: the shapes take their paint as
// attribute strings, so the page uses token classes and the tab icon uses token values.
import { raw } from '../html.mjs';

/** Paint attributes for inline SVG on a page (token classes from styles.mjs). */
const CLASSES = { ink: 'class="f-ink"', white: 'class="f-white"', sun: 'class="f-sun"' };

/**
 * The logo shapes in a 48 × 48 box.
 * @param {{ ink: string, white: string, sun: string }} [paint] one attribute string per colour
 */
export const logoShapes = (paint = CLASSES) => `<rect ${paint.ink} x="2" y="2" width="44" height="44" rx="12"/>`
  + `<path ${paint.white} d="M9 10h7v21h6v7H9z M25 19h7v12h7v7H25z"/>`
  + `<circle ${paint.sun} cx="32" cy="10.5" r="5"/>`;

/** The decorative brand mark beside the wordmark. */
export const logoMark = () => raw(`<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">${logoShapes()}</svg>`);

/** The logo as a livery inside a larger drawing: top-left at (x, y), 48·s wide. */
export const logoBadge = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${logoShapes()}</g>`;
