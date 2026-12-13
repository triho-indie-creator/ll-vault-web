// The four stations of the LLVault Studio industrial park, as inline SVG scenes for
// the home page story. Pure: no file access and no colour values — shapes carry only
// paint classes and motion classes styled in src/render/styles.mjs.
// Depth comes from flat layers: a pale far skyline (.far), soft cast shadows (.shade)
// and white highlights (.hl); light falls from the upper left, so right-hand faces carry
// a shade strip. Outdoor scenes stand on a street in front of pale hills; indoor scenes
// have a back wall, windows on the far skyline and a tiled floor. Rivet works in every
// scene (miniRivet).
import { html, raw } from '../html.mjs';
import { logoBadge } from './logo.mjs';

const GROUND_Y = 340;
const SKY = `<rect class="f-skysoft" width="640" height="420"/>`;
/** Outdoors: horizon haze and two pale hills behind the far skyline. */
const HORIZON = `<rect class="f-white far" y="236" width="640" height="104"/>
<path class="f-mint far" d="M0 340 V296 q90 -44 200 -12 t230 -10 t210 8 V340z"/>`;
/** Outdoors: pavement, kerb and a road with a dashed centre line. */
const STREET = `<rect class="f-ground" y="340" width="640" height="80"/>
<rect class="f-steel hl" y="368" width="640" height="52"/>
<path class="ln3" d="M0 340 H640"/><path class="ln3 far" d="M0 368 H640"/>
<path class="ln ln-w" stroke-dasharray="30 26" d="M-8 396 H648"/>`;
/** Indoors: a panelled back wall below the windows. */
const WALL = `<rect class="f-white far" y="238" width="640" height="102"/><path class="ln3 far" d="M0 238 H640"/>`;
/** Indoors: floor tiles drawn towards the viewer. */
const FLOOR = `<rect class="f-ground" y="340" width="640" height="80"/>
<path class="ln3" d="M0 340 H640"/>
<path class="ln3 far" d="M0 366 H640 M0 398 H640 M70 340 L34 420 M194 340 L174 420 M320 340 V420 M446 340 L466 420 M570 340 L606 420"/>`;
/** A strip of yellow-and-ink safety tape on the floor from x to x + w. */
const tape = (x, w, y) => `<rect class="f-sun" x="${x}" y="${y}" width="${w}" height="8" rx="2"/><path class="ln" stroke-dasharray="1 17" d="M${x + 8} ${y + 4} h${w - 14}"/>`;

/** Pale far buildings standing on the ground line: [x, width, height]. */
const farRow = (list) => list.map(([x, w, h]) => `<rect class="f-sky far" x="${x}" y="${GROUND_Y - h}" width="${w}" height="${h + 2}" rx="3"/>`).join('');
const shadow = (cx, rx) => `<ellipse class="f-ink shade" cx="${cx}" cy="345" rx="${rx}" ry="5"/>`;
const sun = (cx, cy) => `<circle class="f-sun far" cx="${cx}" cy="${cy}" r="54"/><circle class="f-sun" cx="${cx}" cy="${cy}" r="34"/>`;
const cloud = (x, y, cls = '') => `<g class="drift${cls}"><g transform="translate(${x} ${y})"><path class="f-white o3" d="M0 30 a18 18 0 0 1 30 -14 a24 24 0 0 1 44 8 a16 16 0 0 1 4 32 h-74 a14 14 0 0 1 -4 -26z"/><path class="ln3 far" d="M18 44 h40"/></g></g>`;
const birds = (x, y) => `<g class="drift d2"><path class="ln3" d="M${x} ${y} q5 -6 10 0 q5 -6 10 0 M${x + 34} ${y + 14} q4 -5 8 0 q4 -5 8 0"/></g>`;
export const tree = (x, s = 1) => `${shadow(x, 16 * s)}<rect class="f-ink" x="${x - 3}" y="${GROUND_Y - 26 * s}" width="6" height="${26 * s}"/>
<circle class="f-mint o3" cx="${x}" cy="${GROUND_Y - 42 * s}" r="${20 * s}"/><circle class="f-white hl" cx="${x - 6 * s}" cy="${GROUND_Y - 49 * s}" r="${5 * s}"/>`;
const bush = (x, s = 1) => `<g transform="translate(${x} 340) scale(${s})"><path class="f-mint o3" d="M-24 0 a12 12 0 0 1 4 -20 a15 15 0 0 1 27 -5 a12 12 0 0 1 15 25z"/><circle class="f-white hl" cx="-7" cy="-17" r="3"/></g>`;
const GEAR = 'M0-22h6l2 8 7 3 7-4 4 4-4 7 3 7 8 2v6l-8 2-3 7 4 7-4 4-7-4-7 3-2 8h-6l-2-8-7-3-7 4-4-4 4-7-3-7-8-2v-6l8-2 3-7-4-7 4-4 7 4 7-3z';

const ARMS = {
  up: ['M24 -48 q22 -4 20 -32', 44, -84],
  point: ['M24 -44 q16 2 28 -8', 54, -54],
  hold: ['M24 -44 q12 8 6 20', 30, -22],
};

/**
 * A small Rivet standing on (x, y): tracks, mint body, white head, yellow hard hat.
 * `still` drops every motion class, for the legal pages and 404 where nothing moves.
 * @param {{ s?: number, arm?: 'up'|'point'|'hold', wave?: boolean, flip?: boolean, extra?: string, still?: boolean }} [o]
 */
export function miniRivet(x, y, { s = 1, arm = 'up', wave = false, flip = false, extra = '', still = false } = {}) {
  const [d, hx, hy] = ARMS[arm];
  const right = `<g${wave ? ' class="wave"' : ''}><path class="ln" d="${d}"/><circle class="f-white o3" cx="${hx}" cy="${hy}" r="6.5"/></g>`;
  const drawn = `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
  <ellipse class="f-ink shade" cx="0" cy="5" rx="40" ry="5"/>
  <path class="ln" d="M-24 -46 q-16 6 -13 24"/><circle class="f-white o3" cx="-37" cy="-20" r="6.5"/>
  <rect class="f-ink" x="-31" y="-18" width="62" height="20" rx="10"/>
  <circle class="f-steel" cx="-18" cy="-8" r="5"/><circle class="f-steel" cx="0" cy="-8" r="5"/><circle class="f-steel" cx="18" cy="-8" r="5"/>
  <rect class="f-mint o3" x="-24" y="-60" width="48" height="44" rx="11"/>
  <rect class="f-white" x="-13" y="-52" width="26" height="15" rx="4"/>
  <circle class="f-coral lamp" cx="-7" cy="-44.5" r="2.6"/><circle class="f-sun lamp d2" cx="0" cy="-44.5" r="2.6"/><circle class="f-sky lamp d3" cx="7" cy="-44.5" r="2.6"/>
  <rect class="f-ink" x="-10" y="-30" width="20" height="3" rx="1.5"/>
  ${right}
  <rect class="f-steel o3" x="-7" y="-66" width="14" height="9" rx="2"/>
  <rect class="f-white o3" x="-29" y="-102" width="58" height="39" rx="16"/>
  <g class="blink"><circle class="f-ink" cx="-10" cy="-82" r="4.2"/><circle class="f-ink" cx="10" cy="-82" r="4.2"/></g>
  <ellipse class="f-coral cheek" cx="-19" cy="-74" rx="4.5" ry="2.8"/><ellipse class="f-coral cheek" cx="19" cy="-74" rx="4.5" ry="2.8"/>
  <path class="ln3" d="M-5 -74 q5 4.5 10 0"/>
  <path class="f-sun o3" d="M-27 -96 C-27 -124 27 -124 27 -96 Z"/>
  <rect class="f-sun o3" x="-34" y="-99" width="68" height="7.5" rx="3.75"/>
  <path class="ln3 ln-w hl" d="M-16 -108 q5 -8 14 -10"/>
  ${extra}
</g>`;
  return still ? drawn.replace(/ class="(?:blink|wave)"/g, '').replace(/ (?:lamp|d2|d3)(?=[ "])/g, '') : drawn;
}

// ---------- shared buildings (also used by the skyline) ----------

/** The sawtooth-roofed design hall, x 48–348: a blueprint in the show window, an awning over the door. */
export const HALL = `${shadow(198, 172)}
<rect class="f-white o" x="48" y="206" width="300" height="134"/>
<rect class="f-ink shade" x="318" y="206" width="30" height="134"/>
<path class="f-sun o" d="M48 206 V160 L108 206 V160 L168 206 V160 L228 206 V160 L288 206 V160 L348 206 Z"/>
<path class="f-ink shade" d="M48 206 V160 l14 11 V206z M108 206 V160 l14 11 V206z M168 206 V160 l14 11 V206z M228 206 V160 l14 11 V206z M288 206 V160 l14 11 V206z"/>
<path class="ln3 ln-w hl" d="M72 184 l22 17 M132 184 l22 17 M192 184 l22 17 M252 184 l22 17 M312 184 l22 17"/>
<rect class="f-ink" x="42" y="202" width="312" height="8" rx="3"/>
<path class="ln3" d="M332 196 V134"/><circle class="f-coral lamp" cx="332" cy="130" r="5"/>
<rect class="f-accent o3" x="66" y="226" width="100" height="70" rx="4"/>
<path class="ln3 ln-w far" d="M66 249 h100 M66 272 h100 M91 226 v70 M116 226 v70 M141 226 v70"/>
<rect class="ln3 ln-w" x="78" y="237" width="24" height="42" rx="5"/>
<path class="ln3 ln-w" d="M114 244 h40 M114 256 h26"/><circle class="ln3 ln-w" cx="140" cy="277" r="9"/>
<rect class="f-white o3" x="60" y="296" width="112" height="8" rx="3"/>
<rect class="f-sun o3" x="180" y="220" width="68" height="18" rx="4"/>
<text class="t-label t-sm" x="214" y="233" text-anchor="middle">IDEAS</text>
<rect class="f-coral o3" x="188" y="268" width="52" height="72" rx="4"/>
<circle class="f-sky o3" cx="214" cy="292" r="9"/><circle class="f-ink" cx="231" cy="312" r="2.5"/>
<path class="f-coral o3" d="M184 246 h60 l8 18 h-76z"/><path class="ln3 ln-w" d="M199 249 l-3 12 M214 249 v12 M229 249 l3 12"/>
<rect class="f-sky o3 win" x="262" y="226" width="34" height="40" rx="4"/><rect class="f-sky o3 win d2" x="304" y="226" width="34" height="40" rx="4"/>
<path class="ln3 ln-w hl" d="M269 258 l10 -16 M311 258 l10 -16"/>
<circle class="f-mint o3" cx="272" cy="316" r="9"/><circle class="f-mint o3" cx="291" cy="312" r="11"/><circle class="f-mint o3" cx="311" cy="316" r="9"/><circle class="f-mint o3" cx="328" cy="315" r="8"/>
<rect class="f-steel o3" x="258" y="322" width="84" height="15" rx="3"/>
<rect class="f-ink" x="40" y="336" width="316" height="6" rx="2"/>`;

/** The tower crane (tower at x 478–498); `load` hangs from the swinging jib. */
export const crane = (load) => `${shadow(488, 46)}
<path class="ln3" d="M478 340 V96 M498 340 V96 M478 120 L498 150 L478 180 L498 210 L478 240 L498 270 L478 300 L498 330 M478 150 H498 M478 210 H498 M478 270 H498"/>
<rect class="f-white o3" x="500" y="100" width="30" height="26" rx="4"/><rect class="f-sky" x="506" y="106" width="18" height="10" rx="2"/>
<rect class="f-sun o3" x="470" y="80" width="36" height="20" rx="3"/>
<g class="jib">
  <rect class="f-coral o3" x="360" y="84" width="230" height="12" rx="3"/>
  <path class="ln3 ln-w hl" d="M368 88 h214"/>
  <path class="ln3" d="M488 84 L488 58 L366 86 M488 58 L586 86 M430 72 V84 M540 72 V84"/>
  <circle class="f-coral o3 lamp" cx="488" cy="54" r="5"/>
  <rect class="f-ink" x="550" y="96" width="34" height="22" rx="3"/><path class="ln3 ln-w far" d="M558 104 h18"/>
  <rect class="f-ink" x="394" y="94" width="16" height="8" rx="2"/>
  <path class="ln3" d="M402 100 V156"/><path class="f-sun o3" d="M396 152 h12 v8 a6 6 0 0 1 -12 0z"/>
  ${load}
</g>
<path class="f-steel o3" d="M450 340 l10 -12 h56 l10 12z"/>`;

const BLUEPRINT = `<rect class="f-accent o3" x="362" y="168" width="80" height="100" rx="8"/>
  <path class="ln3 ln-w far" d="M362 193 h80 M362 218 h80 M362 243 h80 M382 168 v100 M402 168 v100 M422 168 v100"/>
  <rect class="f-white" x="384" y="180" width="36" height="70" rx="7"/>
  <rect class="f-sun" x="390" y="190" width="24" height="12" rx="3"/>
  <rect class="f-steel" x="390" y="208" width="24" height="5" rx="2"/>
  <rect class="f-steel" x="390" y="218" width="16" height="5" rx="2"/>
  <rect class="f-mint" x="390" y="230" width="24" height="10" rx="5"/>
  <path class="f-white o3" d="M442 250 v18 h-18z"/>`;

const parcel = (x, y, w, h, fill) => `<rect class="${fill} o3" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><path class="ln3" d="M${x + w / 2} ${y} v${h * 0.45}"/>`;
const cone = (x) => `<path class="f-coral o3" d="M${x - 9} 340 l9 -26 l9 26z"/><path class="ln3 ln-w" d="M${x - 5} 329 h10"/><rect class="f-ink" x="${x - 13}" y="338" width="26" height="5" rx="2"/>`;

/** The warehouse, x 30–270: roller door half up on a stack of parcels, DOCK sign, loading ramp. */
export const WAREHOUSE = `${shadow(150, 136)}
<path class="f-white o" d="M30 340 V190 L150 140 L270 190 V340Z"/>
<path class="f-ink shade" d="M240 178 L270 190 V340 h-30z"/>
<path class="f-ink shade" d="M30 190 L150 140 L270 190 v12 L150 152 L30 202z"/>
<path class="ln" d="M20 195 L150 140 L280 195"/>
<rect class="f-ink far" x="80" y="220" width="140" height="120"/>
${parcel(94, 302, 38, 38, 'f-sun')}${parcel(136, 312, 30, 28, 'f-white')}${parcel(172, 298, 36, 42, 'f-mint')}${parcel(140, 288, 26, 24, 'f-coral')}
<rect class="f-steel o3" x="80" y="220" width="140" height="58"/>
<path class="ln3" d="M80 239 H220 M80 258 H220"/><path class="ln3 ln-w hl" d="M88 229 H212 M88 248 H212 M88 268 H212"/>
<rect class="f-ink" x="76" y="276" width="148" height="7" rx="2"/>
<rect class="ln3" x="80" y="220" width="140" height="120"/>
<rect class="f-sun o3" x="112" y="176" width="76" height="26" rx="4"/>
<text class="t-label" x="150" y="195" text-anchor="middle">DOCK</text>
<circle class="f-white o3" cx="150" cy="211" r="6"/><circle class="f-sun lamp" cx="150" cy="211" r="3"/>
<rect class="f-sky o3 win" x="42" y="236" width="24" height="24" rx="3"/><rect class="f-sky o3 win d2" x="234" y="236" width="24" height="24" rx="3"/>
<path class="ln3 ln-w hl" d="M47 255 l8 -13"/>
<path class="f-steel o3" d="M70 341 l10 -8 h140 l10 8z"/>
<rect class="f-ink" x="22" y="336" width="48" height="6" rx="2"/><rect class="f-ink" x="230" y="336" width="48" height="6" rx="2"/>`;

/** The delivery truck, x 300–540, in the studio livery (wheels turn in place). */
export const TRUCK = `${shadow(420, 128)}
<g class="idle">
  <rect class="f-white o" x="300" y="248" width="170" height="78" rx="6"/>
  <rect class="f-ink shade" x="446" y="250" width="22" height="74"/>
  <rect class="f-sun" x="302" y="302" width="166" height="9"/>
  <path class="ln3 ln-w hl" d="M310 258 h44"/>
  ${logoBadge(364, 254, 0.88)}
  <path class="f-coral o" d="M470 268 h44 l26 30 v28 h-70z"/>
  <rect class="f-sky o3" x="482" y="276" width="28" height="19" rx="3"/><path class="ln3 ln-w hl" d="M488 291 l9 -11"/>
  <circle class="f-sun lamp" cx="534" cy="308" r="4"/><rect class="f-ink" x="530" y="318" width="14" height="7" rx="2"/>
  <path class="ln3" d="M476 302 h12 M470 326 V300"/>
  <rect class="f-ink" x="300" y="322" width="16" height="6" rx="2"/>
</g>
<g class="wheel"><circle class="f-ink" cx="340" cy="330" r="16"/><circle class="f-steel" cx="340" cy="330" r="6"/><rect class="f-ink" x="339" y="324" width="2" height="12"/></g>
<g class="wheel"><circle class="f-ink" cx="500" cy="330" r="16"/><circle class="f-steel" cx="500" cy="330" r="6"/><rect class="f-ink" x="499" y="324" width="2" height="12"/></g>`;

// ---------- station one ----------

const ROLLS = `<g transform="rotate(-14 538 318)"><rect class="f-white o3" x="532" y="294" width="12" height="46" rx="6"/></g>
<g transform="rotate(12 552 320)"><rect class="f-accent o3" x="546" y="300" width="12" height="40" rx="6"/></g>`;

const DRAWING_OFFICE = `${SKY}
${sun(560, 70)}
${HORIZON}
${farRow([[8, 34, 84], [356, 44, 104], [404, 60, 64], [526, 40, 132], [570, 62, 86]])}
${cloud(66, 62)}
${cloud(296, 30, ' d2')}
${birds(196, 118)}
${STREET}
${tree(22, 0.9)}
${HALL}
${tree(378, 0.8)}
${crane(BLUEPRINT)}
${cone(436)}
${ROLLS}
${miniRivet(590, 340, { s: 1.08, arm: 'up', wave: true, flip: true })}`;

// ---------- station two ----------

const roller = (x) => `<g class="spin"><circle class="f-steel" cx="${x}" cy="281" r="8"/><rect class="f-ink" x="${x - 2}" y="274" width="4" height="14"/></g>`;
/** A tall factory window with the far skyline behind it. */
const pane = (x, w) => `<rect class="f-white far" x="${x}" y="52" width="${w}" height="118" rx="6"/>
<rect class="f-sky far" x="${x + 10}" y="128" width="24" height="42"/><rect class="f-sky far" x="${x + w - 46}" y="106" width="30" height="64"/>
<path class="ln3 far" d="M${x + w / 2} 52 v118 M${x} 111 h${w}"/>`;
const hangLamp = (x, cls = '') => `<path class="ln3" d="M${x} 14 V42"/>
<g class="far"><path class="f-sun lamp${cls}" d="M${x - 20} 62 h40 l34 150 h-108z"/></g>
<path class="f-sun o3" d="M${x - 22} 62 l9 -20 h26 l9 20z"/>`;

const ASSEMBLY_LINE = `${SKY}
${pane(30, 130)}${pane(420, 96)}
${WALL}
<rect class="f-ink" x="0" y="0" width="640" height="14"/>
<rect class="f-steel o3" x="-6" y="24" width="250" height="10" rx="5"/><rect class="f-ink" x="58" y="20" width="7" height="18" rx="2"/><rect class="f-ink" x="196" y="20" width="7" height="18" rx="2"/>
${hangLamp(120)}${hangLamp(470, ' d2')}
<rect class="f-ink" x="172" y="66" width="82" height="50" rx="8"/>
<text class="t-label t-sm t-w" x="213" y="86" text-anchor="middle">LINE 02</text>
<circle class="f-mint lamp" cx="195" cy="101" r="5"/><circle class="f-sun lamp d2" cx="213" cy="101" r="5"/><circle class="f-coral lamp d3" cx="231" cy="101" r="5"/>
${FLOOR}
${tape(0, 640, 380)}
<rect class="f-steel o3" x="534" y="124" width="50" height="216" rx="8"/>
<path class="ln3" d="M534 164 h50 M534 236 h50"/><path class="ln3 ln-w hl" d="M544 134 v196"/>
<rect class="f-ink shade" x="566" y="126" width="16" height="212"/>
<circle class="f-white o3" cx="559" cy="200" r="11"/><path class="ln3" d="M559 200 l5 -6"/>
<rect class="f-coral o3" x="526" y="112" width="66" height="16" rx="3"/>
<g transform="translate(559 102)">
  <circle class="f-white o3 puff" r="14"/>
  <circle class="f-white o3 puff d2" cx="6" r="14"/>
  <circle class="f-white o3 puff d3" cx="-4" r="14"/>
</g>
<rect class="f-ink" x="250" y="0" width="140" height="20"/>
<path class="f-sun" d="M262 3 h12 l-9 14 h-12z M292 3 h12 l-9 14 h-12z M322 3 h12 l-9 14 h-12z M352 3 h12 l-9 14 h-12z"/>
<g class="press">
  <rect class="f-steel o3" x="306" y="20" width="28" height="94"/><path class="ln3 ln-w hl" d="M313 26 v82"/>
  <rect class="f-sun o3" x="280" y="112" width="80" height="34" rx="8"/><path class="ln3 ln-w hl" d="M290 121 h30"/>
  <circle class="f-ink" cx="346" cy="129" r="3"/><circle class="f-ink" cx="334" cy="129" r="3"/>
  <rect class="f-ink" x="294" y="146" width="52" height="9" rx="2"/>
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
  <rect class="f-steel" x="52" y="232" width="28" height="5" rx="2.5"/>
</g>
<g class="item d3">
  <path class="f-coral o3" d="M24 232 q0 -26 26 -26 h44 q26 0 26 26 l6 22 q4 16 -12 16 q-8 0 -14 -10 l-8 -10 h-40 l-8 10 q-6 10 -14 10 q-16 0 -12 -16z"/>
  <path class="ln3 ln-w" d="M44 228 h16 M52 220 v16"/>
  <circle class="f-white" cx="94" cy="224" r="5"/><circle class="f-sun" cx="104" cy="234" r="5"/>
</g>
${shadow(320, 300)}
<path class="ln" d="M60 300 V340 M320 300 V340 M580 300 V340"/>
<rect class="f-steel o3" x="24" y="290" width="592" height="12" rx="3"/>
<rect class="f-ink" x="10" y="268" width="620" height="26" rx="13"/>
<path class="ln3 ln-w hl" d="M26 273 H614"/>
${[40, 160, 280, 400, 520, 600].map(roller).join('\n')}
<rect class="f-ink" x="44" y="336" width="32" height="6" rx="2"/><rect class="f-ink" x="304" y="336" width="32" height="6" rx="2"/><rect class="f-ink" x="564" y="336" width="32" height="6" rx="2"/>
${parcel(96, 308, 42, 32, 'f-sun')}${parcel(142, 314, 34, 26, 'f-white')}${parcel(108, 282, 34, 26, 'f-coral')}
<path class="ln3" d="M226 318 q12 -14 24 0"/><rect class="f-mint o3" x="214" y="318" width="48" height="22" rx="4"/><rect class="f-ink" x="233" y="324" width="10" height="6" rx="2"/>
<rect class="f-steel o3" x="380" y="288" width="68" height="52" rx="5"/>
<rect class="f-white o3" x="388" y="296" width="52" height="20" rx="3"/>
<rect class="f-mint" x="394" y="306" width="6" height="7"/><rect class="f-sun" x="404" y="302" width="6" height="11"/><rect class="f-coral" x="414" y="304" width="6" height="9"/><rect class="f-sky" x="424" y="300" width="6" height="13"/>
<circle class="f-coral lamp" cx="396" cy="328" r="3.5"/><circle class="f-mint lamp d2" cx="408" cy="328" r="3.5"/>
<path class="ln" d="M432 332 l6 -12"/><circle class="f-coral o3" cx="439" cy="318" r="4.5"/>
${miniRivet(500, 340, { s: 1.08, arm: 'point', flip: true })}
<g transform="translate(606 281) scale(.5)"><g class="gear"><path class="f-sky o3" d="${GEAR}"/><circle class="f-white o3" cx="3" cy="3" r="7"/></g></g>`;

// ---------- station three ----------

const tick = (cls, cx, cy) => `<g class="tick${cls}"><circle class="f-mint o3" cx="${cx}" cy="${cy}" r="16"/><path class="ln3 ln-w" d="M${cx - 8} ${cy} l6 6 l11 -12"/></g>`;
const CLIPBOARD = `<rect class="f-white o3" x="20" y="-46" width="26" height="32" rx="3"/><rect class="f-ink" x="28" y="-49" width="10" height="5" rx="2"/>
  <path class="ln3" d="M25 -34 l4 4 l7 -8 M25 -22 h14"/>`;
const row = (y) => `<circle class="f-mint" cx="596" cy="${y}" r="4"/><rect class="f-steel" x="605" y="${y - 2.5}" width="20" height="5" rx="2.5"/>`;

const QUALITY_CONTROL = `${SKY}
${pane(118, 120)}${pane(404, 120)}
${WALL}
<path class="ln3" d="M290 0 V22 M350 0 V22"/>
<rect class="f-ink" x="262" y="22" width="116" height="34" rx="8"/>
<text class="t-label t-w" x="320" y="45" text-anchor="middle">TEST LAB</text>
<rect class="f-white o3" x="584" y="120" width="50" height="76" rx="4"/><rect class="f-ink" x="600" y="115" width="18" height="8" rx="2"/>
${row(140)}${row(157)}${row(174)}
${FLOOR}
${tape(104, 432, 356)}
${shadow(320, 270)}
<path class="f-coral o" d="M70 340 V120 q0 -30 30 -30 h440 q30 0 30 30 V340 h-30 V128 q0 -8 -8 -8 h-424 q-8 0 -8 8 V340z"/>
<path class="f-ink shade" d="M558 104 q12 6 12 16 V340 h-12z"/>
<path class="ln3 ln-w hl" d="M80 330 V122 q0 -22 22 -22 h200"/>
<circle class="f-sun lamp" cx="200" cy="105" r="5"/><circle class="f-sun lamp d2" cx="320" cy="105" r="5"/><circle class="f-sun lamp d3" cx="440" cy="105" r="5"/>
<rect class="f-ink" x="74" y="200" width="22" height="50" rx="5"/><circle class="f-mint lamp" cx="85" cy="212" r="4"/><circle class="f-sun lamp d2" cx="85" cy="225" r="4"/><circle class="f-white" cx="85" cy="238" r="4"/>
<rect class="f-ink" x="60" y="334" width="50" height="8" rx="3"/><rect class="f-ink" x="530" y="334" width="50" height="8" rx="3"/>
<rect class="f-sky scan beam" x="100" y="128" width="440" height="12"/>
<path class="ln" d="M150 290 V340 M490 290 V340"/><path class="ln3" d="M150 318 H490"/>
${parcel(196, 296, 30, 22, 'f-sun')}<rect class="f-steel o3" x="400" y="302" width="52" height="16" rx="4"/><circle class="f-mint lamp d2" cx="410" cy="310" r="3"/>
<rect class="f-white o" x="120" y="268" width="400" height="22" rx="4"/>
<path class="ln3" d="M286 279 h68"/>
<rect class="f-ink" x="150" y="186" width="50" height="82" rx="10"/>
<rect class="f-white" x="156" y="194" width="38" height="62" rx="5"/>
<rect class="f-mint" x="162" y="204" width="26" height="8" rx="4"/>
<rect class="f-coral" x="162" y="218" width="11" height="11" rx="3"/><rect class="f-sun" x="177" y="218" width="11" height="11" rx="3"/>
<rect class="f-sky" x="162" y="233" width="11" height="11" rx="3"/><rect class="f-steel" x="177" y="233" width="11" height="11" rx="3"/>
<rect class="f-ink" x="240" y="176" width="110" height="92" rx="10"/>
<rect class="f-white" x="248" y="184" width="94" height="76" rx="5"/>
<rect class="f-sun" x="258" y="194" width="74" height="22" rx="4"/><circle class="f-white" cx="270" cy="205" r="5"/>
<rect class="f-steel" x="258" y="224" width="50" height="6" rx="3"/><rect class="f-steel" x="258" y="236" width="34" height="6" rx="3"/>
<rect class="f-mint" x="304" y="240" width="28" height="12" rx="6"/>
<rect class="f-ink" x="392" y="196" width="104" height="66" rx="6"/>
<rect class="f-white" x="399" y="203" width="90" height="52" rx="3"/>
<rect class="f-ink" x="380" y="262" width="128" height="8" rx="3"/>
<rect class="f-sky" x="408" y="212" width="40" height="8" rx="3"/>
<rect class="f-mint" x="408" y="236" width="10" height="12"/><rect class="f-sun" x="424" y="228" width="10" height="20"/><rect class="f-coral" x="440" y="232" width="10" height="16"/><rect class="f-sky" x="456" y="224" width="10" height="24"/>
${tick('', 175, 164)}
${tick(' d2', 295, 154)}
${tick(' d3', 444, 174)}
<g class="bob">
  <path class="ln3" d="M574 40 h44 M596 40 v12"/>
  <ellipse class="f-steel o3" cx="572" cy="36" rx="16" ry="4.5"/>
  <ellipse class="f-steel o3" cx="620" cy="36" rx="16" ry="4.5"/>
  <rect class="f-sun o3" x="578" y="50" width="36" height="22" rx="10"/>
  <circle class="f-ink" cx="596" cy="61" r="5"/><circle class="f-white" cx="598" cy="59" r="1.6"/>
</g>
<path class="ln3" d="M34 312 q-14 -18 -4 -34 M36 312 q0 -22 8 -32 M38 312 q14 -12 12 -26"/>
<circle class="f-mint o3" cx="29" cy="276" r="7"/><circle class="f-mint o3" cx="45" cy="278" r="7"/><circle class="f-mint o3" cx="51" cy="288" r="6"/>
<path class="f-coral o3" d="M20 312 h34 l-5 28 h-24z"/>
${miniRivet(604, 340, { s: 0.9, arm: 'hold', flip: true, extra: CLIPBOARD })}`;

// ---------- station four ----------

/** A small delivery drone carrying a labelled box (x, y = left end of the rotor bar). */
const drone = (cls, x, y, fill, label) => `<g class="${cls}">
  <path class="ln3" d="M${x} ${y} h50 M${x + 25} ${y} v10"/>
  <ellipse class="f-steel o3" cx="${x - 2}" cy="${y - 3}" rx="14" ry="4"/><ellipse class="f-steel o3" cx="${x + 52}" cy="${y - 3}" rx="14" ry="4"/>
  <rect class="${fill} o3" x="${x + 5}" y="${y + 10}" width="40" height="34" rx="4"/>
  <path class="ln3 ln-w hl" d="M${x + 11} ${y + 16} h12"/>
  <text class="t-label t-sm" x="${x + 25}" y="${y + 33}" text-anchor="middle">${label}</text>
</g>`;
const SIGNPOST = `<path class="ln" d="M598 340 V226"/><circle class="f-sun o3" cx="598" cy="222" r="6"/>
<path class="f-white o3" d="M542 236 h80 l13 12 l-13 12 h-80z"/><text class="t-label t-sm" x="583" y="252" text-anchor="middle">APP STORE</text>
<path class="f-mint o3" d="M618 268 h-46 l-13 12 l13 12 h46z"/><text class="t-label t-sm" x="594" y="284" text-anchor="middle">WEB</text>
<rect class="f-ink" x="590" y="334" width="16" height="8" rx="2"/>`;

const SHIPPING_DOCK = `${SKY}
${sun(90, 80)}
${HORIZON}
${farRow([[286, 40, 96], [330, 56, 60], [440, 36, 124], [480, 60, 74], [560, 44, 104]])}
${cloud(420, 26)}
${birds(196, 96)}
${STREET}
${WAREHOUSE}
${TRUCK}
${drone('fly', 300, 150, 'f-sun', 'WEB')}
${drone('fly d2', 380, 190, 'f-mint', 'APP')}
${drone('bob d2', 566, 152, 'f-coral', 'GAME')}
${SIGNPOST}
${bush(566, 0.8)}${bush(630, 1)}
${miniRivet(258, 340, { s: 1.04, arm: 'up', wave: true })}`;

/**
 * @typedef {{ id: string, badge: string, heading: string, line: string, title: string,
 *   points: readonly string[], svg: () => import('../html.mjs').Raw }} Scene
 */

const scene = (id, badge, heading, line, title, points, body) => ({
  id, badge, heading, line, title, points: Object.freeze(points),
  svg: () => html`<svg viewBox="0 0 640 420" role="img" aria-labelledby="${id}-t">
<title id="${id}-t">${title}</title>
${raw(body)}
</svg>`,
});

/** The park's stations, in story order. @type {readonly Scene[]} */
export const SCENES = Object.freeze([
  scene('drawing-office', 'Station one', 'The drawing office',
    'Every game, app and website starts here as one clear idea, sketched again and again until it feels simple.',
    'A sawtooth-roofed design hall with glowing windows while a tower crane lifts a blueprint of a phone app and the studio robot waves it in',
    ['One clear idea', 'Sketches', 'Prototypes'], DRAWING_OFFICE),
  scene('assembly-line', 'Station two', 'The assembly line',
    'Code moves down the line in small, careful pieces. Each piece is checked before the next one is added.',
    'A conveyor belt carrying a web page, a phone app and a game controller under a stamping robot arm, with soft smoke from a chimney and the studio robot at the controls',
    ['Small steps', 'Clean code', 'Checked twice'], ASSEMBLY_LINE),
  scene('quality-control', 'Station three', 'Quality control',
    'Every build is tested on real phones, tablets and screens. Nothing leaves the park until it works.',
    'A scanner arch sweeps a phone, a tablet and a laptop on a test bench while a small drone hovers, green check marks light up and the studio robot ticks a clipboard',
    ['Real devices', 'Accessibility', 'Speed'], QUALITY_CONTROL),
  scene('shipping-dock', 'Station four', 'Shipping dock',
    'Finished work ships to the App Store, Google Play and the web, ready for the people who play and use it.',
    'Delivery drones carry boxes marked web, app and game away from a warehouse dock where a small truck waits and the studio robot waves goodbye',
    ['App Store', 'Google Play', 'Web', 'Updates'], SHIPPING_DOCK),
].map(Object.freeze));
