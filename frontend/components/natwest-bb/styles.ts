/**
 * Business Banking additions on top of the V4 stylesheet (components/natwest-v4/styles.ts, imported, not changed):
 * the dark theme for the 8 Dec fixed colours, and the new panels (deadline strip, journey strip, ratio bars, tiles).
 */
export const BB_CSS = `
.v3 .bb-hide{display:none}
.v3[data-theme=dark] .banner{background:#241a3d;color:#ece6fb;border-bottom-color:#4b3a7a}
.v3[data-theme=dark] .metaline,.v3[data-theme=dark] .ia-cap,.v3[data-theme=dark] .bcard .nextseen,.v3[data-theme=dark] .plain{color:var(--mut)}
.v3[data-theme=dark] .layer-note,.v3[data-theme=dark] .legend{color:var(--sec)}
.v3[data-theme=dark] .layer-internal,.v3[data-theme=dark] .chip.layer-internal{background:transparent;color:#e5e7eb;border-color:#9ca3af}
.v3[data-theme=dark] .layer-public,.v3[data-theme=dark] .chip.layer-public{background:#0B6FA4;border-color:#38bdf8}
.v3 .hdr-in{height:auto;min-height:46px;flex-wrap:wrap;padding:4px 0}
.v3 .hdr-date{color:var(--mut);font-size:14px;white-space:nowrap}
.v3 .count{font-size:13px;color:var(--mut);white-space:nowrap}
.v3 .owners-note{font-size:14px;color:var(--mut)}
.v3 .bcard .headfig{font-size:20px;font-weight:700;line-height:1.3;color:var(--text)}
.v3 .bcard .headfig .mono{font-size:26px;color:var(--accent-ink)}
.v3 .bcard .ask-q{font-size:16px;color:var(--sec);line-height:1.35}
.v3 .dcard{display:flex;flex-direction:column;gap:12px}
.v3 .dstrip{list-style:none;position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:6px 0 4px;padding-top:4px}
.v3 .dstrip::before{content:"";position:absolute;left:12.5%;right:12.5%;top:13px;height:2px;background:var(--border2)}
.v3 .dstrip>li{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:15px;color:var(--sec)}
.v3 .dstrip .pt{width:20px;height:20px;border-radius:50%;background:var(--surface);border:2px solid var(--border2);z-index:1}
.v3 .dstrip .hi .pt{background:var(--accent);border-color:var(--accent);box-shadow:0 0 10px var(--accent)}
.v3 .dstrip .hi{color:var(--text);font-weight:700}
.v3 .dstrip .hi .note{font-weight:500;font-size:13px;color:var(--accent-ink);background:var(--accent-soft);border-radius:999px;padding:2px 10px}
.v3 .watch{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font-size:16px}
.v3 .journey{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.v3 .journey li{display:flex;flex-direction:column;gap:8px;border-top:4px solid var(--accent);background:var(--alt);border-radius:0 0 10px 10px;padding:10px 12px;min-width:0}
.v3 .journey li .n{font-size:12px;font-weight:700;color:var(--mut);letter-spacing:.06em;text-transform:uppercase}
.v3 .journey li .st{font-size:16px;font-weight:700;line-height:1.25}
.v3 .journey li .ev{font-size:14px;color:var(--sec);line-height:1.35}
.v3 .journey li.grey{border-top-color:var(--border2);opacity:.55}
.v3 .journey li.grey .ev{color:var(--mut)}
.v3 .ratio{display:flex;flex-direction:column;gap:6px}
.v3 .ratio .bar{height:14px}
.v3 .ratio .rv{font-weight:700;font-size:20px}
.v3 .ratio .band{position:relative;height:14px;border-radius:7px;background:var(--track)}
.v3 .ratio .band>span{position:absolute;top:0;bottom:0;border-radius:7px;background:repeating-linear-gradient(135deg,var(--grey),var(--grey) 5px,var(--mut) 5px,var(--mut) 10px)}
.v3 .ratio .usual{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--text)}
.v3 .journey li .lt{margin-top:auto}
.v3 .journey li .lt .layer{font-size:10px;padding:2px 6px}
.v3 .wbars{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;align-items:end;height:100px;margin:4px 0 8px}
.v3 .wbars .wb{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;height:100%}
.v3 .wbars .wb b{font-family:var(--font-mono),monospace;font-size:18px}
.v3 .wbars .wb i{display:block;width:70%;max-width:64px;background:var(--accent);border-radius:6px 6px 0 0;min-height:3px}
.v3 .wbars .wb.zero i{background:var(--border2)}
.v3 .wbars .wb span{font-size:12px;color:var(--mut);text-align:center;line-height:1.2}
.v3 .hsub{font-size:16px;color:var(--sec);margin-top:6px}
.v3 .bigfig{font-family:var(--font-mono),monospace;font-size:32px;font-weight:600;line-height:1.1}
.v3 .pill.wrap{white-space:normal;line-height:1.25}
.v3 .layer.layer-sm{font-size:12px}
@media (max-width:1300px){.v3 .hdr-c{display:none}}
@media (max-width:760px){.v3 .hdr{position:static}.v3 table.pg td:first-child,.v3 table.pg th:first-child{position:sticky;left:0;background:var(--surface);z-index:1}}
.v3 .linkbtn.small{font-size:13px}
@media (max-width:768px){.v3 table.regt,.v3 .regt tbody{display:block;overflow:visible}.v3 .regt thead{display:none}.v3 .regt tr.reg-row{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;padding:12px;border-bottom:1px solid var(--border)}.v3 .regt tr.reg-row td{display:block;padding:0;border:0}.v3 .regt tr.reg-row td:first-child{grid-column:1/-1}.v3 .regt tr.reg-detail td{display:block}.v3 .hdr-in{padding-left:14px;padding-right:14px}}
.v3 .panel.arow{flex-direction:row;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 18px}
.v3 .arow .layer,.v3 .arow .btn,.v3 .arow .pill1{flex:0 0 auto}
.v3 .arow-t{flex:1 1 320px;display:flex;flex-direction:column;gap:4px}
.v3 .arow-f{font-size:20px;font-weight:700;white-space:nowrap}
.v3 .lookgrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.v3 .looktile{display:flex;flex-direction:column;gap:6px;text-align:left;padding:12px;border-radius:12px;border:1.5px solid var(--border2);background:var(--surface);color:var(--text);cursor:pointer;font:inherit}
.v3 .looktile[aria-pressed=true]{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 25%,transparent)}
.v3 .lookinput{width:100%;max-width:520px;padding:10px 12px;border-radius:10px;border:1.5px solid var(--border2);background:var(--surface);color:var(--text);font:inherit}
.v3 .lookout{display:flex;flex-direction:column;gap:8px;border-top:1px solid var(--border);padding-top:12px}
.v3 .morebanner{margin-top:8px;padding:10px 14px;border-radius:10px;border:1.5px dashed var(--accent);font-weight:600}
.v3 .bars{display:flex;flex-direction:column;gap:10px}
.v3 .barline{display:grid;grid-template-columns:minmax(0,1fr) 96px;gap:10px;align-items:end}
@media (max-width:1100px){.v3 .lookgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.v3 .lookgrid{grid-template-columns:1fr}.v3 .barline{grid-template-columns:1fr}}
.v3 .layer-synthetic{color:#92400E;border:1.5px dashed #B45309;background:#FFFBEB;border-radius:6px;padding:1px 8px}
.v3[data-theme=dark] .layer-synthetic{background:transparent;color:#FCD34D;border-color:#FCD34D}
.v3 .synthcap{font-size:13px;color:#92400E;border-left:3px dashed #B45309;padding-left:10px}
.v3[data-theme=dark] .synthcap{color:#FCD34D;border-color:#FCD34D}
.v3 .mtable{display:flex;flex-direction:column;gap:10px}
.v3 .mhead,.v3 .mrow{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) 120px;gap:12px;align-items:center}
.v3 .mhead span:last-child{grid-column:2/4;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.v3 .mbar{height:10px;border-radius:999px;background:var(--track);overflow:hidden}
.v3 .mbar i{display:block;height:100%;background:repeating-linear-gradient(45deg,#B45309 0 6px,#F59E0B 6px 12px)}
.v3 .mval{font-weight:600;text-align:right}
.v3 .stack{display:flex;height:40px;border-radius:10px;overflow:hidden;border:1.5px dashed #B45309}
.v3 .stack .seg{display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#1F2937}
.v3 .seg.s0{background:#F59E0B}.v3 .seg.s1{background:#FCD34D}.v3 .seg.s2{background:#FEF3C7}
.v3 .stackkey{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px}
.v3 .stackkey i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px}
.v3 .emptyframe{border:1.5px dashed var(--border2);border-radius:10px;min-height:72px;display:flex;align-items:center;justify-content:center;color:var(--mut);font-size:13px}
@media (max-width:760px){.v3 .mhead,.v3 .mrow{grid-template-columns:1fr 90px}.v3 .mrow .mbar{grid-column:1/-1;order:3}.v3 .mhead span:last-child{grid-column:1/-1}.v3 .lookgrid{grid-template-columns:1fr}}
.v3 .lookgrid{grid-template-columns:repeat(3,minmax(0,1fr))}
.v3 .stated{display:flex;flex-direction:column;gap:8px;border-left:4px solid var(--accent);padding:4px 0 4px 14px}
.v3 .tscroll{overflow-x:auto}
.v3 .dtable{width:100%;border-collapse:collapse;font-size:15px}
.v3 .dtable th{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);padding:8px;text-align:left;border-bottom:1px solid var(--border2);font-weight:600}
.v3 .dtable td{padding:10px 8px;border-bottom:1px solid var(--border);vertical-align:top;line-height:1.4}
.v3 .dtable .nowrap{white-space:nowrap}
.v3 .oc{font-weight:700;white-space:nowrap}
.v3 .oc.up{color:var(--accent-ink)}
.v3 .oc.not{color:var(--sec)}
@media (max-width:760px){.v3 .dtable,.v3 .dtable tbody{display:block;font-size:14px}.v3 .dtable thead{display:none}.v3 .dtable tr{display:flex;flex-wrap:wrap;gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--border)}.v3 .dtable td{border:0;padding:0}.v3 .dtable td.sum{flex-basis:100%}}
.v3 .wtable{width:100%;border-collapse:collapse;font-size:16px}
.v3 .wtable th{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);padding:8px;text-align:center;border-bottom:1px solid var(--border2);font-weight:600}
.v3 .wtable th:first-child,.v3 .wtable td:first-child{text-align:left}
.v3 .wtable td{padding:10px 8px;border-bottom:1px solid var(--border);text-align:center}
.v3 .wtable td.r{font-family:var(--font-mono),monospace;font-weight:700;font-size:20px}
.v3 .wtable td.r.hot{color:var(--accent-ink)}
.v3 .xtiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.v3 .xtile{border:1px dashed var(--border2);border-radius:12px;padding:14px 16px;background:var(--alt);display:flex;flex-direction:column;gap:4px}
.v3 .xtile b{font-size:17px}
.v3 .recq{font-size:21px;font-weight:700;line-height:1.3;margin:0}
.v3 .fixed-line{font-size:15px;color:var(--sec);border-left:3px solid var(--border2);padding-left:10px}
.v3 .sentence{font-size:18px;line-height:1.45;margin:0}
.v3 .tabs{display:flex;gap:4px;border-bottom:1px solid var(--border);margin:10px 0 14px}
.v3 .tabs span{padding:8px 14px;font-size:15px;font-weight:600;border-bottom:2px solid var(--accent);color:var(--text)}
.v3 .builtfrom{font-size:15px;color:var(--sec)}
.v3 .reg-row td{vertical-align:middle}
.v3 .reg-detail td{background:var(--alt);font-size:15px}
.v3 .filters{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0 14px}
.v3 .filters .seg{flex-wrap:wrap}
.v3 .cellpop{grid-column:1/-1}
.v3 table.t td.n .txt{font-family:var(--font-outfit),system-ui,sans-serif;font-size:15px;color:var(--mut)}
.v3 .reg-row a{color:var(--accent-ink);text-decoration:underline}
@media (max-width:1100px){.v3 .journey{grid-template-columns:repeat(3,minmax(0,1fr))}.v3 .xtiles{grid-template-columns:1fr}}
@media (max-width:760px){.v3 .dstrip{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:16px}.v3 .dstrip::before{display:none}.v3 .wtable{font-size:13px}.v3 .wtable th{font-size:11px;padding:6px 4px}.v3 .wtable td{padding:8px 4px}.v3 .wtable td.r{font-size:16px}.v3 .journey{grid-template-columns:1fr 1fr}.v3 .dstrip{font-size:13px}.v3 .dstrip>li{font-size:13px}.v3 .hdr-date{white-space:normal}.v3 .recq{font-size:19px}.v3 .bcard .headfig{font-size:18px}}
`;
