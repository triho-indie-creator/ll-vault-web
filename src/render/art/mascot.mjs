// Rivet, the studio mascot: a friendly worker robot in a yellow hard hat, drawn as
// inline SVG. Pure: no file access and no colour values — shapes carry only paint
// classes (.f-*, .o, .ln…) and motion classes (.wave, .blink, .lamp…) that
// src/render/styles.mjs maps to tokens and keyframes.
import { html, raw } from '../html.mjs';

export const MASCOT_NAME = 'Rivet';
export const MASCOT_TITLE = 'Rivet, the LLVault Studio robot, waving hello in a yellow hard hat';

/** Opening <svg> attributes: role="img" + <title> when meaningful, aria-hidden when decorative. */
function svgOpen(viewBox, decorative, titleId) {
  return decorative
    ? html`<svg viewBox="${viewBox}" aria-hidden="true" focusable="false">`
    : html`<svg viewBox="${viewBox}" role="img" aria-labelledby="${titleId}">`;
}

// The robot itself (body, arms, face, hard hat), shared by the full mascot.
const ROBOT = raw(`<g class="idle">
  <rect class="f-ink" x="96" y="268" width="148" height="46" rx="23"/>
  <g class="wheel"><circle class="f-steel" cx="120" cy="291" r="13"/><rect class="f-ink" x="118" y="280" width="4" height="22" rx="2"/></g>
  <g class="wheel"><circle class="f-steel" cx="170" cy="291" r="13"/><rect class="f-ink" x="168" y="280" width="4" height="22" rx="2"/></g>
  <g class="wheel"><circle class="f-steel" cx="220" cy="291" r="13"/><rect class="f-ink" x="218" y="280" width="4" height="22" rx="2"/></g>
  <path class="limb" d="M110 196 C86 206 78 228 84 252"/>
  <path class="limb-in" d="M110 196 C86 206 78 228 84 252"/>
  <path class="f-steel o3" d="M77 246 h14 v30 a7 7 0 0 1 -14 0z"/>
  <path class="f-steel o3" d="M73 274 a11 11 0 1 0 22 0 h-5 v6 h-12 v-6z"/>
  <rect class="f-mint o" x="104" y="180" width="132" height="96" rx="24"/>
  <rect class="f-white o3" x="132" y="198" width="76" height="46" rx="12"/>
  <circle class="f-coral lamp" cx="152" cy="221" r="7"/>
  <circle class="f-sun lamp d2" cx="170" cy="221" r="7"/>
  <circle class="f-sky lamp d3" cx="188" cy="221" r="7"/>
  <rect class="f-ink" x="140" y="254" width="60" height="6" rx="3"/>
  <circle class="f-ink" cx="116" cy="192" r="2.5"/><circle class="f-ink" cx="224" cy="192" r="2.5"/>
  <circle class="f-ink" cx="116" cy="264" r="2.5"/><circle class="f-ink" cx="224" cy="264" r="2.5"/>
  <path class="ln3 ln-w hl" d="M114 208 v34"/>
  <g class="wave">
    <path class="limb" d="M232 198 C258 188 268 162 262 136"/>
    <path class="limb-in" d="M232 198 C258 188 268 162 262 136"/>
    <circle class="f-white o" cx="262" cy="124" r="16"/>
  </g>
  <rect class="f-steel o3" x="154" y="164" width="32" height="20" rx="5"/>
  <rect class="f-white o" x="98" y="82" width="144" height="92" rx="38"/>
  <path class="f-ink shade" d="M100 108 h140 v12 q-70 10 -140 0z"/>
  <g class="blink"><circle class="f-ink" cx="146" cy="126" r="10"/><circle class="f-ink" cx="194" cy="126" r="10"/></g>
  <circle class="f-white" cx="149" cy="122" r="3"/><circle class="f-white" cx="197" cy="122" r="3"/>
  <ellipse class="f-coral cheek" cx="126" cy="146" rx="10" ry="6"/>
  <ellipse class="f-coral cheek" cx="214" cy="146" rx="10" ry="6"/>
  <path class="ln" d="M156 148 q14 12 28 0"/>
  <path class="f-sun o" d="M104 98 C104 40 236 40 236 98 Z"/>
  <rect class="f-sun o" x="86" y="92" width="168" height="16" rx="8"/>
  <path class="ln" d="M150 52 v40 M190 52 v40"/>
  <path class="ln3 ln-w hl" d="M118 84 q4 -26 24 -34"/>
  <circle class="f-white o3" cx="170" cy="72" r="10"/>
  <circle class="f-sun lamp" cx="170" cy="72" r="5"/>
</g>`);

// Backdrop: warm disc, a small factory skyline with chimney puffs and a turning gear.
/** A four-point sparkle centred on (x, y) with arm length s. */
const sparkle = (x, y, s, cls) => `<g transform="translate(${x} ${y})"><path class="f-sun lamp${cls}" d="M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}z"/></g>`;

// Three things the park makes, floating round Rivet like stickers: a game, an app, a web page.
const STICKERS = `<g class="bob"><g transform="translate(-52 150) rotate(-10 46 148) scale(.62)">
  <path class="f-coral o" d="M24 232 q0 -26 26 -26 h44 q26 0 26 26 l6 22 q4 16 -12 16 q-8 0 -14 -10 l-8 -10 h-40 l-8 10 q-6 10 -14 10 q-16 0 -12 -16z"/>
  <path class="ln ln-w" d="M44 228 h16 M52 220 v16"/><circle class="f-white" cx="94" cy="224" r="5"/><circle class="f-sun" cx="104" cy="234" r="5"/>
</g></g>
<g class="bob d2"><g transform="translate(292 -74) rotate(10 40 133) scale(.6)">
  <rect class="f-ink" x="40" y="176" width="52" height="92" rx="12"/><rect class="f-white" x="46" y="186" width="40" height="70" rx="6"/>
  <rect class="f-coral" x="52" y="194" width="12" height="12" rx="3"/><rect class="f-mint" x="68" y="194" width="12" height="12" rx="3"/>
  <rect class="f-sun" x="52" y="212" width="12" height="12" rx="3"/><rect class="f-sky" x="68" y="212" width="12" height="12" rx="3"/>
  <rect class="f-steel" x="52" y="234" width="28" height="6" rx="3"/>
</g></g>
<g class="bob"><g transform="translate(286 118) rotate(7 41 140) scale(.62)">
  <rect class="f-white o" x="20" y="198" width="96" height="70" rx="8"/><rect class="f-ink" x="20" y="198" width="96" height="16" rx="6"/>
  <circle class="f-coral" cx="32" cy="206" r="3"/><circle class="f-sun" cx="42" cy="206" r="3"/><circle class="f-mint" cx="52" cy="206" r="3"/>
  <rect class="f-sky" x="30" y="222" width="76" height="16" rx="3"/><rect class="f-steel" x="30" y="244" width="52" height="6" rx="3"/><rect class="f-steel" x="30" y="256" width="36" height="6" rx="3"/>
</g></g>`;

const BACKDROP = raw(`<circle class="f-warm" cx="170" cy="170" r="150"/>
<g class="orbit"><circle class="ln3 far" stroke-dasharray="3 13" cx="170" cy="170" r="166"/></g>
${sparkle(8, 60, 12, '')}${sparkle(334, 150, 9, ' d2')}${sparkle(20, 318, 8, ' d3')}
<path class="ln3" d="M6 286 H98 M242 286 H336"/>
<path class="f-sun o3" d="M24 216 l19 -17 v17 l19 -17 v17 l19 -17 v17z"/>
<rect class="f-white o3" x="24" y="216" width="57" height="70" rx="3"/>
<rect class="f-sky o3 win" x="32" y="228" width="16" height="13" rx="2"/><rect class="f-sky o3 win d2" x="57" y="228" width="16" height="13" rx="2"/>
<rect class="f-coral o3" x="44" y="258" width="18" height="28" rx="2"/>
<rect class="f-steel o3" x="284" y="150" width="14" height="40"/><rect class="f-coral o3" x="280" y="143" width="22" height="9" rx="2"/>
<g transform="translate(291 128)"><circle class="f-white o3 puff" r="8"/><circle class="f-white o3 puff d2" cx="4" r="8"/><circle class="f-white o3 puff d3" cx="-3" r="8"/></g>
<rect class="f-white o3" x="252" y="188" width="56" height="98" rx="3"/>
<rect class="f-sky o3 win d2" x="260" y="200" width="16" height="13" rx="2"/><rect class="f-sky o3 win d3" x="284" y="200" width="16" height="13" rx="2"/>
<rect class="f-sky o3 win" x="260" y="222" width="16" height="13" rx="2"/><rect class="f-sky o3 win d2" x="284" y="222" width="16" height="13" rx="2"/>
<rect class="f-sun" x="254" y="246" width="52" height="7"/>
<g transform="translate(26 132)"><g class="gear">
  <path class="f-sky o3" d="M0-22h6l2 8 7 3 7-4 4 4-4 7 3 7 8 2v6l-8 2-3 7 4 7-4 4-7-4-7 3-2 8h-6l-2-8-7-3-7 4-4-4 4-7-3-7-8-2v-6l8-2 3-7-4-7 4-4 7 4 7-3z"/>
  <circle class="f-white o3" cx="3" cy="3" r="7"/>
</g></g>
<ellipse class="f-shadow" cx="170" cy="318" rx="96" ry="10"/>`);
const FRONT = raw(STICKERS);

/**
 * The full hero mascot: Rivet waving in front of the park.
 * @param {{ decorative?: boolean, titleId?: string }} [opts]
 * @returns {import('../html.mjs').Raw}
 */
export function mascot({ decorative = false, titleId = 'rivet-t' } = {}) {
  return html`${svgOpen('-46 0 412 340', decorative, titleId)}${decorative ? '' : html`
<title id="${titleId}">${MASCOT_TITLE}</title>`}
${BACKDROP}
${ROBOT}
${FRONT}
</svg>`;
}

/**
 * Rivet puzzled: head and shoulders, one hand scratching a tilted hard hat, with a '?'
 * speech bubble. Decorative, still art for the 404 page: it carries no motion class.
 * @returns {import('../html.mjs').Raw}
 */
export function mascotPuzzled() {
  return html`<svg viewBox="0 0 330 170" aria-hidden="true" focusable="false">
<circle class="f-warm" cx="120" cy="96" r="70"/>
<path class="ln3 far" stroke-dasharray="3 11" d="M196 150 q30 -70 76 -44"/>
<path class="ln" d="M266 168 V60"/>
<path class="f-white o3" d="M222 62 h62 l14 13 l-14 13 h-62z"/><path class="ln3" d="M236 75 h34 M262 68 l8 7 l-8 7"/>
<path class="f-sun o3" d="M306 104 h-58 l-14 13 l14 13 h58z"/><path class="ln3" d="M296 117 h-34 M270 110 l-8 7 l8 7"/>
<circle class="f-coral o3" cx="266" cy="56" r="6"/>
<path class="f-coral o3" d="M192 168 l10 -30 l10 30z"/><path class="ln3 ln-w" d="M197 156 h10"/>
<path class="f-white o3" d="M14 6 h40 a10 10 0 0 1 10 10 v24 a10 10 0 0 1 -10 10 h-6 l8 14 l-20 -14 h-22 a10 10 0 0 1 -10 -10 v-24 a10 10 0 0 1 10 -10z"/>
<text class="t-label t-big" x="34" y="36" text-anchor="middle">?</text>
<g transform="translate(30 4)">
  <rect class="f-mint o" x="46" y="134" width="88" height="30" rx="12"/>
  <rect class="f-steel o3" x="78" y="120" width="24" height="16" rx="4"/>
  <rect class="f-white o" x="40" y="60" width="100" height="64" rx="28"/>
  <circle class="f-ink" cx="74" cy="92" r="7"/><circle class="f-ink" cx="106" cy="92" r="7"/>
  <circle class="f-white" cx="76" cy="90" r="2"/><circle class="f-white" cx="108" cy="90" r="2"/>
  <ellipse class="f-coral cheek" cx="57" cy="106" rx="7" ry="4"/>
  <ellipse class="f-coral cheek" cx="123" cy="106" rx="7" ry="4"/>
  <path class="ln3" d="M80 110 q5 -4 10 0 q5 4 10 0"/>
  <g transform="rotate(-9 90 66)">
    <path class="f-sun o" d="M46 70 C46 28 134 28 134 70 Z"/>
    <rect class="f-sun o" x="34" y="64" width="112" height="12" rx="6"/>
    <path class="ln3" d="M76 40 v26 M104 40 v26"/>
  </g>
  <path class="limb" d="M130 146 C156 136 160 98 146 62"/>
  <path class="limb-in" d="M130 146 C156 136 160 98 146 62"/>
  <circle class="f-white o" cx="144" cy="56" r="11"/>
</g>
</svg>`;
}

/**
 * Rivet's head in the hard hat: the small decorative brand mark in the header.
 * @returns {import('../html.mjs').Raw}
 */
export function mascotHead() {
  return html`<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
<rect class="f-white o3" x="8" y="16" width="32" height="26" rx="11"/>
<circle class="f-ink" cx="19" cy="29" r="3"/><circle class="f-ink" cx="29" cy="29" r="3"/>
<path class="f-sun o3" d="M9 20 C9 6 39 6 39 20 Z"/>
<rect class="f-sun o3" x="5" y="18" width="38" height="5" rx="2.5"/>
</svg>`;
}
