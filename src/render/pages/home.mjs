// / — the studio's story as a short tour of its industrial park, then the listed apps
// (listed=true) with their legal links (AC20, AC12). No about, blog or news section.
// Order inside <main>: hero (h1 + mascot), pause control, story stations, Apps.
import { html, raw } from '../html.mjs';
import { layout } from '../layout.mjs';
import { mascot } from '../art/mascot.mjs';
import { SCENES } from '../art/scenes.mjs';

/** "LLVault Studio" → "LLVault <span class="mark-word">Studio</span>"; one word stays plain. */
function heroTitle(name) {
  const cut = name.lastIndexOf(' ');
  if (cut <= 0) return html`${name}`;
  return html`${name.slice(0, cut + 1)}<span class="mark-word">${name.slice(cut + 1)}</span>`;
}

const CARD_ICON = raw(`<svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">
              <rect class="f-sun o3" x="4" y="10" width="48" height="40" rx="8"/>
              <path class="ln3" d="M4 22 H52 M28 10 V22"/>
            </svg>`);

function appsList(listed) {
  if (listed.length === 0) {
    return html`<p>No apps are listed yet.</p>
      <p><a href="/privacy/">Read the site privacy policy</a></p>`;
  }
  return html`<p class="intro">Released apps, each with its privacy policy and support page.</p>
      <ul class="cards">${listed.map((a) => html`
        <li class="card">
          <div class="card-top">
            ${CARD_ICON}
            <div>
              <h3>${a.name}</h3>
              <span class="chip">App Store privacy label: ${a.appPrivacyAnswer}</span>
            </div>
          </div>
          <ul>
            <li><a href="/${a.slug}/privacy/">Privacy policy<span class="sr-only"> for ${a.name}</span></a></li>
            <li><a href="/${a.slug}/support/">Support<span class="sr-only"> for ${a.name}</span></a></li>
          </ul>
        </li>`)}
      </ul>`;
}

const story = (s, i) => html`
<section class="story${i % 2 ? ' alt' : ''}" id="${s.id}" aria-labelledby="h-${s.id}">
  <div class="wrap story-grid">
    <div class="story-text">
      <p class="station"><span class="num">${String(i + 1).padStart(2, '0')}</span> ${s.badge}</p>
      <h2 id="h-${s.id}">${s.heading}</h2>
      <p class="line">${s.line}</p>
    </div>
    <figure class="scene">
      ${s.svg()}
    </figure>
  </div>
</section>`;

/** @returns {string} */
export function renderHome({ site, apps }) {
  const listed = apps.filter((a) => a.listed);
  // The checkbox is a direct child of <main> and a sibling before every .story, so
  // `#motion-pause:checked ~ .story *` pauses the scenes even where :has() is missing.
  const main = html`
<div class="hero-band">
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="eyebrow"><i></i><i></i><i></i>Independent studio, Vietnam</p>
      <div class="head hero">
        <h1>${heroTitle(site.siteName)}</h1>
        <p class="lede">A bright little industrial park where games, apps and websites are built with care, one station at a time.</p>
        <div class="hero-actions">
          <a class="btn" href="#apps">See our apps <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </div>
    <div class="stage">
      <p class="bubble" aria-hidden="true">Hi! I’m Rivet.</p>
      ${mascot()}
    </div>
  </div>
</div>
<input class="pause-input" type="checkbox" id="motion-pause">
<div class="wrap motion-wrap">
  <div class="motion-bar">
    <p class="scroll-hint">Scroll to tour the park <span aria-hidden="true">↓</span></p>
    <label class="pause-label" for="motion-pause"><span class="sw" aria-hidden="true"></span>Pause animation</label>
  </div>
</div>
${SCENES.map(story)}
<section class="apps" id="apps" aria-labelledby="h-apps">
  <div class="wrap">
    <h2 id="h-apps">Apps</h2>
    ${appsList(listed)}
  </div>
</section>`;
  return layout({
    site, main, title: '', footerCurrent: 'home', mainClass: 'home',
    description: `${site.siteName}: privacy policies and support for our apps.`,
  });
}
