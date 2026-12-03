import type { CcoLadder } from "@/lib/natwest-pulse/cco";
import { C, MONO } from "../primitives";
import { CARD, FILL, TrackBar } from "./kit";

/**
 * LeagueLadder (brief v2 §3, §4.3): six banks best first, NatWest's rung highlighted, distance to best and the
 * movement since the previous published period. Published figures only; a missing bank drops its rung.
 */
export function LeagueLadder({ t }: { t: CcoLadder }) {
  const moveColor =
    t.move === "up" ? C.green : t.move === "down" ? C.red : C.textMut;
  return (
    <div
      data-testid="league-ladder"
      title={`${t.title}: ${t.measure}\nNatWest is ${t.rank} of ${t.of} against Lloyds, Barclays, HSBC UK, Monzo and Starling.\nDistance to best: ${t.distance}.${t.movement ? `\nMovement: ${t.movement}.` : ""}\nSource: ${t.source}. Published figures, not the bank's own data.`}
      style={{ ...CARD, display: "flex", flexDirection: "column", gap: 10 }}
    >
      <div>
        <strong style={{ fontSize: 14.5, color: C.text }}>{t.title}</strong>
        <div style={{ fontSize: 12.5, color: C.textMut, lineHeight: 1.35 }}>
          {t.measure}
        </div>
      </div>
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          position: "relative",
        }}
      >
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 10,
            top: 10,
            bottom: 10,
            width: 2,
            background: FILL.track,
          }}
        />
        {t.rungs.map((r) => {
          const nw = r.bank === "NatWest";
          return (
            <li
              key={r.bank}
              style={{
                position: "relative",
                display: "grid",
                gridTemplateColumns: "22px minmax(0, 1fr) auto",
                gap: 8,
                alignItems: "center",
                padding: "4px 6px 4px 0",
                borderRadius: 8,
                background: nw ? C.inner : "transparent",
              }}
            >
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: nw ? C.text : C.textMut,
                  background: C.cardAlt,
                  textAlign: "center",
                  zIndex: 1,
                }}
              >
                {r.rank}
              </span>
              <span
                style={{
                  fontSize: 13.5,
                  color: nw ? C.text : C.textSec,
                  fontWeight: nw ? 700 : 400,
                }}
              >
                {r.bank}
              </span>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 13.5,
                  fontWeight: nw ? 800 : 600,
                  color: C.text,
                }}
              >
                {r.label}
              </span>
            </li>
          );
        })}
      </ol>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div
          style={{
            fontSize: 12,
            color: C.textMut,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Distance to best
        </div>
        <TrackBar share={t.distance_share} color={FILL.purple} />
        <div
          style={{
            fontFamily: MONO,
            fontSize: 13,
            fontWeight: 700,
            color: C.text,
          }}
        >
          {t.distance}
        </div>
        {t.movement ? (
          <div style={{ fontSize: 12.5, fontWeight: 600, color: moveColor }}>
            {t.movement}
          </div>
        ) : null}
      </div>
      <div style={{ fontSize: 12, color: C.textMut, marginTop: "auto" }}>
        {t.source}
      </div>
    </div>
  );
}
