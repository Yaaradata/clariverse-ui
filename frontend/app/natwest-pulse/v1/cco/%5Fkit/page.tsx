import { notFound } from "next/navigation";

import { loadCco } from "@/lib/natwest-pulse/load";
import { KitView } from "./KitView";

/**
 * NW-D103 (brief v2 §6, commit 2): the eight CCO instruments with props from the payload's Last 7 days, in dark and
 * light side by side. Development only, not linked: production answers 404.
 */
export const dynamic = "force-dynamic";

export default function CcoKitPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <KitView cco={loadCco()} />;
}
