import type { CcoGapRow } from "@/lib/natwest-pulse/cco";
import { C, MONO } from "../primitives";
import { FILL, fmtN } from "./kit";

const val = (r: CcoGapRow, v: number) => (r.unit === "pts" ? `${v}%` : `${v}`);

/**
 * GapDumbbell (brief v2 §3, §4.4): per measure a grey dot (all customers) and a purple dot (vulnerable) joined by a
 * line, red when vulnerable is worse and green when better; the gap sits at the midpoint.
 */
export function GapDumbbell({ rows }: { rows: CcoGapRow[] }) {
  const perK =
    Math.max(
      0,
      ...rows
        .filter((r) => r.unit !== "pts")
        .flatMap((r) => [r.all, r.vulnerable]),
    ) * 1.15;
  return (
    <div
      data-testid="gap-dumbbell"
      style={{ display: "flex", flexDirection: "column", gap: 12 }}
    >
      <div
        style={{ display: "flex", gap: 14, fontSize: 12.5, color: C.textMut }}
      >
        <Legend color={C.textDim} label="All customers" />
        <Legend color={FILL.purple} label="Vulnerable" />
      </div>
      {rows.map((r) => {
        // One axis per unit, shared by every row in that unit, so a 0.2-point gap reads as small (no per-row stretch).
        const max = r.unit === "pts" ? 100 : perK || 1;
        const a = (r.all / max) * 100;
        const b = (r.vulnerable / max) * 100;
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        const color = r.gap === 0 ? C.textMut : r.worse ? FILL.red : FILL.green;
        const tip = `${r.label}\nAll customers ${val(r, r.all)} (n ${fmtN(r.n_all)})\nVulnerable ${val(r, r.vulnerable)} (n ${fmtN(
          r.n_vulnerable,
        )})${r.prev_gap !== null ? `\nGap in the comparison window: ${r.prev_gap > 0 ? "+" : ""}${r.prev_gap}` : ""}`;
        return (
          <div
            key={r.id}
            title={tip}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(110px, 0.9fr) minmax(0, 2fr)",
              gap: 12,
              alignItems: "center",
              cursor: "help",
            }}
          >
            <span style={{ fontSize: 13, color: C.textSec, lineHeight: 1.3 }}>
              {r.label}
            </span>
            <div style={{ position: "relative", height: 30 }}>
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 19,
                  height: 2,
                  background: FILL.track,
                }}
              />
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  left: `${lo}%`,
                  width: `${hi - lo}%`,
                  top: 18,
                  height: 4,
                  background: color,
                  borderRadius: 999,
                }}
              />
              <Dot left={a} color={C.textDim} />
              <Dot left={b} color={FILL.purple} />
              <span
                style={{
                  position: "absolute",
                  left: `${(lo + hi) / 2}%`,
                  top: 0,
                  transform: "translateX(-50%)",
                  fontFamily: MONO,
                  fontSize: 11.5,
                  fontWeight: 700,
                  color,
                  whiteSpace: "nowrap",
                }}
              >
                {r.gap_label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Dot({ left, color }: { left: number; color: string }) {
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        left: `${left}%`,
        top: 14,
        width: 12,
        height: 12,
        marginLeft: -6,
        borderRadius: 999,
        background: color,
        border: `2px solid ${C.card}`,
      }}
    />
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
      <span
        aria-hidden
        style={{ width: 10, height: 10, borderRadius: 999, background: color }}
      />
      {label}
    </span>
  );
}
