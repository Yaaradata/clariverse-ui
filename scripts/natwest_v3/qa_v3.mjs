// v3 QA on the production server (next start -p 3100): every route answers 200, no request leaves localhost (T21),
// and screen-by-screen captures at 1440×900 (FB-001: one file per screen, never one long page) into docs/shots/.
// Run from the repo root: node scripts/natwest_v3/qa_v3.mjs [http://localhost:3100]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = path.resolve("docs/shots");
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".png")) fs.unlinkSync(path.join(OUT, f));

const PAGES = [
  ["01-brief", "/signal-brief", 4],
  ["02-retail", "/signal-brief/business/retail", 8],
  ["03-cards", "/signal-brief/product/cards", 10],
  ["05-actions", "/signal-brief/actions", 1],
  ["06-more", "/signal-brief/more", 1],
  ["11-quiet-day", "/signal-brief?view=quiet", 2],
  ["12-morning-note", "/signal-brief/note", 1],
  ["04-p01-default", "/signal-brief/pattern/p01", 2],
  ["04-p02-default", "/signal-brief/pattern/p02", 2],
  ["04-p03-default", "/signal-brief/pattern/p03", 2],
  ["04-p04-default", "/signal-brief/pattern/p04", 2],
];
const host = new URL(BASE).host;
const outside = [];
const failures = [];

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
ctx.on("request", (r) => {
  const u = new URL(r.url());
  if (!["http:", "https:"].includes(u.protocol)) return;
  if (u.host !== host) outside.push(r.url());
});
const p = await ctx.newPage();

async function open(route) {
  const res = await p.goto(BASE + route, { waitUntil: "networkidle" });
  if (!res || res.status() !== 200) failures.push(`${route} → ${res?.status()}`);
  if (res?.headers()["x-robots-tag"]?.includes("noindex") !== true) failures.push(`${route} has no X-Robots-Tag noindex`);
  await p.addStyleTag({ content: "html,body{scroll-behavior:auto !important}" });
  await p.waitForTimeout(400);
}

// The root layout scrolls <body>, not the window.
async function screens(name, max) {
  const total = await p.evaluate(() => Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
  const n = Math.min(max, Math.ceil(total / 820));
  for (let i = 0; i < n; i++) {
    await p.evaluate((y) => {
      document.body.scrollTo(0, y);
      window.scrollTo(0, y);
    }, i * 820);
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(OUT, `${name}-${String(i + 1).padStart(2, "0")}.png`) });
  }
  return n;
}

let count = 0;
for (const [name, route, max] of PAGES) {
  await open(route);
  count += await screens(name, max);
}
// 08 D: each pattern page fits in two screens at most (Full page, the default view).
for (const id of ["p01", "p02", "p03", "p04"]) {
  await open(`/signal-brief/pattern/${id}`);
  const h = await p.evaluate(() => document.querySelector("main").getBoundingClientRect().height);
  if (h > 1800) failures.push(`/signal-brief/pattern/${id} is ${Math.round(h)}px tall (two screens at most)`);
}
// p01 Operations view (R13).
await open("/signal-brief/pattern/p01");
await p.getByRole("button", { name: "Operations view" }).click();
await p.waitForTimeout(300);
await p.screenshot({ path: path.join(OUT, "04-p01-operations.png") });
count++;
// 08 C1: both Breaking cards and every Hot row above the fold at 1440×900.
await open("/signal-brief");
const fold = await p.evaluate(() =>
  Math.max(...[...document.querySelectorAll(".bcard,.row.hot")].map((e) => e.getBoundingClientRect().bottom)),
);
if (fold > 900) failures.push(`brief: Breaking cards and Hot rows end at ${Math.round(fold)}px, below the fold`);
// Ask LisN answer (beat 7), the full-window period, and both drawers.
await open("/signal-brief");
const askInput = p.getByRole("textbox", { name: "Ask LisN about your customers" });
await askInput.click();
await askInput.fill("Where is clear and upfront under strain");
await askInput.press("Enter");
await p.waitForTimeout(300);
if (!(await p.locator(".askdrop").getByText("In Savings for NatWest and Royal Bank of Scotland").count())) failures.push("Ask LisN intent 2 answer missing");
await p.screenshot({ path: path.join(OUT, "07-ask-clear-and-upfront.png") });
await askInput.fill("banana weather");
await askInput.press("Enter");
await p.waitForTimeout(300);
if (!(await p.getByText("I can't answer that from this demo dataset").count())) failures.push("Ask LisN no-match reply missing");
await p.keyboard.press("Escape");
await open("/signal-brief");
await p.getByRole("button", { name: /Full window/ }).click();
await p.waitForTimeout(300);
const BUNDLE = JSON.parse(fs.readFileSync(path.resolve("data/out/natwest_v3/bundle.json"), "utf-8"));
const fullVolumes = BUNDLE.strip.byPeriod.full.volumesLine;
if (!(await p.getByText(fullVolumes).count())) failures.push(`Full-window strip does not show "${fullVolumes}"`);
await p.screenshot({ path: path.join(OUT, "08-brief-full-window.png") });
await p.getByRole("button", { name: "Last 14 days" }).click();
await open("/signal-brief/pattern/p01");
await p.locator(".foot").getByRole("button", { name: "Why LisN flagged this" }).click();
await p.waitForTimeout(300);
await p.screenshot({ path: path.join(OUT, "09-drawer-why-p01.png") });
await open("/signal-brief");
await p.locator(".foot").getByRole("button", { name: "How this is measured" }).click();
await p.waitForTimeout(300);
await p.screenshot({ path: path.join(OUT, "09-drawer-how-measured.png") });
count += 4;

// Phone width: the brief must not scroll sideways.
await p.setViewportSize({ width: 390, height: 844 });
for (const route of [...PAGES.map((x) => x[1]), "/signal-brief/pattern/p01", "/signal-brief/pattern/p02?step=since"]) {
  await open(route);
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) failures.push(`${route} scrolls sideways at 390px by ${overflow}px`);
}
await open("/signal-brief");
await p.screenshot({ path: path.join(OUT, "10-brief-390.png") });
count++;

await b.close();
console.log(`qa_v3: ${count} screens in docs/shots`);
console.log(`qa_v3: ${outside.length} request(s) outside ${host}${outside.length ? `: ${[...new Set(outside)].slice(0, 5).join(", ")}` : ""}`);
for (const f of failures) console.log(`FAIL ${f}`);
console.log(`qa_v3: ${failures.length} failure(s)`);
process.exit(failures.length || outside.length ? 1 : 0);
