import type { CSSProperties } from "react";

import type { CcoHeatRow, DutyState } from "@/lib/natwest-pulse/cco";
import { C, MONO, tint } from "../primitives";
import { FILL, LABEL_CAPS } from "./kit";

const CELL: Record<DutyState, { bg: string; color: string }> = {
  strain: { bg: FILL.purple, color: "#fff" },
  building: { bg: tint(FILL.purple, 0.4), color: C.text },
  settling: { bg: tint(FILL.blue, 0.4), color: C.text },
  quiet: { bg: FILL.track, color: C.textSec },
};

/**
 * OutcomeHeatmap (brief v2 §3, §4.2): the five Consumer Duty outcomes by customer group. Cell colour = status; cell
 * text = the figure that drives it. n-rule (SW-D18): below 3 contacts the figure reads "—" with the count.
 */
export function OutcomeHeatmap({
  groups,
  rows,
}: {
  groups: { id: string; label: string }[];
  rows: CcoHeatRow[];
}) {
  const grid: CSSProperties = {
    display: "grid",
    gridTemplateColumns: `minmax(170px, 1.4fr) repeat(${groups.length}, minmax(92px, 1fr)) 70px`,
    gap: 6,
    alignItems: "stretch",
    minWidth: 760,
  };
  return (
    <div data-testid="outcome-heatmap" style={{ overflowX: "auto" }}>
      <div style={grid}>
        <span />
        {groups.map((g) => (
          <span key={g.id} style={{ ...LABEL_CAPS, alignSelf: "end" }}>
            {g.label}
          </span>
        ))}
        <span style={{ ...LABEL_CAPS, alignSelf: "end" }}>Evidence</span>
        {rows.map((r) => (
          <Row key={r.id} r={r} />
        ))}
      </div>
    </div>
  );
}

function Row({ r }: { r: CcoHeatRow }) {
  return (
    <>
      <div style={{ minWidth: 0, padding: "4px 0" }}>
        <strong style={{ fontSize: 14, color: C.text }}>{r.label}</strong>
        <div style={{ fontSize: 12.5, color: C.textMut, lineHeight: 1.35 }}>
          {r.plain}
        </div>
      </div>
      {r.cells.map((c) => {
        const tone = CELL[c.state];
        const tip = [
          `${r.label} · ${c.label}`,
          `${r.driver}: ${c.figure === null ? `— (${c.n} contacts)` : `${c.figure}%`}${c.indicative ? " · indicative" : ""}`,
          r.patterns.length
            ? `Patterns: ${r.patterns.join("; ")}`
            : "No pattern routed",
          `Evidence: ${r.evidence.join(" ") || "none this window"}`,
          r.changed,
        ].join("\n");
        return (
          <div
            key={c.group}
            title={tip}
            style={{
              background: tone.bg,
              color: tone.color,
              borderRadius: 8,
              padding: "8px 10px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 2,
              cursor: "help",
              minWidth: 0,
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700 }}>
              {c.figure === null ? `— (${c.n})` : `${c.figure}%`}
              {c.indicative ? "*" : ""}
            </span>
            <span
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                opacity: 0.9,
              }}
            >
              {r.driver}
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {c.label}
            </span>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {["P", "I"].map((m) =>
          r.evidence.includes(m) ? (
            <span
              key={m}
              title={m === "P" ? "Public evidence" : "Internal evidence"}
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: C.textSec,
                border: `1px solid ${C.borderLight}`,
                borderRadius: 6,
                width: 22,
                height: 22,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {m}
            </span>
          ) : null,
        )}
      </div>
    </>
  );
}
