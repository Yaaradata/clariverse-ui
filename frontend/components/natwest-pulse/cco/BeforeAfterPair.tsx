import { C, MONO } from "../primitives";
import { FILL, fmtN } from "./kit";

/**
 * BeforeAfterPair (brief v2 §3, §4.8): in a table cell, a grey "before" bar and a green (improved) or red (worse)
 * "after" bar, each with its figure and dates. No after figure yet reads "—" with the reason.
 */
export function BeforeAfterPair({
  before,
  after,
  improved,
  beforeDates,
  afterDates,
  pending,
}: {
  before: number | null;
  after: number | null;
  improved: boolean | null;
  beforeDates: string;
  afterDates: string | null;
  pending?: string;
}) {
  if (before === null)
    return (
      <span style={{ color: C.textMut, fontSize: 13 }}>
        — {pending ? ` (${pending})` : ""}
      </span>
    );
  const max = Math.max(before, after ?? 0, 1);
  const afterColor =
    improved === null ? C.textMut : improved ? FILL.green : FILL.red;
  return (
    <div
      data-testid="before-after"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        minWidth: 150,
      }}
    >
      <Bar value={before} max={max} color={C.textDim} dates={beforeDates} />
      {after === null ? (
        <span style={{ fontSize: 12, color: C.textMut }}>
          after: — {pending ? `(${pending})` : ""}
        </span>
      ) : (
        <Bar
          value={after}
          max={max}
          color={afterColor}
          dates={afterDates ?? ""}
        />
      )}
    </div>
  );
}

function Bar({
  value,
  max,
  color,
  dates,
}: {
  value: number;
  max: number;
  color: string;
  dates: string;
}) {
  return (
    <div
      title={dates}
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(40px, 1fr) auto",
        gap: 6,
        alignItems: "center",
      }}
    >
      <span
        style={{
          height: 6,
          background: FILL.track,
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <span
          style={{
            display: "block",
            width: `${(value / max) * 100}%`,
            height: "100%",
            background: color,
          }}
        />
      </span>
      <span
        style={{
          fontFamily: MONO,
          fontSize: 12.5,
          fontWeight: 700,
          color: C.text,
          whiteSpace: "nowrap",
        }}
      >
        {fmtN(value)}{" "}
        <span
          style={{ fontWeight: 400, color: C.textMut, fontFamily: "inherit" }}
        >
          {dates}
        </span>
      </span>
    </div>
  );
}
