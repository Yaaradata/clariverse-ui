import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { BBFrame } from "@/components/natwest-bb/Frame";
import { loadBB } from "@/lib/natwest-bb/load";

/** The V4 fonts (OFL, in the repo), so the page loads no outside font. */
const outfit = localFont({
  src: [
    {
      path: "../signal-brief-v4/fonts/outfit-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../signal-brief-v4/fonts/outfit-latin-500-normal.woff2",
      weight: "500",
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
const mono = localFont({
  src: [
    {
      path: "../signal-brief-v4/fonts/jetbrains-mono-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../signal-brief-v4/fonts/jetbrains-mono-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../signal-brief-v4/fonts/jetbrains-mono-latin-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LiSN · Customer Signal Brief · NatWest Business Banking",
  icons: { icon: "/natwest-v3/yaaralabs-logo.png" },
  robots: { index: false, follow: false, nocache: true },
};

export default function BusinessBankingLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`${outfit.variable} ${mono.variable}`}>
      <BBFrame bundle={loadBB()}>{children}</BBFrame>
    </div>
  );
}
