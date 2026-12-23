import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import localFont from "next/font/local";

import { Deck } from "@/components/csk/demo1/Deck";
import type { Demo } from "@/lib/csk/demo1";

const outfit = localFont({
  src: [
    {
      path: "../signal-brief-v4/fonts/outfit-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../signal-brief-v4/fonts/outfit-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../signal-brief-v4/fonts/outfit-latin-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LiSN · Three connections",
  robots: { index: false, follow: false, nocache: true },
};

export default function Page() {
  const file = path.resolve(process.cwd(), "../data/out/csk/demo.json");
  const demo = JSON.parse(fs.readFileSync(file, "utf-8")) as Demo;
  return (
    <div className={outfit.variable}>
      <Deck demo={demo} />
    </div>
  );
}
