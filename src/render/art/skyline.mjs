// The whole park in one wide strip, closing the home page above the footer. Decorative
// inline SVG built from the scene buildings at a smaller scale. Pure: paint and motion
// classes only. On narrow screens the strip keeps its height and shows its middle.
import { raw } from '../html.mjs';
import { HALL, WAREHOUSE, TRUCK, crane, tree, miniRivet } from './scenes.mjs';

const K = 0.58;
/** Places scene-space art (ground at y=340) on the strip's ground line (y=200). */
const place = (x, body) => `<g transform="translate(${x} ${200 - 340 * K}) scale(${K})">${body}</g>`;
const far = (list) => list.map(([x, w, h]) => `<rect class="f-sky far" x="${x}" y="${200 - h}" width="${w}" height="${h}" rx="4"/>`).join('');
const cloud = (x, y, cls) => `<g class="drift${cls}"><g transform="translate(${x} ${y}) scale(.8)"><path class="f-white o3" d="M0 30 a18 18 0 0 1 30 -14 a24 24 0 0 1 44 8 a16 16 0 0 1 4 32 h-74 a14 14 0 0 1 -4 -26z"/></g></g>`;
const stack = (x, cls) => `<rect class="f-steel o3" x="${x}" y="96" width="22" height="104"/><rect class="f-coral o3" x="${x - 4}" y="88" width="30" height="12" rx="3"/>
<g transform="translate(${x + 11} 82)"><circle class="f-white o3 puff${cls}" r="9"/><circle class="f-white o3 puff d2" cx="4" r="9"/></g>`;
const drone = (x, y, cls, fill) => `<g class="bob${cls}"><path class="ln3" d="M${x} ${y} h34 M${x + 17} ${y} v8"/>
<ellipse class="f-steel o3" cx="${x - 1}" cy="${y - 2}" rx="10" ry="3"/><ellipse class="f-steel o3" cx="${x + 35}" cy="${y - 2}" rx="10" ry="3"/>
<rect class="${fill} o3" x="${x + 4}" y="${y + 8}" width="26" height="22" rx="3"/></g>`;

const TOWER = `<path class="ln3" d="M1126 200 L1138 128 M1174 200 L1162 128 M1132 166 H1168"/>
<rect class="f-mint o3" x="1120" y="84" width="60" height="46" rx="10"/><path class="ln3 ln-w hl" d="M1130 94 v26"/>
<path class="f-ink" d="M1116 86 h68 l-10 -12 h-48z"/>`;

/** @returns {import('../html.mjs').Raw} */
export function skyline() {
  return raw(`<svg viewBox="0 0 1440 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<circle class="f-sun far" cx="1010" cy="70" r="56"/><circle class="f-sun" cx="1010" cy="70" r="34"/>
${far([[0, 60, 70], [70, 44, 118], [226, 50, 90], [520, 46, 132], [572, 70, 76], [884, 52, 108], [1060, 46, 84], [1232, 40, 126], [1380, 60, 92]])}
${cloud(150, 22, '')}${cloud(700, 10, ' d2')}${cloud(1250, 30, '')}
<rect class="f-ground" y="200" width="1440" height="40"/>
<path class="ln3 far" stroke-dasharray="26 22" d="M0 222 H1440"/>
${stack(126, '')}${stack(160, ' d3')}
<rect class="f-white o3" x="96" y="140" width="116" height="60"/><rect class="f-sky o3 win" x="110" y="154" width="22" height="18" rx="3"/><rect class="f-sky o3 win d2" x="143" y="154" width="22" height="18" rx="3"/><rect class="f-sky o3 win d3" x="176" y="154" width="22" height="18" rx="3"/>
${place(-8, tree(430, 1))}
${place(262, HALL)}
${place(262, tree(378, 0.9))}
${place(300, crane('<rect class="f-sun o3" x="380" y="164" width="44" height="40" rx="4"/><path class="ln3" d="M402 164 v18"/>'))}
${place(690, WAREHOUSE)}
${place(690, miniRivet(300, 340, { s: 0.9, arm: 'up', wave: true }))}
${place(740, TRUCK)}
${TOWER}
${place(1180, HALL)}
${place(1180, tree(22, 0.9))}${place(1180, tree(388, 1))}
${drone(446, 44, '', 'f-coral')}${drone(866, 30, ' d2', 'f-mint')}${drone(1300, 52, '', 'f-sun')}
<path class="ln3" d="M0 200 H1440"/>
</svg>`);
}
