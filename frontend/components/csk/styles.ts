/** CSK auction brief: navy and yellow, light by default with a dark switch. Scoped to .csk. No club logo is used. */
export const CSS = `
.csk{--bg:#f3f5fb;--surface:#fff;--alt:#f6f8fe;--text:#101b3b;--sec:#3a4668;--mut:#5a6586;--line:#d9dff0;--navy:#12214f;--yel:#ffcb05;--yelsoft:#fff3c2;--track:#e6eaf6;
--ex:#1d4ed8;--exs:#e3ebff;--mk:#0f766e;--mks:#d9f5ef;--ho:#92400e;--hos:#fdeed3;--bar:#8fa0cf;--hot:#1d4ed8;
display:flex;min-height:100vh;background:var(--bg);color:var(--text);font-family:var(--font-outfit),system-ui,sans-serif;font-size:16px;line-height:1.45}
.csk[data-theme=dark]{--bg:#0a1024;--surface:#131c3a;--alt:#18234a;--text:#f2f5ff;--sec:#cdd6f2;--mut:#a5b1d6;--line:#2a3765;--navy:#18265c;--yelsoft:#40370f;--track:#27335e;
--ex:#9dbaff;--exs:#1c2f66;--mk:#6ee7d4;--mks:#113f45;--ho:#fcc97a;--hos:#47300f;--bar:#6677ad;--hot:#ffcb05}
.csk *{box-sizing:border-box}
.csk h1,.csk h2,.csk h3,.csk p,.csk ul,.csk ol,.csk dl,.csk dd,.csk figure,.csk blockquote{margin:0;padding:0}
.csk ul,.csk ol{list-style:none}
.csk a{color:inherit}
.csk .mono{font-family:var(--font-mono),monospace;font-weight:700;letter-spacing:-.02em}
html:has(.csk){scroll-padding-top:68px}
.csk :focus-visible{outline:3px solid var(--yel);outline-offset:2px;border-radius:6px}
.csk .rail{position:sticky;top:0;height:100vh;width:216px;flex:0 0 216px;background:#12214f;color:#fff;display:flex;flex-direction:column;padding:20px 12px;gap:20px;border-right:4px solid var(--yel)}
.csk .brand{padding:0 10px;display:flex;flex-direction:column}.csk .brand b{font-size:24px;color:var(--yel)}.csk .brand span{font-size:14px;color:#d5dcf5}
.csk .rail nav{display:flex;flex-direction:column;gap:4px;flex:1}
.csk .rail a{display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;text-decoration:none;font-size:15px;color:#e4e9fa}
.csk .rail a:hover{background:#ffffff1a}.csk .rail a[aria-current]{background:var(--yel);color:#12214f;font-weight:600}
.csk .shell{flex:1;min-width:0;display:flex;flex-direction:column}
.csk .testbar{position:sticky;top:0;z-index:9;background:#b91c1c;color:#fff;text-align:center;padding:8px;font-weight:700}
.csk .smpbar{background:#7a3e00}
.csk .smp{color:var(--ho);background:var(--hos);border-radius:999px;padding:2px 10px;font-size:14px;font-weight:600}
.csk .hero .smp{display:inline-block;margin-bottom:8px;background:var(--yel);color:#12214f}
.csk .top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 28px;background:var(--surface);border-bottom:1px solid var(--line)}
.csk .top>div:first-child{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}.csk .top b{font-size:17px}.csk .top span{font-size:14px;color:var(--mut)}
.csk main{width:100%;max-width:1440px;margin:0 auto;padding:20px 28px;display:flex;flex-direction:column;gap:18px;flex:1}
.csk footer{padding:14px 28px;font-size:14px;color:var(--mut);border-top:1px solid var(--line)}
.csk .seg{flex:none;display:inline-grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);border:1px solid var(--line);border-radius:10px;background:var(--alt);padding:3px;gap:2px;align-self:flex-start}
.csk .seg button{border:0;background:none;color:var(--sec);font:inherit;font-size:14px;padding:8px 10px;min-height:36px;border-radius:7px;cursor:pointer;white-space:nowrap}
.csk .seg button[aria-pressed=true]{background:#12214f;color:#fff;font-weight:600}.csk[data-theme=dark] .seg button[aria-pressed=true]{background:var(--yel);color:#12214f}
.csk .hero{background:linear-gradient(115deg,#12214f 55%,#23408f);color:#fff;border-radius:18px;padding:24px 28px;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:28px;align-items:center;border-bottom:5px solid var(--yel)}
.csk .hero h1{font-size:30px;line-height:1.18;font-weight:700;text-wrap:balance}.csk .hero p{margin-top:8px;color:#dbe3fb;font-size:17px}
.csk .tiles{display:flex;gap:12px}.csk .tiles>div{flex:1;background:#ffffff14;border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:2px;min-width:0}
.csk .tiles b{font-size:24px;letter-spacing:-.02em;color:var(--yel);line-height:1.2;white-space:nowrap}.csk .tiles span{font-size:14px;color:#e6ecff}.csk .tiles em{font-style:normal;font-size:13px;color:#c3cef0}
.csk .three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.csk .two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:stretch}
.csk .panel,.csk .scard,.csk .lead{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;gap:12px;min-width:0}
.csk .b-explain{border-top:5px solid var(--ex)}.csk .b-make{border-top:5px solid var(--mk)}.csk .b-hold{border-top:5px solid var(--ho)}
.csk .row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.csk .three>.scard{display:grid;grid-template-rows:subgrid;grid-row:span 10;gap:10px}.csk .scard .decide{width:100%}.csk .scard .seg button{padding:8px 2px}
.csk .scard h2{font-size:22px;line-height:1.2;font-weight:700}
.csk .pt{display:flex;flex-direction:column;gap:2px;min-width:0}.csk .pt>span{font-size:13px;color:var(--mut)}.csk .pt>p{color:var(--sec)}.csk .pt>em{font-style:normal;font-size:14px;color:var(--mut)}
.csk .kinds{display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start}.csk .kinds span{font-size:14px;color:var(--sec);border:1px solid var(--line);border-radius:999px;padding:3px 11px;background:var(--alt)}.csk .lead .kinds{font-size:14px}
.csk dt{font-size:13px;color:var(--mut);margin-top:8px}.csk dd{color:var(--sec)}
.csk .scard .call{color:var(--text);font-weight:600}.csk .owner{font-size:14px;color:var(--mut)}
.csk .scard .foot{border-top:1px solid var(--line);padding-top:12px}
.csk .figline{display:flex;flex-direction:column;gap:6px}.csk .spark{width:100%;height:38px;display:block}.csk .spark polyline{fill:none;stroke:var(--hot);stroke-width:2;vector-effect:non-scaling-stroke}.csk .spark polygon{fill:var(--hot);opacity:.15}
.csk .figline b{font-size:22px}
.csk .go{min-height:36px;display:inline-flex;align-items:center;gap:5px;font-weight:600;font-size:15px;color:var(--ex);text-decoration:none;white-space:nowrap}.csk .go:hover{text-decoration:underline}
.csk .kind{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700;border-radius:999px;padding:4px 12px;white-space:nowrap}
.csk .k-explain{background:var(--exs);color:var(--ex)}.csk .k-make{background:var(--mks);color:var(--mk)}.csk .k-hold{background:var(--hos);color:var(--ho)}
.csk .status{font-size:14px;color:var(--sec);display:inline-flex;align-items:center;gap:7px}.csk .status:before{content:"";width:9px;height:9px;border-radius:50%;border:2px solid var(--mut);flex:none}
.csk .st-yes:before{background:var(--mk);border-color:var(--mk)}.csk .st-no:before{background:var(--ho);border-color:var(--ho)}
.csk .panel-h{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap}.csk .panel h2{font-size:19px;font-weight:700}
.csk .tag,.csk .when,.csk .note{font-size:14px;color:var(--mut)}
.csk .also li+li{border-top:1px solid var(--line)}
.csk .also a{display:grid;grid-template-columns:132px minmax(0,1fr) 16px;gap:14px;align-items:center;padding:14px 0;text-decoration:none}.csk .also a:hover{background:var(--alt)}.csk .also .kind{justify-self:start}.csk .also em{display:block;font-style:normal;color:var(--sec)}.csk .also{flex:1;display:flex;flex-direction:column}.csk .also li{flex:1;display:grid;align-items:center}
.csk .one{display:grid}
.csk .pick{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.csk .pick a{display:grid;place-items:center;text-align:center;text-wrap:balance;line-height:1.3;min-height:36px;font-size:14px;padding:6px 10px;border:1px solid var(--line);border-radius:12px;background:var(--surface);text-decoration:none;color:var(--sec)}.csk .pick a[aria-current]{background:var(--yel);border-color:var(--yel);color:#12214f;font-weight:600}
.csk .lead h1{font-size:30px;line-height:1.2;font-weight:700}.csk .lead>p{font-size:18px;color:var(--sec)}
.csk .track{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;position:relative}
.csk .track li{border-top:4px solid var(--bar);padding-top:12px;display:flex;flex-direction:column;gap:3px}.csk .track li:last-child{border-color:var(--yel)}
.csk .track p{color:var(--sec)}.csk .track .ev{display:flex;flex-direction:column;border-left:3px solid var(--bar);padding-left:10px;margin-top:8px}.csk .track .ev a{text-decoration:none}.csk .track .ev a:hover{text-decoration:underline}.csk .track .l-csk{border-color:var(--yel)}.csk .track .l-voice{border-color:var(--ex)}.csk .track .l-cricket{border-color:var(--mk)}.csk .track .l-fans{border-color:var(--ho)}.csk .track .cnt{margin-top:auto;padding-top:8px;font-size:14px;color:var(--mut)}.csk .track .cnt b{font-size:21px;color:var(--text)}
.csk .trend{width:100%;height:auto;display:block}.csk .trend text{font-size:13px;fill:var(--mut);font-family:var(--font-outfit),sans-serif}.csk .trend .ev{fill:var(--sec)}.csk .trend .val{paint-order:stroke;stroke:var(--surface);stroke-width:5px;font-weight:700;font-size:16px;fill:var(--text)}
.csk .trend .line{fill:none;stroke:var(--hot);stroke-width:2.6;stroke-linejoin:round}.csk .trend .area{fill:var(--hot);opacity:.16}.csk .trend .dot{fill:var(--hot)}.csk .trend .mark{stroke:var(--bar);stroke-width:1}
.csk .mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.csk .mini div{display:flex;flex-direction:column;background:var(--alt);border-radius:12px;padding:10px 12px}.csk .mini b{font-size:23px}.csk .mini span{font-size:13px;color:var(--mut)}
.csk .bars{--v:56px;display:flex;flex-direction:column;gap:10px}.csk .bars.wide{--v:150px}.csk .bar{display:grid;grid-template-columns:140px minmax(0,1fr) var(--v,56px);gap:12px;align-items:center;font-size:15px}.csk .bar i{height:12px;border-radius:6px;background:var(--track);display:block}.csk .bar i b{display:block;height:100%;border-radius:6px;background:var(--bar)}.csk .bar.hot i b{background:var(--hot)}.csk .bar.hot span{font-weight:700}.csk .bar .mono{text-align:right;white-space:nowrap}
.csk .said{display:flex;flex-direction:column;gap:12px}.csk .said li{border-left:4px solid var(--yel);padding-left:14px}.csk .said b{display:block}.csk .said p{color:var(--sec)}
.csk .checks{display:grid;gap:7px}.csk .checks li{padding-left:24px;position:relative;color:var(--sec)}.csk .checks li:before{content:"";position:absolute;left:0;top:6px;width:10px;height:10px;border-radius:50%;border:2px solid var(--mut)}.csk .checks .met:before{background:var(--mk);border-color:var(--mk)}
.csk .voices{display:grid;gap:18px}.csk .voices.n1{grid-template-columns:minmax(0,1fr)}.csk .pcard h3 a{display:inline-flex;align-items:center;gap:5px;text-decoration:none}.csk .pcard h3 a:hover{text-decoration:underline}.csk .say{flex:1}.csk .say .said{margin-top:8px;flex:1;justify-content:space-between}
.csk .mini.pairs{grid-template-columns:repeat(2,minmax(0,1fr))}.csk .mini.four{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:760px){.csk .mini.four{grid-template-columns:repeat(2,minmax(0,1fr))}}
.csk .forward{flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px 14px}.csk .forward>div{flex:1 1 220px}.csk .forward button{order:1}.csk .forward p{color:var(--sec)}.csk .forward button{border:0;border-radius:10px;background:#12214f;color:#fff;font:inherit;font-weight:600;padding:10px 18px;min-height:40px;cursor:pointer}.csk[data-theme=dark] .forward button{background:var(--yel);color:#12214f}.csk .forward output:empty{display:none}.csk .said.voices li{display:grid;grid-template-rows:subgrid;grid-row:span 4;gap:2px}.csk .said.voices li:has(>:nth-child(3):last-child){grid-row:span 3}.csk .proof.voices{display:grid;grid-auto-rows:auto;gap:12px}.csk .proof.voices li{justify-content:stretch;align-content:start;display:grid;grid-template-rows:subgrid;grid-row:span 2;gap:0}.csk .two>.panel>figure{flex:1 0 auto}.csk .voices.n2{grid-template-columns:repeat(2,minmax(0,1fr))}.csk .voices.n3{grid-template-columns:repeat(3,minmax(0,1fr))}.csk .voices.n4{grid-template-columns:repeat(4,minmax(0,1fr))}.csk .two>.panel>.bars{flex:1;justify-content:space-between}.csk .asked,.csk .asked ul{flex:1}.csk .asked ul{justify-content:space-between}.csk .proof{flex:1}.csk .two>.panel>.note:last-child{margin-top:auto}
.csk .sides article{border:1px solid var(--line);border-radius:12px;padding:16px;background:var(--alt);display:grid;grid-template-rows:subgrid;grid-row:span 5;gap:12px}.csk .sides .us{border:2px solid var(--yel);padding:15px}.csk .sides h3{font-size:19px;font-weight:700}.csk .sides .bars{margin-top:6px}
.csk .empty{color:var(--sec)}
.csk .proof{display:grid;grid-auto-rows:1fr;gap:12px}.csk .proof li{background:var(--alt);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column}.csk .proof b{font-weight:600}.csk .proof span{font-size:14px;font-weight:700}.csk .yes{color:var(--mk)}.csk .no{color:var(--ho)}
.csk blockquote{font-size:18px;border-left:4px solid var(--yel);padding-left:14px}.csk figcaption{font-size:14px;color:var(--mut);padding-left:18px}
.csk .decision{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1.5fr) auto;gap:24px;align-items:center;background:var(--yelsoft)}.csk .decision .call{font-size:18px;font-weight:600;margin-top:4px}.csk .decision dl{display:flex;gap:22px}.csk .decision dl>:first-child,.csk .decision dl>:last-child{flex:none}.csk .decision dt{margin:0}.csk .decision dd{color:var(--text);font-weight:600}.csk .decision .note,.csk .decision dt{color:var(--sec)}.csk .decision .seg{align-self:center}
.csk .pgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.csk .pgrid.of3{grid-template-columns:repeat(3,minmax(0,1fr))}
.csk .pcard{border:1px solid var(--line);border-top:4px solid var(--mk);border-radius:12px;padding:14px;display:grid;grid-template-rows:subgrid;grid-row:span 7;gap:8px;background:var(--alt);min-width:0}.csk .pcard.quiet{border-top-color:var(--bar)}
.csk .pcard h3{font-size:18px;font-weight:700}.csk .form{display:flex;flex-direction:column}.csk .form b{font-size:23px;line-height:1.25}.csk .form span{font-size:14px;color:var(--sec)}.csk .pcard .status{align-items:flex-start}.csk .pcard .status:before{margin-top:6px}
.csk .pcard .next{border-top:1px solid var(--line);padding-top:8px;font-weight:600;font-size:15px}
.csk .tiles small{font-size:.78em;margin-right:1px}
.csk .pcard.key{background:none;border-top-color:var(--yel);font-size:16px;color:var(--sec)}.csk .key .pt:last-child{grid-row:6}
.csk .asked{display:flex;flex-direction:column;gap:12px;padding-top:6px}.csk .asked h3{font-size:17px;font-weight:700}
.csk figure p{padding-left:18px;color:var(--sec)}
.csk .match{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.csk .match article{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:var(--alt)}.csk .match .us{border:2px solid var(--yel);background:var(--yelsoft)}.csk .match h3{font-size:19px;font-weight:700}.csk .match dd{color:var(--text);font-weight:600;font-size:17px}.csk .match .us dt{color:var(--sec)}
.csk .slots{display:flex;gap:4px;margin:5px 0 3px}.csk .slots i{width:15px;height:15px;border-radius:50%;border:2px solid var(--hot)}.csk .slots .in{background:var(--hot)}
.csk .lesson{font-size:17px;font-weight:600}
.csk .act{display:grid;grid-template-columns:76px minmax(0,1fr);gap:14px;border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--alt)}.csk .act>div{display:flex;flex-direction:column;gap:4px}.csk .act h3{font-size:17px;font-weight:600;line-height:1.3}.csk .act h3 a{text-decoration:none}.csk .act h3 a:hover{text-decoration:underline}.csk .act p{font-size:15px;color:var(--sec)}.csk .act p b{font-weight:400;color:var(--mut);margin-right:4px}.csk .act .seg{margin-top:auto}.csk .act .status{margin-bottom:6px}
.csk .teams{grid-template-rows:auto}.csk .teams>.panel{display:grid;grid-template-rows:subgrid;gap:12px}
.csk .verb{width:76px;font-weight:700;font-size:16px;border-radius:10px;text-align:center;padding:8px 4px;align-self:start}
.csk .sources{font-size:14px;color:var(--sec)}.csk .sources summary{cursor:pointer;width:fit-content;padding:9px 0}.csk .sources li a{display:block;padding:8px 0}.csk .sources ul{margin-top:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 24px}
@media (max-width:1320px){.csk .rail{width:72px;flex-basis:72px}.csk .rail span,.csk .brand span{display:none}.csk .brand{padding:0}.csk .brand b{font-size:18px;text-align:center}.csk .rail a{justify-content:center}.csk .decision{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}.csk .decision .seg{grid-column:1/-1}}
.csk .bars.tall .bar{grid-template-columns:180px minmax(0,1fr) 84px}.csk .form .soft{font-size:16px;color:var(--text);line-height:1.8}.csk .moved b{white-space:nowrap}
@media (min-width:761px){.csk .lens button{min-width:116px}}
@media (min-width:1101px) and (max-width:1500px){.csk .tiles>div{padding:14px 12px}.csk .tiles b{font-size:19px}}@media (max-width:900px){.csk .moved b{font-size:18px}}
@media (max-width:1200px){.csk .decide button{font-size:13px}}
@media (max-width:1100px){.csk .three,.csk .two,.csk .hero,.csk .decision{grid-template-columns:minmax(0,1fr)}.csk .pgrid,.csk .track,.csk .voices.n4{grid-template-columns:repeat(2,minmax(0,1fr))}}
.csk .bars.named .bar{grid-template-columns:250px minmax(0,1fr) 110px}
@media (max-width:760px){.csk{flex-direction:column}.csk .rail{position:static;width:100%;height:auto;flex:none;flex-direction:row;align-items:center;padding:8px 12px;gap:8px;border-right:0;border-bottom:4px solid var(--yel)}.csk .rail nav{flex-direction:row;justify-content:center;gap:2px}.csk .rail a{padding:10px 9px}
.csk .top,.csk main,.csk footer{padding-left:16px;padding-right:16px}.csk .hero{padding:20px 18px}.csk .hero h1,.csk .lead h1{font-size:25px}.csk .tiles,.csk .decision dl{flex-direction:column}.csk .duo .tiles b{white-space:normal}
.csk .match,.csk .sources ul,.csk .voices.n2,.csk .voices.n3,.csk .voices.n4{grid-template-columns:minmax(0,1fr)}.csk .also a{grid-template-columns:minmax(0,1fr) 16px;gap:4px 10px}.csk .also a>*{grid-column:1}.csk .also a>svg{grid-column:2;grid-row:1/3}.csk .proof{grid-auto-rows:auto}.csk .bars{--v:58px}.csk .bar{grid-template-columns:122px minmax(0,1fr) var(--v);gap:8px;font-size:14px}.csk .bars.wide .bar,.csk .bars.named .bar{grid-template-columns:minmax(0,1fr) auto;gap:4px 8px}.csk .bars.wide i{grid-row:2;grid-column:1/-1}.csk .lens{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}.csk .lens button:first-child:nth-last-child(5){grid-column:1/-1}.csk .testbar{font-size:13px;line-height:1.35;padding:6px 12px;text-wrap:balance}.csk .pcard h3 a{padding:4px 0;margin:-4px 0}.csk .form a{padding:8px 0}.csk .track .ev a,.csk .said b a,.csk figcaption a{display:block;padding:6px 0}.csk .pick{grid-template-columns:repeat(2,minmax(0,1fr))}.csk .pick a,.csk .pick a:nth-child(n+5){grid-column:auto}.csk .pgrid.of3{grid-template-columns:minmax(0,1fr)}.csk .act h3 a{display:block;padding:5px 0}.csk .act{grid-template-columns:minmax(0,1fr)}.csk .verb{justify-self:start;padding:6px 4px}}
@media (max-width:480px){.csk .forward button{width:100%}.csk .decide{width:100%}.csk .seg button{padding:8px 4px}.csk .decide{padding:2px;gap:0}.csk .decide button,.csk .scard .seg button{padding:8px 0}.csk .pgrid,.csk .track{grid-template-columns:minmax(0,1fr)}}
@media (max-width:760px){.csk .mini.moved{grid-template-columns:minmax(0,1fr)}.csk .bars.tall .bar{grid-template-columns:minmax(0,1fr) auto;gap:4px 8px}.csk .bars.tall i{grid-row:2;grid-column:1/-1}}
@media (max-width:380px){.csk .mini b{font-size:19px}.csk .mini div{padding:10px 9px}.csk .decision .seg button{padding-left:4px;padding-right:4px}}
`;
