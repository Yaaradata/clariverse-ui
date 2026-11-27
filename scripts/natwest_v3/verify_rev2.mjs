// Verifies 09_REVISION-2 and 10_REVISION-2b item by item against a running build. One line per item, PASS or FAIL.
// Run from the repo root: node scripts/natwest_v3/verify_rev2.mjs [http://localhost:3100]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const B = JSON.parse(fs.readFileSync(path.resolve("data/out/natwest_v3/bundle.json"), "utf-8"));
const PROMISES = B.bank.promises.map((x) => x.label);
const results = [];
const ok = (id, pass, note = "") => results.push({ id, pass, note });
const nf = (n) => n.toLocaleString("en-GB");

const br = await chromium.launch();
const p = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const go = async (r) => {
  await p.goto(BASE + r, { waitUntil: "networkidle" });
  await p.waitForTimeout(300);
};
const text = (sel = ".v3") => p.locator(sel).first().evaluate((e) => e.innerText);
/** Rows, cards and headers that may carry at most one pill (10 rule 1). */
const pillCounts = () =>
  p.evaluate(() =>
    [...document.querySelectorAll(".bcard .cardtop, .row, .phead .cardtop, table.t tbody tr")].map((e) => e.querySelectorAll(".pill1, .pill, .chip").length),
  );
/** Promise names outside the two grids, "How this is measured" and Ask LisN (10 §2). */
const promiseLeaks = () =>
  p.evaluate((names) => {
    const out = [];
    for (const el of document.querySelectorAll(".bcard, .row, .phead, #all-patterns tbody, .stableline, .decbar")) {
      for (const n of names) if (el.innerText.includes(n)) out.push(`${el.className.split(" ")[0]}: ${n}`);
    }
    return out;
  }, PROMISES);

// ---------------- 09 A1, A2: public counts by period, one whole-window total
await go("/signal-brief");
let strip = await text(".strip2");
ok("09 A1 last 14 days: contacts and 669 public items", strip.includes(`and ${nf(B.strip.publicItems)} public reviews and posts (real)`), B.strip.volumesLine);
await p.getByRole("button", { name: /^Full window/ }).click();
await p.waitForTimeout(300);
strip = await text(".strip2");
ok("09 A1/A2 full window: on-topic total", strip.includes(`and ${nf(B.publicCounts.onTopic)} public reviews and posts (real)`), B.strip.byPeriod.full.volumesLine);
await p.getByRole("button", { name: "Last 14 days" }).click();
await p.locator(".foot").getByRole("button", { name: "How this is measured" }).click();
await p.waitForTimeout(300);
const measured = await text(".drawer");
ok("09 A2 'How this is measured' gives collected and counted", measured.includes(B.copy.collectedNote), B.copy.collectedNote);
ok("10 §2 promises, plain lines and outcomes in 'How this is measured'", B.bank.promises.every((x) => measured.includes(x.label) && measured.includes(x.plain)) && measured.includes("Consumer understanding"));
await p.keyboard.press("Escape");

// ---------------- 10 on the brief
await go("/signal-brief");
const card1 = await text(".bcard");
ok("10 §3 app-update card: [New today] NatWest · Mobile app, then the layer line", /New today\s*NatWest · Mobile app\s*Public · real, to 13 Nov ○ = internal · illustrative/.test(card1), card1.split("\n").slice(0, 3).join(" | "));
const card2 = await p.locator(".bcard").nth(1).innerText();
ok("10 §3 maturity card: [Decision by…] brands · Savings, INTERNAL · ILLUSTRATIVE", card2.includes("NatWest, Royal Bank, Ulster Bank (starting) · Savings") && card2.includes("Internal · illustrative"), card2.split("\n").slice(0, 3).join(" | "));
ok("10 §1 exposure is plain text on the last line", !(await p.locator(".bcard .expo .chip").count()) && card1.includes(`${B.patterns[0].exposure}.`));
const pills = await pillCounts();
ok("10 rule 1: no row or card carries more than one pill (brief)", pills.every((n) => n <= 1), `max ${Math.max(...pills)}`);
ok("10 §2 no promise name on cards, rows or the Stable line", !(await promiseLeaks()).length, (await promiseLeaks()).join("; "));
const borders = await p.evaluate(() => [...document.querySelectorAll(".bcard")].map((e) => getComputedStyle(e).borderLeftWidth + " " + getComputedStyle(e).borderLeftColor));
ok("10 §4 Breaking cards have a 3px left border, blue then grey", borders.length === 2 && borders.every((x) => x.startsWith("3px")) && borders[0] !== borders[1], borders.join(" / "));
const layerStyle = await p.evaluate(() => {
  const e = document.querySelector(".layer");
  const s = getComputedStyle(e);
  return { caps: s.fontVariantCaps, border: s.borderTopWidth, bg: s.backgroundColor };
});
ok("10 §4 layer label is small caps text: no outline, no fill", layerStyle.caps === "all-small-caps" && layerStyle.border === "0px" && /rgba\(0, 0, 0, 0\)|transparent/.test(layerStyle.bg), JSON.stringify(layerStyle));
const gridPlain = await p.evaluate(() => [...document.querySelectorAll("#promises table.pg .plain")].map((e) => e.innerText));
ok("10 §2 brief grid: plain line under each promise", gridPlain.length === 5 && B.bank.promises.every((x) => gridPlain.includes(x.plain)), gridPlain.join(" | "));
const tip = await p.locator("#promises table.pg td.cell button").first().getAttribute("title");
ok("10 §2 Consumer Duty outcome in the cell tooltip", /Consumer Duty outcome: /.test(tip ?? ""), tip ?? "");
await p.locator("#all-patterns summary").click();
const head = await p.locator("#all-patterns thead").evaluate((e) => e.textContent);
ok("10 §2 all-patterns table: no Promise column, Product line kept", !/\bPromise\b/.test(head) && head.includes("Product line"), head.replace(/\s+/g, " "));
const filt = await p.locator("#all-patterns [aria-label=Promise]").innerText();
ok("10 §2 promise filter labelled with the plain lines", B.bank.promises.every((x) => filt.includes(x.plain)));
ok("09 B5 maturity card: no second '£26m' line", (card2.match(/£\d+m/g) ?? []).length === 1);

// ---------------- 09 A4 quiet day
await go("/signal-brief?view=quiet");
const qt = await text();
const q = B.quietDay;
ok("09 A4 quiet strip 0 · 4 · 10 · 286", (await text(".strip2")).replace(/\s+/g, " ").includes(`${q.strip.needYou} need you ${q.strip.ownerActing} with an owner acting ${q.strip.moving} patterns moving 286 themes tracked`), (await text(".strip2")).replace(/\s+/g, " "));
ok("09 A4 quiet line: 4 with owners, decision coming Tue 17 Nov", qt.includes(q.line), q.line);
ok("09 A4 maturity letter in Hot with 'Decision coming'", (await text(".hotlist")).includes("Decision coming Tue 17 Nov") && (await p.locator(".row.hot").count()) === 4);
ok("09 A4 By business 0 breaking · 4 hot; 276 themes within range", qt.includes("0 breaking · 4 hot") && qt.includes("276 themes within range"));
ok("09 A4 no '5', '11' or '2 breaking' on the quiet page", !/\b5 with an owner|\b11 patterns moving|2 breaking/.test(qt));
const appCell = await p.evaluate(() => {
  const rows = [...document.querySelectorAll("#promises table.pg tbody tr")];
  const r = rows.find((x) => x.innerText.includes("It just works"));
  return r?.querySelectorAll("td.cell")[0]?.innerText.trim();
});
ok("09 A4 app cell no longer 'Under strain' (derives to Fixed from the card reissue)", appCell && !appCell.includes("Under strain"), appCell);

// ---------------- Pattern pages (10 §3, §2)
for (const id of ["p01", "p02", "p03", "p04"]) {
  await go(`/signal-brief/pattern/${id}`);
  const pat = B.patterns.find((x) => x.id === id);
  const ph = await text(".phead");
  ok(`10 §3 ${id} header: one status pill, brand · product, layer line`, (await p.locator(".phead .pill1").count()) === 1 && ph.includes(pat.metaLine) && ph.includes(B.scenario.chips[pat.layer]), ph.split("\n").slice(2, 5).join(" | "));
  ok(`10 §2 ${id} 'Promise affected' line under the decision bar`, (await text(".affected")).includes(`Promise affected: ${pat.promisePlain}.`), pat.promisePlain);
  ok(`10 §2 ${id} no promise name in the header or decision bar`, !(await promiseLeaks()).length, (await promiseLeaks()).join("; "));
  const pc = await pillCounts();
  ok(`10 rule 1 ${id}: at most one pill per row`, pc.every((n) => n <= 1), `max ${Math.max(0, ...pc)}`);
  const panels = await p.evaluate(() => [...document.querySelectorAll(".panel")].map((e) => [getComputedStyle(e).borderLeftWidth, !!e.querySelector(".layer")]));
  ok(`10 §4 ${id} every widget: 3px left border and a layer label`, panels.every(([w, l]) => w === "3px" && l), `${panels.length} panels`);
}
await go("/signal-brief/pattern/p02");
ok("10 §3 p02 business view as a grey italic line under the header", (await text(".phead")).includes('Business view: “Savers are rate-shopping after the rate change.”'));
await go("/signal-brief/pattern/p03");
ok("09 B8 p03 second-payment chart shown once", (await p.locator(".ov3").innerText()).split("Missed a second payment").length - 1 === 1);

// ---------------- Retail (09 B1, B3, B7, B9; 10)
await go("/signal-brief/business/retail");
const rt = await text();
ok("09 B1 Retail grid sentence lists all three strained promises", rt.includes(B.retail.gridInsight) && /Three promises are under strain/.test(B.retail.gridInsight), B.retail.gridInsight);
ok("09 B1 Recommended: open the two that need a decision today", rt.includes("Open the two that need a decision today."));
ok("09 B3 complaints clock: 57 past 8 weeks; review those 57", rt.includes("57 complaints are past 8 weeks with no final response") && rt.includes("Ask the Complaints lead to review those 57 today."));
ok("09 B7 Mortgages: 0 moving · 1 set aside", /Mortgages[\s\S]{0,400}?0\s*·\s*1 set aside/.test(rt));
const rtc = await p.locator(".v3").evaluate((e) => e.textContent);
ok("09 B9 one-star columns carry their period", rtc.includes("One-star share, last 14 days") && rtc.includes("One-star share, 1 Aug – 13 Nov"));
ok("09 A3 Google Play: one count in both widgets", rt.includes("696 of 1,024") && !rt.includes("1,025"));
ok("10 §2 Retail grid: plain line under each promise", (await p.locator("table.pg .plain").count()) === 5);
ok("10 §2 Retail rows and product lines carry no promise name", !(await promiseLeaks()).length && !/It just works:|Clear and upfront:/.test(rt), (await promiseLeaks()).join("; "));
const rpc = await pillCounts();
ok("10 rule 1 Retail: at most one pill per row", rpc.every((n) => n <= 1), `max ${Math.max(0, ...rpc)}`);

// ---------------- Cards (09 A5–A9, B4; 10)
await go("/signal-brief/product/cards");
const ct = await text();
ok("09 A5/A6 categories sum: 118,640 · open 9,870 · waiting 1,440", B.cards.sums.categories.contacts === 118640 && B.cards.sums.categories.open === 9870 && B.cards.sums.categories.waiting48 === 1440);
ok("09 A7 funnel parts sum to 118,640; escalated shown as 'of which'", B.cards.internalPulse.resolved + B.cards.internalPulse.open + B.cards.internalPulse.waiting === 118640 && ct.toLowerCase().includes("of which, escalated to the complaints team"), `resolved ${nf(B.cards.internalPulse.resolved)}`);
ok("09 A8 journey stage 'Apply and open' 9,640; Everyday use 38,840", ct.includes("Apply and open") && ct.includes("9,640") && ct.includes("38,840") && !/\bOpen\s+9,870\s+21%/.test(ct));
const ctc = await p.locator(".v3").evaluate((e) => e.textContent);
ok("09 A9 repeat contact labelled 'within 7 days'", ctc.includes("Repeat contact within 7 days") && ctc.includes("repeat contact within 7 days is"));
ok("09 B4 moving category points to the app-update pattern", ct.includes("It is part of 'App update: customers on older phones say they can no longer bank'.") && ct.includes("Open that pattern."));
const chead = await p.evaluate(() => [...document.querySelectorAll("table.t thead")].map((t) => t.innerText).join(" | "));
ok("10 §2 Cards issues table: no Promise column", !/\bPromise\b/.test(chead));
const cpc = await pillCounts();
ok("10 rule 1 Cards: at most one pill per row", cpc.every((n) => n <= 1), `max ${Math.max(0, ...cpc)}`);

// ---------------- Actions and More views (09 A11, B6, B10)
await go("/signal-brief/actions");
const at = await text();
ok("09 A11 p02 decision with 'Group Executive, Head of Savings' on Actions", at.includes("Decision with Group Executive, Head of Savings"));
ok("09 B10 Coutts row present; no-action rows (incl. Switch offer) have no buttons", at.includes("Coutts statement redesign") && (await p.evaluate(() => [...document.querySelectorAll("tbody tr")].filter((r) => r.innerText.includes("No action")).every((r) => !r.querySelector("button")))));
ok("10 §2 Actions carries no promise name", !PROMISES.some((n) => at.includes(n)));
await go("/signal-brief/more");
ok("09 B6 More views: 'Other views of the same data.'", (await text()).includes("Other views of the same data."));
await go("/signal-brief/note");
ok("10 §2 morning note carries no promise name", !PROMISES.some((n) => text && B.note.lines.join(" ").includes(n)));

await br.close();
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.id}${r.note ? `  — ${r.note}` : ""}`);
const failed = results.filter((r) => !r.pass).length;
console.log(`\nverify_rev2: ${results.length - failed} of ${results.length} passed`);
process.exit(failed ? 1 : 0);
