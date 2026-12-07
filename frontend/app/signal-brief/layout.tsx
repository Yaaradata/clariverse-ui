import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { V3Frame } from "@/components/natwest-v3/Frame";
import { loadV3 } from "@/lib/natwest-v3/load";

/** Fonts from the repository (OFL), so the page loads no outside font (00_NOTE "Vercel"). */
const outfit = localFont({
  src: [
    { path: "./fonts/outfit-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/outfit-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/outfit-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/outfit-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-outfit",
  display: "swap",
});
const mono = localFont({
  src: [
    { path: "./fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/jetbrains-mono-latin-600-normal.woff2", weight: "600" },
    { path: "./fonts/jetbrains-mono-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-mono",
  display: "swap",
});

/** v3 (docs/spec): neutral title and URL, never indexed. The bundle is read at build time; the page makes no fetch. */
export const metadata: Metadata = {
  title: "LiSN · Customer Signal Brief",
  icons: { icon: "/natwest-v3/yaaralabs-logo.png" },
  robots: { index: false, follow: false, nocache: true },
};

export default function SignalBriefLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`${outfit.variable} ${mono.variable}`}>
      <V3Frame bundle={loadV3()}>{children}</V3Frame>
    </div>
  );
}
