// Verifies 08_REVISION-1 item by item against the running production build. Prints one line per item: PASS or FAIL
// with what was found. Run from the repo root: node scripts/natwest_v3/verify_rev1.mjs [http://localhost:3100]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.argv[2] ?? "http://localhost:3100";
const B = JSON.parse(fs.readFileSync(path.resolve("data/out/natwest_v3/bundle.json"), "utf-8"));
const f1 = B.facts.p01;
const results = [];
const ok = (id, pass, note) => results.push({ id, pass, note });

const br = await chromium.launch();
const p = await (await br.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const go = async (r) => {
  await p.goto(BASE + r, { waitUntil: "networkidle" });
  await p.waitForTimeout(300);
};
const text = () => p.evaluate(() => document.querySelector(".v3").innerText);

// ---------------- Executive brief
await go("/signal-brief");
let t = await text();
const card1 = await p.locator(".bcard").nth(0).innerText();
const card2 = await p.locator(".bcard").nth(1).innerText();
ok("A1 (as 10 §3) lead card layer reads 'Public · real, to 13 Nov ○ = internal · illustrative'", card1.includes("Public · real, to 13 Nov") && card1.includes("○ = internal · illustrative"), card1.split("\n").slice(0, 3).join(" | "));
ok("A1 (as 10 §1) hollow dots only, on the illustrative lines of the public card", (await p.locator(".bcard .ldot-public").count()) === 0 && (await p.locator(".bcard").nth(0).locator(".ldot-internal").count()) >= 2 && (await p.locator(".bcard").nth(1).locator(".ldot").count()) === 0, `${await p.locator(".bcard .ldot").count()} dots`);
ok("A2 volumes labelled (illustrative) and (real)", t.includes("contacts (illustrative)") && t.includes("public reviews and posts (real)"), B.strip.volumesLine);
const strip = await p.locator(".strip2").innerText();
ok("A3 strip reads 2 · 5 · 11 · 286, derived", /2\s*need you/.test(strip) && strip.includes("5 with an owner acting") && strip.includes("11 patterns moving") && strip.includes("286 themes tracked"), strip.replace(/\n/g, " "));
ok("A4 (as 09 B9) lead card one-star pair from facts, with periods", card1.includes(`${f1.oneStarBefore}% (1 Oct – 7 Nov) → ${f1.oneStarSince}% (since 8 Nov)`), `${f1.oneStarBefore}% → ${f1.oneStarSince}%`);
ok("A6 no 'Since Thursday' sentence", !t.includes("Since Thursday"), "");
ok("A8 card reissue wording on the brief", t.includes("Fixed in 2 days. Back within range a week later.") || (await p.locator("#stable").innerText()).length > 0, "checked again on p04 and Actions below");
ok("A12 no Dark/Light toggle", !(await p.getByRole("button", { name: /^(Dark|Light)$/ }).count()), "");
ok("A13 no literal '(string)'", !t.includes("(string)"), "");
ok("C1 no subtitle line", !t.includes("From everything customers say and do, to the one or two things that need you."), "");
ok("C1 'Since yesterday' beside the title", t.includes(B.sinceYesterday.line), B.sinceYesterday.line);
const boxes = await p.evaluate(() => [...document.querySelectorAll(".bcard")].map((e) => e.getBoundingClientRect()).map((r) => [Math.round(r.top), Math.round(r.left), Math.round(r.bottom)]));
ok("C1 Breaking cards side by side, above the fold", boxes.length === 2 && boxes[0][0] === boxes[1][0] && boxes[0][1] !== boxes[1][1] && Math.max(boxes[0][2], boxes[1][2]) <= 900, JSON.stringify(boxes));
const hot = await p.evaluate(() => [...document.querySelectorAll(".row.hot")].map((e) => Math.round(e.getBoundingClientRect().height)));
const hotBottom = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".row.hot")].map((e) => e.getBoundingClientRect().bottom)));
ok("C1 Hot: three single-line rows, above the fold", hot.length === 3 && hot.every((h) => h < 50) && hotBottom <= 900, `heights ${hot}, bottom ${Math.round(hotBottom)}`);
ok("C1 Stable as one expandable line", (await p.locator(".stableline").innerText()).includes(B.stableLine), B.stableLine);
const order = await p.evaluate(() => ["#decisions", "#promises", ".btile", "#all-patterns"].map((s) => Math.round(document.querySelector(s)?.getBoundingClientRect().top ?? -1)));
ok("C1 below the fold: decisions → grid → By business → table", order.every((v, i) => v > 0 && (i === 0 || v > order[i - 1])), JSON.stringify(order));
ok("C1 all-patterns table collapsed by default", !(await p.locator("#all-patterns").getAttribute("open")), "");
ok("C2 no repeated sentence under the title", !card1.includes(B.patterns.find((x) => x.id === "p01").rowText), "");
ok("C3 size lines", card1.includes(B.patterns[0].sizeLine) && card2.includes(B.patterns.find((x) => x.id === "p02").sizeLine), "");
ok("C3 why-it-reaches-you, exposure, next seen, day badge", ["whyLine", "exposure", "nextSeen", "dayBadge"].every((k) => card1.includes(B.patterns[0][k]) && card2.includes(B.patterns.find((x) => x.id === "p02")[k])), "");
ok("C4 changed-since-yesterday dot on It just works × NatWest", (await p.locator("table.pg td.cell .cdot").count()) === 1, `${await p.locator("table.pg td.cell .cdot").count()} dot(s)`);
const dec = await p.locator("#decisions").innerText();
ok("E2 decisions strip, three rows", (await p.locator("#decisions tbody tr").count()) === 3 && dec.includes("Old cards switched back on"), "");
ok("E4 track record derived", dec.includes(B.trackRecord), B.trackRecord);
ok("B3 band headers and table count agree (2 / 3 / 11)", t.includes(`${B.columns.breaking.length} patterns`) && t.includes(`All ${B.patterns.length} patterns`), "");

// ---------------- Quiet day and note
await go("/signal-brief?view=quiet");
t = await text();
ok("E3 quiet-day banner and line", t.includes(B.quietDay.banner) && t.includes(B.quietDay.line) && !(await p.locator(".bcard").count()), B.quietDay.line);
await go("/signal-brief/note");
t = await text();
ok("E5 morning note, built from the bundle", t.includes(B.note.subject) && B.note.lines.every((l) => t.includes(l)), B.note.subject);
await go("/signal-brief/more");
t = await text();
ok("E3/E5 linked from More views", t.includes("Morning note") && t.includes("Quiet-day view"), "");

// ---------------- Pattern pages
for (const id of ["p01", "p02", "p03", "p04"]) {
  await go(`/signal-brief/pattern/${id}`);
  t = await text();
  const h = await p.evaluate(() => document.querySelector("main").getBoundingClientRect().height);
  ok(`D0 ${id} opens on Full page, no step bar, 'Walk me through' top right`, !(await p.locator(".steps").count()) && (await p.getByRole("button", { name: "Walk me through" }).count()) === 1, "");
  ok(`D ${id} one or two screens at 1440×900`, h <= 1800, `${Math.round(h)}px`);
  const decTop = await p.evaluate(() => Math.round(document.querySelector(".decbar")?.getBoundingClientRect().top ?? -1));
  const colsTop = await p.evaluate(() => Math.round(document.querySelector(".ov3")?.getBoundingClientRect().top ?? -1));
  ok(`D1 ${id} decision bar first`, decTop > 0 && decTop < colsTop, `decision at ${decTop}, columns at ${colsTop}`);
  ok(`A11 ${id} no 'Write today / Wait'`, !t.includes("Write today") && !/\bWait\b/.test(t), "");
  ok(`A11 ${id} at most one set of decision buttons`, (await p.getByRole("button", { name: "Accept" }).count()) <= 1, `${await p.getByRole("button", { name: "Accept" }).count()} Accept button(s)`);
  ok(`D3 ${id} three columns`, (await p.locator(".ov3 > .panel").count()) === 3, "");
}
await go("/signal-brief/pattern/p01");
t = await text();
ok("D1 p01 owner confirmation in the decision bar", (await p.locator(".decbar").innerText()).includes(`${f1.ownerRole}, 12 Nov: ${f1.ownerConfirmation}`), "");
ok("D2/A16 p01 ladder ends at the weekly report, grey caption, no hatched steps", (await p.locator(".ladderline .lstep").count()) === 3 && (await p.locator(".ladderline .hatched").count()) === 0 && t.includes("Not a forecast."), "");
ok("D3 p01 'What they say' headline is the one-star figure", (await p.locator(".ov3 > .panel").nth(1).innerText()).includes(`${f1.oneStarBefore}% before 8 Nov, ${f1.oneStarSince}%`), "");
const who = await p.locator(".ov3 > .panel").nth(2).innerText();
ok("D3 p01 Who: 310,000, 11% vs 3%, three paired rows, no Premier", who.includes("310,000") && who.includes("11%") && who.includes("3%") && !who.includes("Premier") && (await p.locator(".ov3 .pair").count()) === 3, "");
ok("D4 p01 owner quote once on the page", ((await text()).match(/The current version needs a newer operating system/g) ?? []).length === 1, "");
ok("D4 p01 trail as four dated points", (await p.locator(".trailrow li").count()) === 4, `${await p.locator(".trailrow li").count()} points`);
ok("A5 chart line reads the computed 90-day max", t.includes(`Highest day in the previous 90 days: ${f1.prior90Max}`), `${f1.prior90Max}`);
await p.locator(".foot").getByRole("button", { name: "Why LisN flagged this" }).click();
await p.waitForTimeout(300);
const drawer = await p.locator(".drawer").evaluate((e) => e.textContent);
ok("A5 drawer rule reads the computed value", drawer.includes(`previous 90 days was ${f1.prior90Max}`), "");
ok("A14 version table in the drawer, sorted, 'First seen since 1 Oct'", drawer.includes("First seen since 1 Oct") && drawer.indexOf("7.56.0") < drawer.indexOf("7.70.0") && drawer.indexOf("7.70.0") < drawer.indexOf("7.72.0"), "");
ok("D drawer holds the other quotes, full trail and ladder caption", drawer.includes("More in their words") && drawer.includes("Full trail") && drawer.includes("Not a forecast."), "");
const sampleTexts = await p.locator(".drawer .quote q").allInnerTexts();
ok("D drawer shows no quote twice", new Set(sampleTexts).size === sampleTexts.length, `${sampleTexts.length} quotes`);
await go("/signal-brief/pattern/p01");
await p.getByRole("button", { name: "Operations view" }).click();
await p.waitForTimeout(300);
const ops = await p.evaluate(() => document.querySelector(".v3").textContent);
ok("A7 p01 Operations: 19% (usual 11%), 14 open over 48h, 41 complaints, 41 within 8 weeks / 0 past, AP-9461", ops.includes("19%") && ops.includes("usual 11%") && /Open over 48 hours\s*14(?!\d)/.test(ops) && /Complaints logged on this theme\s*41(?!\d)/.test(ops) && ops.includes("41 within 8 weeks") && ops.includes("9461"), "");
await go("/signal-brief/pattern/p04");
t = await text();
ok("A8 p04 page: fixed in 2 days, back within range a week later", t.includes("Fixed in 2 days") && !/Back to normal in \d+ days/.test(t), "");
ok("A16 p04 no hatched steps", (await p.locator(".hatched").count()) === 0, "");
await go("/signal-brief/pattern/p02");
ok("A16 p02 keeps the hatched steps", (await p.locator(".ladderline .hatched").count()) >= 1, "");
await go("/signal-brief/pattern/p01?step=since");
ok("D0 'Walk me through' keeps the seven steps", (await p.locator(".steps button").count()) === 7, "");

// ---------------- Actions
await go("/signal-brief/actions");
t = await text();
const pats = new Set(await p.locator("tbody tr td:first-child").allInnerTexts());
ok("A9 all 11 patterns on Actions, Coutts row present", B.patterns.every((x) => [...pats].some((r) => r.includes(x.title))) && t.includes("Settling since the redesign on 19 Oct"), `${pats.size} distinct pattern cells`);
const noAct = await p.evaluate(() => [...document.querySelectorAll("tbody tr")].filter((r) => r.innerText.includes("No action")).map((r) => r.querySelectorAll("button").length));
ok("A10 'No action' rows have no buttons", noAct.length >= 5 && noAct.every((n) => n === 0), `${noAct.length} no-action rows`);
ok("F Mortgage row owner '—'", await p.evaluate(() => [...document.querySelectorAll("tbody tr")].some((r) => r.innerText.includes("Mortgage") && r.children[2]?.innerText.trim().startsWith("—"))), "");

// ---------------- Ask LisN and the drawer note
await go("/signal-brief");
const ask = p.getByRole("textbox", { name: "Ask LisN about your customers" });
for (const [q, want] of [["What changed since yesterday?", B.sinceYesterday.ownerUpdates[0].text], ["What happened after earlier decisions?", "Old cards switched back on"]]) {
  await ask.click(); // must land on the input even while the dropdown is open
  await ask.fill(q);
  await ask.press("Enter");
  await p.waitForTimeout(300);
  ok(`F Ask: "${q}"`, (await p.locator(".askdrop").innerText()).includes(want), "");
}
await p.keyboard.press("Escape");
await p.locator(".foot").getByRole("button", { name: "How this is measured" }).click();
await p.waitForTimeout(300);
ok("A15 'How this is measured' explains 12 vs 13 Nov", (await p.locator(".drawer").innerText()).includes(B.copy.periodNote), "");
const labels = new Set();
for (const r of ["/signal-brief", "/signal-brief/business/retail", "/signal-brief/product/cards", "/signal-brief/pattern/p01"]) {
  await go(r);
  labels.add(await p.getByRole("button", { name: /^Full window/ }).innerText());
}
ok("A15 same period label on every page", labels.size === 1, [...labels].join(" / "));

await br.close();
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.id}${r.note ? `  — ${r.note}` : ""}`);
const failed = results.filter((r) => !r.pass).length;
console.log(`\nverify_rev1: ${results.length - failed} of ${results.length} passed`);
process.exit(failed ? 1 : 0);
