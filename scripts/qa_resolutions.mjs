// Resolution sweep for the pulse demos: overlap, clipping and horizontal overflow at every desktop
// resolution and Windows scale the demo laptop offers.
// Usage: node qa_resolutions.mjs <baseUrl> <startRoute> [outJson] [--shots dir]
// Crawls every same-prefix link from the start route, then checks each page at each viewport.
import { chromium } from "playwright";
import fs from "node:fs";

const args = process.argv.slice(2);
const shotsIdx = args.indexOf("--shots");
const shotsDir = shotsIdx >= 0 ? args.splice(shotsIdx, 2)[1] : null;
const onlyIdx = args.indexOf("--only");
const only = onlyIdx >= 0 ? args.splice(onlyIdx, 2)[1].split(",") : null;
const extraIdx = args.indexOf("--extra");
const extra = extraIdx >= 0 ? args.splice(extraIdx, 2)[1].split(",") : [];
const [baseUrl, start, outJson] = args;
const prefix = start.split("/").slice(0, 3).join("/");

// physical resolution @ Windows scale -> CSS viewport (minus ~120px browser chrome and taskbar)
const RES = [
  [2560, 1440, 1], [2560, 1440, 1.25], [2560, 1440, 1.5], [2048, 1152, 1], [2048, 1152, 1.25],
  [1920, 1440, 1], [1920, 1200, 1], [1920, 1080, 1], [1920, 1080, 1.25], [1920, 1080, 1.5],
  [1856, 1392, 1], [1792, 1344, 1], [1680, 1050, 1], [1680, 1050, 1.25], [1600, 1200, 1],
  [1600, 900, 1], [1600, 900, 1.25], [1440, 900, 1], [1400, 1050, 1], [1366, 768, 1], [1366, 768, 1.25],
];
const viewports = RES.map(([w, h, s]) => ({
  name: `${w}x${h}@${s * 100}%`,
  width: Math.round(w / s),
  height: Math.round(h / s) - 120,
  dsf: s,
})).filter((v) => !only || only.includes(v.name));

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1536, height: 730 } });
const page = await ctx.newPage();

// crawl routes
await page.goto(baseUrl + start, { waitUntil: "networkidle" });
const routes = new Set([start, ...extra]);
const queue = [start, ...extra];
while (queue.length) {
  const r = queue.shift();
  await page.goto(baseUrl + r, { waitUntil: "networkidle" });
  const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")));
  for (const h of hrefs) {
    if (!h || !h.startsWith(prefix + "/")) continue;
    const clean = h.split("#")[0].split("?")[0];
    if (!routes.has(clean) && routes.size < 60) {
      routes.add(clean);
      queue.push(clean);
    }
  }
}
await ctx.close();
console.log(`${routes.size} routes x ${viewports.length} viewports`);

const report = [];
for (const vp of viewports) {
  const c = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dsf });
  const p = await c.newPage();
  for (const route of routes) {
    await p.goto(baseUrl + route, { waitUntil: "networkidle" });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(250);
    const issues = await p.evaluate(() => {
      const out = [];
      const vis = (el) => {
        const s = getComputedStyle(el);
        if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0) return false;
        const d = el.closest("details:not([open])");
        if (d && !el.closest("summary")) return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1;
      };
      const label = (el) => {
        const t = (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 50);
        const tid = el.closest("[data-testid]")?.getAttribute("data-testid") || "";
        return `${el.tagName.toLowerCase()}${tid ? `@${tid}` : ""} "${t}"`;
      };
      // page-level horizontal scroll
      const sw = document.documentElement.scrollWidth;
      if (sw > window.innerWidth + 1) out.push({ kind: "page-hscroll", a: `scrollWidth ${sw} > ${window.innerWidth}` });
      // leaf text boxes (use Range rects of text so block width does not count) + svgs
      const items = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (!n.textContent.trim()) continue;
        const el = n.parentElement;
        if (!el || !vis(el) || el.closest("svg")) continue;
        const rg = document.createRange();
        rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) if (r.width > 2 && r.height > 2) items.push({ el, r, t: "text" });
      }
      for (const svg of document.querySelectorAll("svg")) {
        if (!vis(svg)) continue;
        const r = svg.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) continue; // icons
        items.push({ el: svg, r, t: "svg" });
        // text inside svg (gauge labels)
        for (const tx of svg.querySelectorAll("text")) {
          const rr = tx.getBoundingClientRect();
          if (rr.width > 1) {
            if (rr.left < r.left - 2 || rr.right > r.right + 2 || rr.top < r.top - 2 || rr.bottom > r.bottom + 2)
              out.push({ kind: "svg-text-outside", a: label(tx) });
          }
        }
      }
      // clipping: element with overflow hidden whose content is wider/taller
      for (const el of document.querySelectorAll("body *")) {
        if (!vis(el) || el.closest("svg")) continue;
        const s = getComputedStyle(el);
        if (s.overflowX === "auto" || s.overflowY === "auto" || s.overflowY === "scroll") continue;
        const t = (el.innerText || "").trim();
        if (!t) continue;
        if (s.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) out.push({ kind: "ellipsis", a: label(el) });
        else if (s.overflowX === "hidden" && el.scrollWidth > el.clientWidth + 2 && el.children.length === 0)
          out.push({ kind: "clipped", a: label(el) });
      }
      // overlap: pairs where neither contains the other
      const inter = (a, b) => {
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return w > 3 && h > 3 ? w * h : 0;
      };
      const fixedAnc = (el) => {
        for (let e = el; e; e = e.parentElement) {
          const p = getComputedStyle(e).position;
          if (p === "fixed" || p === "sticky") return e;
        }
        return null;
      };
      // clip each rect to its overflow ancestors (scroll lists, collapsed reveals); drop what is not visible
      const clipTo = (el, r) => {
        let L = r.left, T = r.top, R = r.right, B = r.bottom;
        for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
          const s = getComputedStyle(e);
          if (s.overflowX !== "visible" || s.overflowY !== "visible") {
            const c = e.getBoundingClientRect();
            L = Math.max(L, c.left); T = Math.max(T, c.top); R = Math.min(R, c.right); B = Math.min(B, c.bottom);
          }
        }
        return R - L > 2 && B - T > 2 ? { left: L, top: T, right: R, bottom: B } : null;
      };
      for (const it of items) { it.r = clipTo(it.el, it.r); it.fx = fixedAnc(it.el); }
      for (let k = items.length - 1; k >= 0; k--) if (!items[k].r) items.splice(k, 1);
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const A = items[i], B = items[j];
          if (A.el === B.el) continue;
          if (A.fx !== B.fx) continue; // sticky header over scrolled content is fine
          if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
          if (A.t === "svg" && B.t === "svg") {
            if (inter(A.r, B.r) > 0) out.push({ kind: "svg-overlap", a: label(A.el.parentElement), b: label(B.el.parentElement) });
            continue;
          }
          const ar = inter(A.r, B.r);
          if (!ar) continue;
          // text over an svg: fine when the text is positioned on purpose inside the svg's wrapper (gauge centre label)
          if (A.t === "svg" || B.t === "svg") {
            const S = A.t === "svg" ? A : B, T = A.t === "svg" ? B : A;
            const wrap = S.el.parentElement;
            if (wrap && wrap.contains(T.el)) continue;
            out.push({ kind: "text-over-svg", a: label(T.el), b: label(S.el.parentElement) });
            continue;
          }
          out.push({ kind: "text-overlap", a: label(A.el), b: label(B.el) });
        }
      }
      // dedupe
      const seen = new Set();
      return out.filter((o) => { const k = o.kind + o.a + (o.b || ""); if (seen.has(k)) return false; seen.add(k); return true; });
    });
    if (issues.length) {
      report.push({ vp: vp.name, css: `${vp.width}x${vp.height}`, route, issues });
      console.log(`[${vp.name} ${vp.width}px] ${route}: ${issues.length}`);
      for (const i of issues.slice(0, 6)) console.log(`   ${i.kind}: ${i.a}${i.b ? `  <->  ${i.b}` : ""}`);
      if (shotsDir) {
        fs.mkdirSync(shotsDir, { recursive: true });
        await p.screenshot({ path: `${shotsDir}/${vp.name.replace(/[^\w]/g, "_")}${route.replace(/\//g, "_")}.png`, fullPage: true });
      }
    }
  }
  await c.close();
}
await browser.close();
if (outJson) fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
const n = report.reduce((s, r) => s + r.issues.length, 0);
console.log(n ? `${n} issue(s) on ${report.length} page-viewports` : "PASS: no overlap, clipping or overflow");
process.exit(n ? 1 : 0);
