// The four stations of the LLVault Studio industrial park, as inline SVG scenes for
// the home page story. Pure: no file access and no colour values — shapes carry only
// paint classes and motion classes styled in src/render/styles.mjs.
import { html, raw } from '../html.mjs';

const SKY = `<rect class="f-skysoft" width="640" height="420"/>`;
const GROUND = `<rect class="f-ground" y="340" width="640" height="80"/>
<path class="ln3" d="M0 340 H640"/>`;

const roller = (x) => `<g class="spin"><circle class="f-steel" cx="${x}" cy="281" r="8"/><rect class="f-ink" x="${x - 2}" y="274" width="4" height="14"/></g>`;

const DRAWING_OFFICE = `${SKY}
<circle class="f-sun" cx="560" cy="70" r="34"/>
<g class="drift"><path class="f-white o3" d="M70 92 a18 18 0 0 1 30 -14 a24 24 0 0 1 44 8 a16 16 0 0 1 4 32 h-74 a14 14 0 0 1 -4 -26z"/></g>
<g class="drift d2"><path class="f-white o3" d="M300 52 a14 14 0 0 1 24 -10 a18 18 0 0 1 34 6 a12 12 0 0 1 2 24 h-56 a10 10 0 0 1 -4 -20z"/></g>
${GROUND}
<rect class="f-white o" x="48" y="206" width="300" height="134"/>
<path class="f-sun o" d="M48 206 V160 L108 206 V160 L168 206 V160 L228 206 V160 L288 206 V160 L348 206 Z"/>
<rect class="f-sky o3 win" x="72" y="228" width="40" height="30" rx="4"/>
<rect class="f-sky o3 win d2" x="128" y="228" width="40" height="30" rx="4"/>
<rect class="f-sky o3 win d3" x="184" y="228" width="40" height="30" rx="4"/>
<rect class="f-sky o3 win" x="240" y="228" width="40" height="30" rx="4"/>
<rect class="f-sky o3 win d2" x="296" y="228" width="34" height="30" rx="4"/>
<rect class="f-coral o3" x="170" y="280" width="56" height="60" rx="4"/>
<rect class="f-ink" x="72" y="290" width="70" height="8" rx="4"/>
<rect class="f-ink" x="250" y="290" width="70" height="8" rx="4"/>
<path class="ln3" d="M478 340 V96 M498 340 V96 M478 120 L498 150 L478 180 L498 210 L478 240 L498 270 L478 300 L498 330"/>
<rect class="f-sun o3" x="470" y="80" width="36" height="20" rx="3"/>
<g class="jib">
  <rect class="f-coral o3" x="360" y="84" width="230" height="12" rx="3"/>
  <path class="ln3" d="M488 84 L488 58 L366 86 M488 58 L586 86"/>
  <path class="ln3" d="M402 96 V164"/>
  <rect class="f-accent o3" x="362" y="164" width="80" height="100" rx="8"/>
  <rect class="f-white" x="384" y="176" width="36" height="70" rx="7"/>
  <rect class="f-sun" x="390" y="186" width="24" height="12" rx="3"/>
  <rect class="f-steel" x="390" y="204" width="24" height="5" rx="2"/>
  <rect class="f-steel" x="390" y="214" width="16" height="5" rx="2"/>
  <rect class="f-mint" x="390" y="226" width="24" height="10" rx="5"/>
</g>
<rect class="f-ink" x="456" y="336" width="64" height="8" rx="2"/>`;

const ASSEMBLY_LINE = `${SKY}
${GROUND}
<rect class="f-steel o3" x="540" y="120" width="36" height="148"/>
<rect class="f-coral o3" x="534" y="112" width="48" height="16" rx="3"/>
<g transform="translate(558 104)">
  <circle class="f-white o3 puff" r="14"/>
  <circle class="f-white o3 puff d2" cx="6" r="14"/>
  <circle class="f-white o3 puff d3" cx="-4" r="14"/>
</g>
<rect class="f-ink" x="250" y="0" width="140" height="18"/>
<g class="press">
  <rect class="f-steel o3" x="306" y="18" width="28" height="96"/>
  <rect class="f-sun o3" x="282" y="112" width="76" height="34" rx="8"/>
  <rect class="f-ink" x="296" y="146" width="48" height="8" rx="2"/>
</g>
<g class="item">
  <rect class="f-white o3" x="20" y="198" width="96" height="70" rx="8"/>
  <rect class="f-ink" x="20" y="198" width="96" height="16" rx="6"/>
  <circle class="f-coral" cx="32" cy="206" r="3"/><circle class="f-sun" cx="42" cy="206" r="3"/><circle class="f-mint" cx="52" cy="206" r="3"/>
  <rect class="f-sky" x="30" y="222" width="76" height="16" rx="3"/>
  <rect class="f-steel" x="30" y="244" width="52" height="6" rx="3"/>
  <rect class="f-steel" x="30" y="256" width="36" height="6" rx="3"/>
</g>
<g class="item d2">
  <rect class="f-ink" x="40" y="176" width="52" height="92" rx="12"/>
  <rect class="f-white" x="46" y="186" width="40" height="70" rx="6"/>
  <rect class="f-coral" x="52" y="194" width="12" height="12" rx="3"/><rect class="f-mint" x="68" y="194" width="12" height="12" rx="3"/>
  <rect class="f-sun" x="52" y="212" width="12" height="12" rx="3"/><rect class="f-sky" x="68" y="212" width="12" height="12" rx="3"/>
</g>
<g class="item d3">
  <path class="f-coral o3" d="M24 232 q0 -26 26 -26 h44 q26 0 26 26 l6 22 q4 16 -12 16 q-8 0 -14 -10 l-8 -10 h-40 l-8 10 q-6 10 -14 10 q-16 0 -12 -16z"/>
  <path class="ln3 ln-w" d="M44 228 h16 M52 220 v16"/>
  <circle class="f-white" cx="94" cy="224" r="5"/><circle class="f-sun" cx="104" cy="234" r="5"/>
</g>
<rect class="f-ink" x="10" y="268" width="620" height="26" rx="13"/>
${[40, 160, 280, 400, 520, 600].map(roller).join('\n')}
<path class="ln" d="M60 294 V340 M580 294 V340 M320 294 V340"/>`;

const tick = (cls, cx, cy) => `<g class="tick${cls}"><circle class="f-mint o3" cx="${cx}" cy="${cy}" r="16"/><path class="ln3 ln-w" d="M${cx - 8} ${cy} l6 6 l11 -12"/></g>`;

const QUALITY_CONTROL = `${SKY}
${GROUND}
<path class="f-coral o" d="M70 340 V120 q0 -30 30 -30 h440 q30 0 30 30 V340 h-30 V128 q0 -8 -8 -8 h-424 q-8 0 -8 8 V340z"/>
<rect class="f-sky scan beam" x="100" y="128" width="440" height="12"/>
<rect class="f-white o" x="120" y="268" width="400" height="22" rx="4"/>
<path class="ln" d="M150 290 V340 M490 290 V340"/>
<rect class="f-ink" x="150" y="186" width="50" height="82" rx="10"/>
<rect class="f-white" x="156" y="194" width="38" height="62" rx="5"/>
<rect class="f-mint" x="162" y="204" width="26" height="8" rx="4"/>
<rect class="f-ink" x="240" y="176" width="110" height="92" rx="10"/>
<rect class="f-white" x="248" y="184" width="94" height="76" rx="5"/>
<rect class="f-sun" x="258" y="194" width="74" height="22" rx="4"/>
<rect class="f-steel" x="258" y="224" width="50" height="6" rx="3"/>
<rect class="f-ink" x="392" y="196" width="104" height="66" rx="6"/>
<rect class="f-white" x="399" y="203" width="90" height="52" rx="3"/>
<rect class="f-ink" x="380" y="262" width="128" height="8" rx="3"/>
<rect class="f-sky" x="408" y="212" width="40" height="8" rx="3"/>
${tick('', 175, 164)}
${tick(' d2', 295, 154)}
${tick(' d3', 444, 174)}
<g class="bob">
  <path class="ln3" d="M520 44 h60 M550 44 v12"/>
  <ellipse class="f-steel o3" cx="514" cy="40" rx="20" ry="5"/>
  <ellipse class="f-steel o3" cx="586" cy="40" rx="20" ry="5"/>
  <rect class="f-sun o3" x="530" y="54" width="40" height="22" rx="10"/>
  <circle class="f-ink" cx="550" cy="65" r="5"/>
</g>`;

/** A small delivery drone carrying a labelled box (x, y = left end of the rotor bar). */
const drone = (cls, x, y, fill, label) => `<g class="${cls}">
  <path class="ln3" d="M${x} ${y} h50 M${x + 25} ${y} v10"/>
  <ellipse class="f-steel o3" cx="${x - 2}" cy="${y - 3}" rx="14" ry="4"/><ellipse class="f-steel o3" cx="${x + 52}" cy="${y - 3}" rx="14" ry="4"/>
  <rect class="${fill} o3" x="${x + 5}" y="${y + 10}" width="40" height="34" rx="4"/>
  <text class="t-label t-sm" x="${x + 25}" y="${y + 32}" text-anchor="middle">${label}</text>
</g>`;

const SHIPPING_DOCK = `${SKY}
<circle class="f-sun" cx="90" cy="80" r="30"/>
${GROUND}
<path class="f-white o" d="M30 340 V190 L150 140 L270 190 V340Z"/>
<rect class="f-steel o3" x="80" y="220" width="140" height="120"/>
<path class="ln3" d="M80 244 H220 M80 268 H220 M80 292 H220 M80 316 H220"/>
<rect class="f-sun o3" x="112" y="176" width="76" height="26" rx="4"/>
<text class="t-label" x="150" y="195" text-anchor="middle">DOCK</text>
<g class="idle">
  <rect class="f-white o" x="300" y="248" width="170" height="78" rx="6"/>
  <text class="t-label t-big" x="385" y="294" text-anchor="middle">LL</text>
  <path class="f-coral o" d="M470 268 h44 l26 30 v28 h-70z"/>
  <rect class="f-sky" x="484" y="276" width="26" height="18" rx="3"/>
</g>
<g class="wheel"><circle class="f-ink" cx="340" cy="330" r="16"/><circle class="f-steel" cx="340" cy="330" r="6"/></g>
<g class="wheel"><circle class="f-ink" cx="500" cy="330" r="16"/><circle class="f-steel" cx="500" cy="330" r="6"/></g>
${drone('fly', 300, 150, 'f-sun', 'WEB')}
${drone('fly d2', 380, 190, 'f-mint', 'APP')}
${drone('bob d2', 520, 92, 'f-coral', 'GAME')}
<circle class="f-mint o3" cx="600" cy="300" r="24"/><rect class="f-ink" x="597" y="322" width="6" height="18"/>`;

/**
 * @typedef {{ id: string, badge: string, heading: string, line: string, title: string,
 *   svg: () => import('../html.mjs').Raw }} Scene
 */

const scene = (id, badge, heading, line, title, body) => ({
  id, badge, heading, line, title,
  svg: () => html`<svg viewBox="0 0 640 420" role="img" aria-labelledby="${id}-t">
<title id="${id}-t">${title}</title>
${raw(body)}
</svg>`,
});

/** The park's stations, in story order. @type {readonly Scene[]} */
export const SCENES = Object.freeze([
  scene('drawing-office', 'Station one', 'The drawing office',
    'Every game, app and website starts here as one clear idea, sketched again and again until it feels simple.',
    'A sawtooth-roofed design hall with glowing windows while a tower crane lifts a blueprint of a phone app',
    DRAWING_OFFICE),
  scene('assembly-line', 'Station two', 'The assembly line',
    'Code moves down the line in small, careful pieces. Each piece is checked before the next one is added.',
    'A conveyor belt carrying a web page, a phone app and a game controller under a stamping robot arm, with soft smoke from a chimney',
    ASSEMBLY_LINE),
  scene('quality-control', 'Station three', 'Quality control',
    'Every build is tested on real phones, tablets and screens. Nothing leaves the park until it works.',
    'A scanner arch sweeps a phone, a tablet and a laptop on a test bench while a small drone hovers and green check marks light up',
    QUALITY_CONTROL),
  scene('shipping-dock', 'Station four', 'Shipping dock',
    'Finished work ships to the App Store and the web, ready for the people who play and use it.',
    'Delivery drones carry boxes marked web, app and game away from a warehouse dock where a small truck waits',
    SHIPPING_DOCK),
].map(Object.freeze));
