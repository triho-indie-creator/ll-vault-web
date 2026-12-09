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
  <g class="wave">
    <path class="limb" d="M232 198 C258 188 268 162 262 136"/>
    <path class="limb-in" d="M232 198 C258 188 268 162 262 136"/>
    <circle class="f-white o" cx="262" cy="124" r="16"/>
  </g>
  <rect class="f-steel o3" x="154" y="164" width="32" height="20" rx="5"/>
  <rect class="f-white o" x="98" y="82" width="144" height="92" rx="38"/>
  <g class="blink"><circle class="f-ink" cx="146" cy="126" r="10"/><circle class="f-ink" cx="194" cy="126" r="10"/></g>
  <circle class="f-white" cx="149" cy="122" r="3"/><circle class="f-white" cx="197" cy="122" r="3"/>
  <ellipse class="f-coral cheek" cx="126" cy="146" rx="10" ry="6"/>
  <ellipse class="f-coral cheek" cx="214" cy="146" rx="10" ry="6"/>
  <path class="ln" d="M156 148 q14 12 28 0"/>
  <path class="f-sun o" d="M104 98 C104 40 236 40 236 98 Z"/>
  <rect class="f-sun o" x="86" y="92" width="168" height="16" rx="8"/>
  <path class="ln" d="M150 52 v40 M190 52 v40"/>
  <circle class="f-white o3" cx="170" cy="72" r="10"/>
  <circle class="f-sun lamp" cx="170" cy="72" r="5"/>
</g>`);

// Backdrop: warm disc, a small factory skyline with chimney puffs and a turning gear.
const BACKDROP = raw(`<circle class="f-warm" cx="170" cy="170" r="150"/>
<g class="f-steel">
  <rect x="40" y="190" width="38" height="96" rx="4"/>
  <rect x="248" y="170" width="44" height="116" rx="4"/>
  <rect x="262" y="128" width="12" height="44"/>
</g>
<g transform="translate(268 120)">
  <circle class="f-white o3 puff" r="10"/>
  <circle class="f-white o3 puff d2" cx="4" r="10"/>
  <circle class="f-white o3 puff d3" cx="-3" r="10"/>
</g>
<g transform="translate(58 92)"><g class="gear">
  <path class="f-sky o3" d="M0-22h6l2 8 7 3 7-4 4 4-4 7 3 7 8 2v6l-8 2-3 7 4 7-4 4-7-4-7 3-2 8h-6l-2-8-7-3-7 4-4-4 4-7-3-7-8-2v-6l8-2 3-7-4-7 4-4 7 4 7-3z"/>
  <circle class="f-white o3" cx="3" cy="3" r="7"/>
</g></g>
<ellipse class="f-shadow" cx="170" cy="318" rx="96" ry="10"/>`);

/**
 * The full hero mascot: Rivet waving in front of the park.
 * @param {{ decorative?: boolean, titleId?: string }} [opts]
 * @returns {import('../html.mjs').Raw}
 */
export function mascot({ decorative = false, titleId = 'rivet-t' } = {}) {
  return html`${svgOpen('0 0 320 340', decorative, titleId)}${decorative ? '' : html`
<title id="${titleId}">${MASCOT_TITLE}</title>`}
${BACKDROP}
${ROBOT}
</svg>`;
}

/**
 * Rivet puzzled: head and shoulders, one hand scratching a tilted hard hat, with a '?'
 * speech bubble. Decorative art for the 404 page; its only motion is the shared blink.
 * @returns {import('../html.mjs').Raw}
 */
export function mascotPuzzled() {
  return html`<svg viewBox="0 0 220 170" aria-hidden="true" focusable="false">
<circle class="f-warm" cx="120" cy="96" r="70"/>
<path class="f-white o3" d="M14 6 h40 a10 10 0 0 1 10 10 v24 a10 10 0 0 1 -10 10 h-6 l8 14 l-20 -14 h-22 a10 10 0 0 1 -10 -10 v-24 a10 10 0 0 1 10 -10z"/>
<text class="t-label t-big" x="34" y="36" text-anchor="middle">?</text>
<g transform="translate(30 4)">
  <rect class="f-mint o" x="46" y="134" width="88" height="30" rx="12"/>
  <rect class="f-steel o3" x="78" y="120" width="24" height="16" rx="4"/>
  <rect class="f-white o" x="40" y="60" width="100" height="64" rx="28"/>
  <g class="blink"><circle class="f-ink" cx="74" cy="92" r="7"/><circle class="f-ink" cx="106" cy="92" r="7"/></g>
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
