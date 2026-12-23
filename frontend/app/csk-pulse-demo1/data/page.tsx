import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  type BriefMap,
  type CrawlMap,
  DataMap,
} from "@/components/csk/demo1/DataMap";

export const metadata: Metadata = {
  title: "LiSN · Where the data went",
  robots: { index: false, follow: false, nocache: true },
};

/** For the team only. The crawl map stays out of git, so this page exists only where someone has put the file. */
export default function Page() {
  const root = path.resolve(process.cwd(), "../data");
  const file = path.join(root, "out/csk/crawl_map.json");
  if (!fs.existsSync(file)) notFound();
  const map = JSON.parse(fs.readFileSync(file, "utf-8")) as CrawlMap;
  const brief = JSON.parse(
    fs.readFileSync(path.join(root, "seed/csk/demo1/brief_map.json"), "utf-8"),
  ) as BriefMap;
  return <DataMap map={map} brief={brief} />;
}
