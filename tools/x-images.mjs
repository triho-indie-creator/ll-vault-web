// Draws the pictures for the studio's X (Twitter) profile into brand/x/, from the site's own
// art and tokens: the profile picture (1000 × 1000; X shows it as a circle) and the header
// (3000 × 1000, the 3:1 X asks for; the iPhone app lays the status bar and the back and
// search buttons over the top fifth and both sides (and trims about 6% off each side), so words
// and Rivet sit lower and between x 330 and 1200; X covers its lower left with the profile picture and crops the edges on
// phones, so nothing important sits there). Not part of the build and not deployed.
//
//   node tools/x-images.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync, readFileSync } from 'node:fs';
import { STYLES } from '../src/render/styles.mjs';
import { logoShapes } from '../src/render/art/logo.mjs';
import { mascot } from '../src/render/art/mascot.mjs';
import { skyline } from '../src/render/art/skyline.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('@playwright/test');
const site = JSON.parse(readFileSync(path.join(root, 'site.json'), 'utf8'));
const host = new URL(site.baseUrl).host;
const out = path.join(root, 'brand/x');
mkdirSync(out, { recursive: true });

const doc = (w, h, css, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${STYLES}
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}${css}</style></head><body>${body}</body></html>`;

// Profile: the logo's two L's and sun on ink. The view is centred on the letters and sun with
// room to spare, so X's circle crop cuts nothing (every corner of the mark is inside the circle).
const profile = doc(400, 400, `
.p{width:400px;height:400px;background:var(--text)}
.p svg{display:block;width:400px;height:400px}`, `<div class="p"><svg viewBox="-3 -5.25 54 54">${logoShapes()}</svg></div>`);

const header = doc(1500, 500, `
.h{position:relative;width:1500px;height:500px;background:var(--sky-soft);overflow:hidden}
.h::before{content:"";position:absolute;inset:0;background-image:radial-gradient(var(--sky) 2px,transparent 2px);background-size:30px 30px;opacity:.35}
.h-sky{position:absolute;left:0;right:0;bottom:0;height:230px}
.h-sky svg{display:block;width:100%;height:100%}
.h-text{position:absolute;z-index:1;left:330px;top:118px;width:640px}
.h-text h1{margin:0;font-size:64px;line-height:1;letter-spacing:-.05em}
.h-row{display:flex;align-items:center;gap:22px;margin-top:18px}
.h-text p{margin:0;font-size:24px;line-height:1.35;color:var(--muted)}
.h-url{display:inline-block;padding:8px 20px;border:3px solid var(--text);border-radius:999px;background:var(--sun);
  font-weight:900;font-size:21px;box-shadow:4px 4px 0 var(--text)}
.h-rivet{position:absolute;right:300px;top:118px;width:210px}
.h-rivet svg{display:block;width:100%;height:auto}`, `<div class="h">
<div class="h-sky">${skyline()}</div>
<div class="h-text"><h1>Games. Apps. <span class="mark-word">Web.</span></h1>
<div class="h-row"><p>Built with care in ${site.country}.</p><span class="h-url">${host}</span></div></div>
<div class="h-rivet">${mascot({ decorative: true })}</div>
</div>`);

// Drawn at 1000 × 1000 and 3000 × 1000 so X's downscale and recompression keep edges sharp.
const SCALE = { profile: 2.5, header: 2 };
const browser = await chromium.launch();
try {
  for (const [name, w, h, html] of [['profile', 400, 400, profile], ['header', 1500, 500, header]]) {
    const tab = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: SCALE[name], reducedMotion: 'reduce' });
    await tab.setContent(html);
    await tab.screenshot({ path: path.join(out, `${name}.png`) });
  }
} finally {
  await browser.close();
}
