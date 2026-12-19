// Sticker Post's home page drawing (chosen by the owner on 2026-12-17, board
// docs/design/2026-12-17-stickerpost-home-card-board.html, option C), copied from the game's own vector art (the StickerPost
// repository, src/art/pigeon.tsx, stickers.tsx, world.tsx, appIcon.tsx): the same paths in
// the game's 48-unit cell, so the pigeon here is the pigeon on the App Store. Pure strings,
// painted only by the .p-*/.s-* classes of the `.sp` group in src/render/styles.mjs.

// ---------- the postman pigeon (pigeon.tsx) ----------

const BODY = 'M7 31 Q6 18 19 17 Q17 6 28 5 Q40 5 40 17 Q40 23 37 26 Q39 36 31 42 Q20 46 11 41 Q7 37 7 31 Z';
const TAIL = 'M9 30 L0 25 L2 36 Q6 37 10 35 Z';
const WING_WAVE = 'M24 27 Q34 20 44 12 Q42 24 31 33 Q26 32 24 27 Z';
const CAP = 'M18 9 Q19 -1 29 -2 Q39 -1 40 8 Q29 11 18 9 Z';
const CAP_PEAK = 'M33 7 Q41 6 47 10 Q44 12 34 11 Z';
const BEAK = 'M39 15 L47 18 L39 21 Z';

/** A small red heart in a 10 x 9 box at (x, y). */
const heart = (x, y) => `<path class="p-heart" d="M${x + 5} ${y + 9} C${x} ${y + 5} ${x + 1} ${y} ${x + 3.5} ${y} C${x + 4.5} ${y} ${x + 5} ${y + 1} ${x + 5} ${y + 1} C${x + 5} ${y + 1} ${x + 5.5} ${y} ${x + 6.5} ${y} C${x + 9} ${y} ${x + 10} ${y + 5} ${x + 5} ${y + 9} Z"/>`;

/** The pigeon in his 48 x 48 cell, facing right, feet on the bottom edge, in the "delivered" pose: happy eye, waving wing, a heart. */
function pigeon() {
  return `<path class="s-white" stroke-width="7" d="${BODY}"/><path class="s-white" stroke-width="7" d="${TAIL}"/>
<path class="s-white" stroke-width="7" d="${CAP}"/><path class="s-white" stroke-width="6" d="${CAP_PEAK}"/>
<path class="s-white" stroke-width="5" d="${BEAK}"/>
<path class="s-feet" stroke-width="2.6" d="M19 41 L19 47 M27 41 L27 47"/><path class="s-feet" stroke-width="2.4" d="M19 47 L23 47 M27 47 L31 47"/>
<path class="p-shade" d="${TAIL}"/><path class="s-line" stroke-width="2" d="${TAIL}"/>
<path class="p-white" d="${BODY}"/><path class="p-shade" d="M12 38 Q20 44 31 41 Q37 36 36 28 Q30 38 12 38 Z"/>
<path class="s-line" stroke-width="2" d="${BODY}"/>
<path class="s-strap" stroke-width="2.6" d="M33 22 Q24 28 13 33"/>
<rect class="p-satchel" x="8" y="31" width="14" height="11" rx="3"/>
<rect class="s-satcheldark" stroke-width="1.4" x="8" y="31" width="14" height="11" rx="3"/>
<path class="s-satcheldark" stroke-width="1.4" d="M8 35 Q15 39 22 35"/>
<path class="p-wing" d="${WING_WAVE}"/><path class="s-line" stroke-width="1.4" d="${WING_WAVE}"/>
<ellipse class="p-blush" cx="34" cy="19.8" rx="3" ry="1.8"/>
<path class="p-beak" d="${BEAK}"/><path class="s-beakdark" stroke-width="1.2" d="${BEAK}"/>
<path class="s-line" stroke-width="1.9" d="M30 15 Q32.5 11 35 15"/>
<path class="p-cap" d="${CAP}"/><path class="p-capdark" d="M19 6 Q29 9 40 6 L40 8 Q29 11 18 9 Z"/>
<path class="s-capdark" stroke-width="1.4" d="${CAP}"/><path class="p-capdark" d="${CAP_PEAK}"/>
<rect class="p-gold" x="25" y="1" width="8" height="5.5" rx="1.2"/>
<path class="s-golddark" stroke-width="0.9" d="M25.6 1.6 L29 4.2 L32.4 1.6"/>
${heart(41, -14)}`;
}

// ---------- stickers and the world (stickers.tsx, world.tsx) ----------

const RAINBOW_EDGE = 'M-1 48 A25 46 0 0 1 49 48 L33 48 A9 16 0 0 0 15 48 Z';
const arch = (i) => `M${1.6 + i * 2.7} 47 A${22.4 - i * 2.7} ${43 - i * 5.2} 0 0 1 ${46.4 - i * 2.7} 47`;

/** A shiny rainbow sticker in its cell: shadow, white die-cut edge, six bands, two little clouds. */
const rainbow = () => `<g transform="translate(0 3)"><path class="s-shadow" stroke-width="6" d="${RAINBOW_EDGE}"/><path class="p-shadow" d="${RAINBOW_EDGE}"/></g>
<path class="s-white" stroke-width="6" d="${RAINBOW_EDGE}"/><path class="p-white" d="${RAINBOW_EDGE}"/>
${[1, 2, 3, 4, 5, 6].map((n, i) => `<path class="s-rb${n}" stroke-width="3.4" d="${arch(i)}"/>`).join('')}
<path class="p-cloud" d="M-2 48 Q-3 42 3 42 Q6 37 11 41 Q16 41 15 48 Z"/><path class="p-cloud" d="M33 48 Q32 41 38 41 Q42 36 46 41 Q52 42 50 48 Z"/>`;

/** A spring sticker shown relaxed (its top plate at 8), as in the sticker tin. */
function spring() {
  const top = 8;
  const edge = `M6 ${top - 3} L42 ${top - 3} Q45 ${top - 3} 45 ${top} L45 ${top + 7} L40 ${top + 9} L40 37 L45 39 L45 45 Q45 48 42 48 L6 48 Q3 48 3 45 L3 39 L8 37 L8 ${top + 9} L3 ${top + 7} L3 ${top} Q3 ${top - 3} 6 ${top - 3} Z`;
  const h = (39 - top - 8) / 5;
  let coil = `M11 ${top + 8}`;
  for (let i = 1; i <= 5; i++) coil += ` L${i % 2 === 1 ? 37 : 11} ${top + 8 + i * h}`;
  const plate = (y) => `<rect class="p-spring" x="5" y="${y}" width="38" height="9" rx="4"/><rect class="s-springdark" stroke-width="1.4" x="5" y="${y}" width="38" height="9" rx="4"/>`;
  return `<g transform="translate(0 3)"><path class="s-shadow" stroke-width="6" d="${edge}"/><path class="p-shadow" d="${edge}"/></g>
<path class="s-white" stroke-width="6" d="${edge}"/><path class="p-white" d="${edge}"/>
<path class="s-coildark" stroke-width="5.6" d="${coil}"/><path class="s-coil" stroke-width="3.2" d="${coil}"/>
${plate(top)}<rect class="p-springlight" x="8" y="${top + 1.5}" width="24" height="2.6" rx="1.3"/>${plate(37)}`;
}

/** A round hole: a zero-length line that the round stroke cap of the .s-* classes draws as a dot. */
const dot = ([x, y]) => `M${x} ${y}h0`;

const STAMP_HOLES = [0, 1, 2, 3, 4]
  .flatMap((i) => [[10 + i * 7, 8], [10 + i * 7, 40], [8, 10 + i * 7], [40, 10 + i * 7]])
  .map(dot)
  .join('');

/** A postage stamp to collect: perforated edge and a little bird. */
const stamp = () => `<rect class="p-shadow" x="9" y="11" width="32" height="32" rx="2"/>
<rect class="p-stamppaper" x="8" y="8" width="32" height="32" rx="2"/>
<path class="s-paper" stroke-width="3.4" d="${STAMP_HOLES}"/>
<rect class="p-stampfill" x="12" y="12" width="24" height="24" rx="1.5"/>
<rect class="s-stampedge" stroke-width="1.2" x="12" y="12" width="24" height="24" rx="1.5"/>
<path class="p-white" d="M17 28 Q16 21 22 20 Q23 16 27 17 Q31 18 30 22 L33 23 L30 24.5 Q30 31 23 31 Q18 31 17 28 Z"/>
<circle class="p-stampedge" cx="27.4" cy="20.6" r="1"/>`;

/** The App Store icon (appIcon.tsx), `size` square at the origin: a perforated stamp holding the waving pigeon. */
function iconStamp(size) {
  const m = size * 0.1;
  const inner = size - 2 * m;
  const hole = size * 0.028;
  const holes = [];
  for (let i = 0; i <= 9; i++) {
    const p = m + (inner * i) / 9;
    holes.push([p, m], [p, m + inner], [m, p], [m + inner, p]);
  }
  const pad = inner * 0.09;
  const scale = (size * 0.46) / 48;
  return `<rect class="p-stampfill" x="0" y="0" width="${size}" height="${size}" rx="${size * 0.03}"/>
<rect class="p-stamppaper" x="${m}" y="${m}" width="${inner}" height="${inner}"/>
<path class="s-stampfill" stroke-width="${(2 * hole).toFixed(1)}" d="${holes.map(([x, y]) => dot([+x.toFixed(1), +y.toFixed(1)])).join('')}"/>
<rect class="p-paper" x="${m + pad}" y="${m + pad}" width="${(inner - 2 * pad).toFixed(1)}" height="${(inner - 2 * pad).toFixed(1)}" rx="${size * 0.02}"/>
<g transform="translate(${(size / 2 - 24 * scale).toFixed(1)} ${(size / 2 - 18 * scale).toFixed(1)}) scale(${scale.toFixed(3)})">${pigeon()}</g>`;
}

/** Place a 48-unit drawing with its top-left at (x, y), `s` times its size. */
const at = (x, y, s, body, cls = '', rot = 0) => `<g${cls ? ` class="${cls}"` : ''}><g transform="translate(${x} ${y})${rot ? ` rotate(${rot} ${24 * s} ${24 * s})` : ''} scale(${s})">${body}</g></g>`;

/** A four-point sparkle in the site's sun colour (glows with the site's motion). */
const sparkle = (x, y, s, cls = '') => `<g transform="translate(${x} ${y})"><path class="f-sun lamp${cls}" d="M0 ${-s} Q0 0 ${s} 0 Q0 0 0 ${s} Q0 0 ${-s} 0 Q0 0 0 ${-s}z"/></g>`;

const SKY = '<circle class="f-skysoft" cx="200" cy="154" r="120"/>';
const STARS = `${sparkle(44, 60, 14)}${sparkle(360, 70, 10, ' d2')}${sparkle(368, 250, 12, ' d3')}
<circle class="f-white" cx="96" cy="28" r="3"/><circle class="f-white far" cx="382" cy="160" r="2.5"/><circle class="f-white far" cx="18" cy="170" r="2"/>`;

// The App Store icon: the game's own stamp with the waving pigeon, a rainbow and a spring stuck beside it.
export const STICKER_POST_STAMP = `${SKY}${STARS}
<g class="sp">
<g class="bob"><g transform="translate(108 38) rotate(-5 92 92)"><g transform="translate(0 6)"><rect class="p-shadow" x="0" y="0" width="184" height="184" rx="6"/></g>${iconStamp(184)}</g></g>
${at(42, 178, 1.9, rainbow(), 'bob d2', -8)}
${at(300, 168, 1.5, spring(), 'bob d3', 9)}
${at(306, 34, 1.15, stamp(), 'bob d2', 12)}
</g>`;
