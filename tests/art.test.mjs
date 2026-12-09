// AC10 / AC11 support: the studio's inline-SVG art (src/render/art/) is accessible,
// self-contained and original, and the built site ships no image or font file.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mascot, mascotHead, MASCOT_TITLE } from '../src/render/art/mascot.mjs';
import { SCENES } from '../src/render/art/scenes.mjs';
import { build } from '../src/build.mjs';
import { repoRoot } from './helpers/fixture.mjs';

const ART_DIR = path.join(repoRoot, 'src/render/art');
const svgs = (markup) => markup.match(/<svg\b[\s\S]*?<\/svg>/g) ?? [];
const openTag = (svg) => /^<svg\b[^>]*>/.exec(svg)[0];
const titleOf = (svg) => /<title id="([^"]+)">([^<]+)<\/title>/.exec(svg);

/** Problems with one inline <svg>: role="img" + <title> via aria-labelledby, or aria-hidden. */
function svgFindings(svg) {
  const tag = openTag(svg);
  const found = [];
  if (/aria-hidden="true"/.test(tag)) {
    if (/role="img"/.test(tag)) found.push('decorative svg must not have role="img"');
    if (/<title\b/.test(svg)) found.push('decorative svg must not have a <title>');
    if (!/focusable="false"/.test(tag)) found.push('decorative svg needs focusable="false"');
  } else {
    if (!/role="img"/.test(tag)) found.push('meaningful svg needs role="img"');
    const t = titleOf(svg);
    if (!t) found.push('meaningful svg needs a <title id>');
    else if (!tag.includes(`aria-labelledby="${t[1]}"`)) found.push('aria-labelledby must name the <title>');
    if (t && !/^<svg\b[^>]*>\s*<title\b/.test(svg)) found.push('<title> must be the first child');
  }
  if (/<img\b/i.test(svg)) found.push('<img>');
  if (/<image\b/i.test(svg)) found.push('<image>');
  if (/<use\b/i.test(svg)) found.push('<use>');
  if (/url\(/i.test(svg)) found.push('url()');
  if (/\s(?:href|xlink:href|src)\s*=/i.test(svg)) found.push('a link to another resource');
  if (/\s(?:fill|stroke|style|color|stop-color)\s*=/i.test(svg)) found.push('a colour attribute (use paint classes)');
  return found;
}

const BANNED_WORDS = /\b(?:about|blog|news|astronaut|rocket|planet|spaceship|space)\b/i;

test('svgFindings flags missing accessibility, external references and colour attributes', () => {
  assert.deepEqual(svgFindings('<svg viewBox="0 0 1 1" aria-hidden="true" focusable="false"><rect/></svg>'), []);
  assert.deepEqual(svgFindings('<svg viewBox="0 0 1 1" role="img" aria-labelledby="a"><title id="a">A</title></svg>'), []);
  assert.ok(svgFindings('<svg viewBox="0 0 1 1"><rect/></svg>').length > 0);
  assert.ok(svgFindings('<svg role="img" aria-labelledby="b"><title id="a">A</title></svg>').length > 0);
  assert.ok(svgFindings('<svg aria-hidden="true" focusable="false"><use href="x.svg#a"/></svg>').length > 0);
  assert.ok(svgFindings('<svg aria-hidden="true" focusable="false"><rect fill="red"/></svg>').length > 0);
  assert.ok(svgFindings('<svg aria-hidden="true" focusable="false"><rect style="x:url(a)"/></svg>').length > 0);
});

test('[AC10] the mascot is a meaningful SVG with role="img" and a titled label, or decorative when asked', () => {
  const full = String(mascot());
  assert.equal(svgs(full).length, 1);
  assert.deepEqual(svgFindings(full), []);
  assert.equal(titleOf(full)[2], MASCOT_TITLE);
  assert.match(MASCOT_TITLE, /robot/i);
  assert.match(MASCOT_TITLE, /hard hat/i);
  assert.doesNotMatch(MASCOT_TITLE, BANNED_WORDS);

  const custom = String(mascot({ titleId: 'rivet-404' }));
  assert.match(custom, /aria-labelledby="rivet-404"/);
  assert.match(custom, /<title id="rivet-404">/);

  const deco = String(mascot({ decorative: true }));
  assert.deepEqual(svgFindings(deco), []);
  assert.match(openTag(deco), /aria-hidden="true"/);

  const head = String(mascotHead());
  assert.deepEqual(svgFindings(head), []);
  assert.match(openTag(head), /aria-hidden="true"/);
});

test('[AC11] the mascot wears a hard hat: a sun-yellow dome and brim over a robot head', () => {
  const full = String(mascot());
  assert.match(full, /<path class="f-sun o" d="M104 98 C104 40 236 40 236 98 Z"\/>/, 'hard-hat dome');
  assert.match(full, /<rect class="f-sun o" x="86" y="92" width="168" height="16" rx="8"\/>/, 'hard-hat brim');
  assert.match(full, /class="wave"/, 'waving arm');
  assert.match(full, /class="wheel"/, 'robot tracks');
});

test('[AC10] there are 3 to 5 scenes, each a titled role="img" SVG with unique ids', () => {
  assert.ok(SCENES.length >= 3 && SCENES.length <= 5, `${SCENES.length} scenes`);
  const ids = new Set();
  for (const s of SCENES) {
    assert.match(s.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(s.id), `duplicate id ${s.id}`);
    ids.add(s.id);
    const svg = String(s.svg());
    assert.equal(svgs(svg).length, 1, s.id);
    assert.deepEqual(svgFindings(svg), [], s.id);
    assert.equal(titleOf(svg)[1], `${s.id}-t`);
    assert.equal(titleOf(svg)[2], s.title);
    assert.ok(s.heading && s.line && s.badge, `${s.id}: heading, line and badge`);
  }
});

test('[AC11] scenes show an industrial park making webs, apps and games, with no forbidden words', () => {
  const all = SCENES.map((s) => `${s.heading} ${s.line} ${s.title}`).join(' ');
  for (const s of SCENES) {
    for (const text of [s.badge, s.heading, s.line, s.title]) assert.doesNotMatch(text, BANNED_WORDS, `${s.id}: ${text}`);
    for (const m of String(s.svg()).matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)) assert.doesNotMatch(m[1], BANNED_WORDS);
  }
  for (const word of [/web/i, /app/i, /game/i, /conveyor/i, /crane/i, /drone/i, /smoke/i, /glowing windows/i]) {
    assert.match(all, word, `scenes mention ${word}`);
  }
  const markup = SCENES.map((s) => String(s.svg())).join('');
  for (const cls of ['item', 'jib', 'puff', 'win', 'fly', 'bob', 'scan']) {
    assert.match(markup, new RegExp(`class="[^"]*\\b${cls}\\b`), `motion class .${cls} is used`);
  }
});

test('[AC10] the art modules are pure: no file access and no colour literal', () => {
  for (const f of readdirSync(ART_DIR)) {
    const src = readFileSync(path.join(ART_DIR, f), 'utf8');
    assert.doesNotMatch(src, /from ['"]node:/, `${f}: no node: import`);
    assert.doesNotMatch(src, /(?<![\w&])#[0-9a-f]{3,8}\b/i, `${f}: no hex colour`);
    assert.doesNotMatch(src, /\b(?:rgba?|hsla?)\(/i, `${f}: no colour function`);
  }
});

test('[AC10] every paint and motion class used by the art is styled in styles.mjs', () => {
  const css = readFileSync(path.join(repoRoot, 'src/render/styles.mjs'), 'utf8');
  const markup = [String(mascot()), String(mascotHead()), ...SCENES.map((s) => String(s.svg()))].join('');
  const used = new Set();
  for (const m of markup.matchAll(/class="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) used.add(c);
  for (const c of used) assert.match(css, new RegExp(`\\.${c}(?![\\w-])`), `.${c} has a rule in styles.mjs`);
});

// ---------- the built site ----------

let out;
let dist;
before(() => {
  out = mkdtempSync(path.join(os.tmpdir(), 'llvault-art-'));
  dist = path.join(out, 'dist');
  build({ root: repoRoot, outDir: dist });
});
after(() => rmSync(out, { recursive: true, force: true }));

test('[AC10] dist/ holds no image or font file except og.png and favicon.svg', () => {
  // Owner decision 2026-12-09: one Open Graph picture (site/og.png, drawn by tools/og-image.mjs) for
  // link previews. Pages never load it; only link-preview crawlers do. Every other image stays inline SVG.
  // Owner decision 2026-12-09: /favicon.svg, built from the logo code, because Google Search shows only
  // a favicon it can fetch at a URL (the old data: URI left a blank globe in results).
  const files = readdirSync(dist, { recursive: true }).map(String);
  const banned = files.filter((f) => /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|woff2?|ttf|otf|eot)$/i.test(f) && f !== 'og.png' && f !== 'favicon.svg');
  assert.deepEqual(banned, []);
  const og = readFileSync(path.join(dist, 'og.png'));
  assert.equal(og.readUInt32BE(0), 0x89504e47, 'og.png is a PNG');
  assert.deepEqual([og.readUInt32BE(16), og.readUInt32BE(20)], [1200, 630], 'og.png is 1200 × 630');
  const home = readFileSync(path.join(dist, 'index.html'), 'utf8');
  assert.match(home, /<meta property="og:image" content="https:\/\/[^"]+\/og\.png">/);
  assert.match(home, /<meta name="twitter:card" content="summary_large_image">/);
  assert.doesNotMatch(home, /<img\b|src="[^"]*og\.png/, 'no page loads the picture');
});

test('[AC10] every page links /favicon.svg, the logo as a standalone SVG file', () => {
  const icon = readFileSync(path.join(dist, 'favicon.svg'), 'utf8');
  assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 48 48">/);
  assert.doesNotMatch(icon, /<script|\son[a-z]+=|href=|url\(/i, 'no script, handler or reference inside the icon');
  const pages = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
  for (const f of pages) {
    const page = readFileSync(path.join(dist, f), 'utf8');
    const links = [...page.matchAll(/<link rel="icon"[^>]*>/g)].map((m) => m[0]);
    assert.deepEqual(links, ['<link rel="icon" type="image/svg+xml" href="/favicon.svg">'], f);
  }
});

test('[AC10] every built page draws its art as accessible inline SVG with no image or external reference', () => {
  const pages = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
  assert.ok(pages.length >= 5);
  for (const f of pages) {
    const page = readFileSync(path.join(dist, f), 'utf8');
    assert.doesNotMatch(page, /<img\b/i, `${f}: <img>`);
    assert.doesNotMatch(page, /<use\b[^>]*href/i, `${f}: <use href>`);
    for (const m of page.matchAll(/url\(\s*["']?([^"')\s]*)/gi)) assert.match(m[1], /^#/, `${f}: url(${m[1]})`);
    const found = svgs(page);
    assert.ok(found.length >= 1, `${f}: the brand mark is an inline svg`);
    for (const svg of found) assert.deepEqual(svgFindings(svg), [], `${f}: ${openTag(svg)}`);
  }
});
