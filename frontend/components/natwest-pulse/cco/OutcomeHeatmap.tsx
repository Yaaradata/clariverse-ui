import { type CSSProperties, useState } from "react";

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
  onFlag,
}: {
  groups: { id: string; label: string }[];
  rows: CcoHeatRow[];
  /** NW-D120: on hover a cell offers "Flag as wrong"; the parent shows the form. */
  onFlag?: (target: string) => void;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const grid: CSSProperties = {
    display: "grid",
    gridTemplateColumns: `minmax(170px, 1.4fr) repeat(${groups.length}, minmax(92px, 1fr)) 82px`,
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
          <Row
            key={r.id}
            r={r}
            names={Object.fromEntries(groups.map((g) => [g.id, g.label]))}
            hover={hover}
            setHover={setHover}
            onFlag={onFlag}
          />
        ))}
      </div>
    </div>
  );
}

function Row({
  r,
  names,
  hover,
  setHover,
  onFlag,
}: {
  r: CcoHeatRow;
  names: Record<string, string>;
  hover: string | null;
  setHover: (k: string | null) => void;
  onFlag?: (target: string) => void;
}) {
  return (
    <>
      <div style={{ minWidth: 0, padding: "4px 0" }}>
        <strong style={{ fontSize: 14, color: C.text }}>{r.label}</strong>
        <div style={{ fontSize: 12.5, color: C.textMut, lineHeight: 1.35 }}>
          {r.plain}
        </div>
        <div style={{ fontSize: 12.5, color: C.textSec, marginTop: 2 }}>
          Rate: {r.driver}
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
          `Evidence: ${r.evidence.map((m) => (m === "P" ? "public posts" : "the bank's own contacts")).join(" and ") || "none this window"}`,
          "Colour: the outcome's status from the patterns LisN routed; a group is a step worse when its rate is at least 20% worse than all customers', a step better when 20% better.",
          r.changed,
        ].join("\n");
        return (
          // biome-ignore lint/a11y/noStaticElementInteractions: hover only reveals the Flag as wrong button; the cell's title carries its content
          <div
            key={c.group}
            title={tip}
            onMouseEnter={() => setHover(`${r.id}:${c.group}`)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(`${r.id}:${c.group}`)}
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
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {c.label}
            </span>
            {onFlag && hover === `${r.id}:${c.group}` ? (
              <button
                type="button"
                data-testid="flag-wrong"
                onClick={() =>
                  onFlag(`${r.label} · ${names[c.group] ?? c.group}`)
                }
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  textAlign: "left",
                  fontSize: 12,
                  color: "inherit",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                Flag as wrong
              </button>
            ) : null}
          </div>
        );
      })}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          justifyContent: "center",
        }}
      >
        {["P", "I"].map((m) =>
          r.evidence.includes(m) ? (
            <span
              key={m}
              title={m === "P" ? "Public evidence" : "Internal evidence"}
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: C.textSec,
                border: `1px solid ${C.borderLight}`,
                borderRadius: 6,
                padding: "1px 6px",
                textAlign: "center",
              }}
            >
              {m === "P" ? "Public" : "Internal"}
            </span>
          ) : null,
        )}
      </div>
    </>
  );
}
