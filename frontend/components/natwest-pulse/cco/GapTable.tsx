import type { CSSProperties } from "react";

import type { CcoGapRow } from "@/lib/natwest-pulse/cco";
import { C, MONO } from "../primitives";
import { BODY_GREY, FILL, fmtN, OutlineChip, TrackBar } from "./kit";

const TH: CSSProperties = {
  padding: "8px 10px",
  color: C.textMut,
  fontWeight: 600,
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  verticalAlign: "bottom",
};
const TD: CSSProperties = {
  padding: "8px 10px",
  color: C.textSec,
  verticalAlign: "middle",
};
const NUM: CSSProperties = {
  ...TD,
  textAlign: "right",
  fontFamily: MONO,
  fontWeight: 700,
  whiteSpace: "nowrap",
};

/**
 * GapTable (NW-D117, replaces the GapDumbbell of §4.4): seven measures, worst gap first, in the Table style. The gap is
 * always a word and a number ("Worse by 7.3 pts", "Better by 5.5", "Same"), red / green by the measure's fixed
 * direction, never by the sign of the subtraction. The paired bars are scaled per row to its larger value.
 */
export function GapTable({ rows }: { rows: CcoGapRow[] }) {
  return (
    <div data-testid="gap-table">
      <div
        style={{
          overflowX: "auto",
          border: `1px solid ${C.border}`,
          borderRadius: 10,
        }}
      >
        <table
          style={{
            width: "100%",
            minWidth: 600,
            borderCollapse: "collapse",
            fontSize: 13.5,
            tableLayout: "fixed",
          }}
        >
          <colgroup>
            <col style={{ width: "30%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "24%" }} />
          </colgroup>
          <thead>
            <tr style={{ background: C.cardAlt }}>
              <th style={{ ...TH, textAlign: "left" }}>Measure</th>
              <th style={{ ...TH, textAlign: "right" }}>All customers</th>
              <th style={{ ...TH, textAlign: "right" }}>Vulnerable</th>
              <th style={{ ...TH, textAlign: "left" }}>Gap</th>
              <th style={{ ...TH, textAlign: "left" }}>All · vulnerable</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const max = Math.max(r.all, r.vulnerable) || 1;
              const tip = `${r.label} (${r.unit_line})\nAll customers ${r.all_label} · n ${fmtN(r.n_all)} ${r.n_noun}\nVulnerable ${r.vulnerable_label} · n ${fmtN(r.n_vulnerable)} ${r.n_noun}`;
              return (
                <tr
                  key={r.id}
                  data-testid="gap-row"
                  style={{ borderTop: `1px solid ${C.border}` }}
                >
                  <td style={TD}>
                    <strong
                      style={{
                        display: "block",
                        color: C.text,
                        lineHeight: 1.3,
                      }}
                    >
                      {r.label}
                    </strong>
                    <span style={{ fontSize: 12, color: C.textMut }}>
                      {r.unit_line}
                    </span>
                  </td>
                  <td style={{ ...NUM, color: C.text }}>{r.all_label}</td>
                  <td style={{ ...NUM, color: FILL.purple }}>
                    {r.vulnerable_label}
                  </td>
                  <td style={TD}>
                    <OutlineChip
                      label={r.chip}
                      color={
                        r.worse ? FILL.red : r.better ? FILL.green : C.textMut
                      }
                    />
                  </td>
                  <td style={TD}>
                    <div
                      title={tip}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        cursor: "help",
                      }}
                    >
                      <TrackBar
                        share={r.all / max}
                        color={C.textDim}
                        height={5}
                      />
                      <TrackBar
                        share={r.vulnerable / max}
                        color={FILL.purple}
                        height={5}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={{ ...BODY_GREY, fontSize: 12.5, margin: "8px 0 0" }}>
        Gap = vulnerable minus all customers, in the measure's own unit. n =
        contacts in the window from each group.
      </p>
    </div>
  );
}
