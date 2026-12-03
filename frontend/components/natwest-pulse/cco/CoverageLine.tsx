"use client";

import { useSearchParams } from "next/navigation";

import { C } from "../primitives";

/**
 * NW-D118 coverage line, under the page subtitle on /cco and /mds-office: what LisN read in the selected window,
 * against a manual QA sample at 1% (a stated comparison, not the bank's figure). One line, body text.
 */
export function CoverageLine({
  lines,
  fallback,
}: {
  lines: Record<string, string>;
  fallback: string;
}) {
  const sp = useSearchParams();
  const id = sp?.get("period") ?? fallback;
  const line = lines[id] ?? lines[fallback];
  if (!line) return null;
  return (
    <p
      data-testid="coverage-line"
      title="Every contact and public post in the selected window that LisN read and classified. The 1% figure is what a manual quality sample of the same contacts would cover, for comparison."
      style={{
        margin: "-6px 0 0",
        fontSize: 14,
        color: C.textSec,
        lineHeight: 1.45,
      }}
    >
      {line}
    </p>
  );
}
