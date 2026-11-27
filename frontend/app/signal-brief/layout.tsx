import type { Metadata } from "next";
import type { ReactNode } from "react";

import { V3Frame } from "@/components/natwest-v3/Frame";
import { loadV3 } from "@/lib/natwest-v3/load";

/** v3 (docs/spec): neutral title and URL, never indexed. The bundle is read at build time; the page makes no fetch. */
export const metadata: Metadata = {
  title: "LisN · Customer Signal Brief",
  robots: { index: false, follow: false, nocache: true },
};

export default function SignalBriefLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <V3Frame bundle={loadV3()}>{children}</V3Frame>;
}
