# Concept: Làm lại giao diện LLVaultWeb (llvault.com), dùng các skill ui-ux-pro-max và design-taste-frontend. Tham khảo phong cách của https://rocketgamestudio.com/en (ảnh chụp kèm theo), kết hợp với mong muốn c

**Direction A — Sunny Works**, chosen by the owner (the recommendation), 2026-12-09, workflow wf_01m9b21xha1mx4ghb8t0eytqec.

White page with sunny yellow, coral, mint and sky accents, ink outlines and offset shadows. Very bold 900-weight headings, with a yellow marker under 'Studio'. Rivet waves next to the hero, and four alternating station bands show detailed animated scenes. It favours brand delight and long-form readability on white. It gives up some page lightness, since the scenes are richer.

Build to this look: its layout, hierarchy, density, colours and type, with the project's tokens and kit. Do not re-derive it; a change of look is a new board. The page is the `.html` file of the same name next to this one.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LLVault Studio</title>
<meta name="description" content="LLVault Studio: privacy policies and support for our apps.">
<style>
:root{
  --bg:#FFFFFF;--surface:#F5F7FB;--surface-warm:#FFF6DE;
  --text:#0E1630;--muted:#4A5470;--accent:#1F4FE0;--on-accent:#FFFFFF;
  --border:#7A8499;--divider:#E3E7EF;
  --sun:#FFC83D;--coral:#FF5A4E;--mint:#16C2A3;--sky:#59B7FF;--sky-soft:#E6F3FF;
  --steel:#C9D2E3;--ground:#EEF1F6;--shadow:#DCE2EC;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;--s8:64px;--s9:96px;
  --r1:10px;--r2:16px;--r3:28px;
  --font:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:400 1.0625rem/1.6 var(--font);overflow-wrap:break-word}
a{color:var(--accent);text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1.5px}
a:hover{text-decoration-thickness:2.5px}
a:focus-visible,.pause-input:focus-visible+.pause-label{outline:3px solid var(--accent);outline-offset:3px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.skip{position:absolute;left:var(--s4);top:-100px;z-index:9;background:var(--accent);color:var(--on-accent);
  padding:var(--s3) var(--s4);border-radius:var(--r1);font-weight:700;text-decoration:none}
.skip:focus{top:var(--s3)}

/* Header */
.site{border-bottom:1px solid var(--divider);background:var(--bg)}
.site-inner{max-width:72rem;margin:0 auto;padding:var(--s2) var(--s5);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--s2) var(--s5)}
.brand{display:inline-flex;align-items:center;gap:var(--s3);min-height:48px;color:var(--text);text-decoration:none;font-weight:900;letter-spacing:-.02em;font-size:1.125rem}
.brand svg{width:34px;height:34px}
.tagbar{margin:0;font-size:.875rem;font-weight:700;color:var(--muted);letter-spacing:.02em}

/* SVG paint classes: colour tokens only */
.o{stroke:var(--text);stroke-width:4;stroke-linejoin:round;stroke-linecap:round}
.o3{stroke:var(--text);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.ln{fill:none;stroke:var(--text);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.ln3{fill:none;stroke:var(--text);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ln-w{stroke:var(--bg)}
.limb{fill:none;stroke:var(--text);stroke-width:16;stroke-linecap:round}
.limb-in{fill:none;stroke:var(--steel);stroke-width:9;stroke-linecap:round}
.f-ink{fill:var(--text)}.f-sun{fill:var(--sun)}.f-coral{fill:var(--coral)}.f-mint{fill:var(--mint)}
.f-sky{fill:var(--sky)}.f-skysoft{fill:var(--sky-soft)}.f-white{fill:var(--bg)}.f-steel{fill:var(--steel)}
.f-ground{fill:var(--ground)}.f-shadow{fill:var(--shadow)}.f-warm{fill:var(--surface-warm)}.f-accent{fill:var(--accent)}
.cheek{opacity:.55}.beam{opacity:.55}
.t-label{font:800 15px var(--font);fill:var(--text);letter-spacing:.06em}
.t-big{font-size:22px}.t-sm{font-size:11px}

main{display:block}
.wrap{max-width:72rem;margin:0 auto;padding:0 var(--s5)}

/* Hero */
.hero{padding:var(--s7) 0 var(--s6)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s6);align-items:center}
.eyebrow{margin:0 0 var(--s4);display:inline-flex;align-items:center;gap:var(--s2);font-size:.8125rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.eyebrow i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--coral)}
.eyebrow i+i{background:var(--sun)}.eyebrow i+i+i{background:var(--mint)}
h1{margin:0;font-size:clamp(2.75rem,10vw,6rem);line-height:1;font-weight:900;letter-spacing:-.045em;text-wrap:balance}
h1 .mark-word{background:linear-gradient(transparent 62%,var(--sun) 62%,var(--sun) 92%,transparent 92%);padding:0 .04em}
.lede{margin:var(--s5) 0 0;max-width:30rem;font-size:1.25rem;line-height:1.5;color:var(--muted)}
.hero-actions{margin-top:var(--s6);display:flex;flex-wrap:wrap;gap:var(--s3)}
.btn{display:inline-flex;align-items:center;gap:var(--s2);min-height:52px;padding:0 var(--s5);border-radius:999px;
  background:var(--text);color:var(--bg);font-weight:800;text-decoration:none;border:2px solid var(--text)}
.btn:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.stage{position:relative;justify-self:center;width:min(100%,26rem)}
.stage svg{display:block;width:100%;height:auto}
.bubble{position:absolute;left:0;top:6%;margin:0;padding:var(--s2) var(--s4);background:var(--bg);border:2px solid var(--text);
  border-radius:var(--r2) var(--r2) var(--r2) 4px;font-weight:800;font-size:.9375rem;box-shadow:4px 4px 0 var(--text)}

/* Pause control: native checkbox + visible label, no JavaScript */
.motion-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--s3);
  padding:var(--s3) 0;border-top:1px solid var(--divider);border-bottom:1px solid var(--divider)}
.pause-input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.pause-label{display:inline-flex;align-items:center;gap:var(--s3);min-height:44px;padding:0 var(--s4) 0 var(--s2);border-radius:999px;
  border:2px solid var(--border);font-weight:700;font-size:.9375rem;cursor:pointer;background:var(--bg)}
.pause-label .sw{position:relative;width:40px;height:24px;border-radius:999px;background:var(--steel);border:2px solid var(--text)}
.pause-label .sw::after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--text)}
.pause-input:checked+.pause-label{border-color:var(--text);background:var(--surface-warm)}
.pause-input:checked+.pause-label .sw{background:var(--sun)}
.pause-input:checked+.pause-label .sw::after{transform:translateX(16px)}
.scroll-hint{margin:0;font-size:.9375rem;color:var(--muted);font-weight:600}

/* Story */
.story{padding:var(--s8) 0;border-bottom:1px solid var(--divider)}
.story.alt{background:var(--surface)}
.story-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s5);align-items:center}
.station{margin:0 0 var(--s3);display:inline-flex;align-items:center;gap:var(--s2);font-size:.8125rem;font-weight:800;letter-spacing:.12em;
  text-transform:uppercase;color:var(--muted)}
.station b{display:inline-grid;place-items:center;min-width:2.25rem;height:2.25rem;padding:0 var(--s2);border-radius:999px;background:var(--sun);
  color:var(--text);font-variant-numeric:tabular-nums;letter-spacing:0}
.story h2{margin:0;font-size:clamp(2rem,5.5vw,3.25rem);line-height:1.02;font-weight:900;letter-spacing:-.035em;text-wrap:balance}
.story .line{margin:var(--s4) 0 0;font-size:1.1875rem;line-height:1.55;color:var(--muted);max-width:28rem}
.scene{margin:0;border:2px solid var(--text);border-radius:var(--r3);overflow:hidden;background:var(--sky-soft);box-shadow:6px 6px 0 var(--text)}
.scene svg{display:block;width:100%;height:auto}

/* Apps */
.apps{padding:var(--s8) 0 var(--s9)}
.apps h2{margin:0;font-size:clamp(2.25rem,6vw,3.5rem);line-height:1;font-weight:900;letter-spacing:-.04em}
.apps .intro{margin:var(--s3) 0 var(--s6);color:var(--muted)}
.cards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s4)}
.card{border:2px solid var(--text);border-radius:var(--r2);padding:var(--s5);background:var(--bg);display:grid;gap:var(--s4)}
.card-top{display:flex;align-items:center;gap:var(--s4)}
.card-top svg{width:56px;height:56px;flex:none}
.card h3{margin:0;font-size:1.5rem;font-weight:900;letter-spacing:-.02em;line-height:1.15}
.chip{display:inline-block;margin-top:var(--s1);padding:2px var(--s3);border-radius:999px;background:var(--surface-warm);border:1px solid var(--border);
  font-size:.8125rem;font-weight:700;color:var(--text)}
.card ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--s2)}
.card li a{display:inline-flex;align-items:center;min-height:44px;padding:0 var(--s4);border-radius:999px;border:2px solid var(--accent);
  font-weight:700;text-decoration:none}
.card li a:hover{background:var(--accent);color:var(--on-accent)}

/* Footer */
.foot{border-top:1px solid var(--divider);background:var(--surface)}
.foot-inner{max-width:72rem;margin:0 auto;padding:var(--s5);display:flex;flex-wrap:wrap;gap:var(--s2) var(--s5);align-items:center;justify-content:space-between;
  font-size:.9375rem;color:var(--muted)}
.foot p{margin:0;font-weight:700;color:var(--text)}
.foot ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:0 var(--s4)}
.foot a{display:inline-flex;align-items:center;min-height:44px}

/* SVG pivots */
.wave,.jib,.spin,.wheel,.gear,.blink,.tick{transform-box:fill-box}
.wave{transform-origin:0% 100%}
.jib{transform-origin:55% 0%}
.spin,.wheel,.gear,.blink,.tick{transform-origin:50% 50%}

@media (min-width:40rem){
  .cards{grid-template-columns:repeat(auto-fill,minmax(20rem,1fr))}
  .story .line{font-size:1.25rem}
}
@media (min-width:64rem){
  .hero{padding:var(--s9) 0 var(--s8)}
  .hero-grid{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:var(--s7)}
  .stage{width:100%}
  .story{padding:var(--s9) 0}
  .story-grid{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:var(--s8)}
  .story.alt .story-text{order:2}
}

@media (prefers-reduced-motion:no-preference){
  html{scroll-behavior:smooth}
  a,.btn,.pause-label,.pause-label .sw::after{transition:color .15s ease-out,background-color .15s ease-out,transform .25s cubic-bezier(.2,.8,.2,1)}
  @keyframes wave{0%,60%,100%{transform:rotate(0)}70%{transform:rotate(-14deg)}80%{transform:rotate(8deg)}90%{transform:rotate(-10deg)}}
  @keyframes blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
  @keyframes glow{0%,100%{opacity:1}50%{opacity:.35}}
  @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes drift{0%{transform:translateX(-40px)}100%{transform:translateX(40px)}}
  @keyframes swing{0%{transform:rotate(-2deg)}100%{transform:rotate(2deg)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes belt{0%{transform:translateX(-140px);opacity:0}8%{opacity:1}88%{opacity:1}100%{transform:translateX(640px);opacity:0}}
  @keyframes press{0%,40%,100%{transform:translateY(0)}55%,65%{transform:translateY(22px)}}
  @keyframes puff{0%{transform:translateY(0) scale(.6);opacity:0}20%{opacity:.9}100%{transform:translateY(-70px) scale(1.5);opacity:0}}
  @keyframes scan{0%{transform:translateY(0)}100%{transform:translateY(118px)}}
  @keyframes tick{0%,30%{opacity:0;transform:scale(.6)}40%,90%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
  @keyframes fly{0%{transform:translate(0,0);opacity:0}10%{opacity:1}80%{opacity:1}100%{transform:translate(220px,-150px);opacity:0}}
  @keyframes idle{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
  .wave{animation:wave 3.2s ease-in-out infinite}
  .blink{animation:blink 4.5s ease-in-out infinite}
  .lamp{animation:glow 2.4s ease-in-out infinite}
  .lamp.d2{animation-delay:-.8s}.lamp.d3{animation-delay:-1.6s}
  .bob{animation:bob 3.2s ease-in-out infinite}
  .bob.d2{animation-delay:-1.6s}
  .drift{animation:drift 14s ease-in-out infinite alternate}
  .drift.d2{animation-duration:18s;animation-delay:-6s}
  .jib{animation:swing 6s ease-in-out infinite alternate}
  .win{animation:glow 3.6s ease-in-out infinite}
  .win.d2{animation-delay:-1.2s}.win.d3{animation-delay:-2.4s}
  .spin,.wheel{animation:spin 4s linear infinite}
  .gear{animation:spin 12s linear infinite}
  .item{animation:belt 9s linear infinite}
  .item.d2{animation-delay:-3s}.item.d3{animation-delay:-6s}
  .press{animation:press 3s ease-in-out infinite}
  .puff{animation:puff 6s ease-out infinite}
  .puff.d2{animation-delay:-2s}.puff.d3{animation-delay:-4s}
  .scan{animation:scan 3s ease-in-out infinite alternate}
  .tick{animation:tick 6s ease-in-out infinite}
  .tick.d2{animation-delay:-2s}.tick.d3{animation-delay:-4s}
  .fly{animation:fly 8s ease-in infinite}
  .fly.d2{animation-delay:-4s}
  .idle{animation:idle 2.2s ease-in-out infinite}
  main:has(#motion-pause:checked) *,#motion-pause:checked~.story *{animation-play-state:paused}
}
@media print{
  body{background:#FFFFFF;color:#000000;font-size:11pt}
  .skip,.motion-bar,.stage,.scene,.brand svg,.card-top svg{display:none}
  .story,.story.alt,.foot{background:none;border-color:#000000}
  a,.lede,.story .line{color:#000000}
}
</style>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>

<header class="site">
  <div class="site-inner">
    <a class="brand" href="/">
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <rect class="f-white o3" x="8" y="16" width="32" height="26" rx="11"/>
        <circle class="f-ink" cx="19" cy="29" r="3"/><circle class="f-ink" cx="29" cy="29" r="3"/>
        <path class="f-sun o3" d="M9 20 C9 6 39 6 39 20 Z"/>
        <rect class="f-sun o3" x="5" y="18" width="38" height="5" rx="2.5"/>
      </svg>
      LLVault Studio
    </a>
    <p class="tagbar">Games · Apps · Web</p>
  </div>
</header>

<main id="content">
  <div class="hero">
    <div class="wrap hero-grid">
      <div class="hero-text">
        <p class="eyebrow"><i></i><i></i><i></i>Independent studio, Vietnam</p>
        <h1>LLVault <span class="mark-word">Studio</span></h1>
        <p class="lede">A bright little industrial park where games, apps and websites are built with care, one station at a time.</p>
        <div class="hero-actions">
          <a class="btn" href="#apps">See our apps <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div class="stage">
        <p class="bubble" aria-hidden="true">Hi! I'm Rivet.</p>
        <svg viewBox="0 0 320 340" role="img" aria-labelledby="rivet-t">
          <title id="rivet-t">Rivet, the LLVault Studio robot, waving hello in a yellow hard hat</title>
          <circle class="f-warm" cx="170" cy="170" r="150"/>
          <g class="f-steel">
            <rect x="40" y="190" width="38" height="96" rx="4"/>
            <rect x="248" y="170" width="44" height="116" rx="4"/>
            <rect x="262" y="128" width="12" height="44"/>
          </g>
          <g transform="translate(268 120)">
            <circle class="f-white o3 puff" r="10"/>
            <circle class="f-white o3 puff d2" cx="4" r="10"/>
            <circle class="f-white o3 puff d3" cx="-3" r="10"/>
          </g>
          <g transform="translate(58 92)"><g class="gear">
            <path class="f-sky o3" d="M0-22h6l2 8 7 3 7-4 4 4-4 7 3 7 8 2v6l-8 2-3 7 4 7-4 4-7-4-7 3-2 8h-6l-2-8-7-3-7 4-4-4 4-7-3-7-8-2v-6l8-2 3-7-4-7 4-4 7 4 7-3z"/>
            <circle class="f-white o3" cx="3" cy="3" r="7"/>
          </g></g>
          <ellipse class="f-shadow" cx="170" cy="318" rx="96" ry="10"/>
          <g class="idle">
            <rect class="f-ink" x="96" y="268" width="148" height="46" rx="23"/>
            <g class="wheel"><circle class="f-steel" cx="120" cy="291" r="13"/><rect class="f-ink" x="118" y="280" width="4" height="22" rx="2"/></g>
            <g class="wheel"><circle class="f-steel" cx="170" cy="291" r="13"/><rect class="f-ink" x="168" y="280" width="4" height="22" rx="2"/></g>
            <g class="wheel"><circle class="f-steel" cx="220" cy="291" r="13"/><rect class="f-ink" x="218" y="280" width="4" height="22" rx="2"/></g>
            <path class="limb" d="M110 196 C86 206 78 228 84 252"/>
            <path class="limb-in" d="M110 196 C86 206 78 228 84 252"/>
            <path class="f-steel o3" d="M77 246 h14 v30 a7 7 0 0 1 -14 0z"/>
            <path class="f-steel o3" d="M73 274 a11 11 0 1 0 22 0 h-5 v6 h-12 v-6z"/>
            <rect class="f-mint o" x="104" y="180" width="132" height="96" rx="24"/>
            <rect class="f-white o3" x="132" y="198" width="76" height="46" rx="12"/>
            <circle class="f-coral lamp" cx="152" cy="221" r="7"/>
            <circle class="f-sun lamp d2" cx="170" cy="221" r="7"/>
            <circle class="f-sky lamp d3" cx="188" cy="221" r="7"/>
            <rect class="f-ink" x="140" y="254" width="60" height="6" rx="3"/>
            <g class="wave">
              <path class="limb" d="M232 198 C258 188 268 162 262 136"/>
              <path class="limb-in" d="M232 198 C258 188 268 162 262 136"/>
              <circle class="f-white o" cx="262" cy="124" r="16"/>
            </g>
            <rect class="f-steel o3" x="154" y="164" width="32" height="20" rx="5"/>
            <rect class="f-white o" x="98" y="82" width="144" height="92" rx="38"/>
            <g class="blink"><circle class="f-ink" cx="146" cy="126" r="10"/><circle class="f-ink" cx="194" cy="126" r="10"/></g>
            <circle class="f-white" cx="149" cy="122" r="3"/><circle class="f-white" cx="197" cy="122" r="3"/>
            <ellipse class="f-coral cheek" cx="126" cy="146" rx="10" ry="6"/>
            <ellipse class="f-coral cheek" cx="214" cy="146" rx="10" ry="6"/>
            <path class="ln" d="M156 148 q14 12 28 0"/>
            <path class="f-sun o" d="M104 98 C104 40 236 40 236 98 Z"/>
            <rect class="f-sun o" x="86" y="92" width="168" height="16" rx="8"/>
            <path class="ln" d="M150 52 v40 M190 52 v40"/>
            <circle class="f-white o3" cx="170" cy="72" r="10"/>
            <circle class="f-sun lamp" cx="170" cy="72" r="5"/>
          </g>
        </svg>
      </div>
    </div>
  </div>

  <div class="wrap">
    <div class="motion-bar">
      <p class="scroll-hint">Scroll to tour the park <span aria-hidden="true">↓</span></p>
      <span>
        <input class="pause-input" type="checkbox" id="motion-pause">
        <label class="pause-label" for="motion-pause"><span class="sw" aria-hidden="true"></span>Pause animation</label>
      </span>
    </div>
  </div>

  <section class="story" id="drawing-office" aria-labelledby="h-s1">
    <div class="wrap story-grid">
      <div class="story-text">
        <p class="station"><b>01</b> Station one</p>
        <h2 id="h-s1">The drawing office</h2>
        <p class="line">Every game, app and website starts here as one clear idea, sketched again and again until it feels simple.</p>
      </div>
      <figure class="scene">
        <svg viewBox="0 0 640 420" role="img" aria-labelledby="s1-t">
          <title id="s1-t">A sawtooth-roofed design hall with glowing windows while a tower crane lifts a blueprint of a phone app</title>
          <rect class="f-skysoft" width="640" height="420"/>
          <circle class="f-sun" cx="560" cy="70" r="34"/>
          <g class="drift"><path class="f-white o3" d="M70 92 a18 18 0 0 1 30 -14 a24 24 0 0 1 44 8 a16 16 0 0 1 4 32 h-74 a14 14 0 0 1 -4 -26z"/></g>
          <g class="drift d2"><path class="f-white o3" d="M300 52 a14 14 0 0 1 24 -10 a18 18 0 0 1 34 6 a12 12 0 0 1 2 24 h-56 a10 10 0 0 1 -4 -20z"/></g>
          <rect class="f-ground" y="340" width="640" height="80"/>
          <path class="ln3" d="M0 340 H640"/>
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
          <rect class="f-ink" x="456" y="336" width="64" height="8" rx="2"/>
        </svg>
      </figure>
    </div>
  </section>

  <section class="story alt" id="assembly-line" aria-labelledby="h-s2">
    <div class="wrap story-grid">
      <div class="story-text">
        <p class="station"><b>02</b> Station two</p>
        <h2 id="h-s2">The assembly line</h2>
        <p class="line">Code moves down the line in small, careful pieces. Each piece is checked before the next one is added.</p>
      </div>
      <figure class="scene">
        <svg viewBox="0 0 640 420" role="img" aria-labelledby="s2-t">
          <title id="s2-t">A conveyor belt carrying a web page, a phone app and a game controller under a stamping robot arm, with soft smoke from a chimney</title>
          <rect class="f-skysoft" width="640" height="420"/>
          <rect class="f-ground" y="340" width="640" height="80"/>
          <path class="ln3" d="M0 340 H640"/>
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
          <g class="spin"><circle class="f-steel" cx="40" cy="281" r="8"/><rect class="f-ink" x="38" y="274" width="4" height="14"/></g>
          <g class="spin"><circle class="f-steel" cx="160" cy="281" r="8"/><rect class="f-ink" x="158" y="274" width="4" height="14"/></g>
          <g class="spin"><circle class="f-steel" cx="280" cy="281" r="8"/><rect class="f-ink" x="278" y="274" width="4" height="14"/></g>
          <g class="spin"><circle class="f-steel" cx="400" cy="281" r="8"/><rect class="f-ink" x="398" y="274" width="4" height="14"/></g>
          <g class="spin"><circle class="f-steel" cx="520" cy="281" r="8"/><rect class="f-ink" x="518" y="274" width="4" height="14"/></g>
          <g class="spin"><circle class="f-steel" cx="600" cy="281" r="8"/><rect class="f-ink" x="598" y="274" width="4" height="14"/></g>
          <path class="ln" d="M60 294 V340 M580 294 V340 M320 294 V340"/>
        </svg>
      </figure>
    </div>
  </section>

  <section class="story" id="quality-control" aria-labelledby="h-s3">
    <div class="wrap story-grid">
      <div class="story-text">
        <p class="station"><b>03</b> Station three</p>
        <h2 id="h-s3">Quality control</h2>
        <p class="line">Every build is tested on real phones, tablets and screens. Nothing leaves the park until it works.</p>
      </div>
      <figure class="scene">
        <svg viewBox="0 0 640 420" role="img" aria-labelledby="s3-t">
          <title id="s3-t">A scanner arch sweeps a phone, a tablet and a laptop on a test bench while a small drone hovers and green check marks light up</title>
          <rect class="f-skysoft" width="640" height="420"/>
          <rect class="f-ground" y="340" width="640" height="80"/>
          <path class="ln3" d="M0 340 H640"/>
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
          <g class="tick"><circle class="f-mint o3" cx="175" cy="164" r="16"/><path class="ln3 ln-w" d="M167 164 l6 6 l11 -12"/></g>
          <g class="tick d2"><circle class="f-mint o3" cx="295" cy="154" r="16"/><path class="ln3 ln-w" d="M287 154 l6 6 l11 -12"/></g>
          <g class="tick d3"><circle class="f-mint o3" cx="444" cy="174" r="16"/><path class="ln3 ln-w" d="M436 174 l6 6 l11 -12"/></g>
          <g class="bob">
            <path class="ln3" d="M520 44 h60 M550 44 v12"/>
            <ellipse class="f-steel o3" cx="514" cy="40" rx="20" ry="5"/>
            <ellipse class="f-steel o3" cx="586" cy="40" rx="20" ry="5"/>
            <rect class="f-sun o3" x="530" y="54" width="40" height="22" rx="10"/>
            <circle class="f-ink" cx="550" cy="65" r="5"/>
          </g>
        </svg>
      </figure>
    </div>
  </section>

  <section class="story alt" id="shipping-dock" aria-labelledby="h-s4">
    <div class="wrap story-grid">
      <div class="story-text">
        <p class="station"><b>04</b> Station four</p>
        <h2 id="h-s4">Shipping dock</h2>
        <p class="line">Finished work ships to the App Store and the web, ready for the people who play and use it.</p>
      </div>
      <figure class="scene">
        <svg viewBox="0 0 640 420" role="img" aria-labelledby="s4-t">
          <title id="s4-t">Delivery drones carry boxes marked web, app and game away from a warehouse dock where a small truck waits</title>
          <rect class="f-skysoft" width="640" height="420"/>
          <circle class="f-sun" cx="90" cy="80" r="30"/>
          <rect class="f-ground" y="340" width="640" height="80"/>
          <path class="ln3" d="M0 340 H640"/>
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
          <g class="fly">
            <path class="ln3" d="M300 150 h50 M325 150 v10"/>
            <ellipse class="f-steel o3" cx="298" cy="147" rx="14" ry="4"/><ellipse class="f-steel o3" cx="352" cy="147" rx="14" ry="4"/>
            <rect class="f-sun o3" x="305" y="160" width="40" height="34" rx="4"/>
            <text class="t-label t-sm" x="325" y="182" text-anchor="middle">WEB</text>
          </g>
          <g class="fly d2">
            <path class="ln3" d="M380 190 h50 M405 190 v10"/>
            <ellipse class="f-steel o3" cx="378" cy="187" rx="14" ry="4"/><ellipse class="f-steel o3" cx="432" cy="187" rx="14" ry="4"/>
            <rect class="f-mint o3" x="385" y="200" width="40" height="34" rx="4"/>
            <text class="t-label t-sm" x="405" y="222" text-anchor="middle">APP</text>
          </g>
          <g class="bob d2">
            <path class="ln3" d="M520 92 h50 M545 92 v10"/>
            <ellipse class="f-steel o3" cx="518" cy="89" rx="14" ry="4"/><ellipse class="f-steel o3" cx="572" cy="89" rx="14" ry="4"/>
            <rect class="f-coral o3" x="525" y="102" width="40" height="34" rx="4"/>
            <text class="t-label t-sm" x="545" y="124" text-anchor="middle">GAME</text>
          </g>
          <circle class="f-mint o3" cx="600" cy="300" r="24"/><rect class="f-ink" x="597" y="322" width="6" height="18"/>
        </svg>
      </figure>
    </div>
  </section>

  <section class="apps" id="apps" aria-labelledby="h-apps">
    <div class="wrap">
      <h2 id="h-apps">Apps</h2>
      <p class="intro">Released apps, each with its privacy policy and support page.</p>
      <ul class="cards">
        <li class="card">
          <div class="card-top">
            <svg viewBox="0 0 56 56" aria-hidden="true" focusable="false">
              <rect class="f-sun o3" x="4" y="10" width="48" height="40" rx="8"/>
              <path class="ln3" d="M4 22 H52 M28 10 V22"/>
            </svg>
            <div>
              <h3>Sticker Post</h3>
              <span class="chip">App Store privacy label: Data Not Collected</span>
            </div>
          </div>
          <ul>
            <li><a href="/stickerpost/privacy/">Privacy policy<span class="sr-only"> for Sticker Post</span></a></li>
            <li><a href="/stickerpost/support/">Support<span class="sr-only"> for Sticker Post</span></a></li>
          </ul>
        </li>
      </ul>
    </div>
  </section>
</main>

<footer class="foot">
  <div class="foot-inner">
    <p>LLVault Studio · Games. Apps. Web.</p>
    <ul>
      <li><a href="/" aria-current="page">All apps</a></li>
      <li><a href="/privacy/">Site privacy</a></li>
      <li><a href="mailto:support@llvault.com">support@llvault.com</a></li>
    </ul>
  </div>
</footer>
</body>
</html>

```
