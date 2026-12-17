// / — the studio's public face: hero with Rivet, a short tour of the industrial park,
// the apps and games (outside products from products/, then listed apps with their legal
// links, AC20, AC12), three promises and one contact card. No about, blog or news section.
// Order inside <main>: hero (h1 + mascot), running band, story stations, Apps, promises, contact, skyline.
import { html } from '../html.mjs';
import { layout } from '../layout.mjs';
import { mailto } from '../parts.mjs';
import { mascot } from '../art/mascot.mjs';
import { SCENES } from '../art/scenes.mjs';
import { skyline } from '../art/skyline.mjs';
import { PRODUCT_ART, VALUE_ICONS, appIcon, plainArt, postRivet } from '../art/products.mjs';

/** "LLVault Studio" → "LLVault <span class="mark-word">Studio</span>"; one word stays plain. */
function heroTitle(name) {
  const cut = name.lastIndexOf(' ');
  if (cut <= 0) return html`${name}`;
  return html`${name.slice(0, cut + 1)}<span class="mark-word">${name.slice(cut + 1)}</span>`;
}

const tags = (items) => (items.length === 0 ? '' : html`<ul class="tags">${items.map((t) => html`<li>${t}</li>`)}</ul>`);

/** A product that lives on its own website: drawing, pitch and outside links. */
const productCard = (p) => html`
        <li class="feature" itemscope itemtype="${p.kind === 'Game' ? 'https://schema.org/VideoGame' : 'https://schema.org/SoftwareApplication'}">
          <meta itemprop="name" content="${p.name}">
          <meta itemprop="alternativeHeadline" content="${p.tagline}">
          <meta itemprop="description" content="${p.description}">
          <meta itemprop="applicationCategory" content="${p.kind}">
          <meta itemprop="operatingSystem" content="${p.platforms.join(', ')}">
          <meta itemprop="url" content="${p.links[0].url}">${p.links.slice(1).filter((l) => !l.local).map((l) => html`
          <meta itemprop="sameAs" content="${l.url}">`)}
          <div class="feature-art">${(PRODUCT_ART[p.art] ?? plainArt)()}</div>
          <div class="feature-body">
            <p class="kind">${p.kind} · ${p.platforms.join(', ')}</p>
            <h3>${p.name}</h3>
            <p class="pitch">${p.tagline}</p>
            <p class="desc">${p.description}</p>
            ${tags(p.highlights)}
            <ul class="links">${p.links.map((l, i) => html`
              <li>${l.local
    ? html`<a class="pill${i === 0 ? ' solid' : ''}" href="${l.url}">${l.label}<span class="sr-only"> for ${p.name}</span></a>`
    : html`<a class="pill${i === 0 ? ' solid' : ''}" href="${l.url}" target="_blank" rel="noopener">${l.label}<span class="sr-only"> for ${p.name} (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>`}</li>`)}
            </ul>
          </div>
        </li>`;

const appCard = (a) => html`
        <li class="card">
          <div class="card-top">
            ${appIcon()}
            <div>
              <h3>${a.name}</h3>
              <span class="chip">App Store privacy label: ${a.appPrivacyAnswer}</span>
            </div>
          </div>
          <ul>
            <li><a href="/${a.slug}/privacy/">Privacy policy<span class="sr-only"> for ${a.name}</span></a></li>
            <li><a href="/${a.slug}/support/">Support<span class="sr-only"> for ${a.name}</span></a></li>
          </ul>
        </li>`;

function appsList(apps, products) {
  if (apps.length === 0 && products.length === 0) {
    return html`<p>No apps are listed yet.</p>
      <p><a href="/privacy/">Read the site privacy policy</a></p>`;
  }
  return html`<p class="intro">Everything the park has shipped, each with its own privacy policy.</p>${products.length === 0 ? '' : html`
      <ul class="features">${products.map(productCard)}
      </ul>`}${apps.length === 0 ? '' : html`
      <ul class="cards">${apps.map(appCard)}
      </ul>`}`;
}

const story = (s, i) => html`
<section class="story${i % 2 ? ' alt' : ''}" id="${s.id}" aria-labelledby="h-${s.id}">
  <div class="wrap story-grid">
    <div class="story-text">
      <p class="station"><span class="num">${String(i + 1).padStart(2, '0')}</span> ${s.badge}</p>
      <h2 id="h-${s.id}">${s.heading}</h2>
      <p class="line">${s.line}</p>
      ${tags(s.points)}
    </div>
    <figure class="scene">
      ${s.svg()}
    </figure>
  </div>
</section>`;

/**
 * The running band under the hero. The track holds two identical lists and slides by half
 * its width, so the loop has no seam; the second list is hidden from assistive technology.
 */
function ticker(site, duplicate) {
  const words = ['Games', 'Apps', 'Websites', 'Made with care', 'No trackers', `Built in ${site.country}`];
  return html`<ul${duplicate ? html` aria-hidden="true"` : ''}>${[...words, ...words].map((w) => html`<li>${w}</li>`)}</ul>`;
}

/** The three promises; every sentence is backed by this site or by site.json. */
const values = (site) => [
  ['lock', 'Private by default', 'Every product has a plain-language privacy policy that matches its store label. This website sets no cookies and runs no trackers.'],
  ['bolt', 'Light and fast', 'These pages are plain HTML and CSS with no scripts, so they open quickly on any phone and on any connection.'],
  ['reply', 'A person replies', `Write to ${site.supportEmail} and a person answers within ${site.responseTime}.`],
];

/**
 * Common questions, answered from site.json and the shown products: visible text first
 * (for people and answer engines), marked up as a schema.org FAQPage.
 */
function faq(site, shown) {
  const latest = shown.length === 0 ? '' : ` Our latest release is ${shown[0].name}: ${shown[0].tagline.charAt(0).toLowerCase()}${shown[0].tagline.slice(1)}.`;
  return [
    [`What does ${site.siteName} make?`, `Games, apps and websites, from idea to release.${latest}`],
    [`Where is ${site.siteName} based?`, `In ${site.country}. ${site.siteName} is a small independent studio.`],
    ['Do your apps and games collect personal data?', 'Each product has its own plain-language privacy policy that matches its store privacy label, linked from this page. This website sets no cookies and runs no analytics or trackers.'],
    ['How do I get help or ask for my data to be deleted?', `Email ${site.supportEmail}. A person replies within ${site.responseTime}, and a request to delete your data is confirmed within ${site.deletionAckTime}.`],
  ];
}

/** @returns {string} */
export function renderHome({ site, apps, products = [] }) {
  // Apps with a card are among the products; the rest get the plain card.
  const listed = apps.filter((a) => a.listed && !a.card);
  const shown = products.filter((p) => p.listed);
  const main = html`
<div class="hero-band" itemscope itemtype="https://schema.org/Organization">
  <meta itemprop="url" content="${site.baseUrl}/">
  <meta itemprop="name" content="${site.siteName}">
  <meta itemprop="email" content="${site.supportEmail}">
  <meta itemprop="description" content="${site.siteName} is an independent studio in ${site.country} that makes games, apps and websites.">
  <meta itemprop="foundingLocation" content="${site.country}">${(site.social ?? []).map((s) => html`
  <meta itemprop="sameAs" content="${s.url}">`)}
  <div class="wrap hero-grid">
    <div class="hero-text">
      <p class="eyebrow"><i></i><i></i><i></i>Independent studio, ${site.country}</p>
      <div class="head hero">
        <h1>${heroTitle(site.siteName)}</h1>
        <p class="lede">A bright little industrial park where games, apps and websites are built with care, one station at a time.</p>
        <div class="hero-actions">
          <a class="btn" href="#apps">See our apps <span aria-hidden="true">↓</span></a>
          <a class="btn ghost" href="#contact">Contact us</a>
        </div>${shown.length === 0 ? '' : html`
        <a class="latest" href="#apps">
          <span class="latest-tag">Latest release</span>
          <span class="latest-name">${shown[0].name}<span class="latest-line"> · ${shown[0].tagline}</span></span>
          <span class="latest-go" aria-hidden="true">→</span>
        </a>`}
      </div>
    </div>
    <div class="stage">
      <p class="bubble" aria-hidden="true">Hi! I’m Rivet.</p>
      ${mascot()}
    </div>
  </div>
</div>
<div class="marquee">
  <div class="marquee-track">
    ${ticker(site, false)}
    ${ticker(site, true)}
  </div>
</div>
${SCENES.map(story)}
<section class="apps" id="apps" aria-labelledby="h-apps">
  <div class="wrap">
    <p class="eyebrow"><i></i><i></i><i></i>Made in the park</p>
    <h2 id="h-apps">Apps and games</h2>
    ${appsList(listed, shown)}
  </div>
</section>
<section class="values" id="promises" aria-labelledby="h-promises">
  <div class="wrap">
    <p class="eyebrow"><i></i><i></i><i></i>House rules</p>
    <h2 id="h-promises">Three promises</h2>
    <ul class="value-grid">${values(site).map(([icon, title, text], i) => html`
      <li class="value">
        <div class="value-top">${VALUE_ICONS[icon]()}<span class="value-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></div>
        <h3>${title}</h3>
        <p>${text}</p>
      </li>`)}
    </ul>
  </div>
</section>
<section class="faq" id="questions" aria-labelledby="h-questions" itemscope itemtype="https://schema.org/FAQPage">
  <div class="wrap">
    <p class="eyebrow"><i></i><i></i><i></i>Good to know</p>
    <h2 id="h-questions">Common questions</h2>
    <div class="faq-grid">${faq(site, shown).map(([q, a]) => html`
      <div class="qa" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <h3 itemprop="name">${q}</h3>
        <div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer"><p itemprop="text">${a}</p></div>
      </div>`)}
    </div>
  </div>
</section>
<section class="contact" id="contact" aria-labelledby="h-contact">
  <div class="wrap">
    <div class="contact-card">
      <div>
        <h2 id="h-contact">Questions? Write to us.</h2>
        <p>One address for support, data requests and saying hello. We reply within ${site.responseTime}.</p>
        <p class="contact-actions"><a class="btn" href="${mailto(site.supportEmail)}">Email ${site.supportEmail}</a></p>
      </div>
      <div class="contact-art">${postRivet()}</div>
    </div>
  </div>
</section>
<div class="skyline">${skyline()}</div>`;
  return layout({
    site, main, title: '', footerCurrent: 'home', mainClass: 'home', path: '/',
    description: `${site.siteName} is an independent studio in ${site.country} that makes games, apps and websites. Find our products, their privacy policies and support.`,
  });
}
