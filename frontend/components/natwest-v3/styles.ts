/**
 * v3 stylesheet, scoped to `.v3`. Light theme only (spec §0). One accent (Yaaralabs #bc6cd3, NW-D18) for "Flagged by
 * LisN" and the Breaking column; neutral greys; one calm green for "Fixed". No red. Body text 18px; headline figures 40px+.
 * System fonts only, so the page loads no outside font.
 */
export const V3_CSS = `
.v3{--bg:#f6f6f8;--surface:#ffffff;--alt:#fafafb;--border:#e4e4ea;--border2:#d3d3dc;--text:#17171f;--sec:#3b3b48;--mut:#5f5f6d;
--dim:#8a8a96;--accent:#bc6cd3;--accent-ink:#86379e;--accent-soft:#f7edfa;--green:#2f7d55;--green-soft:#e9f5ee;--grey:#a3a3ae;
--grey-soft:#eeeef2;--track:#ececf1;
background:var(--bg);color:var(--text);min-height:100vh;font-size:18px;line-height:1.45;
font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color-scheme:light}
.v3 *{box-sizing:border-box}
.v3 a{color:inherit}
.v3 .mono{font-variant-numeric:tabular-nums}
.v3 .wrap{max-width:1360px;margin:0 auto;padding:0 28px}
.v3 .banner{background:#2b2b35;color:#f1f1f5;font-size:14px;padding:5px 28px;text-align:center}
.v3 .hdr{position:sticky;top:0;z-index:30;background:rgba(246,246,248,.97);border-bottom:1px solid var(--border);backdrop-filter:blur(6px)}
.v3 .hdr-in{display:flex;align-items:center;gap:14px;height:56px}
.v3 .hdr-l{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;white-space:nowrap}
.v3 .hdr-c{flex:1 0 auto;text-align:center;color:var(--sec);font-size:15px;white-space:nowrap}
.v3 .hdr-r{display:flex;align-items:center;gap:12px}
.v3 .seg{display:flex;border:1px solid var(--border2);border-radius:999px;overflow:hidden;background:var(--surface)}
.v3 .seg button{border:0;background:none;padding:6px 12px;font-size:14px;color:var(--sec);cursor:pointer;white-space:nowrap}
.v3 .seg button[aria-pressed=true]{background:var(--text);color:#fff}
.v3 .pgwrap{overflow-x:auto}
.v3 .askbox{display:flex;align-items:center;gap:8px;width:270px;background:#fff;border:1px solid var(--border2);border-radius:999px;padding:8px 14px;font-size:15px;color:var(--mut);cursor:text}
.v3 .iconbtn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:999px;border:1px solid var(--border2);background:#fff;color:var(--sec);text-decoration:none}
.v3 .navlink{font-size:15px;color:var(--sec);text-decoration:none;padding:6px 10px;border-radius:8px}
.v3 .navlink:hover{background:var(--grey-soft)}
.v3 main{padding:18px 0 48px}
.v3 .crumb{font-size:15px;color:var(--mut);margin-bottom:6px}
.v3 .crumb a{text-decoration:none;color:var(--mut)}
.v3 .crumb a:hover{color:var(--text);text-decoration:underline}
.v3 h1{font-size:34px;line-height:1.15;margin:0 0 6px;letter-spacing:-.01em}
.v3 .sub{font-size:19px;color:var(--sec);margin:0}
.v3 h2{font-size:24px;margin:0;letter-spacing:-.005em}
.v3 h3{font-size:20px;margin:0;line-height:1.3}
.v3 .sec{margin-top:34px}
.v3 .sec-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.v3 .panel{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:20px 22px;display:flex;flex-direction:column;gap:14px;min-width:0}
.v3 .panel-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.v3 .chip{display:inline-flex;align-items:center;gap:6px;font-size:13px;line-height:1;padding:5px 9px;border-radius:999px;border:1px solid var(--border2);color:var(--sec);background:var(--alt);white-space:nowrap}
.v3 .chip.layer-public{border-color:#c9c9d6;background:#fff}
.v3 .chip.layer-public::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--text)}
.v3 .chip.layer-internal{border-style:dashed;background:#fff}
.v3 .chip.layer-internal::before{content:"";width:7px;height:7px;border-radius:50%;border:1.5px solid var(--mut)}
.v3 .chip.accent{border-color:var(--accent);color:var(--accent-ink);background:var(--accent-soft);font-weight:600}
.v3 .chip.promise{background:#fff}
.v3 .chip.brand{background:var(--grey-soft);border-color:transparent;color:var(--text)}
.v3 .pill{display:inline-flex;align-items:center;font-size:13px;padding:4px 10px;border-radius:999px;background:var(--grey-soft);color:var(--sec);white-space:nowrap}
.v3 .pill.is-fixed{background:var(--green-soft);color:var(--green);font-weight:600}
.v3 .pill.good{background:#fff;border:1px solid var(--border2)}
.v3 .btn{display:inline-flex;align-items:center;gap:8px;border:1.5px solid var(--text);border-radius:999px;background:#fff;color:var(--text);padding:8px 18px;font-size:16px;font-weight:600;cursor:pointer;text-decoration:none;white-space:nowrap}
.v3 .btn:hover{background:var(--text);color:#fff}
.v3 .btn.small{padding:5px 12px;font-size:14px;border-width:1px}
.v3 .btn.ghost{border-color:var(--border2);font-weight:500}
.v3 .btn[aria-disabled=true]{opacity:.45;pointer-events:none}
.v3 .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.v3 .grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.v3 .grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.v3 .grid5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.v3 .big{font-size:44px;font-weight:700;line-height:1;letter-spacing:-.02em}
.v3 .mid{font-size:28px;font-weight:700;line-height:1.1}
.v3 .lbl{font-size:15px;color:var(--mut)}
.v3 .muted{color:var(--mut)}
.v3 .small{font-size:15px}
.v3 .xs{font-size:13px}
.v3 .ia{border-top:1px solid var(--border);padding-top:12px;display:flex;flex-direction:column;gap:8px;margin-top:auto}
.v3 .ia-t{font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);font-weight:600}
.v3 .ia-s{font-size:17px}
.v3 .ia-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.v3 .ia-cap{font-size:13px;color:var(--mut)}
.v3 table.t{width:100%;border-collapse:collapse;font-size:16px}
.v3 table.t th{text-align:left;font-weight:600;font-size:14px;color:var(--mut);padding:7px 8px;border-bottom:1px solid var(--border)}
.v3 table.t td{padding:8px;border-bottom:1px solid var(--grey-soft);vertical-align:top}
.v3 table.t td.n,.v3 table.t th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.v3 .quote{border-left:3px solid var(--border2);padding:6px 0 6px 14px;display:flex;flex-direction:column;gap:6px}
.v3 .quote q{font-size:18px;quotes:"\\201C" "\\201D"}
.v3 .quote .src{font-size:14px;color:var(--mut)}
.v3 .foot{position:relative;z-index:25;background:rgba(255,255,255,.97);border-top:1px solid var(--border);font-size:14px;color:var(--sec)}
.v3 .foot-in{display:flex;align-items:center;gap:20px;min-height:46px;padding:6px 0}
.v3 .foot-in p{margin:0;flex:1}
.v3 .linkbtn{background:none;border:0;padding:0;color:var(--text);text-decoration:underline;cursor:pointer;font:inherit;white-space:nowrap}
.v3 .strip{display:flex;align-items:stretch;gap:0;background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden}
.v3 .strip>div{flex:1;padding:8px 16px;display:flex;flex-direction:column;justify-content:center;border-right:1px solid var(--border);position:relative}
.v3 .strip>div:last-child{border-right:0;background:var(--accent-soft)}
.v3 .strip .v{font-size:24px;font-weight:700;line-height:1.1}
.v3 .strip>div:last-child .v{color:var(--accent-ink)}
.v3 .strip .k{font-size:15px;color:var(--sec)}
.v3 .strip>div:not(:last-child)::after{content:"→";position:absolute;right:-8px;top:50%;transform:translateY(-50%);color:var(--dim);background:var(--surface);font-size:14px;z-index:1}
.v3 .cols{display:grid;grid-template-columns:1.95fr 1fr 1fr;gap:14px;align-items:start}
.v3 .col{display:flex;flex-direction:column;gap:10px;min-width:0}
.v3 .col-h{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 10px}
.v3 .col-h .small{font-size:14px}
.v3 #stable{gap:6px}
.v3 .col-h h2{font-size:18px}
.v3 .bcard{background:var(--surface);border:2px solid var(--accent);border-radius:14px;padding:10px 16px;display:flex;flex-direction:column;gap:5px}
.v3 .bcard h3{font-size:19px;line-height:1.22}
.v3 .bcard p{font-size:16px;line-height:1.32}
.v3 .facts{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:14px;color:var(--sec);margin:0;padding:0;list-style:none}
.v3 .facts li::before{content:"· ";color:var(--dim)}
.v3 .decision{background:var(--accent-soft);border-radius:10px;padding:6px 10px;font-size:16px;font-weight:600;line-height:1.3}
.v3 .row{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:5px}
.v3 .row.stable{background:transparent;border-color:var(--grey-soft);padding:6px 12px;gap:2px}
.v3 .row.stable .rowhead{flex-direction:row;align-items:center;justify-content:space-between;gap:8px}
.v3 .row.stable .rt{font-size:15px;line-height:1.25}
.v3 .row button.rowbtn{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:5px}
.v3 .row .rt{font-size:17px;font-weight:600;line-height:1.28}
.v3 .row.stable .rt{font-weight:500;color:var(--sec)}
.v3 .row .rp{font-size:15px;color:var(--sec);line-height:1.3}
.v3 .chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.v3 table.pg{width:100%;border-collapse:separate;border-spacing:0;font-size:17px}
.v3 table.pg th{font-weight:600;font-size:15px;color:var(--sec);padding:8px 10px;text-align:center;border-bottom:1px solid var(--border)}
.v3 table.pg th:first-child{text-align:left}
.v3 table.pg td{padding:0;border-bottom:1px solid var(--grey-soft);text-align:center}
.v3 table.pg td:first-child{text-align:left;padding:10px}
.v3 table.pg td.cell button{all:unset;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 6px;box-sizing:border-box;font-size:15px;color:var(--sec)}
.v3 table.pg td.cell button:hover{background:var(--alt)}
.v3 table.pg td.cell button[aria-expanded=true]{background:var(--accent-soft)}
.v3 .mk{display:inline-block;width:14px;height:14px;border-radius:50%}
.v3 .mk.mk-strain{background:var(--accent)}
.v3 .mk.mk-building{border:2.5px solid var(--accent)}
.v3 .mk.mk-quiet{width:14px;height:2px;border-radius:2px;background:var(--border2)}
.v3 .mk.mk-settling,.v3 .mk.mk-fixed{width:auto;height:auto;color:var(--grey);font-size:16px;line-height:1}
.v3 .mk.mk-fixed{color:var(--green)}
.v3 .pmark{font-size:11px;font-weight:700;color:var(--mut);border:1px solid var(--border2);border-radius:4px;padding:1px 4px}
.v3 .pop{background:#fff;border:1px solid var(--border2);border-radius:12px;padding:14px 16px;box-shadow:0 10px 30px rgba(20,20,30,.08);display:flex;flex-direction:column;gap:8px}
.v3 .btile{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:6px;text-decoration:none}
.v3 a.btile:hover{border-color:var(--text)}
.v3 .btile.off{background:transparent;border-style:dashed}
.v3 .steps{display:flex;gap:4px;background:var(--surface);border:1px solid var(--border);border-radius:999px;padding:4px;overflow-x:auto}
.v3 .steps button{border:0;background:none;padding:8px 14px;border-radius:999px;font-size:15px;color:var(--sec);cursor:pointer;white-space:nowrap}
.v3 .steps button[aria-current=step]{background:var(--text);color:#fff}
.v3 .steps button.done{color:var(--text)}
.v3 .stage{min-height:calc(100vh - 360px);display:flex;flex-direction:column;gap:18px;padding:26px 30px;background:var(--surface);border:1px solid var(--border);border-radius:16px}
.v3 .headline{font-size:34px;line-height:1.2;font-weight:700;letter-spacing:-.01em;max-width:1050px;margin:0}
.v3 .cap{font-size:15px;color:var(--mut)}
.v3 .tag{font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--accent-ink)}
.v3 .ladder{display:flex;align-items:stretch;gap:0;position:relative;padding-top:34px}
.v3 .ladder .lstep{flex:1;border:1px solid var(--border2);background:#fff;padding:14px;font-size:16px;display:flex;align-items:center;margin-right:-1px}
.v3 .ladder .lstep.accent{border:2px solid var(--accent);background:var(--accent-soft);font-weight:700;z-index:1}
.v3 .ladder .lstep.hatched{background:repeating-linear-gradient(135deg,#fff,#fff 7px,#f0f0f4 7px,#f0f0f4 14px);color:var(--mut)}
.v3 .ladder .lstep.is-grey{opacity:.4}
.v3 .bracket{position:absolute;top:0;height:26px;border:2px solid var(--accent);border-bottom:0;border-radius:6px 6px 0 0;display:flex;justify-content:center}
.v3 .bracket span{position:absolute;top:-12px;background:var(--surface);padding:0 8px;font-weight:700;color:var(--accent-ink);font-size:16px}
.v3 .trail{display:flex;flex-direction:column;gap:0;border-left:2px solid var(--border2);margin-left:8px}
.v3 .trail li{list-style:none;position:relative;padding:6px 0 12px 22px}
.v3 .trail li::before{content:"";position:absolute;left:-7px;top:11px;width:12px;height:12px;border-radius:50%;background:#fff;border:2px solid var(--grey)}
.v3 .trail li.owner::before{background:var(--text);border-color:var(--text)}
.v3 .trail li.approver::before{background:var(--accent);border-color:var(--accent)}
.v3 .ownercard{border:1.5px solid var(--text);border-radius:12px;padding:16px 18px;background:#fff;display:flex;flex-direction:column;gap:8px}
.v3 .ownercard q{font-size:21px;line-height:1.35;quotes:"\\201C" "\\201D"}
.v3 .outcome{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.v3 .outcome div{background:var(--green-soft);border-radius:12px;padding:20px;font-size:22px;font-weight:700;color:var(--green)}
.v3 .drawer-bg{position:fixed;inset:0;background:rgba(20,20,28,.25);z-index:50}
.v3 .drawer{position:fixed;top:0;right:0;bottom:0;width:min(560px,100%);background:#fff;z-index:51;box-shadow:-10px 0 40px rgba(20,20,30,.12);display:flex;flex-direction:column}
.v3 .drawer-h{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid var(--border)}
.v3 .drawer-b{padding:18px 22px;overflow-y:auto;display:flex;flex-direction:column;gap:16px}
.v3 .drawer-b input{width:100%;font-size:17px;padding:10px 14px;border:1px solid var(--border2);border-radius:10px}
.v3 .sugg{all:unset;cursor:pointer;display:block;padding:10px 12px;border:1px solid var(--border);border-radius:10px;font-size:16px}
.v3 .sugg:hover{border-color:var(--text)}
.v3 .bar{height:12px;border-radius:6px;background:var(--track);overflow:hidden}
.v3 .bar>span{display:block;height:100%;background:var(--grey)}
.v3 .bar>span.accent{background:var(--accent)}
.v3 details.more summary{cursor:pointer;font-size:18px;font-weight:600;list-style:none}
.v3 details.more summary::-webkit-details-marker{display:none}
.v3 .tile{background:var(--alt);border:1px solid var(--grey-soft);border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:5px;min-width:0}
.v3 .flagged{color:var(--accent-ink);font-weight:700}
.v3 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media (max-width:1100px){.v3 .cols{grid-template-columns:1fr}.v3 .grid4{grid-template-columns:repeat(2,minmax(0,1fr))}.v3 .grid5{grid-template-columns:repeat(2,minmax(0,1fr))}.v3 .hdr-c{display:none}}
@media (max-width:760px){.v3 table.t{display:block;overflow-x:auto;max-width:100%}.v3 .hdr-r{flex-wrap:wrap;width:100%;gap:8px}.v3 .hdr-l{width:100%}.v3 .seg button{padding:6px 9px;font-size:13px}.v3 .chip{white-space:normal}.v3 .linkbtn{white-space:normal;text-align:left}.v3 .tiles6{grid-template-columns:repeat(2,minmax(0,1fr)) !important}.v3 .steps{max-width:100%}.v3 .seg{max-width:100%;overflow-x:auto}.v3 .wrap{padding:0 16px}.v3 .grid2,.v3 .grid3,.v3 .outcome{grid-template-columns:1fr}.v3 .askbox{width:auto;flex:1}.v3 .hdr-in{height:auto;flex-wrap:wrap;padding:8px 0}
.v3 .strip{flex-direction:column}.v3 .strip>div{border-right:0;border-bottom:1px solid var(--border)}.v3 .strip>div::after{display:none}.v3 .headline{font-size:26px}
.v3 .ladder{flex-direction:column}.v3 .bracket{display:none}.v3 table.pg{font-size:14px}.v3 .pgwrap{overflow-x:auto}.v3 .stage{padding:18px}.v3 h1{font-size:28px}}
`;
