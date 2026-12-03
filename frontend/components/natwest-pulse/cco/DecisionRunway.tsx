import { C, MONO } from "../primitives";
import { FILL, fmtN, LABEL_CAPS, Tip } from "./kit";

export type RunwayItem = {
  n: number;
  short: string;
  col: number | null;
  per_day: number | null;
  per_day_label: string | null;
  due: string | null;
  done?: boolean;
};

/**
 * DecisionRunway (brief v2 §3, §4.1): the five working days from today, one marker per decision on its due day and,
 * under it, the cost of waiting from that day to the end of the runway. The red fill is proportional to £ per day.
 */
export function DecisionRunway({
  days,
  items,
  later,
  laterFrom,
}: {
  days: { label: string; today: boolean }[];
  items: RunwayItem[];
  later: number;
  laterFrom: string;
}) {
  const onRunway = items.filter((x) => x.col !== null);
  const max = Math.max(1, ...onRunway.map((x) => x.per_day ?? 0));
  const grid = {
    display: "grid",
    gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))`,
    columnGap: 6,
  } as const;
  return (
    <div
      data-testid="decision-runway"
      style={{ display: "flex", flexDirection: "column", gap: 10 }}
    >
      <div style={grid}>
        {days.map((d) => (
          <div
            key={d.label}
            style={{
              ...LABEL_CAPS,
              borderTop: `2px solid ${d.today ? FILL.purple : C.border}`,
              paddingTop: 6,
              display: "flex",
              gap: 6,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {d.label}
            {d.today ? (
              <span
                style={{
                  fontSize: 11,
                  textTransform: "none",
                  letterSpacing: 0,
                  color: FILL.purple,
                  border: `1px solid ${FILL.purple}`,
                  borderRadius: 999,
                  padding: "0 6px",
                }}
              >
                today
              </span>
            ) : null}
          </div>
        ))}
      </div>
      {onRunway.map((x) => {
        const col = x.col as number;
        const span = days.length - col;
        return (
          <div key={x.n} style={{ ...grid, rowGap: 6 }}>
            <div
              style={{
                gridColumn: `${col + 1} / span ${span}`,
                display: "flex",
                gap: 8,
                alignItems: "flex-start",
                minWidth: 0,
              }}
            >
              <span
                title={`Decision ${x.n}`}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 999,
                  background: x.done ? FILL.green : FILL.purple,
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: MONO,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {x.n}
              </span>
              <span
                style={{
                  fontSize: 13,
                  color: C.textSec,
                  lineHeight: 1.35,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {x.short}
              </span>
            </div>
            <div
              style={{
                gridColumn: `${col + 1} / span ${span}`,
                display: "flex",
                gap: 8,
                alignItems: "center",
                minWidth: 0,
              }}
            >
              <Tip
                text={`Cost of waiting from ${x.due ?? "the due day"}: ${x.per_day_label ?? "not priced"}${
                  x.per_day ? ` (${fmtN(x.per_day)} a day)` : ""
                }`}
              >
                <span
                  style={{
                    display: "block",
                    flex: 1,
                    minWidth: 40,
                    width: "100%",
                    height: 6,
                    background: FILL.track,
                    borderRadius: 999,
                    overflow: "hidden",
                  }}
                >
                  <span
                    style={{
                      display: "block",
                      width: `${Math.max(4, ((x.per_day ?? 0) / max) * 100)}%`,
                      height: "100%",
                      background: FILL.red,
                    }}
                  />
                </span>
              </Tip>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.text,
                  whiteSpace: "nowrap",
                }}
              >
                {x.per_day_label ?? "—"}
              </span>
            </div>
          </div>
        );
      })}
      {later > 0 ? (
        <div style={{ fontSize: 12.5, color: C.textMut, textAlign: "right" }}>
          After {laterFrom}:{" "}
          {items
            .filter((x) => x.col === null)
            .map((x) => `${x.n} · ${x.short}, due ${x.due ?? "—"}`)
            .join("; ")}
        </div>
      ) : null}
    </div>
  );
}
