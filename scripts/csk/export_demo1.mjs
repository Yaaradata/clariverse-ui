// One offline HTML file of the Demo 1 story screens, and a PDF of every state when Playwright is found.
// node scripts/csk/export_demo1.mjs <tools folder> <output folder> [another demo.json]
// The tools folder needs: npm install esbuild playwright   (keep it outside the repo)
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const [tools, out, other] = process.argv.slice(2).map((p) => path.resolve(p));
if (!out) throw new Error("Usage: export_demo1.mjs <tools folder> <output folder>");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const front = path.join(root, "frontend");
const need = createRequire(path.join(tools, "package.json"));
const data = other ?? path.join(root, "data/out/csk/demo.json");
const demo = JSON.parse(fs.readFileSync(data, "utf-8"));

const js = need("esbuild").buildSync({
  stdin: {
    contents: `import { createRoot } from "react-dom/client";
import { Deck } from "@/components/csk/demo1/Deck";
import demo from ${JSON.stringify(data)};
createRoot(document.getElementById("root")).render(<Deck demo={demo} />);`,
    loader: "tsx",
    resolveDir: front,
  },
  bundle: true,
  minify: true,
  write: false,
  jsx: "automatic",
  charset: "utf8",
  alias: { "@": front },
  define: { "process.env.NODE_ENV": '"production"' },
}).outputFiles[0].text.replaceAll("</script", "<\\/script");
const font = (w) =>
  `@font-face{font-family:Outfit;font-weight:${w};src:url(data:font/woff2;base64,${fs
    .readFileSync(path.join(front, `app/signal-brief-v4/fonts/outfit-latin-${w}-normal.woff2`))
    .toString("base64")}) format("woff2")}`;
const name = demo.reviewMode ? "LiSN-Demo1-REVIEW" : "LiSN-Demo1-FINAL";
fs.mkdirSync(out, { recursive: true });
const html = path.join(out, `${name}.html`);
fs.writeFileSync(
  html,
  `<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>LiSN · Three connections</title><style>:root{--font-outfit:Outfit}body{margin:0}${[400, 600, 700].map(font).join("")}</style><div id="root"></div><script>${js}</script></html>`,
);
console.log(html, `${Math.round(fs.statSync(html).size / 1024)} KB`);

let chromium;
try {
  ({ chromium } = need("playwright"));
} catch {
  console.log("No PDF: playwright is not in the tools folder");
}
if (chromium) {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, offline: true, reducedMotion: "reduce" });
  const states = ["open.0"];
  for (const s of demo.stories.filter((x) => x.show_screen)) states.push(`${s.id}.5`, `${s.id}.6`, `${s.id}.7`);
  states.push("hold.0", "thursday.0", "close.0");
  const shots = [];
  for (const s of states) {
    await page.goto("about:blank");
    await page.goto(`${pathToFileURL(html)}#${s}`);
    await page.waitForSelector(".d1 .slide");
    await page.evaluate(() => document.fonts.ready);
    shots.push((await page.screenshot({ type: "png" })).toString("base64"));
  }
  await page.setContent(
    `<style>@page{size:1600px 900px;margin:0}body{margin:0}img{display:block;width:1600px;height:900px;break-after:page}img:last-child{break-after:auto}</style>${shots.map((s) => `<img src="data:image/png;base64,${s}">`).join("")}`,
  );
  const pdf = path.join(out, `${name}.pdf`);
  await page.pdf({ path: pdf, width: "1600px", height: "900px", printBackground: true });
  await browser.close();
  console.log(pdf, `${states.length} pages`);
}
