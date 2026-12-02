import fs from "node:fs";
import path from "node:path";

import type { Bundle, Evidence } from "./types";

/**
 * Server-side loader. The pipeline writes to the repo root (data/out/app, data/seed); the frontend reads those files at
 * build time, so every figure on screen comes from one seeded dataset.
 */
const ROOT = path.resolve(process.cwd(), "..", "data");
/** IndusInd pulse V4: V3's Jul–Nov data (data/out/indusind_v3, data/seed/indusind_v3); only periods.json is V4's own
 * (data/out/indusind_v4, from scripts/indusind_v4: the 2 Dec UX wording). */
const PUBLIC = "indusind_v3";
const OWN = "indusind_v4";

/** V4 wording on V3's shared data (UX review, 2 Dec): bank words for theme labels; customer quotes are not touched. */
const RELABEL: [string, string][] = [
  ["upgrade and LTF requests", "upgrade and lifetime-free requests"],
];

function read<T>(...parts: string[]): T {
  let text = fs.readFileSync(path.join(ROOT, ...parts), "utf-8");
  for (const [from, to] of RELABEL) text = text.split(from).join(to);
  return JSON.parse(text) as T;
}

/**
 * Post URLs stay in evidence.json on the server, for audit only. They are dropped here, so no page payload can carry a
 * link to the original post (follow-up fix 1); each quote carries a plain place label instead.
 */
function withoutLinks(raw: Record<string, Evidence & { url?: string }>) {
  const out: Record<string, Evidence> = {};
  for (const [id, { url: _url, ...e }] of Object.entries(raw)) out[id] = e;
  return out;
}

let cache: Bundle | null = null;
let stamp = 0;

export function loadBundle(): Bundle {
  // The period figures are regenerated most often: when that file changes, read everything again, so a running dev
  // server never serves data older than the files on disk.
  const changed = fs.statSync(
    path.join(ROOT, "out", OWN, "periods.json"),
  ).mtimeMs;
  if (cache && changed === stamp) return cache;
  stamp = changed;
  cache = {
    themes: read("out", PUBLIC, "themes.json"),
    signals: read("out", PUBLIC, "signals.json"),
    pulse: read("out", PUBLIC, "app_pulse.json"),
    mood: read("out", PUBLIC, "mood.json"),
    briefing: read("out", PUBLIC, "briefing.json"),
    meta: read("out", PUBLIC, "meta.json"),
    evidence: withoutLinks(read("out", PUBLIC, "evidence.json")),
    ask: read("out", PUBLIC, "ask.json"),
    products: read("out", PUBLIC, "products.json"),
    storeSeries: read("out", PUBLIC, "store_series.json"),
    responses: read("out", PUBLIC, "responses.json"),
    v3: read("seed", "indusind_v3", "aggregates.json"),
    periods: read("out", OWN, "periods.json"),
  };
  return cache;
}
