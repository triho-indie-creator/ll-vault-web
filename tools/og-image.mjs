// Draws site/og.png, the 1200 × 630 picture shown when a llvault.com link is shared
// (Open Graph / Twitter card). It is composed from the site's own art and tokens (logo,
// Rivet, the park skyline, STYLES) and screenshotted once with Playwright; the build only
// copies the committed PNG. Run again after a change of logo, mascot or look:
//
//   node tools/og-image.mjs
//
// Not part of the build: tools/ may use the dev dependency @playwright/test, src/ and
// scripts/ may not (CLAUDE.md, rule 1).
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { STYLES } from '../src/render/styles.mjs';
import { logoMark } from '../src/render/art/logo.mjs';
import { mascot } from '../src/render/art/mascot.mjs';
import { skyline } from '../src/render/art/skyline.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = require('@playwright/test');
const site = JSON.parse(readFileSync(path.join(root, 'site.json'), 'utf8'));
const host = new URL(site.baseUrl).host;
const cut = site.siteName.lastIndexOf(' ');

const page = `<!doctype html><html><head><meta charset="utf-8"><style>${STYLES}
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
.og{position:relative;width:1200px;height:630px;background:var(--bg);overflow:hidden}
.og::before{content:"";position:absolute;inset:0;background-image:radial-gradient(var(--divider) 2px,transparent 2px);background-size:28px 28px;opacity:.9}
.og-text{position:absolute;z-index:1;left:72px;top:54px;width:700px}
.og-brand{display:block;width:72px;height:72px}
.og-brand svg{display:block;width:100%;height:100%}
.og h1{margin:28px 0 0;font-size:96px;line-height:.98;letter-spacing:-.05em}
.og-line{margin:20px 0 0;font-size:27px;line-height:1.35;color:var(--muted);max-width:700px}
.og-url{margin-top:24px;display:inline-flex;align-items:center;gap:12px;padding:10px 22px;border:3px solid var(--text);
  border-radius:999px;background:var(--sun);font-weight:900;font-size:26px;box-shadow:5px 5px 0 var(--text)}
.og-rivet{position:absolute;right:40px;top:28px;width:470px}
.og-rivet svg{display:block;width:100%;height:auto}
.og-sky{position:absolute;left:0;right:0;bottom:0;height:200px}
.og-sky svg{display:block;width:100%;height:100%}
</style></head><body><div class="og">
<div class="og-text">
  <div class="og-brand">${logoMark()}</div>
  <h1>${site.siteName.slice(0, cut + 1)}<span class="mark-word">${site.siteName.slice(cut + 1)}</span></h1>
  <p class="og-line">Games, apps and websites, built with care in ${site.country}.</p>
  <div class="og-url">${host}</div>
</div>
<div class="og-rivet">${mascot({ decorative: true })}</div>
<div class="og-sky">${skyline()}</div>
</div></body></html>`;

const browser = await chromium.launch();
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await tab.setContent(page);
  await tab.screenshot({ path: path.join(root, 'site/og.png') });
} finally {
  await browser.close();
}
