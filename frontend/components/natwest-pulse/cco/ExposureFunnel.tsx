import type { CcoFunnelStep } from "@/lib/natwest-pulse/cco";
import { C, MONO, tint } from "../primitives";
import { DeltaText, FILL, fmtN, LABEL_CAPS } from "./kit";

const STEP_FILL: Record<string, string> = {
  open: FILL.blue,
  brink: FILL.orange,
  eligible: FILL.red,
  unhappy: FILL.purple,
  awaiting_io: tint(FILL.purple, 0.6),
};

/**
 * ExposureFunnel (brief v2 §3, §4.5): the register's states left to right, block height proportional to the count,
 * a delta under each, and the £ exposure line beneath (count × average redress for the step).
 */
export function ExposureFunnel({
  steps,
  totalLabel,
  since,
}: {
  steps: CcoFunnelStep[];
  totalLabel: string;
  since: string;
}) {
  const max = Math.max(1, ...steps.map((s) => s.count));
  const grid = {
    display: "grid",
    gridTemplateColumns: `repeat(${steps.length}, minmax(110px, 1fr))`,
    gap: 10,
    minWidth: 600,
  } as const;
  return (
    <div data-testid="exposure-funnel" style={{ overflowX: "auto" }}>
      <div style={{ ...grid, alignItems: "end" }}>
        {steps.map((s, i) => (
          <div
            key={s.id}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 4,
              position: "relative",
            }}
          >
            <span
              style={{
                fontFamily: MONO,
                fontSize: 20,
                fontWeight: 800,
                color: C.text,
              }}
            >
              {fmtN(s.count)}
            </span>
            <span style={{ ...LABEL_CAPS, minHeight: 32, lineHeight: 1.3 }}>
              {s.label}
            </span>
            <span>
              <DeltaText value={s.delta} />{" "}
              <span style={{ fontSize: 12, color: C.textMut }}>{since}</span>
            </span>
            <div
              title={`${s.label}: ${fmtN(s.count)}`}
              style={{
                height: Math.max(18, (s.count / max) * 120),
                background: STEP_FILL[s.id] ?? FILL.track,
                borderRadius: 6,
              }}
            />
            {i < steps.length - 1 ? (
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  right: -10,
                  bottom: 8,
                  width: 10,
                  height: 2,
                  background: C.borderLight,
                }}
              />
            ) : null}
          </div>
        ))}
      </div>
      <div
        style={{
          ...grid,
          marginTop: 10,
          paddingTop: 8,
          borderTop: `1px solid ${C.border}`,
          alignItems: "baseline",
        }}
      >
        {steps.map((s) => (
          <span
            key={s.id}
            style={{
              fontFamily: MONO,
              fontSize: 13.5,
              fontWeight: 700,
              color: C.textSec,
            }}
          >
            {s.gbp_label}
          </span>
        ))}
      </div>
      <div
        style={{
          textAlign: "right",
          marginTop: 6,
          fontSize: 14,
          color: C.text,
        }}
      >
        <strong>
          Total exposure <span style={{ fontFamily: MONO }}>{totalLabel}</span>
        </strong>
      </div>
    </div>
  );
}
