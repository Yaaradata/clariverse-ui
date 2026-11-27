// Full-page PNG captures at 1440 wide for 09 S08 and 10 §6, into docs/shots/full/.
// Run from the repo root: node scripts/natwest_v3/capture_full.mjs [http://localhost:3100]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = path.resolve("docs/shots/full");
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith(".png")) fs.unlinkSync(path.join(OUT, f));

const PAGES = [
  ["01-brief-last-14-days", "/signal-brief"],
  ["02-brief-full-window", "/signal-brief", "full"],
  ["03-quiet-day", "/signal-brief?view=quiet"],
  ["04-morning-note", "/signal-brief/note"],
  ["05-retail-banking", "/signal-brief/business/retail"],
  ["06-cards", "/signal-brief/product/cards"],
  ["07-p01-app-update", "/signal-brief/pattern/p01"],
  ["08-p02-maturity-letter", "/signal-brief/pattern/p02"],
  ["09-p03-going-quiet", "/signal-brief/pattern/p03"],
  ["10-p04-card-reissue", "/signal-brief/pattern/p04"],
  ["11-actions", "/signal-brief/actions"],
  ["12-more-views", "/signal-brief/more"],
];

const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
for (const [name, route, period] of PAGES) {
  await p.goto(BASE + route, { waitUntil: "networkidle" });
  if (period === "full") {
    await p.getByRole("button", { name: /^Full window/ }).click();
  }
  await p.addStyleTag({ content: "html,body{scroll-behavior:auto !important;overflow:visible !important;height:auto !important}" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true });
  if (period === "full") await p.getByRole("button", { name: "Last 14 days" }).click();
}
await b.close();
console.log(`capture_full: ${PAGES.length} full-page PNGs in docs/shots/full`);
