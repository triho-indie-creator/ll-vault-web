# Concept: Milestone m1: Site tĩnh với trang privacy và support cố định cho Sticker Post

> **Superseded (2026-12-09).** This Vault Night look is no longer current. The owner chose **Sunny Works** on the board of workflow wf_01m9b21xha1mx4ghb8t0eytqec: see `2026-12-09-redesign-sunny-works-concept.md` and its `.html`. The paused **Vault Night Foundry** direction is superseded as well and is not reused. Kept for history only: do not build to this look.

**Direction A — Vault Night**, chosen by the owner (the recommendation), 2026-12-08, workflow wf_01m9a5b6bgxwbpehsqeh340r8h.

Navy background, near-white text and gold accents follow the 'Digital Treasure Vault' concept and the plan's tokens. 'The short version' note and the Data Not Collected chip put the answer in the first screen. On desktop, a CSS-only sticky 'On this page' rail helps reviewers jump to sections. It favours brand consistency and quick scanning. It gives up some long-form reading comfort compared with dark text on paper; print switches to black on white.

Build to this look: its layout, hierarchy, density, colours and type, with the project's tokens and kit. Do not re-derive it; a change of look is a new board. The page is the `.html` file of the same name next to this one.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sticker Post Privacy Policy · LLVault Studio</title>
<meta name="description" content="How Sticker Post handles your data: it does not collect any. Progress stays on your device.">
<style>
:root{
  --bg:#0B1530;--surface:#14224A;--text:#F3F1EA;--muted:#B8C0D6;
  --accent:#F2C14E;--on-accent:#0B1530;--border:#5A6A9A;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;--s8:64px;
  --r1:6px;--r2:12px;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);
  font:400 1.0625rem/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  overflow-wrap:break-word}
a{color:var(--accent);text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px}
a:hover{text-decoration-thickness:2px}
a:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:2px}
.skip{position:absolute;left:var(--s4);top:-100px;background:var(--accent);color:var(--on-accent);
  padding:var(--s3) var(--s4);border-radius:var(--r1);font-weight:600;text-decoration:none}
.skip:focus{top:var(--s3)}

/* Site header */
.site{border-bottom:1px solid var(--border)}
.site-inner{max-width:72rem;margin:0 auto;padding:var(--s3) var(--s5);display:flex;flex-wrap:wrap;
  align-items:center;justify-content:space-between;gap:var(--s2) var(--s5)}
.brand{display:inline-flex;align-items:center;gap:var(--s3);min-height:44px;color:var(--text);
  text-decoration:none;font-weight:700;letter-spacing:.01em}
.mark{width:28px;height:24px;border:2px solid var(--accent);border-radius:5px 5px 3px 3px;position:relative;
  box-shadow:0 0 18px rgba(242,193,78,.35)}
.mark::before{content:"";position:absolute;left:-2px;right:-2px;top:6px;border-top:2px solid var(--accent)}
.mark::after{content:"";position:absolute;left:50%;top:9px;width:6px;height:6px;margin-left:-3px;
  background:var(--accent);border-radius:50%}
.appnav{display:flex;align-items:center;gap:var(--s1);font-size:.9375rem}
.appnav .label{color:var(--muted);margin-right:var(--s2)}
.appnav a{display:inline-flex;align-items:center;min-height:44px;padding:0 var(--s3);border-radius:var(--r1);
  color:var(--text);text-decoration:none}
.appnav a:hover{background:var(--surface)}
.appnav a[aria-current="page"]{color:var(--accent);box-shadow:inset 0 -2px 0 var(--accent);border-radius:0}

/* Page grid */
.page{max-width:72rem;margin:0 auto;padding:var(--s6) var(--s5) var(--s8);
  display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "toc" "body";gap:var(--s5)}
.head{grid-area:head}
.toc{grid-area:toc}
.body{grid-area:body;max-width:42rem}
.eyebrow{margin:0 0 var(--s2);font-size:.8125rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
h1{margin:0;font-size:1.75rem;line-height:1.15;font-weight:700;letter-spacing:-.01em;text-wrap:balance}
.updated{margin:var(--s3) 0 0;color:var(--muted);font-size:.9375rem}
.updated time{color:var(--text);font-weight:600}

.summary{margin-top:var(--s5);background:var(--surface);border:1px solid var(--border);
  border-left:4px solid var(--accent);border-radius:var(--r2);padding:var(--s4) var(--s5)}
.summary h2{margin:0 0 var(--s2);font-size:1rem;letter-spacing:.02em}
.summary p{margin:0}
.chip{display:inline-block;margin-top:var(--s3);padding:var(--s1) var(--s3);border:1px solid var(--accent);
  border-radius:999px;font-size:.8125rem;font-weight:600;color:var(--accent)}

.toc nav{border:1px solid var(--border);border-radius:var(--r2);padding:var(--s4) var(--s5)}
.toc h2{margin:0 0 var(--s2);font-size:.8125rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.toc ol{margin:0;padding:0;list-style:none;counter-reset:t}
.toc li{counter-increment:t}
.toc a{display:flex;gap:var(--s3);align-items:center;min-height:44px;color:var(--text);text-decoration:none;
  border-bottom:1px solid rgba(90,106,154,.45)}
.toc li:last-child a{border-bottom:0}
.toc a::before{content:counter(t);min-width:1.5em;color:var(--accent);font-variant-numeric:tabular-nums;font-weight:600}
.toc a:hover{color:var(--accent)}

section{scroll-margin-top:var(--s5);padding-top:var(--s6)}
section+section{border-top:1px solid rgba(90,106,154,.45);margin-top:var(--s6)}
h2{margin:0 0 var(--s3);font-size:1.25rem;line-height:1.3;font-weight:600}
p{margin:0 0 var(--s4)}
ul{margin:0 0 var(--s4);padding-left:1.25em}
li{margin-bottom:var(--s2)}
.muted{color:var(--muted)}
.facts{margin:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s1) var(--s5)}
.facts dt{color:var(--muted);font-size:.9375rem}
.facts dd{margin:0 0 var(--s3);font-weight:600}
.deadlines{list-style:none;padding:0;margin:0 0 var(--s4);border:1px solid var(--border);border-radius:var(--r2)}
.deadlines li{display:flex;justify-content:space-between;gap:var(--s4);margin:0;padding:var(--s3) var(--s4);
  border-bottom:1px solid rgba(90,106,154,.45)}
.deadlines li:last-child{border-bottom:0}
.deadlines strong{color:var(--accent);white-space:nowrap;font-variant-numeric:tabular-nums}
.cta{display:inline-flex;align-items:center;min-height:44px;padding:0 var(--s5);border-radius:var(--r1);
  background:var(--accent);color:var(--on-accent);font-weight:700;text-decoration:none}
.cta:hover{text-decoration:underline}

.foot{border-top:1px solid var(--border)}
.foot-inner{max-width:72rem;margin:0 auto;padding:var(--s5);display:flex;flex-wrap:wrap;gap:var(--s2) var(--s5);
  align-items:center;justify-content:space-between;font-size:.9375rem;color:var(--muted)}
.foot ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:0 var(--s4)}
.foot li{margin:0}
.foot a{display:inline-flex;align-items:center;min-height:44px}
.foot p{margin:0}

@media (min-width:40rem){
  h1{font-size:2.25rem}
  .facts{grid-template-columns:11rem minmax(0,1fr)}
  .facts dd{margin:0}
  .facts dt,.facts dd{padding:var(--s2) 0;border-bottom:1px solid rgba(90,106,154,.45)}
}
@media (min-width:64rem){
  .page{grid-template-columns:15rem minmax(0,42rem);grid-template-areas:". head" "toc body";
    column-gap:var(--s8);justify-content:center}
  .toc nav{position:sticky;top:var(--s5);border:0;padding:0}
  section:first-child{padding-top:var(--s2)}
}
@media (prefers-reduced-motion:no-preference){
  html{scroll-behavior:smooth}
  .appnav a,.toc a{transition:color .15s ease-out,background-color .15s ease-out}
}
@media print{
  body{background:#FFFFFF;color:#000000;font-size:11pt}
  .skip,.appnav,.toc,.foot ul,.mark{display:none}
  .site,.foot,section+section{border-color:#000000}
  a,.updated time,.chip,.deadlines strong{color:#000000}
  .summary,.deadlines,.chip{background:none;border-color:#000000;box-shadow:none}
  .cta{background:none;color:#000000;padding:0}
  .body a[href^="/"]::after{content:" (llvault.com" attr(href) ")"}
  .muted,.updated,.eyebrow,.facts dt{color:#000000}
}
</style>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>

<header class="site">
  <div class="site-inner">
    <a class="brand" href="/"><span class="mark" aria-hidden="true"></span>LLVault Studio</a>
    <nav class="appnav" aria-label="Sticker Post">
      <span class="label">Sticker Post</span>
      <a href="/stickerpost/privacy/" aria-current="page">Privacy</a>
      <a href="/stickerpost/support/">Support</a>
    </nav>
  </div>
</header>

<main id="content" class="page">
  <div class="head">
    <p class="eyebrow">Sticker Post</p>
    <h1>Sticker Post Privacy Policy</h1>
    <p class="updated">Last updated <time datetime="2026-12-08">December 8, 2026</time></p>
    <div class="summary" role="note" aria-labelledby="short">
      <h2 id="short">The short version</h2>
      <p>Sticker Post does not collect any data. Nothing you do in the app is sent to us or to anyone else, your progress stays on your device, and deleting the app deletes it.</p>
      <span class="chip">App Store privacy label: Data Not Collected</span>
    </div>
  </div>

  <aside class="toc">
    <nav aria-labelledby="toc-title">
      <h2 id="toc-title">On this page</h2>
      <ol>
        <li><a href="#data-collected">Data collected</a></li>
        <li><a href="#third-parties">Third parties</a></li>
        <li><a href="#retention">Retention and deletion</a></li>
        <li><a href="#your-choices">Withdraw consent or request deletion</a></li>
        <li><a href="#children">Children</a></li>
        <li><a href="#responsible-party">Who is responsible</a></li>
        <li><a href="#changes">Changes to this policy</a></li>
      </ol>
    </nav>
  </aside>

  <div class="body">
    <section id="data-collected" aria-labelledby="h-data">
      <h2 id="h-data">Data collected</h2>
      <p>Sticker Post does not collect any data. The app has no account, no sign-in, no analytics, no advertising and no crash reporting that identifies you.</p>
      <p>When Apple says an app &ldquo;collects&rdquo; data, it means the data leaves your device and is kept by the developer or a partner. Sticker Post sends nothing off your device, which is why its App Store privacy label reads <strong>Data Not Collected</strong>.</p>
    </section>

    <section id="third-parties" aria-labelledby="h-third">
      <h2 id="h-third">Third parties</h2>
      <p>Sticker Post works with one outside service:</p>
      <ul>
        <li><strong>Apple StoreKit</strong> handles the in-app purchase. It is a one-time, non-consumable purchase. Apple processes the payment and keeps the purchase record with your Apple Account under Apple&rsquo;s own privacy policy. We never see your name, card or Apple Account details.</li>
      </ul>
      <p>There are no advertising, analytics or tracking services in the app.</p>
    </section>

    <section id="retention" aria-labelledby="h-retention">
      <h2 id="h-retention">Retention and deletion</h2>
      <p>Your progress is stored on your device only. We cannot see it, copy it or restore it for you.</p>
      <p>Deleting Sticker Post from your device deletes all of its data. Your purchase stays with your Apple Account, so you can restore it if you install the app again.</p>
    </section>

    <section id="your-choices" aria-labelledby="h-choices">
      <h2 id="h-choices">Withdraw consent or request deletion</h2>
      <p>Because Sticker Post keeps everything on your device, you are always in control: deleting the app removes your data straight away. If you still want to ask us to delete data or to withdraw consent, email us and we will answer within these times:</p>
      <ul class="deadlines">
        <li><span>We confirm we received your request</span><strong>2 business days</strong></li>
        <li><span>Deletion is completed</span><strong>20 days</strong></li>
        <li><span>Withdrawal of consent is completed</span><strong>15 days</strong></li>
      </ul>
      <p><a class="cta" href="mailto:support@llvault.com?subject=Sticker%20Post%20data%20request">Email support@llvault.com</a></p>
      <p>More help is on the <a href="/stickerpost/support/">Sticker Post support page</a>.</p>
    </section>

    <section id="children" aria-labelledby="h-children">
      <h2 id="h-children">Children</h2>
      <p>Sticker Post does not collect data from anyone, including children under 13. The app has no chat, no public profiles, no named leaderboards and no links out of the app other than to this policy.</p>
      <p>A parent or guardian with a question can write to <a href="mailto:support@llvault.com">support@llvault.com</a>.</p>
    </section>

    <section id="responsible-party" aria-labelledby="h-responsible">
      <h2 id="h-responsible">Who is responsible</h2>
      <p>Sticker Post is made and sold on the App Store by:</p>
      <dl class="facts">
        <dt>Seller</dt><dd>Example Seller, an individual developer</dd>
        <dt>Country</dt><dd>Vietnam</dd>
        <dt>Contact</dt><dd><a href="mailto:support@llvault.com">support@llvault.com</a></dd>
        <dt>Reply time</dt><dd>Within 2 business days</dd>
      </dl>
    </section>

    <section id="changes" aria-labelledby="h-changes">
      <h2 id="h-changes">Changes to this policy</h2>
      <p>If Sticker Post ever starts to collect data, we will update this page and its App Store privacy label before that version is released, and change the &ldquo;Last updated&rdquo; date at the top.</p>
      <p class="muted">This policy covers the Sticker Post app. The website llvault.com has its own <a href="/privacy/">site privacy policy</a>.</p>
    </section>
  </div>
</main>

<footer class="foot">
  <div class="foot-inner">
    <p>LLVault Studio · Games. Apps. Web.</p>
    <ul>
      <li><a href="/">All apps</a></li>
      <li><a href="/privacy/">Site privacy</a></li>
      <li><a href="mailto:support@llvault.com">support@llvault.com</a></li>
    </ul>
  </div>
</footer>
</body>
</html>

```
