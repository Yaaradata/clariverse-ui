import type { CcoLeakRow } from "@/lib/natwest-pulse/cco";
import { C } from "../primitives";
import { FILL, fmtN } from "./kit";

/**
 * LeakageSlope (brief v2 §3, §4.6): per product, dissatisfaction expressed (left axis) to complaints logged (right
 * axis). The steepest drop is red and labelled on both sides; the others are grey and labelled on the right only.
 */
export function LeakageSlope({
  rows,
  steepest,
}: {
  rows: CcoLeakRow[];
  steepest: string | null;
}) {
  const W = 520;
  const H = 470;
  const x0 = 70;
  const x1 = 290;
  const top = 26;
  const bottom = H - 16;
  const max = Math.max(1, ...rows.map((r) => r.expressed));
  const y = (v: number) => bottom - (v / max) * (bottom - top);
  // Right-hand labels: spread so they never overlap.
  const labels = rows
    .map((r) => ({ r, y: y(r.logged) }))
    .sort((a, b) => a.y - b.y)
    .reduce<{ r: CcoLeakRow; y: number }[]>((acc, l) => {
      const prev = acc[acc.length - 1];
      acc.push({ ...l, y: prev && l.y - prev.y < 15 ? prev.y + 15 : l.y });
      return acc;
    }, []);
  return (
    <svg
      data-testid="leakage-slope"
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label="Dissatisfaction expressed and logged as complaints, by product"
      style={{ display: "block", maxHeight: 440 }}
    >
      <text
        x={x0}
        y={14}
        textAnchor="middle"
        fontSize={12}
        fill={C.textMut}
        letterSpacing="0.05em"
      >
        EXPRESSED
      </text>
      <text
        x={x1}
        y={14}
        textAnchor="middle"
        fontSize={12}
        fill={C.textMut}
        letterSpacing="0.05em"
      >
        LOGGED
      </text>
      <line
        x1={x0}
        x2={x0}
        y1={top}
        y2={bottom}
        stroke={C.border}
        strokeWidth={2}
      />
      <line
        x1={x1}
        x2={x1}
        y1={top}
        y2={bottom}
        stroke={C.border}
        strokeWidth={2}
      />
      {rows.map((r) => {
        const hot = r.id === steepest;
        return (
          <g key={r.id}>
            <title>{`${r.label}: ${fmtN(r.expressed)} expressed, ${fmtN(r.logged)} logged, ${fmtN(r.leak)} not on the register`}</title>
            <line
              x1={x0}
              x2={x1}
              y1={y(r.expressed)}
              y2={y(r.logged)}
              stroke={hot ? FILL.red : C.textDim}
              strokeWidth={hot ? 3 : 1.5}
            />
            <circle
              cx={x0}
              cy={y(r.expressed)}
              r={3.5}
              fill={hot ? FILL.red : C.textDim}
            />
            <circle
              cx={x1}
              cy={y(r.logged)}
              r={3.5}
              fill={hot ? FILL.red : C.textDim}
            />
          </g>
        );
      })}
      {labels.map(({ r, y: ly }) => (
        <text
          key={r.id}
          x={x1 + 10}
          y={ly + 4}
          fontSize={12}
          fontWeight={r.id === steepest ? 700 : 400}
          fill={r.id === steepest ? FILL.red : C.textSec}
        >
          {r.id === steepest
            ? `${r.label} ${fmtN(r.expressed)} → ${fmtN(r.logged)}`
            : `${r.label} ${fmtN(r.logged)}`}
        </text>
      ))}
    </svg>
  );
}
