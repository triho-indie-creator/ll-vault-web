// "Vault Night" tokens and the single inline stylesheet (docs/STYLE_GUIDE.md).
// This is the only file allowed to hold colour values.

export const STYLES = `
:root{
  --bg:#0B1530;--surface:#14224A;--text:#F3F1EA;--muted:#B8C0D6;
  --accent:#F2C14E;--on-accent:#0B1530;--border:#5A6A9A;--divider:rgba(90,106,154,.45);
  --glow:rgba(242,193,78,.35);--print-bg:#FFFFFF;--print-text:#000000;
  --s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;--s6:32px;--s7:48px;--s8:64px;
  --r1:6px;--r2:12px;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);
  font:400 1.0625rem/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  overflow-wrap:break-word;display:flex;flex-direction:column;min-height:100vh}
a{color:var(--accent);text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px}
a:hover{text-decoration-thickness:2px}
a:focus-visible{outline:3px solid var(--accent);outline-offset:2px;border-radius:2px}
.skip{position:absolute;left:var(--s4);top:-100px;background:var(--accent);color:var(--on-accent);
  padding:var(--s3) var(--s4);border-radius:var(--r1);font-weight:600;text-decoration:none}
.skip:focus{top:var(--s3)}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.site{border-bottom:1px solid var(--border)}
.site-inner{max-width:72rem;margin:0 auto;padding:var(--s3) var(--s5);display:flex;flex-wrap:wrap;
  align-items:center;justify-content:space-between;gap:var(--s2) var(--s5)}
.brand{display:inline-flex;align-items:center;gap:var(--s3);min-height:44px;color:var(--text);
  text-decoration:none;font-weight:700;letter-spacing:.01em}
.mark{width:28px;height:24px;border:2px solid var(--accent);border-radius:5px 5px 3px 3px;position:relative;
  box-shadow:0 0 18px var(--glow)}
.mark::before{content:"";position:absolute;left:-2px;right:-2px;top:6px;border-top:2px solid var(--accent)}
.mark::after{content:"";position:absolute;left:50%;top:9px;width:6px;height:6px;margin-left:-3px;
  background:var(--accent);border-radius:50%}
.appnav{display:flex;align-items:center;gap:var(--s1);font-size:.9375rem}
.appnav .label{color:var(--muted);margin-right:var(--s2)}
.appnav a{display:inline-flex;align-items:center;min-height:44px;padding:0 var(--s3);border-radius:var(--r1);
  color:var(--text);text-decoration:none}
.appnav a:hover{background:var(--surface)}
.appnav a[aria-current="page"]{color:var(--accent);box-shadow:inset 0 -2px 0 var(--accent);border-radius:0}
.page{max-width:72rem;margin:0 auto;padding:var(--s6) var(--s5) var(--s8);
  display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:"head" "toc" "body";gap:var(--s5);
  width:100%;flex:1 0 auto;align-content:start}
.page.single{grid-template-areas:"head" "body"}
.head{grid-area:head}
.toc{grid-area:toc}
.body{grid-area:body;max-width:42rem}
.eyebrow{margin:0 0 var(--s2);font-size:.8125rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
h1{margin:0;font-size:1.75rem;line-height:1.15;font-weight:700;letter-spacing:-.01em;text-wrap:balance}
.tagline{margin:var(--s3) 0 0;color:var(--muted)}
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
.toc li{counter-increment:t;margin:0}
.toc a{display:flex;gap:var(--s3);align-items:center;min-height:44px;color:var(--text);text-decoration:none;
  border-bottom:1px solid var(--divider)}
.toc li:last-child a{border-bottom:0}
.toc a::before{content:counter(t);min-width:1.5em;color:var(--accent);font-variant-numeric:tabular-nums;font-weight:600}
.toc a:hover{color:var(--accent)}
section{scroll-margin-top:var(--s5);padding-top:var(--s6)}
section+section{border-top:1px solid var(--divider);margin-top:var(--s6)}
h2{margin:0 0 var(--s3);font-size:1.25rem;line-height:1.3;font-weight:600}
h3{margin:0 0 var(--s2);font-size:1.0625rem;font-weight:600}
p{margin:0 0 var(--s4)}
ul{margin:0 0 var(--s4);padding-left:1.25em}
li{margin-bottom:var(--s2)}
.muted{color:var(--muted)}
.cards{list-style:none;padding:0;display:grid;gap:var(--s4)}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r2);padding:var(--s4) var(--s5);margin:0}
.card ul{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:0 var(--s5)}
.card li{margin:0}
.card a{display:inline-flex;align-items:center;min-height:44px}
.facts{margin:0;display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s1) var(--s5)}
.facts dt{color:var(--muted);font-size:.9375rem}
.facts dd{margin:0 0 var(--s3);font-weight:600}
.deadlines{list-style:none;padding:0;margin:0 0 var(--s4);border:1px solid var(--border);border-radius:var(--r2)}
.deadlines li{display:flex;justify-content:space-between;gap:var(--s4);margin:0;padding:var(--s3) var(--s4);
  border-bottom:1px solid var(--divider)}
.deadlines li:last-child{border-bottom:0}
.deadlines strong{color:var(--accent);white-space:nowrap;font-variant-numeric:tabular-nums}
.datatable{width:100%;border-collapse:collapse;margin:0 0 var(--s4);font-size:.9375rem}
.datatable caption{text-align:left;font-weight:600;padding-bottom:var(--s2)}
.datatable th,.datatable td{text-align:left;padding:var(--s2);border-bottom:1px solid var(--divider);vertical-align:top}
.datatable th{color:var(--muted);font-weight:600}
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
  .facts dt,.facts dd{padding:var(--s2) 0;border-bottom:1px solid var(--divider)}
}
@media (min-width:64rem){
  .page{grid-template-columns:15rem minmax(0,42rem);grid-template-areas:". head" "toc body";
    column-gap:var(--s8);justify-content:center}
  .page.single{grid-template-columns:minmax(0,42rem);grid-template-areas:"head" "body"}
  .toc nav{position:sticky;top:var(--s5);border:0;padding:0}
  section:first-child{padding-top:var(--s2)}
}
@media (prefers-reduced-motion:no-preference){
  html{scroll-behavior:smooth}
  .appnav a,.toc a{transition:color .15s ease-out,background-color .15s ease-out}
}
@media print{
  body{background:var(--print-bg);color:var(--print-text);font-size:11pt;display:block;min-height:0}
  .skip,.appnav,.toc,.foot ul,.mark{display:none}
  .site,.foot,section+section{border-color:var(--print-text)}
  a,.updated time,.chip,.deadlines strong{color:var(--print-text)}
  .summary,.deadlines,.chip,.card{background:none;border-color:var(--print-text);box-shadow:none}
  .cta{background:none;color:var(--print-text);padding:0}
  .muted,.updated,.eyebrow,.facts dt,.tagline{color:var(--print-text)}
}
`.trim();
