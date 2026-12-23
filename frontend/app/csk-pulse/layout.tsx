import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";

import { CskFrame } from "@/components/csk/Frame";
import { loadCsk } from "@/lib/csk/load";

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
const mono = localFont({
  src: [
    {
      path: "../signal-brief-v4/fonts/jetbrains-mono-latin-700-normal.woff2",
      weight: "700",
    },
  ],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LiSN · Auction brief · Chennai Super Kings",
  robots: { index: false, follow: false, nocache: true },
};

export default function CskLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${outfit.variable} ${mono.variable}`}>
      <CskFrame bundle={loadCsk()}>{children}</CskFrame>
    </div>
  );
}
