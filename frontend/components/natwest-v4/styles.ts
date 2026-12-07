/**
 * v3 stylesheet, scoped to `.v3`, in the visual language of the v1 Head of CX screen (FB-018): dark by default with a
 * Light switch, coloured section borders, gradient charts, Outfit for text and JetBrains Mono for numbers (bundled with
 * next/font/local). Purple marks "Flagged by LisN" and Breaking; cyan is the second series; green is "Fixed". No red.
 */
const DARK = `--bg:#0d0d0d;--surface:#121214;--alt:#18181c;--raise:#1c1c21;--border:#24242a;--border2:#34343c;--text:#ffffff;
--sec:#d6d9d8;--mut:#9a9aa1;--dim:#7e7f86;--accent:#8b5cf6;--accent2:#5332ff;--accent-ink:#c4b5fd;--accent-soft:rgba(139,92,246,.16);
--cyan:#38bdf8;--cyan-soft:rgba(56,189,248,.12);--green:#22c55e;--green-soft:rgba(34,197,94,.14);--amber:#f59e0b;--amber-soft:rgba(245,158,11,.14);
--grey:#55555e;--grey-soft:#1f1f24;--track:#26262d;--hdr:rgba(13,13,13,.94);--shadow:0 1px 0 rgba(255,255,255,.03) inset;--ask:#ffffff;--ask-text:#0f172a;`;
const LIGHT = `--bg:#f4f5f8;--surface:#ffffff;--alt:#f7f8fa;--raise:#ffffff;--border:#e2e5eb;--border2:#cfd4dc;--text:#0f172a;
--sec:#334155;--mut:#5b6474;--dim:#6b7280;--accent:#7c3aed;--accent2:#4f2ee8;--accent-ink:#5b21b6;--accent-soft:rgba(124,58,237,.09);
--cyan:#0284c7;--cyan-soft:rgba(2,132,199,.09);--green:#15803d;--green-soft:rgba(21,128,61,.1);--amber:#b45309;--amber-soft:rgba(180,83,9,.1);
--grey:#9ca3af;--grey-soft:#eef0f4;--track:#e6e9ef;--hdr:rgba(244,245,248,.95);--shadow:0 1px 2px rgba(15,23,42,.05),0 6px 18px rgba(15,23,42,.05);--ask:#ffffff;--ask-text:#0f172a;`;

export const V3_CSS = `
.v3{${DARK}background:var(--bg);color:var(--text);min-height:100vh;font-size:18px;line-height:1.45;
font-family:var(--font-outfit),system-ui,sans-serif;color-scheme:dark}
.v3[data-theme=light]{${LIGHT}color-scheme:light}
.v3 *{box-sizing:border-box}
.v3 a{color:inherit}
.v3 .mono,.v3 .big,.v3 .mid,.v3 .strip .v,.v3 table.t td.n{font-family:var(--font-mono),ui-monospace,monospace;font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.v3 .wrap{max-width:1360px;margin:0 auto;padding:0 28px}
.v3 .layout{display:flex;min-height:100vh}
.v3 .rail{position:sticky;top:0;height:100vh;width:72px;flex-shrink:0;transition:width .2s ease;border-right:1px solid var(--border);background:var(--surface);padding:14px 8px;overflow:hidden;display:flex;flex-direction:column;gap:14px;z-index:20}
.v3 .rail.open{width:280px}
.v3 .rail-brand{display:flex;align-items:center;gap:10px;padding:0 6px;justify-content:center}
.v3 .rail.open .rail-brand{justify-content:flex-start}
.v3 .rail-logo{width:36px;height:36px;border-radius:10px;background:var(--accent-soft);border:1px solid var(--accent);display:grid;place-items:center;flex-shrink:0;color:var(--accent-ink)}
.v3 .rail-name{font-weight:800;font-size:15px;letter-spacing:.02em}
.v3 .rail-sub{font-size:12px;color:var(--mut);white-space:nowrap}
.v3 .rail-nav{display:flex;flex-direction:column;gap:4px}
.v3 .rail-nav a{display:flex;align-items:center;gap:10px;padding:10px 8px;justify-content:center;border-radius:8px;text-decoration:none;color:var(--sec);border-left:3px solid transparent;font-size:14px;font-weight:500;line-height:1.3;white-space:nowrap}
.v3 .rail.open .rail-nav a{padding:9px 10px;justify-content:flex-start}
.v3 .rail-nav a svg{flex-shrink:0;color:var(--mut)}
.v3 .rail-nav a:hover{background:var(--alt);color:var(--text)}
.v3 .rail-nav a[aria-current=page]{color:var(--text);background:var(--accent-soft);border-left-color:var(--accent);font-weight:700}
.v3 .rail-nav a[aria-current=page] svg{color:var(--accent-ink)}
.v3 .rail-back{margin-top:auto;width:100%;display:flex;align-items:center;justify-content:center;gap:10px;background:var(--alt);border:1px solid var(--border2);color:var(--text);border-radius:8px;padding:10px;font-size:14px;text-decoration:none;white-space:nowrap}
.v3 .rail.open .rail-back{justify-content:flex-start}
.v3 .rail-back svg{color:var(--accent-ink);flex-shrink:0}
.v3 .shell{flex:1;min-width:0}
.v3 .banner{color:var(--mut);font-size:12px;padding:4px 28px 0;text-align:center}
.v3 .hdr{position:sticky;top:0;z-index:30;background:var(--hdr);backdrop-filter:blur(8px)}
.v3 .hdr-in{display:flex;align-items:center;gap:14px;height:46px}
.v3 .hdr-l{display:flex;align-items:center;gap:8px;font-weight:700;font-size:17px;white-space:nowrap}
.v3 .maker{display:inline-flex;align-items:center;gap:6px;padding-left:10px;margin-left:2px;border-left:1px solid var(--border2);font-weight:400;font-size:13px;color:var(--mut)}
.v3 .maker-line{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.v3 .yaara-mark{display:block;flex-shrink:0}
.v3 svg.chart{display:block;max-width:100%}
.v3 .hdr-l .dot{color:var(--mut);font-weight:400}
.v3 .hdr-c{flex:1 0 auto;color:var(--sec);font-size:15px;white-space:nowrap}
.v3 .hdr-r{display:flex;align-items:center;gap:10px}
.v3 .seg{display:flex;gap:4px;border:1px solid var(--border2);border-radius:999px;padding:3px;background:var(--surface)}
.v3 .seg button{border:0;background:none;padding:5px 12px;border-radius:999px;font-size:14px;color:var(--sec);cursor:pointer;white-space:nowrap;font-family:inherit}
.v3 .seg button[aria-pressed=true]{background:var(--accent-soft);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}
.v3 .themebtn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border2);background:var(--surface);color:var(--text);border-radius:999px;padding:6px 12px;font-size:14px;cursor:pointer;font-family:inherit}
.v3 .askbar{padding:0 0 8px}
.v3 .askbar button.ask{display:flex;align-items:center;gap:10px;width:100%;background:var(--ask);color:#6b7280;border:2px solid var(--accent);border-radius:999px;padding:5px 6px 5px 16px;font-size:16px;cursor:text;font-family:inherit;box-shadow:0 0 0 4px var(--accent-soft)}
.v3 .askbar .spark{color:var(--accent)}
.v3 .askbar .send{margin-left:auto;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}
.v3 .askwrap{position:relative}
.v3 .askbar form.ask{position:relative;z-index:33;display:flex;align-items:center;gap:10px;width:100%;background:var(--ask);border:2px solid var(--accent);border-radius:999px;padding:4px 5px 4px 16px;box-shadow:0 0 0 4px var(--accent-soft)}
.v3 .askbar form.ask input{flex:1;border:0;outline:0;background:transparent;font:inherit;font-size:16px;color:var(--ask-text);min-width:0}
.v3 .askbar form.ask input::placeholder{color:#6b7280}
.v3 .askbar form.ask .spark{color:var(--accent);flex:0 0 auto}
.v3 .askbar form.ask .send{border:0;cursor:pointer;margin-left:auto;display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:999px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}
.v3 .askdrop-bg{position:fixed;inset:0;background:transparent;border:0;z-index:31;cursor:default}
.v3 .askdrop{position:absolute;left:4%;right:4%;top:calc(100% + 8px);z-index:32;background:var(--surface);border:1px solid var(--border2);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;max-height:min(72vh,640px);overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.45),0 0 0 1px var(--accent-soft)}
.v3 .askdrop-h{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:15px}
.v3 .askdrop-h>span{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.v3 .askdrop-h .spark{color:var(--accent)}
.v3 .askans{background:var(--alt);border:1px solid var(--border2);border-left:3px solid var(--accent);border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.v3 .askgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.v3 .askgrid .sugg{font-size:15px}
.v3 .ldot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:1px;flex:0 0 auto}
.v3 .ldot-public{background:var(--cyan)}
.v3 .ldot-internal{border:1.5px solid var(--mut)}
.v3 .titlerow{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap}
.v3 .titlerow h1{font-size:28px;margin:0}
.v3 .since{font-size:15px;color:var(--sec);background:var(--accent-soft);border-radius:999px;padding:4px 12px}
.v3 .strip2{display:flex;align-items:center;gap:18px;margin-top:10px;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:8px 10px 8px 8px;box-shadow:var(--shadow);flex-wrap:wrap}
.v3 .needyou{display:flex;align-items:baseline;gap:8px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;border-radius:10px;padding:6px 16px}
.v3 .needyou .v{font-size:34px;font-weight:700;line-height:1}
.v3 .needyou .k{font-size:17px;font-weight:600}
.v3 .steps2{display:flex;gap:6px 18px;flex-wrap:wrap;font-size:16px;color:var(--sec)}
.v3 .steps2 span+span::before{content:"›";margin-right:12px;color:var(--mut)}
.v3 .steps2 b{color:var(--text);font-size:19px}
.v3 .vol{margin-left:auto;text-align:right;max-width:340px}
.v3 .bcard .size{margin:0;font-size:17px;font-weight:600;line-height:1.35}
.v3 .bcard .expo{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-top:1px dashed var(--border2);padding-top:8px}
.v3 .hotlist{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.v3 .row.hot{padding:7px 12px}
.v3 .hotline{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;font-size:16px;color:var(--text)}
.v3 .hotline .muted{font-size:15px}
.v3 .stableline{margin-top:10px;background:var(--surface);border:1px solid var(--border);border-left:3px solid var(--green);border-radius:12px;padding:8px 12px}
.v3 .stableline>button.rowbtn{all:unset;cursor:pointer;display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;font-size:16px}
.v3 .quietbanner{background:var(--green-soft);color:var(--green);border:1px solid var(--green);border-radius:10px;padding:6px 12px;font-weight:600;font-size:15px;margin-bottom:10px;display:inline-block}
.v3 .quietcard{margin-top:12px;background:var(--surface);border:1px solid var(--green);border-left:4px solid var(--green);border-radius:14px;padding:18px 20px;font-size:22px;font-weight:600}
.v3 .cdot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--amber);box-shadow:0 0 6px var(--amber);vertical-align:1px}
.v3 table.pg td.cell{position:relative}
.v3 table.pg td.cell .cdot{position:absolute;top:6px;right:8px}
.v3 .phead{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.v3 .pctl{display:flex;gap:10px;align-items:center;flex-shrink:0}
.v3 .decbar{background:linear-gradient(160deg,var(--accent-soft),var(--surface) 60%);border:1.5px solid var(--accent);border-radius:14px;padding:12px 18px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--shadow)}
.v3 .decq{font-size:21px;font-weight:700;line-height:1.3}
.v3 .decfoot{display:flex;gap:6px 24px;flex-wrap:wrap;font-size:15px;color:var(--sec)}
.v3 .ladderline{padding:10px 18px;gap:6px}
.v3 .ladderline .ladder{padding-top:28px}
.v3 .ladderline .ladder .lstep{padding:8px 12px;font-size:15px}
.v3 .ov3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:stretch}
.v3 .ov3 .panel{padding:12px 14px;gap:8px;font-size:16px}
.v3 .ov3 .ovhead{font-size:17px;font-weight:700;line-height:1.3}
.v3 .ov3 .big{font-size:26px}
.v3 .ov3 .quote q{font-size:16px}
.v3 .ov3 .tile{padding:8px}
.v3 .pairs{display:flex;flex-direction:column;gap:6px}
.v3 .pair{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:baseline}
.v3 .pair .bar{grid-column:1/-1;height:6px}
.v3 .ov3 .bar{height:9px}
.v3 .ov3 .ovhead{font-size:16px}
.v3 .decbar .ia-row{gap:8px}
.v3 .changed{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:14px;align-items:center}
.v3 .changed .ownercard q{font-size:18px}
.v3 .trailrow{display:flex;flex-wrap:wrap;gap:6px 0;margin:0;padding:0;list-style:none;min-width:0}
.v3 .changed>*{min-width:0}
.v3 .trailrow li{flex:1 1 110px;min-width:0;display:flex;flex-direction:column;gap:2px;padding:8px 10px 0;border-top:3px solid var(--cyan);position:relative}
.v3 .trailrow li.owner{border-top-color:var(--text)}
.v3 .trailrow li.approver{border-top-color:var(--accent)}
.v3 .mail{background:var(--surface);border:1px solid var(--border);border-top:4px solid var(--accent);border-radius:14px;padding:22px 26px;display:flex;flex-direction:column;gap:14px;box-shadow:var(--shadow)}
.v3 .mail-h{display:flex;flex-direction:column;gap:4px;border-bottom:1px solid var(--border);padding-bottom:10px}
.v3 .mail ol{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:10px;font-size:18px}
.v3 .mail .btn{align-self:flex-start}
.v3 .layer{font-size:12px;font-variant-caps:all-small-caps;font-size:14px;letter-spacing:.04em;font-weight:600;white-space:nowrap}
.v3 .layer-public{color:var(--cyan)}
.v3 .layer-internal{color:#6B7280}
.v3 .layer-note{font-weight:500;color:#6B7280}
.v3 .pill1{display:inline-flex;align-items:center;height:24px;border-radius:12px;padding:0 10px;font-size:13px;font-weight:600;color:var(--accent-ink);background:var(--accent-soft);white-space:nowrap;flex:0 0 auto}
.v3 .pill1.is-fixed{color:var(--green);background:var(--green-soft)}
.v3 .metaline{font-size:14px;color:#4B5563;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.v3 .cardtop{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.v3 .plain{font-size:14px;color:#6B7280;font-weight:400}
.v3 .affected{font-size:16px;color:var(--sec);padding:0 4px}
.v3 .panel,.v3 .bcard,.v3 .row,.v3 .stage{border-left:3px solid #9CA3AF !important}
.v3 .panel:has(.layer-public),.v3 .bcard.lp-public,.v3 .row.lp-public{border-left-color:var(--cyan) !important}
.v3 .panel>.panel-h h3::before,.v3 .panel>h3::before{background:#9CA3AF;box-shadow:none}
.v3 .panel:has(.layer-public)>.panel-h h3::before,.v3 .panel:has(.layer-public)>h3::before{background:var(--cyan)}
.v3 .pgwrap{overflow-x:auto}
.v3 .askbox{display:flex;align-items:center;gap:8px;background:var(--ask);color:#6b7280;border:2px solid var(--accent);border-radius:999px;padding:8px 14px;font-size:15px;cursor:text;font-family:inherit}
.v3 .iconbtn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:999px;border:1px solid var(--border2);background:var(--surface);color:var(--sec);text-decoration:none;cursor:pointer}
.v3 .navlink{font-size:15px;color:var(--sec);text-decoration:none;padding:6px 10px;border-radius:8px}
.v3 .navlink:hover{background:var(--alt)}
.v3 main{padding:10px 0 48px}
.v3 .crumb{font-size:15px;color:var(--mut);margin-bottom:6px}
.v3 .crumb a{text-decoration:none;color:var(--mut)}
.v3 .crumb a:hover{color:var(--text);text-decoration:underline}
.v3 h1{font-size:32px;line-height:1.15;margin:0 0 6px;letter-spacing:-.01em;font-weight:700}
.v3 .sub{font-size:18px;color:var(--sec);margin:0}
.v3 h2{font-size:22px;margin:0;letter-spacing:-.005em;font-weight:700}
.v3 h3{font-size:19px;margin:0;line-height:1.3;font-weight:700}
.v3 .sec{margin-top:30px}
.v3 .sec-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.v3 .sec-h h2::before,.v3 .panel>.panel-h h3::before,.v3 .panel>h3::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--sec-c,var(--cyan));margin-right:10px;vertical-align:middle;box-shadow:0 0 10px var(--sec-c,var(--cyan))}
.v3 .panel{--sec-c:var(--cyan);background:var(--surface);border:1px solid var(--border);border-left:3px solid var(--sec-c);border-radius:14px;padding:18px 22px;display:flex;flex-direction:column;gap:14px;min-width:0;box-shadow:var(--shadow)}
.v3 .panel:nth-of-type(3n+2){--sec-c:var(--accent)}
.v3 .panel:nth-of-type(3n+3){--sec-c:var(--green)}
.v3 .panel-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.v3 .chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;line-height:1;padding:5px 9px;border-radius:999px;border:1px solid var(--border2);color:var(--sec);background:var(--alt);white-space:nowrap}
.v3 .chip.layer-public{border-color:var(--cyan);color:var(--cyan);background:var(--cyan-soft)}
.v3 .chip.layer-public::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--cyan)}
.v3 .chip.layer-internal{border-style:dashed;color:var(--mut);background:transparent}
.v3 .chip.layer-internal::before{content:"";width:7px;height:7px;border-radius:50%;border:1.5px solid var(--mut)}
.v3 .chip.accent{border-color:var(--accent);color:var(--accent-ink);background:var(--accent-soft);font-weight:600}
.v3 .chip.promise{background:var(--accent-soft);border-color:transparent;color:var(--accent-ink)}
.v3 .chip.brand{background:var(--raise);border-color:var(--border2);color:var(--text)}
.v3 .pill{display:inline-flex;align-items:center;font-size:13px;padding:4px 10px;border-radius:999px;background:var(--grey-soft);color:var(--sec);white-space:nowrap}
.v3 .pill.is-fixed{background:var(--green-soft);color:var(--green);font-weight:600}
.v3 .pill.good{background:var(--cyan-soft);color:var(--cyan);font-weight:600}
.v3 .btn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;padding:8px 18px;font-size:16px;font-weight:600;cursor:pointer;text-decoration:none;white-space:nowrap;font-family:inherit}
.v3 .btn:hover{filter:brightness(1.12)}
.v3 .btn.small{padding:5px 12px;font-size:14px}
.v3 .btn.ghost{background:transparent;color:var(--text);border:1px solid var(--border2);font-weight:500}
.v3 .btn.ghost:hover{background:var(--alt);filter:none}
.v3 .btn[aria-disabled=true]{opacity:.45;pointer-events:none}
.v3 .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.v3 .grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.v3 .grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.v3 .grid5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.v3 .big{font-size:42px;font-weight:700;line-height:1}
.v3 .mid{font-size:27px;font-weight:700;line-height:1.1}
.v3 .lbl{font-size:14px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.v3 .muted{color:var(--mut)}
.v3 .small{font-size:15px}
.v3 .xs{font-size:13px}
.v3 .ia{border-top:1px dashed var(--border2);padding-top:12px;display:flex;flex-direction:column;gap:8px;margin-top:auto}
.v3 .ia-t{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--accent-ink);font-weight:700}
.v3 .ia-s{font-size:17px;color:var(--text)}
.v3 .ia-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.v3 .ia-cap{font-size:13px;color:var(--mut)}
.v3 table.t{width:100%;border-collapse:collapse;font-size:16px}
.v3 table.t th{text-align:left;font-weight:600;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);padding:8px;border-bottom:1px solid var(--border2)}
.v3 table.t td{padding:9px 8px;border-bottom:1px solid var(--border);vertical-align:top}
.v3 table.t tbody tr:hover td{background:var(--alt)}
.v3 table.t td.n,.v3 table.t th.n{text-align:right;white-space:nowrap}
.v3 .quote{border-left:3px solid var(--accent);background:var(--alt);border-radius:0 10px 10px 0;padding:10px 14px;display:flex;flex-direction:column;gap:6px}
.v3 .quote q{font-size:18px;quotes:"\\201C" "\\201D"}
.v3 .quote .src{font-size:14px;color:var(--mut)}
.v3 .foot{border-top:1px solid var(--border);font-size:14px;color:var(--mut)}
.v3 .foot-in{display:flex;align-items:center;gap:20px;min-height:46px;padding:6px 0}
.v3 .foot-in p{margin:0;flex:1}
.v3 .linkbtn{background:none;border:0;padding:0;color:var(--accent-ink);text-decoration:underline;cursor:pointer;font:inherit;white-space:nowrap}
.v3 .strip{display:flex;align-items:stretch;gap:10px}
.v3 .strip>div{flex:1;padding:6px 14px;display:flex;flex-direction:column;justify-content:center;position:relative;background:var(--surface);border:1px solid var(--border);border-top:3px solid var(--c);border-radius:12px;box-shadow:var(--shadow)}
.v3 .strip>div:nth-child(1){--c:var(--cyan)}
.v3 .strip>div:nth-child(2){--c:#60a5fa}
.v3 .strip>div:nth-child(3){--c:#818cf8}
.v3 .strip>div:nth-child(4){--c:#a78bfa}
.v3 .strip>div:nth-child(5){--c:var(--accent);background:linear-gradient(135deg,var(--accent),var(--accent2));border-color:transparent}
.v3 .strip .v{font-size:26px;font-weight:700;line-height:1.1;color:var(--c)}
.v3 .strip>div:last-child .v,.v3 .strip>div:last-child .k{color:#fff}
.v3 .strip .k{font-size:14px;color:var(--sec)}
.v3 .strip>div:not(:last-child)::after{content:"›";position:absolute;right:-9px;top:50%;transform:translateY(-50%);color:var(--mut);font-size:18px;z-index:1}
.v3 .cols{display:grid;grid-template-columns:1.95fr 1fr 1fr;gap:14px;align-items:stretch}
.v3 .cols>.col>.row,.v3 .cols>.col>.bcard{flex:1 1 auto}
.v3 .col{display:flex;flex-direction:column;gap:10px;min-width:0}
.v3 .col-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 10px;padding-bottom:4px;border-bottom:2px solid var(--c,var(--border2))}
.v3 .col-h .small{font-size:14px}
.v3 .col:nth-child(1) .col-h{--c:var(--accent)}
.v3 .col:nth-child(2) .col-h{--c:var(--amber)}
.v3 .col:nth-child(3) .col-h{--c:var(--green)}
.v3 #stable{gap:6px}
.v3 .col-h h2{font-size:18px}
.v3 .bcard{background:linear-gradient(160deg,var(--accent-soft),var(--surface) 55%);border:1px solid var(--accent);border-radius:14px;padding:10px 16px;display:flex;flex-direction:column;gap:5px;box-shadow:0 0 0 1px var(--accent-soft),0 8px 30px var(--accent-soft)}
.v3 .bcard h3{font-size:19px;line-height:1.22}
.v3 .bcard .chip{font-size:12px;padding:4px 7px}
.v3 .row.stable .pill{font-size:12px;padding:3px 8px}
.v3 .bcard p{font-size:16px;line-height:1.32;color:var(--sec)}
.v3 .facts{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:14px;color:var(--cyan);margin:0;padding:0;list-style:none}
.v3 .facts li::before{content:"▸ ";color:var(--cyan)}
.v3 .decision{background:var(--accent-soft);border-left:3px solid var(--accent);border-radius:8px;padding:6px 10px;font-size:16px;font-weight:600;line-height:1.3}
.v3 .row{background:var(--surface);border:1px solid var(--border);border-left:3px solid var(--amber);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:5px;box-shadow:var(--shadow)}
.v3 .row.stable{border-left-color:var(--border2);padding:5px 12px;gap:1px}
.v3 .row.stable:has(.is-fixed){border-left-color:var(--green)}
.v3 .row.stable:has(.good){border-left-color:var(--cyan)}
.v3 .row.stable .rowhead{flex-direction:row;align-items:center;justify-content:space-between;gap:8px}
.v3 .row.stable .rt{font-size:15px;line-height:1.25}
.v3 .row button.rowbtn{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:5px}
.v3 .row .rt{font-size:17px;font-weight:600;line-height:1.28}
.v3 .row.stable .rt{font-weight:500;color:var(--sec)}
.v3 .row .rp{font-size:15px;color:var(--sec);line-height:1.3}
.v3 .chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.v3 table.pg{width:100%;border-collapse:separate;border-spacing:4px;font-size:17px}
.v3 table.pg th{font-weight:600;font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);padding:8px 10px;text-align:center}
.v3 table.pg th:first-child{text-align:left}
.v3 table.pg td{padding:0;text-align:center;border-radius:10px}
.v3 table.pg td:first-child{text-align:left;padding:10px}
.v3 table.pg td.cell{background:var(--alt)}
.v3 table.pg td.cell:has(.mk-strain){background:linear-gradient(135deg,rgba(139,92,246,.32),rgba(83,50,255,.18));box-shadow:0 0 0 1px var(--accent) inset}
.v3 table.pg td.cell:has(.mk-building){background:var(--accent-soft)}
.v3 table.pg td.cell:has(.mk-fixed){background:var(--green-soft)}
.v3 table.pg td.cell:has(.mk-settling){background:var(--cyan-soft)}
.v3 table.pg td.cell button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 6px;box-sizing:border-box;font-size:15px;color:var(--sec);border-radius:10px}
.v3 table.pg td.cell:has(.mk-strain) button{color:var(--text);font-weight:700}
.v3 table.pg td.cell button:hover{outline:1px solid var(--border2)}
.v3 table.pg td.cell button[aria-expanded=true]{outline:2px solid var(--accent)}
.v3 .mk{display:inline-block;width:14px;height:14px;border-radius:50%}
.v3 .mk.mk-strain{background:var(--accent);box-shadow:0 0 10px var(--accent)}
.v3 .mk.mk-building{border:2.5px solid var(--accent)}
.v3 .mk.mk-quiet{width:14px;height:2px;border-radius:2px;background:var(--border2)}
.v3 .mk.mk-settling,.v3 .mk.mk-fixed{width:auto;height:auto;color:var(--cyan);font-size:16px;line-height:1}
.v3 .mk.mk-fixed{color:var(--green)}
.v3 .pmark{font-size:11px;font-weight:700;color:var(--mut);border:1px solid var(--border2);border-radius:4px;padding:1px 4px}
.v3 .pop{background:var(--raise);border:1px solid var(--border2);border-radius:12px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;flex-direction:column;gap:8px;text-align:left}
.v3 .btile{--sec-c:var(--accent);background:var(--surface);border:1px solid var(--border);border-top:3px solid var(--sec-c);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:6px;text-decoration:none;box-shadow:var(--shadow)}
.v3 a.btile:hover{border-color:var(--accent)}
.v3 .btile.off{--sec-c:var(--border2);background:transparent;border-style:dashed;border-top-style:solid}
.v3 .steps{display:flex;gap:4px;background:var(--surface);border:1px solid var(--border);border-radius:999px;padding:4px;overflow-x:auto}
.v3 .steps button{border:0;background:none;padding:8px 14px;border-radius:999px;font-size:15px;color:var(--mut);cursor:pointer;white-space:nowrap;font-family:inherit}
.v3 .steps button[aria-current=step]{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}
.v3 .steps button.done{color:var(--accent-ink)}
.v3 .stage{min-height:calc(100vh - 380px);display:flex;flex-direction:column;gap:18px;padding:26px 30px;background:var(--surface);border:1px solid var(--border);border-top:3px solid var(--accent);border-radius:16px;box-shadow:var(--shadow)}
.v3 .headline{font-size:32px;line-height:1.2;font-weight:700;letter-spacing:-.01em;max-width:1050px;margin:0}
.v3 .cap{font-size:15px;color:var(--mut)}
.v3 .tag{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--cyan)}
.v3 .ladder{display:flex;align-items:stretch;gap:0;position:relative;padding-top:34px}
.v3 .ladder .lstep{flex:1;border:1px solid var(--border2);background:var(--alt);padding:14px;font-size:16px;display:flex;align-items:center;margin-right:-1px}
.v3 .ladder .lstep:first-child{border-radius:10px 0 0 10px;border-left:3px solid var(--cyan)}
.v3 .ladder .lstep:last-child{border-radius:0 10px 10px 0}
.v3 .ladder .lstep.accent{border:2px solid var(--accent);background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;font-weight:700;z-index:1}
.v3 .ladder .lstep.hatched{background:repeating-linear-gradient(135deg,var(--surface),var(--surface) 7px,var(--alt) 7px,var(--alt) 14px);color:var(--mut)}
.v3 .ladder .lstep.is-grey{opacity:.35}
.v3 .bracket{position:absolute;top:0;height:26px;border:2px solid var(--accent);border-bottom:0;border-radius:6px 6px 0 0;display:flex;justify-content:center}
.v3 .bracket span{position:absolute;top:-12px;background:var(--surface);padding:0 8px;font-weight:700;color:var(--accent-ink);font-size:16px}
.v3 .trail{display:flex;flex-direction:column;gap:0;border-left:2px solid var(--border2);margin-left:8px}
.v3 .trail li{list-style:none;position:relative;padding:6px 0 12px 22px}
.v3 .trail li::before{content:"";position:absolute;left:-7px;top:11px;width:12px;height:12px;border-radius:50%;background:var(--surface);border:2px solid var(--cyan)}
.v3 .trail li.owner::before{background:var(--text);border-color:var(--text)}
.v3 .trail li.approver::before{background:var(--accent);border-color:var(--accent);box-shadow:0 0 8px var(--accent)}
.v3 .ownercard{border:1px solid var(--border2);border-left:3px solid var(--text);border-radius:12px;padding:16px 18px;background:var(--alt);display:flex;flex-direction:column;gap:8px}
.v3 .ownercard q{font-size:21px;line-height:1.35;quotes:"\\201C" "\\201D"}
.v3 .outcome{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.v3 .outcome div{background:var(--green-soft);border:1px solid var(--green);border-radius:12px;padding:20px;font-size:22px;font-weight:700;color:var(--green)}
.v3 .drawer-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:50;border:0}
.v3 .drawer{position:fixed;top:0;right:0;bottom:0;width:min(560px,100%);background:var(--surface);border-left:1px solid var(--border2);z-index:51;box-shadow:-10px 0 40px rgba(0,0,0,.3);display:flex;flex-direction:column}
.v3 .drawer-h{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid var(--border)}
.v3 .drawer-b{padding:18px 22px;overflow-y:auto;display:flex;flex-direction:column;gap:16px}
.v3 .drawer-b input{width:100%;font-size:17px;padding:10px 14px;border:2px solid var(--accent);border-radius:999px;background:var(--ask);color:var(--ask-text);font-family:inherit}
.v3 .sugg{all:unset;cursor:pointer;display:block;padding:10px 12px;border:1px solid var(--border2);border-radius:10px;font-size:16px;background:var(--alt)}
.v3 .sugg:hover{border-color:var(--accent)}
.v3 .bar{height:12px;border-radius:6px;background:var(--track);overflow:hidden}
.v3 .bar>span{display:block;height:100%;background:linear-gradient(90deg,var(--grey),var(--mut));border-radius:6px}
.v3 .bar>span.accent{background:linear-gradient(90deg,var(--accent2),var(--accent))}
.v3 details.more summary{cursor:pointer;font-size:18px;font-weight:600;list-style:none}
.v3 details.more summary::-webkit-details-marker{display:none}
.v3 .tile{background:var(--alt);border:1px solid var(--border);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:5px;min-width:0}
.v3 .flagged{color:var(--accent-ink);font-weight:700}
.v3 .up{color:var(--amber)}
.v3 .down{color:var(--cyan)}
.v3 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media (max-width:1100px){.v3 .ov3{grid-template-columns:1fr}.v3 .changed{grid-template-columns:1fr}.v3 .phead{flex-direction:column}.v3 .cols{grid-template-columns:1fr}.v3 .grid4{grid-template-columns:repeat(2,minmax(0,1fr))}.v3 .grid5{grid-template-columns:repeat(2,minmax(0,1fr))}.v3 .hdr-c{display:none}}
@media (max-width:760px){.v3 .vol{margin-left:0;text-align:left}.v3 .askgrid{grid-template-columns:1fr}.v3 .askdrop{left:0;right:0}.v3 .rail{display:none}.v3 table.t{display:block;overflow-x:auto;max-width:100%}.v3 .hdr-r{flex-wrap:wrap;width:100%;gap:8px}.v3 .hdr-l{width:100%}.v3 .seg button{padding:5px 9px;font-size:13px}.v3 .chip{white-space:normal}.v3 .linkbtn{white-space:normal;text-align:left}.v3 .tiles6{grid-template-columns:repeat(2,minmax(0,1fr)) !important}.v3 .steps{max-width:100%}.v3 .seg{max-width:100%;overflow-x:auto}.v3 .wrap{padding:0 16px}.v3 .grid2,.v3 .grid3,.v3 .outcome{grid-template-columns:1fr}.v3 .askbox{width:auto;flex:1}.v3 .hdr-in{height:auto;flex-wrap:wrap;padding:8px 0}.v3 .maker-line{white-space:normal;align-items:flex-start}.v3 .hdr-l{flex-wrap:wrap}.v3 .foot-in{flex-wrap:wrap}
.v3 .strip{flex-direction:column}.v3 .strip>div::after{display:none}.v3 .headline{font-size:26px}
.v3 .ladder{flex-direction:column}.v3 .bracket{display:none}.v3 table.pg{font-size:14px}.v3 .stage{padding:18px}.v3 h1{font-size:28px}}

/* ---- 8 Dec fixes, Part 2: readable from 3-5 m on a projector ---- */
/* A1 banner */
.v3 .banner{font-size:15px;font-weight:600;color:#1F2937;background:#EFE9FB;border-bottom:1px solid #C9B8F0;padding:8px 16px;text-align:center}
/* A2 one layer chip: solid public, dashed internal, so colour is not the only difference */
.v3 .layer,.v3 .chip.layer-public,.v3 .chip.layer-internal{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.04em;padding:3px 8px;border-radius:4px;white-space:nowrap;text-transform:uppercase;font-variant-caps:normal;line-height:1.3;vertical-align:middle}
.v3 .layer-public,.v3 .chip.layer-public{background:#0B6FA4;color:#FFFFFF;border:1.5px solid #0B6FA4}
.v3 .layer-internal,.v3 .chip.layer-internal{background:#FFFFFF;color:#374151;border:1.5px dashed #4B5563}
.v3 .chip.layer-public::before,.v3 .chip.layer-internal::before{display:none}
.v3 .layer-note{font-size:13px;font-weight:600;color:#374151;margin-left:2px}
.v3 .layer.layer-sm{font-size:11px;padding:1px 6px}
.v3 .metaline .layer{margin-left:2px}
/* A3 breaking cards: equal height, footers and Open buttons aligned, the "earlier" line readable */
.v3 .grid2:has(>.bcard){align-items:stretch}
.v3 .bcard{height:100%}
.v3 .bcard .expo{margin-top:auto}
.v3 .bcard .nextseen{font-size:14px;color:#374151}
/* A4 decision block buttons and caption */
.v3 .decbar .btn.small{font-size:16px;height:40px;padding:0 20px}
.v3 .ia-cap{font-size:14px;color:#4B5563}
/* A6 promise grid legend and markers */
.v3 .legend{display:flex;flex-direction:column;gap:2px;margin-top:10px;font-size:14px;color:#374151}
.v3 .pmark{font-size:12px;font-weight:700;min-width:18px;text-align:center;display:inline-block}
.v3 .cdot{width:10px;height:10px}
.v3 table.pg td.cell:has(.mk-building){box-shadow:0 0 0 1.5px #8B5CF6 inset}
/* B3 who-card title wraps under the chip; all bars the same track width */
.v3 .ov3 .panel-h:has(.whohead){flex-wrap:wrap-reverse}
.v3 .ov3 .pair{grid-template-columns:minmax(0,1fr) 120px}
.v3 .ov3 .pair .mono{text-align:right}
/* B4 heading dots in one neutral grey */
.v3 .sec-h h2::before,.v3 .panel>.panel-h h3::before,.v3 .panel>h3::before,.v3 .panel:has(.layer-public)>.panel-h h3::before,.v3 .panel:has(.layer-public)>h3::before{background:#9CA3AF !important;box-shadow:none !important}
/* B5 footer, links, table */
.v3 .foot-in{padding-right:32px}
.v3 a.linkbtn{display:inline}
.v3 td.since-c{white-space:nowrap;min-width:72px}
.v3 .row .rp.keyfig{color:var(--text);font-weight:600}
.v3 .backbtn{margin-bottom:8px}
`;
