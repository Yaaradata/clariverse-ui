import fs from "node:fs";
import path from "node:path";

import type { Bundle } from "./types";

/** Server-only. Written by scripts/csk/build_csk.py. */
const FILE = path.resolve(
  process.cwd(),
  "..",
  "data",
  "out",
  "csk",
  "bundle.json",
);

export function loadCsk(): Bundle {
  return JSON.parse(fs.readFileSync(FILE, "utf-8")) as Bundle;
}
