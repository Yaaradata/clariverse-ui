// NW-D103 chrome diff (brief v2 §1, §7: same skin, different instruments): the Chief Customer Officer page
// (/natwest-pulse/v1/cco) against the Head of CX page (/natwest-pulse/v1/mds-office). Fails on: chrome (header, period
// toggle, Ask bar, rail, footer; footer height aside, its text is longer) not identical to mds-office; a section tile,
// table or heading style not already on an existing NatWest page; a font family or colour that is neither on an existing
// page nor resolved from the --v2-* theme palette. Reported, not failed: font sizes, radii, paddings and chip styles new to
// the eight instruments ("instrument novelty", by design in v2). Content is ignored.
// Usage: node scripts/qa_cco_parity.mjs [http://localhost:3100]   (both themes, 1536 and 390; exits 1 on a difference)
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const BASELINE = ["market", "business/cards", "action-queue", "deliverables", "satisfaction"];
const SIZES = [
  { name: "1536", width: 1536, height: 730, dpr: 1.25 },
  { name: "390", width: 390, height: 844, dpr: 2 },
];

function collect() {
  const pick = (el, keys) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    return Object.fromEntries(keys.map((k) => [k, cs.getPropertyValue(k)]));
  };
  const box = ["background-color", "border-top", "border-right", "border-bottom", "border-left", "border-radius",
    "padding", "box-shadow", "font-family", "font-size", "color", "position", "height"];
  const card = ["background-color", "border-top", "border-right", "border-bottom", "border-left", "border-radius",
    "padding", "box-shadow"];
  const text = ["font-family", "font-size", "font-weight", "color", "letter-spacing", "text-transform"];
  const rail = [...document.querySelectorAll("aside, nav")].find((el) => {
    const r = el.getBoundingClientRect();
    return r.height > window.innerHeight * 0.6 && r.width < 320;
  });
  const sig = (o) => JSON.stringify(o);
  const all = [...document.querySelectorAll("body *")].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== "none";
  });
  const tokens = { font: new Set(), size: new Set(), color: new Set(), bg: new Set(), radius: new Set(), padding: new Set() };
  for (const el of all) {
    const cs = getComputedStyle(el);
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own) {
      tokens.font.add(cs.fontFamily);
      tokens.size.add(cs.fontSize);
      tokens.color.add(cs.color);
    }
    if (cs.backgroundColor !== "rgba(0, 0, 0, 0)") tokens.bg.add(cs.backgroundColor);
    if (cs.borderRadius !== "0px") tokens.radius.add(cs.borderRadius);
    if (el.closest('[data-testid="tile"]') === el) tokens.padding.add(cs.padding);
  }
  // Every theme variable's resolved colour: a colour built from one (directly or as a tint) is not a new token.
  const probe = document.createElement("i");
  document.body.appendChild(probe);
  const palette = [];
  for (const sheet of document.styleSheets) {
    let rules = [];
    try { rules = [...sheet.cssRules]; } catch { continue; }
    for (const r of rules) {
      for (const name of r.style ? [...r.style] : []) {
        if (!name.startsWith("--v2-")) continue;
        probe.style.color = `var(${name})`;
        palette.push(getComputedStyle(probe).color);
      }
    }
  }
  // The theme sets its --v2-* variables inline (style attribute), not only in stylesheets.
  for (const el of [document.documentElement, ...document.querySelectorAll('[style*="--v2-"]')]) {
    for (const name of [...el.style]) {
      if (!name.startsWith("--v2-")) continue;
      probe.style.color = `var(${name})`;
      document.body.appendChild(probe);
      palette.push(getComputedStyle(probe).color);
      probe.remove();
    }
  }
  const cs = getComputedStyle(document.querySelector(".lisn-v2") ?? document.documentElement);
  for (const name of [...cs].filter((n) => n.startsWith("--v2-"))) {
    probe.style.color = cs.getPropertyValue(name).trim();
    document.body.appendChild(probe);
    palette.push(getComputedStyle(probe).color);
    probe.remove();
  }
  probe.remove();
  return {
    palette: [...new Set(palette)],
    chrome: {
      header: sig(pick(document.querySelector("header"), box)),
      toggle: sig(pick(document.querySelector('[data-testid="theme-toggle"]'), box)),
      ask: sig(pick(document.querySelector('[data-testid="ask-bar"]') ?? document.querySelector("input[placeholder*='Ask']"), box)),
      rail: sig(pick(rail, ["background-color", "border-right", "width", "padding", "position"])),
      footer: sig(pick([...document.querySelectorAll("footer")].pop(), box.filter((k) => k !== "height"))),
    },
    tiles: [...new Set([...document.querySelectorAll('[data-testid="tile"]')].map((el) => sig(pick(el, card))))],
    tables: [...new Set([...document.querySelectorAll("th, td")].map((el) => sig(pick(el, [...text, "padding", "border-bottom"]))))],
    headings: [...new Set([...document.querySelectorAll("h1, h2, h3")].map((el) => sig(pick(el, text))))],
    chips: [...new Set([...document.querySelectorAll('[data-testid="prov"]')].map((el) => sig(pick(el, [...text, ...card]))))],
    tokens: Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, [...v]])),
  };
}

const br = await chromium.launch();
let fails = 0;
for (const theme of ["dark", "light"]) {
  for (const S of SIZES) {
    const ctx = await br.newContext({ viewport: { width: S.width, height: S.height }, deviceScaleFactor: S.dpr });
    await ctx.addInitScript((t) => localStorage.setItem("lisn-v2-theme", t), theme);
    const p = await ctx.newPage();
    for (const period of ["brief", "7d", "30d", "all"]) {
      const q = period === "7d" ? "" : `?period=${period}`;
      const got = {};
      for (const r of ["mds-office", "cco", ...BASELINE]) {
        await p.goto(`${BASE}/natwest-pulse/v1/${r}${q}`, { waitUntil: "networkidle", timeout: 45000 });
        await p.waitForTimeout(300);
        got[r] = await p.evaluate(collect);
      }
      const c = got.cco;
      // Chrome against mds-office; styles and tokens against the union of the existing pages.
      const m = { chrome: got["mds-office"].chrome, tokens: {} };
      for (const r of ["mds-office", ...BASELINE]) {
        for (const k of ["tiles", "tables", "headings", "chips"]) m[k] = [...new Set([...(m[k] ?? []), ...got[r][k]])];
        for (const [k, v] of Object.entries(got[r].tokens)) m.tokens[k] = [...new Set([...(m.tokens[k] ?? []), ...v])];
      }
      const diffs = [];
      for (const k of Object.keys(m.chrome)) if (m.chrome[k] !== c.chrome[k]) diffs.push(`chrome ${k} differs`);
      const novelty = [];
      // Colours are judged by the colour rule below; a style differs only if its shape (sizes, radii, borders) does.
      const shape = (x) => x.replace(/rgba?\([^)]*\)|color\([^)]*\)/g, "COLOUR");
      for (const k of ["tiles", "tables", "headings", "chips"]) {
        const known = new Set(m[k].map(shape));
        const extra = c[k].filter((x) => !known.has(shape(x)));
        if (!extra.length) continue;
        (k === "chips" ? novelty : diffs).push(`${extra.length} ${k} style(s) not on mds-office: ${extra.slice(0, 2).join(" | ")}`);
      }
      const rgb = (x) => {
        const n = x.match(/[\d.]+/g)?.map(Number) ?? [];
        return x.startsWith("color(") ? n.slice(0, 3).map((v) => Math.round(v * 255)).join(",") : n.slice(0, 3).join(",");
      };
      const themed = new Set(c.palette.map(rgb));
      for (const k of Object.keys(c.tokens)) {
        const extra = c.tokens[k].filter((x) => !m.tokens[k].includes(x) && !((k === "color" || k === "bg") && themed.has(rgb(x))));
        if (extra.length) (["font", "color", "bg"].includes(k) ? diffs : novelty).push(`new ${k} token(s): ${extra.slice(0, 4).join(" | ")}`);
      }
      const tag = `[${theme} ${S.name} ${period}]`;
      if (diffs.length) {
        fails += 1;
        console.log(`DIFF ${tag}\n  ${diffs.join("\n  ")}`);
      } else console.log(`SAME ${tag}: chrome identical; ${c.tiles.length} tile, ${c.tables.length} table, ${c.headings.length} heading styles on existing pages; fonts and colours from the theme`);
      if (novelty.length) console.log(`  instrument novelty ${tag}: ${novelty.join("; ")}`);
    }
    await ctx.close();
  }
}
await br.close();
console.log(`CCO chrome diff: ${16 - fails}/16 views identical in chrome, fonts and colours`);
process.exit(fails ? 1 : 0);
