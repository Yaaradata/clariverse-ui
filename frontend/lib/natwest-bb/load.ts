import fs from "node:fs";
import path from "node:path";

import type { Bundle } from "./types";

/** Server-only: the Business Banking bundle, built by scripts/natwest_bb/build_bb.py. Read at build time; no fetch. */
const FILE = path.resolve(
  process.cwd(),
  "..",
  "data",
  "out",
  "natwest_bb",
  "bundle.json",
);

let cache: Bundle | null = null;
let stamp = 0;

export function loadBB(): Bundle {
  const changed = fs.statSync(FILE).mtimeMs;
  if (cache && changed === stamp) return cache;
  stamp = changed;
  cache = JSON.parse(fs.readFileSync(FILE, "utf-8")) as Bundle;
  return cache;
}
