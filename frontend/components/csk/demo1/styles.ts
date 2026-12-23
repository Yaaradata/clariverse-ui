/** Demo 1 story screens. 1em of .d1 is 1/100 of a 16:9 stage, so the layout is the same on every projector. Narrow or upright screens stack. */
export const CSS = `
.d1{--bg:#f3f5fb;--card:#fff;--text:#101b3b;--sec:#3a4668;--mut:#56617f;--line:#d3daee;--navy:#12214f;--yel:#ffcb05;--red:#b91c1c;
font-size:min(1vw,1.7778vh);position:fixed;inset:0;background:var(--bg);color:var(--text);font-family:var(--font-outfit),system-ui,sans-serif;line-height:1.28;display:grid;place-items:center;outline:0;overflow:hidden}
.d1 *{box-sizing:border-box;margin:0;padding:0}.d1 ul{list-style:none}.d1 button{font:inherit;color:inherit;text-align:left;cursor:pointer}.d1 a{color:#1d4ed8}
.d1 button:focus-visible,.d1 a:focus-visible{outline:.25em solid #1d4ed8;outline-offset:.15em}
.d1 .stage{width:100em;height:56.25em;padding:2.6em 3.4em 1.4em;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:1em}
.d1 .slide{display:flex;flex-direction:column;gap:1.2em;min-height:0;min-width:0}
.d1 footer{display:flex;justify-content:space-between;align-items:center;gap:1em;min-height:2em;color:var(--mut)}.d1 footer>*{font-size:1.15em}
.d1 .lead{color:#fff;background:var(--red);border-radius:.3em;padding:.12em .5em;font-weight:700;font-size:1.02em;white-space:nowrap}
.d1 h1{font-size:3.4em;line-height:1.26;font-weight:700;text-wrap:balance}
.d1 .open h1{font-size:4.3em;line-height:1.14;max-width:19em;margin-top:.7em}
.d1 .cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.8em;margin-top:2em;flex:0 1 16em}
.d1 .cards button{background:var(--card);border:.12em solid var(--line);border-top:.5em solid var(--yel);border-radius:1em;padding:2em;display:flex;flex-direction:column;gap:1em}
.d1 .cards button:hover,.d1 .cards button:focus{border-color:var(--navy);border-top-color:var(--yel)}
.d1 .cards b{font-size:2.5em;line-height:1.12}.d1 .cards span{font-size:2.05em;color:var(--sec)}
.d1 .quiet{align-self:flex-start;background:none;border:0;border-bottom:.1em solid var(--mut);font-size:1.6em!important;color:var(--sec)!important}
.d1 .meta{margin-top:auto;font-size:1.3em;color:var(--mut)}
.d1 .head{display:flex;justify-content:space-between;align-items:center;gap:2em}
.d1 .label{flex:none;font-size:1.6em;font-weight:700;border-radius:2em;padding:.35em 1em;border:.12em solid var(--navy);color:var(--navy);background:#fff}
.d1 .label.supported{background:#0f766e;border-color:#0f766e;color:#fff}.d1 .label.early_signal{background:var(--yel);border-color:var(--yel)}
.d1 .steps{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-template-rows:minmax(0,1fr);gap:0 1.1em;flex:1 1 0;min-height:0}
.d1 .step .line,.d1 .step .bit{font-size:calc(1em*var(--k,1))}.d1 .step .bit{flex:1 0 auto}.d1 .step .who,.d1 .step .bit small{font-size:calc(1.15em/var(--k,1))}
.d1 .call>div:not(.do) p{margin-block:auto}
.d1 .step{background:var(--card);border:.14em solid var(--line);border-radius:.9em;padding:1em 1.05em;display:flex;flex-direction:column;gap:.75em;min-width:0;min-height:0;overflow:hidden}
.d1 .step h2{font-size:1.5em;line-height:1.15;font-weight:700;display:flex;gap:.45em;align-items:baseline}.d1 .step h2 i{font-style:normal;color:var(--mut)}
.d1 .step.off{background:transparent;border-style:dashed;cursor:inherit}.d1 .step.off h2{color:var(--mut)}
.d1 .step:not(.off):hover{border-color:var(--navy)}
.d1 .step .say{font-size:1.6em;line-height:1.2;font-weight:600}.d1 .compact .step .say{font-size:1.45em}
.d1 .bit{border-top:.1em solid var(--line);padding-top:.6em;display:flex;flex-direction:column;gap:.28em;align-items:flex-start}
.d1 .bit p{font-size:1.4em;line-height:1.2}.d1 .bit small{font-size:1.2em;color:var(--mut)}
.d1 .who{font-size:1.15em;font-weight:700;padding:.12em .55em;border-radius:.3em;background:#e6eaf6;color:var(--sec);border-left:.35em solid #6b779b;max-width:100%}
.d1 .w-fan{background:#fff3c2;color:#5a4300;border-left-color:#e0ac00;border-radius:1em 1em 1em .15em}
.d1 .w-expert{background:#e3ebff;color:#1741b0;border-left-color:#1d4ed8}
.d1 .w-player{background:#d9f5ef;color:#0b5a53;border-left-color:#0f766e}
.d1 .w-coach{background:#fff;color:#0b5a53;border:.1em solid #0f766e;border-left-width:.35em}
.d1 .w-club{background:var(--navy);color:#fff;border-left-color:var(--yel)}
.d1 .more{margin-top:auto;font-size:1.25em;color:var(--mut);font-weight:600}
.d1 .joinrow{height:1.5em;position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.1em;margin-top:-1em}
.d1 .joinrow i{border:0 solid var(--yel);animation:d1in .5s both}.d1 .joinrow .a{border-left-width:.4em;border-bottom-width:.4em;margin-left:50%;margin-right:-1.15em}.d1 .joinrow .z{border-right-width:.4em;border-bottom-width:.4em;margin-right:50%}.d1 .joinrow .m{border-bottom-width:.4em;margin-right:-1.15em}
.d1 .step.joined,.d1 .step.joined:hover{border-color:var(--yel);box-shadow:0 0 0 .22em var(--yel)}
.d1 .join{font-size:2.5em;font-weight:700;text-align:center;text-wrap:balance;animation:d1in .5s both;margin-top:-.2em}
.d1 .call{flex:1 1 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.1em;animation:d1in .4s both}
.d1 .call>div{background:var(--card);border:.14em solid var(--line);border-radius:.9em;padding:1.3em 1.5em;display:flex;flex-direction:column;gap:.5em}
.d1 .call>div.do{background:var(--navy);border-color:var(--navy);color:#fff}
.d1 .call span{font-size:1.45em;font-weight:700;color:var(--mut)}.d1 .call .do span{color:var(--yel)}.d1 .call b{font-size:3em;line-height:1.12}.d1 .call p{font-size:calc(2.05em*var(--k,1))}
.d1 .compact .steps{flex:none;grid-template-rows:auto}.d1 .call em{font-style:normal;white-space:nowrap}
.d1 .roomy .step{gap:.8em}.d1 .roomy .step .say{font-size:1.75em}.d1 .roomy .bit p{font-size:1.55em}
.d1 .compact{gap:1.6em}.d1 .compact .joinrow{margin-top:-1.6em}.d1 .compact .call p{text-wrap:pretty}.d1 .compact.roomy .step .say{font-size:1.65em}.d1 .compact.roomy .join{font-size:2.6em}.d1 .compact.roomy .call b{font-size:2.6em}.d1 .compact.roomy .call p{font-size:calc(2.25em*var(--k,1))}.d1 .compact.roomy .call span{font-size:1.6em}
.d1 .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.6em}
.d1 .hold{gap:1.8em;justify-content:center}.d1 .hold h1{font-size:4.6em}.d1 .stop{font-size:3em;font-weight:700;background:var(--yel);border-radius:.25em;padding:.1em .5em;align-self:flex-start}
.d1 .big{text-wrap:balance;font-size:2.3em;color:var(--sec);max-width:36em}.d1 .mid{font-size:1.75em;color:var(--sec)}
.d1 .side{background:var(--card);border:.14em solid var(--line);border-radius:.9em;padding:1.5em 1.7em;display:flex;flex-direction:column;gap:1em}.d1 .side h2{font-size:1.7em}
.d1 .side .bit p,.d1 .panel .bit p{font-size:1.6em}.d1 .side .all{border:0;background:none;font-size:1.35em;color:#1d4ed8;text-decoration:underline;margin-top:auto;align-self:flex-start}
.d1 .thu{gap:1.6em}.d1 .fx{background:var(--card);border:.14em solid var(--line);border-left:.6em solid var(--yel);border-radius:.8em;padding:1.2em 1.5em;display:flex;flex-direction:column;gap:.25em}.d1 .fx b{font-size:2.1em}.d1 .fx span{font-size:1.6em;color:var(--sec)}
.d1 table{width:100%;border-collapse:collapse;background:var(--card);border-radius:.8em;table-layout:fixed}.d1 th,.d1 td{font-size:1.75em;text-align:left;padding:.62em .85em;border-top:.06em solid var(--line)}.d1 th{border:0;background:var(--navy);color:#fff}.d1 td+td{font-weight:700}
.d1 .thu h2{font-size:2.2em}
.d1 .close{justify-content:center;gap:2.4em}.d1 .close h1{font-size:4.6em}.d1 .close h2{font-size:3.6em;font-weight:600}.d1 .tally{font-size:2.6em;font-weight:700}.d1 .close p{font-size:2.3em;color:var(--sec)}
.d1 .veil{position:fixed;inset:0;background:#0a102499;animation:d1in .2s both}
.d1 .panel{position:fixed;top:0;right:0;bottom:0;width:min(80em,100%);background:var(--card);padding:2.2em 2.6em;display:flex;flex-direction:column;gap:1.3em;box-shadow:-1em 0 3em #0a102444;animation:d1slide .25s both}
.d1 .panel header{display:flex;justify-content:space-between;align-items:center;gap:1em}.d1 .panel h2{font-size:2.3em;line-height:1.15}.d1 .panel header button{flex:none;border:.12em solid var(--navy);background:#fff;border-radius:.5em;font-size:1.4em;padding:.4em 1em;font-weight:600}
.d1 .cols{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:1.6em;flex:1;min-height:0}
.d1 .cols section{border:.14em solid var(--line);border-top:.5em solid #0f766e;border-radius:.8em;padding:1.2em 1.4em;overflow:auto;display:flex;flex-direction:column;gap:1em}.d1 .cols section.opp{border-top-color:#92400e}
.d1 .cols h3{font-size:1.75em}.d1 .cols a{font-size:1.35em;display:inline-block;padding:.2em 0}.d1 .panel blockquote{font-size:1.6em}
.d1 .tags{display:flex;flex-wrap:wrap;gap:.5em;align-items:center}
@keyframes d1in{from{opacity:0}}@keyframes d1slide{from{transform:translateX(3em);opacity:0}}
@media (prefers-reduced-motion:reduce){.d1 *{animation:none!important}}
@media (max-width:1099px),(max-aspect-ratio:5/4){.d1{font-size:12.5px;position:relative;inset:auto;min-height:100vh;overflow:visible;display:block}
.d1 .stage{width:100%;height:auto;min-height:100vh;padding:1.6em 1.4em}.d1 h1,.d1 .open h1,.d1 .hold h1,.d1 .close h1{font-size:2.5em}.d1 .big,.d1 .close p{font-size:1.8em}
.d1 .cols{grid-auto-flow:row;grid-auto-columns:auto}.d1 .cards,.d1 .steps,.d1 .call,.d1 .two,.d1 .cols{grid-template-columns:minmax(0,1fr)}.d1 .cards{flex:none;margin-top:1em}.d1 .steps,.d1 .compact .steps{grid-template-rows:none;gap:1.1em;flex:none}.d1 .call{flex:none}.d1 .step{display:flex;flex-direction:column;grid-row:auto;overflow:visible}.d1 .step.off{padding:.8em 1.1em}.d1 .joinrow{display:none}.d1 .join{font-size:2em}
.d1 .head{flex-wrap:wrap;gap:.8em}.d1 footer{flex-wrap:wrap}.d1 .panel{overflow:auto;padding:1.4em}.d1 .cols{flex:none}.d1 .cols section{overflow:visible}.d1 th,.d1 td{font-size:1.5em;overflow-wrap:break-word}}
`;
