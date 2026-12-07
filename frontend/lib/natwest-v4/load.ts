import fs from "node:fs";
import path from "node:path";

import type { Bundle } from "./types";

/** Server-only: the frozen v3 bundle, built by scripts/natwest_v3/build_bundle.py. Read at build time; no runtime fetch. */
const FILE = path.resolve(
  process.cwd(),
  "..",
  "data",
  "out",
  "natwest_v4",
  "bundle.json",
);

let cache: Bundle | null = null;
let stamp = 0;

export function loadV3(): Bundle {
  const changed = fs.statSync(FILE).mtimeMs;
  if (cache && changed === stamp) return cache;
  stamp = changed;
  cache = JSON.parse(fs.readFileSync(FILE, "utf-8")) as Bundle;
  return cache;
}
