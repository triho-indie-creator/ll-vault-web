// "Sunny Works" tokens and the single inline stylesheet (docs/STYLE_GUIDE.md).
// Board: direction A "Sunny Works", chosen by the owner on 2026-12-09.
// This is the only file allowed to hold colour values. SVG art takes its colours
// from the paint classes below (.f-*, .o, .ln…), never from attributes.

export const STYLES = `
:root{
  --bg:#FFFFFF;--surface:#F5F7FB;--surface-warm:#FFF6DE;
  --text:#0E1630;--muted:#4A5470;--accent:#1F4FE0;--on-accent:#FFFFFF;
  --border:#7A8499;--divider:#E3E7EF;
  --sun:#FFC83D;--coral:#FF5A4E;--mint:#16C2A3;--sky:#59B7FF;--sky-soft:#E6F3FF;
  --steel:#C9D2E3;--ground:#EEF1F6;--shadow:#DCE2EC;
  --print-bg:#FFFFFF;--print-text:#000000;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;--s8:64px;--s9:96px;
  --r1:10px;--r2:16px;--r3:28px;
  --font:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  --display:900;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:400 1.0625rem/1.6 var(--font);
  overflow-wrap:break-word;display:flex;flex-direction:column;min-height:100vh}
a{color:var(--accent);text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1.5px}
a:hover{text-decoration-thickness:2.5px}
::selection{background:var(--sun);color:var(--text)}
a:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:2px}
.skip{position:absolute;left:var(--s4);top:-100px;z-index:9;background:var(--accent);color:var(--on-accent);
  padding:var(--s3) var(--s4);border-radius:var(--r1);font-weight:700;text-decoration:none}
.skip:focus{top:var(--s3)}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.site{border-bottom:1px solid var(--divider);background:var(--bg)}
.site-inner{max-width:72rem;margin:0 auto;padding:var(--s2) var(--s5);display:flex;flex-wrap:wrap;
  align-items:center;justify-content:space-between;gap:var(--s2) var(--s5)}
.brand{display:inline-flex;align-items:center;gap:var(--s3);min-height:48px;color:var(--text);
  text-decoration:none;font-weight:var(--display);letter-spacing:-.02em;font-size:1.125rem}
.brand svg{width:34px;height:34px}
.mark{width:28px;height:24px;background:var(--sun);border:3px solid var(--text);border-radius:12px 12px 4px 4px;position:relative}
.mark::before{content:"";position:absolute;left:-6px;right:-6px;bottom:-3px;border-top:3px solid var(--text)}
.mark::after{content:"";position:absolute;left:50%;top:2px;width:6px;height:6px;margin-left:-3px;
  background:var(--bg);border:2px solid var(--text);border-radius:50%}
.tagbar{margin:0;font-size:.875rem;font-weight:700;color:var(--muted);letter-spacing:.02em}
.appnav{display:flex;align-items:center;gap:var(--s1);font-size:.9375rem}
.appnav .label{color:var(--muted);margin-right:var(--s2);font-weight:700}
.appnav a{display:inline-flex;align-items:center;min-height:44px;padding:0 var(--s3);border-radius:var(--r1);
  color:var(--text);text-decoration:none;font-weight:700}
.appnav a:hover{background:var(--surface)}
.appnav a[aria-current="page"]{color:var(--text);box-shadow:inset 0 -3px 0 var(--sun);border-radius:0}

/* Sticker Post drawing (art/stickerpost.mjs): the game's own colours, scoped to .sp; .p-* fills, .s-* strokes */
.sp{--sp-line:#3B4460;--sp-white:#FFFFFF;--sp-shade:#E3EAF5;--sp-wing:#C5D1E4;--sp-cap:#2F5DB5;--sp-capdark:#20418A;--sp-gold:#F8D34E;--sp-golddark:#C99A1E;--sp-beak:#F5A33B;--sp-beakdark:#C97A1E;--sp-blush:#FFB3B3;--sp-feet:#F08A4B;--sp-heart:#F0624D;--sp-satchel:#B5713B;--sp-satcheldark:#7C4A22;--sp-strap:#8A5529;--sp-rb1:#F0624D;--sp-rb2:#F7A441;--sp-rb3:#F8D34E;--sp-rb4:#7CCB73;--sp-rb5:#57A5E6;--sp-rb6:#9B7EDE;--sp-cloud:#F6F8FC;--sp-spring:#E9553F;--sp-springdark:#B53A29;--sp-springlight:#F68372;--sp-coil:#D5DAE4;--sp-coildark:#8E95A6;--sp-stamppaper:#FFF6E5;--sp-stampfill:#F08B7B;--sp-stampedge:#C94F42;--sp-paper:#FFF8EA;--sp-shadow:rgba(70,45,20,.22)}
.p-line{fill:var(--sp-line)}.p-white{fill:var(--sp-white)}.p-shade{fill:var(--sp-shade)}.p-wing{fill:var(--sp-wing)}.p-cap{fill:var(--sp-cap)}.p-capdark{fill:var(--sp-capdark)}.p-gold{fill:var(--sp-gold)}.p-golddark{fill:var(--sp-golddark)}.p-beak{fill:var(--sp-beak)}.p-beakdark{fill:var(--sp-beakdark)}.p-blush{fill:var(--sp-blush)}.p-feet{fill:var(--sp-feet)}.p-heart{fill:var(--sp-heart)}.p-satchel{fill:var(--sp-satchel)}.p-satcheldark{fill:var(--sp-satcheldark)}.p-strap{fill:var(--sp-strap)}.p-rb1{fill:var(--sp-rb1)}.p-rb2{fill:var(--sp-rb2)}.p-rb3{fill:var(--sp-rb3)}.p-rb4{fill:var(--sp-rb4)}.p-rb5{fill:var(--sp-rb5)}.p-rb6{fill:var(--sp-rb6)}.p-cloud{fill:var(--sp-cloud)}.p-spring{fill:var(--sp-spring)}.p-springdark{fill:var(--sp-springdark)}.p-springlight{fill:var(--sp-springlight)}.p-coil{fill:var(--sp-coil)}.p-coildark{fill:var(--sp-coildark)}.p-stamppaper{fill:var(--sp-stamppaper)}.p-stampfill{fill:var(--sp-stampfill)}.p-stampedge{fill:var(--sp-stampedge)}.p-paper{fill:var(--sp-paper)}.p-shadow{fill:var(--sp-shadow)}
.s-line{stroke:var(--sp-line)}.s-white{stroke:var(--sp-white)}.s-shade{stroke:var(--sp-shade)}.s-wing{stroke:var(--sp-wing)}.s-cap{stroke:var(--sp-cap)}.s-capdark{stroke:var(--sp-capdark)}.s-gold{stroke:var(--sp-gold)}.s-golddark{stroke:var(--sp-golddark)}.s-beak{stroke:var(--sp-beak)}.s-beakdark{stroke:var(--sp-beakdark)}.s-blush{stroke:var(--sp-blush)}.s-feet{stroke:var(--sp-feet)}.s-heart{stroke:var(--sp-heart)}.s-satchel{stroke:var(--sp-satchel)}.s-satcheldark{stroke:var(--sp-satcheldark)}.s-strap{stroke:var(--sp-strap)}.s-rb1{stroke:var(--sp-rb1)}.s-rb2{stroke:var(--sp-rb2)}.s-rb3{stroke:var(--sp-rb3)}.s-rb4{stroke:var(--sp-rb4)}.s-rb5{stroke:var(--sp-rb5)}.s-rb6{stroke:var(--sp-rb6)}.s-cloud{stroke:var(--sp-cloud)}.s-spring{stroke:var(--sp-spring)}.s-springdark{stroke:var(--sp-springdark)}.s-springlight{stroke:var(--sp-springlight)}.s-coil{stroke:var(--sp-coil)}.s-coildark{stroke:var(--sp-coildark)}.s-stamppaper{stroke:var(--sp-stamppaper)}.s-stampfill{stroke:var(--sp-stampfill)}.s-stampedge{stroke:var(--sp-stampedge)}.s-paper{stroke:var(--sp-paper)}.s-shadow{stroke:var(--sp-shadow)}
[class^="s-"],[class*=" s-"]{fill:none;stroke-linecap:round;stroke-linejoin:round}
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
.cheek{opacity:.55}.beam{opacity:.55}.far{opacity:.3}.hl{opacity:.6}.shade{opacity:.1}
.t-label{font:800 15px var(--font);fill:var(--text);letter-spacing:.06em}
.t-big{font-size:22px}.t-sm{font-size:11px}.t-w{fill:var(--bg)}

/* Page grid (legal pages, 404) */
.page{max-width:72rem;margin:0 auto;padding:var(--s6) var(--s5) var(--s8);
  display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "toc" "body";gap:var(--s5);
  width:100%;flex:1 0 auto;align-content:start}
.page.single{grid-template-areas:"head" "body"}
.head{grid-area:head}
.head-art{grid-area:art;display:none}
.head-art svg{display:block;width:100%;height:auto}
.toc{grid-area:toc}
.body{grid-area:body;max-width:42rem}
.wrap{max-width:72rem;margin:0 auto;padding:0 var(--s5)}
.eyebrow{margin:0 0 var(--s3);display:inline-flex;align-items:center;gap:var(--s2);font-size:.8125rem;font-weight:800;
  letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.eyebrow i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--coral)}
.eyebrow i+i{background:var(--sun)}.eyebrow i+i+i{background:var(--mint)}
h1{margin:0;font-family:var(--font);font-size:clamp(2.25rem,6vw,3rem);line-height:1.05;font-weight:var(--display);
  letter-spacing:-.035em;text-wrap:balance}
.hero h1{font-size:clamp(2.75rem,10vw,6rem);line-height:1;letter-spacing:-.045em}
h1 .mark-word{background:linear-gradient(transparent 62%,var(--sun) 62%,var(--sun) 92%,transparent 92%);padding:0 .04em}
.tagline{margin:var(--s4) 0 0;font-size:1.25rem;line-height:1.5;color:var(--muted);max-width:30rem}
.lede{margin:var(--s5) 0 0;max-width:30rem;font-size:1.25rem;line-height:1.5;color:var(--muted)}
.updated{margin:var(--s3) 0 0;color:var(--muted);font-size:.9375rem}
.updated time{color:var(--text);font-weight:700}
.summary{margin-top:var(--s5);background:var(--surface-warm);border:1px solid var(--border);
  border-left:4px solid var(--sun);border-radius:var(--r2);padding:var(--s4) var(--s5)}
.summary,.deadlines{box-shadow:4px 4px 0 var(--sun)}
.summary h2{margin:0 0 var(--s2);font-size:1rem;font-weight:800;letter-spacing:.02em}
.summary p{margin:0}
.chip{display:inline-block;margin-top:var(--s3);padding:2px var(--s3);border:1px solid var(--border);
  border-radius:999px;background:var(--bg);font-size:.8125rem;font-weight:700;color:var(--text)}
.toc nav{border:1px solid var(--border);border-radius:var(--r2);padding:var(--s4) var(--s5)}
.toc h2{margin:0 0 var(--s2);font-size:.8125rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.toc ol{margin:0;padding:0;list-style:none;counter-reset:t}
.toc li{counter-increment:t;margin:0}
.toc a{display:flex;gap:var(--s3);align-items:center;min-height:44px;color:var(--text);text-decoration:none;
  font-weight:600;border-bottom:1px solid var(--divider)}
.toc li:last-child a{border-bottom:0}
.toc a::before{content:counter(t);display:inline-grid;place-items:center;min-width:1.75rem;height:1.75rem;border-radius:999px;
  background:var(--sun);color:var(--text);font-size:.8125rem;font-variant-numeric:tabular-nums;font-weight:800}
.toc a:hover{color:var(--accent)}
.body section{scroll-margin-top:var(--s5);margin-top:var(--s6)}
.body section:not(:last-child){padding-bottom:var(--s4);border-bottom:1px solid var(--divider)}
.page .head h1{padding-bottom:var(--s4);background:linear-gradient(var(--sun),var(--sun)) left bottom/4.5rem 6px no-repeat}
.body section>h2{display:flex;align-items:baseline;gap:var(--s3)}
.body section>h2::before{content:"";flex:none;width:.6em;height:.6em;border-radius:3px;background:var(--sun);border:2px solid var(--text)}
h2{margin:0 0 var(--s3);font-size:1.5rem;line-height:1.25;font-weight:800;letter-spacing:-.02em}
h3{margin:0 0 var(--s2);font-size:1.125rem;font-weight:800}
p{margin:0 0 var(--s4)}
ul{margin:0 0 var(--s4);padding-left:1.25em}
li{margin-bottom:var(--s2)}
.muted{color:var(--muted)}
.facts{margin:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s1) var(--s5)}
.facts dt{color:var(--muted);font-size:.9375rem}
.facts dd{margin:0 0 var(--s3);font-weight:700}
.deadlines{list-style:none;padding:0;margin:0 0 var(--s4);border:1px solid var(--border);border-radius:var(--r2)}
.deadlines li{display:flex;justify-content:space-between;gap:var(--s4);margin:0;padding:var(--s3) var(--s4);
  border-bottom:1px solid var(--divider)}
.deadlines li:last-child{border-bottom:0}
.deadlines strong{color:var(--text);font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.datatable{width:100%;border-collapse:collapse;margin:0 0 var(--s4);font-size:.9375rem}
.datatable caption{text-align:left;font-weight:700;padding-bottom:var(--s2)}
.datatable th,.datatable td{text-align:left;padding:var(--s2);border-bottom:1px solid var(--divider);vertical-align:top}
.datatable th{color:var(--muted);font-weight:700}
.cta{display:inline-flex;align-items:center;min-height:48px;padding:var(--s2) var(--s5);border-radius:999px;
  background:var(--text);color:var(--bg);border:2px solid var(--text);font-weight:800;text-decoration:none}
.cta:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.btn{display:inline-flex;align-items:center;gap:var(--s2);min-height:52px;padding:0 var(--s5);border-radius:999px;
  background:var(--text);color:var(--bg);font-weight:800;text-decoration:none;border:2px solid var(--text)}
.btn:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.btn.ghost{background:var(--bg);color:var(--text)}
.btn.ghost:hover{background:var(--surface-warm);border-color:var(--text);color:var(--text)}
/* 404: puzzled Rivet above the heading; the way home is the ink pill */
.lost-art{width:min(100%,19rem);margin:0 0 var(--s4)}
.lost .head{position:relative;isolation:isolate}
.lost .head::after{content:"404";position:absolute;z-index:-1;right:0;top:-.08em;font-weight:var(--display);font-size:clamp(6rem,24vw,12rem);
  line-height:1;letter-spacing:-.06em;color:transparent;-webkit-text-stroke:2px var(--divider);pointer-events:none}
.lost-art svg{display:block;width:100%;height:auto}
.lost .cta{min-height:52px;background:var(--text);color:var(--bg);border:2px solid var(--text)}
.lost .cta:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent);text-decoration:none}

/* Home: hero, mascot stage, pause control, story stations, apps */
.home{width:100%;flex:1 0 auto}
.hero-band{position:relative;isolation:isolate;padding:var(--s7) 0 var(--s6)}
.hero-band::before{content:"";position:absolute;inset:0;z-index:-1;
  background:radial-gradient(var(--steel) 1.5px,transparent 1.6px) 0 0/26px 26px;
  -webkit-mask-image:radial-gradient(ellipse 60% 75% at 78% 45%,var(--text),transparent);
  mask-image:radial-gradient(ellipse 60% 75% at 78% 45%,var(--text),transparent)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s6);align-items:center}
.hero-actions{margin-top:var(--s6);display:flex;flex-wrap:wrap;gap:var(--s3)}
.latest{margin-top:var(--s6);display:inline-flex;align-items:center;gap:var(--s3);max-width:100%;min-height:48px;padding:var(--s1) var(--s4) var(--s1) var(--s1);
  border:2px solid var(--text);border-radius:999px;background:var(--bg);color:var(--text);text-decoration:none;font-size:.9375rem;
  box-shadow:3px 3px 0 var(--text)}
.latest-tag{flex:none;padding:var(--s1) var(--s3);border-radius:999px;background:var(--sun);font-weight:800;font-size:.8125rem;letter-spacing:.04em;
  text-transform:uppercase;line-height:1.9}
.latest-name{font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.latest-line{font-weight:400;color:var(--muted)}
.latest-go{flex:none;font-weight:800}
.latest:hover{background:var(--surface-warm)}
.contact .btn{text-align:center;padding-inline:var(--s4)}
@media (max-width:520px){.latest-line{display:none}}
.stage{position:relative;justify-self:center;width:min(100%,26rem)}
.stage svg{display:block;width:100%;height:auto}
.bubble{position:absolute;z-index:1;left:0;top:1%;margin:0;padding:var(--s2) var(--s4);background:var(--bg);border:2px solid var(--text);
  border-radius:var(--r2) var(--r2) var(--r2) 4px;font-weight:800;font-size:.9375rem;box-shadow:4px 4px 0 var(--text)}
.marquee{overflow:hidden;background:var(--text);color:var(--bg);padding:var(--s3) 0}
.marquee-track{display:flex;width:max-content}
.marquee ul{list-style:none;margin:0;padding:0;display:flex;flex:none}
.marquee li{margin:0;padding-right:var(--s5);display:flex;align-items:center;gap:var(--s5);white-space:nowrap;
  font-weight:var(--display);font-size:clamp(1.0625rem,2.4vw,1.5rem);letter-spacing:.01em;text-transform:uppercase}
.marquee li::after{content:"✦";color:var(--sun)}
.story{padding:var(--s8) 0;border-bottom:1px solid var(--divider)}
.story.alt{background:var(--surface)}
.story-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s5);align-items:center}
.station{margin:0 0 var(--s3);display:inline-flex;align-items:center;gap:var(--s2);font-size:.8125rem;font-weight:800;letter-spacing:.12em;
  text-transform:uppercase;color:var(--muted)}
.station .num{display:inline-grid;place-items:center;min-width:2.25rem;height:2.25rem;padding:0 var(--s2);border-radius:999px;background:var(--sun);
  color:var(--text);font-variant-numeric:tabular-nums;letter-spacing:0}
.story h2{margin:0;font-size:clamp(2rem,5.5vw,3.25rem);line-height:1.02;font-weight:var(--display);letter-spacing:-.035em;text-wrap:balance}
.story .line{margin:var(--s4) 0 0;font-size:1.1875rem;line-height:1.55;color:var(--muted);max-width:28rem}
.scene{margin:0;border:2px solid var(--text);border-radius:var(--r3);overflow:hidden;background:var(--sky-soft);box-shadow:6px 6px 0 var(--text)}
.scene svg{display:block;width:100%;height:auto}
/* The SVG <title> is for assistive technology; no pointer events, so no browser tooltip. */
main svg{pointer-events:none}
.scene{transform:rotate(-.8deg)}
.story.alt .scene{transform:rotate(.8deg)}
.home{counter-reset:station}
.story{counter-increment:station;overflow:hidden}
.story-text{position:relative;isolation:isolate;--num:clamp(6rem,17vw,13rem);padding-top:calc(var(--num)*.74)}
.story-text::before{content:counter(station,decimal-leading-zero);position:absolute;z-index:-1;left:-.05em;top:0;
  font-weight:var(--display);font-size:var(--num);line-height:1;letter-spacing:-.06em;
  color:transparent;-webkit-text-stroke:2px var(--divider);pointer-events:none}
.story.alt .story-text::before{-webkit-text-stroke-color:var(--steel)}
.skyline{border-bottom:2px solid var(--text);background:var(--bg)}
.skyline svg{display:block;width:100%;height:clamp(7.5rem,17vw,15rem)}
html:has(main.home) .site{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.home section[id]{scroll-margin-top:var(--s8)}
.tags{list-style:none;margin:var(--s4) 0 0;padding:0;display:flex;flex-wrap:wrap;gap:var(--s2)}
.tags li{margin:0;padding:2px var(--s3);border-radius:999px;border:1px solid var(--border);background:var(--bg);
  font-size:.8125rem;font-weight:700;color:var(--text)}
.apps{padding:var(--s8) 0}
.apps h2,.values h2,.faq h2,.contact h2{margin:0;font-size:clamp(2.25rem,6vw,3.5rem);line-height:1;font-weight:var(--display);letter-spacing:-.04em;text-wrap:balance}
.apps .intro{margin:var(--s3) 0 var(--s6);color:var(--muted);font-size:1.1875rem}
.features{list-style:none;margin:0 0 var(--s6);padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s5)}
.feature{margin:0;border:2px solid var(--text);border-radius:var(--r3);overflow:hidden;background:var(--bg);
  box-shadow:6px 6px 0 var(--text);display:grid;grid-template-columns:minmax(0,1fr)}
.feature-art{background:var(--text);display:grid;place-items:center;padding:var(--s4)}
.feature-art svg{display:block;width:100%;max-width:24rem;height:auto}
.feature-body{padding:var(--s5);display:grid;gap:var(--s3);align-content:center}
.kind{margin:0;font-size:.8125rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
.feature h3{margin:0;font-size:clamp(2rem,5vw,2.75rem);font-weight:var(--display);letter-spacing:-.035em;line-height:1}
.pitch{margin:0;font-size:1.25rem;line-height:1.35;font-weight:800;letter-spacing:-.01em}
.desc{margin:0;color:var(--muted);max-width:34rem}
.feature .tags{margin:0}
.feature .tags li{background:var(--surface-warm)}
.links{list-style:none;margin:var(--s2) 0 0;padding:0;display:flex;flex-wrap:wrap;gap:var(--s2)}
.links li{margin:0}
.pill{display:inline-flex;align-items:center;gap:var(--s2);min-height:44px;padding:0 var(--s4);border-radius:999px;
  border:2px solid var(--accent);font-weight:700;text-decoration:none}
.pill:hover{background:var(--accent);color:var(--on-accent)}
.pill.solid{background:var(--text);border-color:var(--text);color:var(--bg)}
.pill.solid:hover{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.cards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s4)}
.card{border:2px solid var(--text);border-radius:var(--r2);padding:var(--s5);background:var(--bg);display:grid;gap:var(--s4);margin:0;
  box-shadow:4px 4px 0 var(--text)}
.card-top{display:flex;align-items:center;gap:var(--s4)}
.card-top svg{width:56px;height:56px;flex:none}
.card h3{margin:0;font-size:1.5rem;font-weight:var(--display);letter-spacing:-.02em;line-height:1.15}
.card ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:var(--s2)}
.card li{margin:0}
.card li a{display:inline-flex;align-items:center;min-height:44px;padding:0 var(--s4);border-radius:999px;border:2px solid var(--accent);
  font-weight:700;text-decoration:none}
.card li a:hover{background:var(--accent);color:var(--on-accent)}

.faq{padding:var(--s8) 0}
.faq-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s4);margin-top:var(--s5)}
.qa{padding:var(--s5);border:2px solid var(--text);border-radius:var(--r2);background:var(--bg)}
.qa h3{display:flex;gap:var(--s3);align-items:baseline;margin:0 0 var(--s2);font-size:1.125rem;line-height:1.35}
.qa h3::before{content:"Q";flex:none;display:inline-grid;place-items:center;width:1.75rem;height:1.75rem;border-radius:999px;
  background:var(--sun);font-size:.875rem;font-weight:var(--display)}
.qa p{margin:0;color:var(--muted)}
.qa-list{display:grid;gap:var(--s3);margin-top:var(--s4)}
.qa-list .qa{padding:var(--s4)}
.values{padding:var(--s8) 0;background:var(--surface);border-top:1px solid var(--divider);border-bottom:1px solid var(--divider)}
.value-grid{list-style:none;margin:var(--s6) 0 0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s4)}
.value{margin:0;padding:var(--s5);background:var(--bg);border:2px solid var(--text);border-radius:var(--r2)}
.value:nth-child(3n+1){box-shadow:5px 5px 0 var(--mint)}
.value:nth-child(3n+2){box-shadow:5px 5px 0 var(--sun)}
.value:nth-child(3n){box-shadow:5px 5px 0 var(--sky)}
.value-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:var(--s4)}
.value svg{display:block;width:52px;height:52px}
.value-num{font-weight:var(--display);font-size:2.5rem;line-height:1;letter-spacing:-.04em;color:transparent;-webkit-text-stroke:1.5px var(--steel)}
.value h3{margin:0 0 var(--s2);font-size:1.3125rem;font-weight:var(--display);letter-spacing:-.02em;line-height:1.15}
.value p{margin:0;color:var(--muted)}
.contact{padding:var(--s8) 0}
.contact-card{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s5);align-items:center;padding:var(--s6) var(--s5);
  background:var(--sun);border:2px solid var(--text);border-radius:var(--r3);box-shadow:6px 6px 0 var(--text)}
.contact-card p{margin:var(--s4) 0 0;max-width:34rem;font-size:1.1875rem;line-height:1.5}
.contact-card .contact-actions{margin-top:var(--s5)}
.contact-art{display:none}
.contact-art svg{display:block;width:13rem;height:13rem}
.foot{border-top:1px solid var(--divider);background:var(--surface)}
.foot-inner{max-width:72rem;margin:0 auto;padding:var(--s5);display:flex;flex-wrap:wrap;gap:var(--s2) var(--s5);
  align-items:center;justify-content:space-between;font-size:.9375rem;color:var(--muted)}
.foot ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:0 var(--s4)}
.foot li{margin:0}
.foot a{display:inline-flex;align-items:center;min-height:44px;color:var(--text);font-weight:800;font-size:.9375rem;
  text-decoration:none;background:linear-gradient(var(--sun),var(--sun)) left calc(50% + .85em)/0 3px no-repeat}
.foot a:hover,.foot a[aria-current]{background-size:100% 3px}
.foot ul{align-items:center;gap:0 var(--s5)}
.foot a[href^="mailto:"]{min-height:44px;padding:0 var(--s4);border:2px solid var(--text);border-radius:999px;background:var(--bg);
  box-shadow:3px 3px 0 var(--text)}
.foot a[href^="mailto:"]:hover{background:var(--surface-warm)}
/* Links that stand alone on their line (not inside a sentence) get a 44px target. */
.tap,.facts dd>a{display:inline-flex;align-items:center;min-height:44px}
.foot p{margin:0;font-weight:700;color:var(--text)}
.foot .foot-note{font-weight:400;color:var(--muted)}

/* SVG pivots */
.wave,.jib,.spin,.wheel,.gear,.blink,.tick,.orbit{transform-box:fill-box}
.wave{transform-origin:0% 100%}
.jib{transform-origin:55% 0%}
.spin,.wheel,.gear,.blink,.tick,.orbit{transform-origin:50% 50%}

@media (min-width:40rem){
  .facts{grid-template-columns:11rem minmax(0,1fr)}
  .facts dd{margin:0}
  .facts dt,.facts dd{padding:var(--s2) 0;border-bottom:1px solid var(--divider)}
  .cards{grid-template-columns:repeat(auto-fill,minmax(20rem,1fr))}
  .value-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .faq-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .faq{padding:var(--s9) 0}
  .contact-card{padding:var(--s7)}
  .story .line{font-size:1.25rem}
}
@media (min-width:64rem){
  .page{grid-template-columns:15rem minmax(0,42rem);grid-template-areas:". head" "toc body";
    column-gap:var(--s8);justify-content:center}
  .page{grid-template-areas:"art head" "toc body"}
  .page.single{grid-template-columns:minmax(0,42rem) 11rem;grid-template-areas:"head art" "body art"}
  .head-art{display:block;align-self:end;width:11rem}
  .page.single .head-art{align-self:start}
  .toc nav{position:sticky;top:var(--s5);border:0;padding:0}
  .body section:first-child{margin-top:var(--s2)}
  .hero-band{padding:var(--s9) 0 var(--s8)}
  .hero-grid{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:var(--s7)}
  .stage{width:100%}
  .story{padding:var(--s9) 0}
  .story-grid{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:var(--s8)}
  .story.alt .story-grid{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
  .story.alt .story-text{order:2}
  .apps,.values{padding:var(--s9) 0}
  .feature{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}
  .feature-body{padding:var(--s7)}
  .contact-card{grid-template-columns:minmax(0,1fr) auto;gap:var(--s7)}
  .contact-art{display:block}
}
@media (prefers-reduced-motion:no-preference){
  html:has(main.home){scroll-behavior:smooth}
  a,.btn,.appnav a,.toc a{transition:color .15s ease-out,background-color .15s ease-out}
  .foot a{transition:background-size .2s ease-out,background-color .15s ease-out}
  .card,.feature,.value,.btn,.pill{transition:transform .15s ease-out,color .15s ease-out,background-color .15s ease-out}
  .card:hover,.feature:hover,.value:hover{transform:translate(-2px,-2px)}
  .btn:active,.pill:active{transform:translateY(1px)}
  .btn span,.pill span,.latest-go{display:inline-block;transition:transform .15s ease-out}
  .btn:hover span{transform:translateY(3px)}
  .pill:hover span[aria-hidden]{transform:translate(2px,-2px)}
  .latest:hover .latest-go{transform:translateX(4px)}
  .scene{transition:transform .3s ease-out}
  .scene:hover,.story.alt .scene:hover{transform:rotate(0)}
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
  .orbit{animation:spin 90s linear infinite}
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
  @keyframes marquee{to{transform:translateX(-50%)}}
  .marquee-track{animation:marquee 40s linear infinite}
}
@media print{
  body{background:var(--print-bg);color:var(--print-text);font-size:11pt;display:block;min-height:0}
  .skip,.appnav,.toc,.foot ul,.mark,.marquee,.skyline,.stage,.scene,.bubble,.brand svg,.card-top svg,svg,.feature-art,.contact-art,.hero-band::before{display:none}
  .site,.foot,.body section,.story,.story.alt{border-color:var(--print-text);background:none}
  a,.updated time,.chip,.deadlines strong,.lede,.story .line{color:var(--print-text)}
  .summary,.deadlines,.chip,.card,.feature,.value,.contact-card,.tags li,.values,.qa{background:none;border-color:var(--print-text);box-shadow:none}
  .pill,.pill.solid,.kind,.desc,.value p,.foot .foot-note{background:none;color:var(--print-text);border-color:var(--print-text)}
  .cta,.btn,.lost .cta{background:none;color:var(--print-text);padding:0;border:0}
  .muted,.updated,.eyebrow,.facts dt,.tagline,.station,.datatable th,.summary h2{color:var(--print-text)}
  .page{display:block;padding:0}
  .head,.body{max-width:none}
  .head-art,.lost .head::after,.body section>h2::before{display:none}
  .summary,.deadlines{box-shadow:none}
  .page .head h1{background:none;padding-bottom:0}
  .summary{margin-bottom:var(--s5)}
  h1 .mark-word{background:none}
  .story-text{padding-top:0}
  .story-text::before{content:none}
  .body a[href^="/"]::after{content:" (llvault.com" attr(href) ")"}
}
`.trim();

/** The value of a colour token, e.g. token('--sun'): for the few places CSS variables cannot reach. */
export const token = (name) => new RegExp(`${name}:([^;]+);`).exec(STYLES)[1];
