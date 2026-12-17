// Small decorative drawings for the home page: product card art, the plain app icon and
// the three promise icons. Pure: no file access and no colour values — shapes carry only
// paint and motion classes styled in src/render/styles.mjs. Every SVG here is decorative
// (aria-hidden); the text beside it says what it shows.
import { raw } from '../html.mjs';
import { miniRivet } from './scenes.mjs';
import { STICKER_POST_STAMP } from './stickerpost.mjs';

const deco = (viewBox, body) => raw(`<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">
${body}
</svg>`);

/** A four-point sparkle centred on (x, y) with arm length s. */
const sparkle = (x, y, s, cls = '') => `<g transform="translate(${x} ${y})"><path class="f-sun lamp${cls}" d="M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}z"/></g>`;

/** A small round creature: no two alike. `top` draws what grows on its head. */
const buddy = (x, y, s, fill, top, cls) => `<g class="bob${cls}"><g transform="translate(${x} ${y}) scale(${s})">
  ${top}
  <circle class="${fill} o" cx="0" cy="0" r="40"/>
  <path class="ln3 ln-w hl" d="M-30 -12 q6 -16 20 -22"/>
  <circle class="f-white o3" cx="-14" cy="-3" r="11"/><circle class="f-white o3" cx="14" cy="-3" r="11"/>
  <g class="blink"><circle class="f-ink" cx="-12" cy="-2" r="6.5"/><circle class="f-ink" cx="16" cy="-2" r="6.5"/></g>
  <circle class="f-white" cx="-10" cy="-5" r="2.2"/><circle class="f-white" cx="18" cy="-5" r="2.2"/>
  <path class="ln3" d="M-6 14 q6 6 12 0"/>
</g></g>`;
const HORNS = '<path class="f-sun o3" d="M-26 -28 l-6 -22 l18 12z M26 -28 l6 -22 l-18 12z"/>';
const ANTENNA = '<path class="ln" d="M0 -38 V-58"/><circle class="f-coral o3" cx="0" cy="-62" r="7"/>';

// A round little creature with a sprout peeking out of its eggshell under a few sparkles.
const HATCHLING = `<circle class="f-skysoft" cx="200" cy="154" r="120"/>
${sparkle(46, 66, 16)}
${sparkle(352, 92, 11, ' d2')}
${sparkle(338, 244, 13, ' d3')}
${sparkle(60, 236, 9, ' d2')}
<circle class="f-white" cx="96" cy="34" r="3"/><circle class="f-white" cx="372" cy="170" r="3"/>
<circle class="f-white" cx="24" cy="150" r="2.5"/><circle class="f-white" cx="300" cy="24" r="2.5"/>
<circle class="f-white far" cx="130" cy="280" r="2"/><circle class="f-white far" cx="366" cy="52" r="2"/><circle class="f-white far" cx="64" cy="118" r="2"/>
<g class="bob d2"><g transform="translate(330 44) rotate(-18)"><ellipse class="ln3 ln-w far" cx="0" cy="0" rx="30" ry="8"/><circle class="f-coral" cx="0" cy="0" r="15"/><circle class="f-white hl" cx="-5" cy="-5" r="4"/><path class="ln3 ln-w" d="M-29 3 q29 12 58 -3"/></g></g>
<path class="ln3 ln-w far" stroke-dasharray="2 9" d="M46 66 L96 34 L152 20 M352 92 L372 170 L338 244"/>
${buddy(52, 176, 0.62, 'f-coral', HORNS, ' d2')}
${buddy(352, 196, 0.56, 'f-sun', ANTENNA, '')}
<circle class="f-sky far" cx="200" cy="154" r="134"/>
<ellipse class="f-ink shade" cx="200" cy="268" rx="84" ry="8"/>
<g class="bob">
  <path class="ln" d="M200 80 V58"/>
  <path class="f-mint o3" d="M200 60 c-4 -17 -24 -19 -32 -10 c6 13 21 15 32 10z"/>
  <path class="f-mint o3" d="M200 60 c4 -17 24 -19 32 -10 c-6 13 -21 15 -32 10z"/>
  <circle class="f-mint o" cx="200" cy="140" r="62"/>
  <path class="ln3 ln-w hl" d="M152 122 q8 -26 32 -34"/>
  <circle class="f-white o3" cx="178" cy="136" r="17"/><circle class="f-white o3" cx="222" cy="136" r="17"/>
  <g class="blink"><circle class="f-ink" cx="180" cy="138" r="10"/><circle class="f-ink" cx="220" cy="138" r="10"/></g>
  <circle class="f-white" cx="184" cy="134" r="3.5"/><circle class="f-white" cx="224" cy="134" r="3.5"/>
  <ellipse class="f-coral" cx="158" cy="160" rx="9" ry="5"/>
  <ellipse class="f-coral" cx="242" cy="160" rx="9" ry="5"/>
  <path class="ln3" d="M190 162 q10 9 20 0"/>
</g>
<path class="f-warm o" d="M118 178 l20 14 l18 -14 l20 14 l24 -14 l24 14 l20 -14 l18 14 l20 -14 c0 58 -36 88 -82 88 s-82 -30 -82 -88z"/>
<path class="ln3 ln-w hl" d="M132 204 q4 30 26 46"/>
<g class="bob d2"><path class="f-warm o3" d="M286 118 l16 -8 l6 14 l12 -6 q4 18 -14 26 q-14 -6 -20 -26z"/></g>
<circle class="f-coral" cx="232" cy="232" r="7"/><circle class="f-sky" cx="170" cy="240" r="6"/>
<circle class="f-sun" cx="204" cy="214" r="5"/><circle class="f-mint" cx="150" cy="212" r="4"/>`;

/** A film strip with sprocket holes and frames, tilted across the top of the drawing. */
const FILM_STRIP = (() => {
  const holes = Array.from({ length: 14 }, (_, i) => `<rect class="f-white" x="${8 + i * 22}" y="4" width="10" height="7" rx="2"/><rect class="f-white" x="${8 + i * 22}" y="37" width="10" height="7" rx="2"/>`).join('');
  const frames = Array.from({ length: 6 }, (_, i) => `<rect class="f-sky" x="${10 + i * 52}" y="15" width="42" height="18" rx="3"/>`).join('');
  return `<g transform="translate(44 52) rotate(-9)"><rect class="f-ink" x="0" y="0" width="320" height="48" rx="6"/>${frames}${holes}</g>`;
})();

// A movie night in the park: a clapperboard snapping open, popcorn, a film strip and Rivet waving.
const CINEMA = `<circle class="f-skysoft" cx="200" cy="154" r="120"/>
${FILM_STRIP}
${sparkle(352, 52, 14)}
${sparkle(48, 196, 10, ' d2')}
${sparkle(300, 132, 9, ' d3')}
<circle class="f-white" cx="70" cy="40" r="3"/><circle class="f-white" cx="380" cy="150" r="3"/>
<circle class="f-white far" cx="30" cy="120" r="2.5"/><circle class="f-white far" cx="250" cy="20" r="2"/><circle class="f-white far" cx="120" cy="286" r="2"/>
<ellipse class="f-ink shade" cx="206" cy="268" rx="96" ry="8"/>
<g class="bob"><g transform="translate(206 190)">
  <rect class="f-white o" x="-80" y="-36" width="160" height="96" rx="12"/>
  <rect class="f-steel" x="-60" y="-16" width="72" height="8" rx="4"/>
  <rect class="f-steel" x="-60" y="2" width="104" height="8" rx="4"/>
  <rect class="f-steel" x="-60" y="20" width="56" height="8" rx="4"/>
  <circle class="f-coral" cx="46" cy="34" r="9"/>
  <rect class="f-ink" x="-80" y="-56" width="160" height="20" rx="4"/>
  <path class="f-white" d="M-62 -56 h18 l-12 20 h-18z M-26 -56 h18 l-12 20 h-18z M10 -56 h18 l-12 20 h-18z M46 -56 h18 l-12 20 h-18z"/>
  <g transform="rotate(-18 -76 -56)">
    <rect class="f-ink" x="-80" y="-78" width="160" height="20" rx="4"/>
    <path class="f-sun" d="M-62 -78 h18 l-12 20 h-18z M-26 -78 h18 l-12 20 h-18z M10 -78 h18 l-12 20 h-18z M46 -78 h18 l-12 20 h-18z"/>
  </g>
  <circle class="f-steel o3" cx="-74" cy="-57" r="6"/>
</g></g>
<g class="bob d2"><g transform="translate(332 222)">
  <circle class="f-warm o3" cx="-16" cy="-38" r="12"/><circle class="f-warm o3" cx="14" cy="-40" r="13"/>
  <circle class="f-warm o3" cx="0" cy="-50" r="12"/><circle class="f-sun o3" cx="-4" cy="-34" r="9"/>
  <path class="f-white o3" d="M-28 -30 h56 l-8 62 h-40z"/>
  <path class="f-coral" d="M-16 -30 h10 l-2 62 h-6z M6 -30 h10 l-4 62 h-6z"/>
  <path class="ln3" d="M-28 -30 h56 l-8 62 h-40z"/>
</g></g>
${miniRivet(78, 270, { s: 0.82, arm: 'up', wave: true })}`;

/** Product card drawings, chosen by the `art` field of products/<slug>.json. */
export const PRODUCT_ART = Object.freeze({
  hatchling: () => deco('0 0 400 300', HATCHLING),
  cinema: () => deco('0 0 400 300', CINEMA),
  'sp-stamp': () => deco('0 0 400 300', STICKER_POST_STAMP),
});

/** The plain icon of a card with no drawing of its own: a sun-yellow app tile. */
export const appIcon = () => deco('0 0 56 56', `<rect class="f-sun o3" x="4" y="10" width="48" height="40" rx="8"/>
<path class="ln3" d="M4 22 H52 M28 10 V22"/>`);

/** The same tile, large, for a product card whose `art` is not set. */
export const plainArt = () => deco('0 0 400 300', `<circle class="f-skysoft" cx="200" cy="154" r="120"/>
<rect class="f-sun o" x="120" y="86" width="160" height="136" rx="24"/>
<path class="ln" d="M120 126 H280 M200 86 V126"/>`);

/** Rivet holding up a letter, for the contact card. */
export const postRivet = () => deco('0 0 200 200', `<circle class="f-white o" cx="100" cy="100" r="94"/>
${miniRivet(92, 172, { s: 1.34, arm: 'up', wave: true, extra: `<g transform="rotate(12 46 -98)"><rect class="f-white o3" x="28" y="-116" width="40" height="28" rx="4"/><path class="ln3" d="M28 -114 l20 15 l20 -15"/><circle class="f-coral" cx="62" cy="-93" r="3.5"/></g>` })}`);

const SPARK = (x, y, s) => `<path class="f-sun" d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}z"/>`;
const LETTER = `<g transform="rotate(12 46 -98)"><rect class="f-white o3" x="28" y="-116" width="40" height="28" rx="4"/><path class="ln3" d="M28 -114 l20 15 l20 -15"/><circle class="f-coral" cx="62" cy="-93" r="3.5"/></g>`;
const SHIELD = `<path class="f-sky o3" d="M36 -68 l24 9 v20 q0 22 -24 33 q-24 -11 -24 -33 v-20z"/><path class="ln3 ln-w hl" d="M20 -52 v12"/><path class="ln ln-w" d="M25 -37 l8 8 l14 -17"/>`;
const pageArt = (rivet) => deco('0 0 200 200', `<circle class="f-warm" cx="100" cy="104" r="92"/>
${SPARK(22, 40, 11)}${SPARK(182, 66, 8)}${SPARK(30, 172, 7)}
${rivet}`);

/** Still art beside the heading of the privacy pages: Rivet behind a shield. */
export const guardRivet = () => pageArt(miniRivet(92, 176, { s: 1.34, arm: 'hold', extra: SHIELD, still: true }));
/** Still art beside the heading of the support page: Rivet holding up a letter. */
export const helpRivet = () => pageArt(miniRivet(92, 176, { s: 1.34, arm: 'up', extra: LETTER, still: true }));

/** Icons of the three promises on the home page. */
export const VALUE_ICONS = Object.freeze({
  lock: () => deco('0 0 48 48', `<path class="ln3" d="M16 22 v-6 a8 8 0 0 1 16 0 v6"/>
<rect class="f-mint o3" x="9" y="21" width="30" height="22" rx="6"/>
<circle class="f-ink" cx="24" cy="32" r="3.5"/>`),
  bolt: () => deco('0 0 48 48', '<path class="f-sun o3" d="M28 4 L10 27 h11 l-3 17 l20 -25 h-12z"/>'),
  reply: () => deco('0 0 48 48', `<path class="f-sky o3" d="M9 7 h30 a5 5 0 0 1 5 5 v17 a5 5 0 0 1 -5 5 h-15 l-10 9 v-9 h-5 a5 5 0 0 1 -5 -5 v-17 a5 5 0 0 1 5 -5z"/>
<circle class="f-ink" cx="16" cy="20.5" r="2.5"/><circle class="f-ink" cx="24" cy="20.5" r="2.5"/><circle class="f-ink" cx="32" cy="20.5" r="2.5"/>`),
});
