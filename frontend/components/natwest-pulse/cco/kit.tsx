/**
 * Chief Customer Officer page (brief v2, NW-D103): the Head of CX skin as named roles. Every value here is an existing
 * token or style from components/natwest-pulse (C, MONO, tint, the Kpi label and numeral, the Tile buttons, the native
 * title tooltip with the Info mark). Nothing new: the eight instruments in this folder draw only with these.
 */
import { Info } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import { C, MONO, tint } from "../primitives";

/** Fill roles (brief §2): the gauge-ring and bar colours of the Head of CX page. */
export const FILL = {
  purple: C.violet,
  blue: C.cyan,
  red: C.red,
  orange: C.amber,
  green: C.green,
  track: C.track,
} as const;

/** Label caps: the Kpi label ("OPEN"). */
export const LABEL_CAPS: CSSProperties = {
  fontSize: 12,
  color: C.textMut,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

/** Numeral: the Kpi figure in mono. */
export const NUMERAL: CSSProperties = {
  fontFamily: MONO,
  fontWeight: 800,
  color: C.text,
  lineHeight: 1.1,
};

export const BODY_GREY: CSSProperties = {
  fontSize: 13,
  color: C.textSec,
  lineHeight: 1.45,
};

/** Card surface inside a section (the Kpi box). */
export const CARD: CSSProperties = {
  background: C.cardAlt,
  border: `1px solid ${C.border}`,
  borderRadius: 10,
  padding: "12px 14px",
  minWidth: 0,
};

export const PRIMARY: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  background: C.brand,
  color: "#fff",
  border: `1px solid ${C.brand}`,
  borderRadius: 8,
  padding: "5px 12px",
  fontSize: 13,
  fontWeight: 700,
  textDecoration: "none",
  whiteSpace: "nowrap",
  cursor: "pointer",
};

export const SECONDARY: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 3,
  background: C.cardAlt,
  border: `1px solid ${C.borderLight}`,
  color: C.textSec,
  borderRadius: 8,
  padding: "5px 12px",
  fontSize: 13,
  textDecoration: "none",
  whiteSpace: "nowrap",
  cursor: "pointer",
};

export const TEXT_BUTTON: CSSProperties = {
  background: "transparent",
  border: "none",
  color: C.textSec,
  fontSize: 13,
  padding: "5px 4px",
  cursor: "pointer",
};

/** Hover tooltip: the native title, as the Head of CX page's ⓘ marks use. */
export function Tip({ text, children }: { text: string; children: ReactNode }) {
  return (
    <span title={text} style={{ cursor: "help" }}>
      {children}
    </span>
  );
}

export function InfoTip({ text }: { text: string }) {
  return (
    <span
      role="img"
      aria-label={text}
      title={text}
      style={{
        display: "inline-flex",
        marginLeft: 6,
        cursor: "help",
        verticalAlign: "-2px",
        color: C.textMut,
      }}
    >
      <Info size={13} />
    </span>
  );
}

/** Outlined status chip (red / orange / green / grey). */
export function OutlineChip({
  label,
  color,
}: {
  label: string;
  color: string;
}) {
  return (
    <span
      data-testid="status-chip"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 600,
        color,
        border: `1px solid ${tint(color, 0.45)}`,
        borderRadius: 999,
        padding: "2px 10px",
        whiteSpace: "nowrap",
      }}
    >
      <span
        aria-hidden
        style={{ width: 6, height: 6, borderRadius: 999, background: color }}
      />
      {label}
    </span>
  );
}

/** A filled bar on the grey track (the Head of CX bar track). */
export function TrackBar({
  share,
  color,
  height = 8,
}: {
  share: number;
  color: string;
  height?: number;
}) {
  return (
    <div
      style={{
        height,
        background: FILL.track,
        borderRadius: 999,
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(1, share)) * 100}%`,
          height: "100%",
          background: color,
          borderRadius: 999,
        }}
      />
    </div>
  );
}

/** Coloured delta text: ▲ red when worse, ▼ green when better (the cohort-card deltas). */
export function DeltaText({
  value,
  higherIsWorse = true,
  suffix = "",
  prefix = "",
  format,
}: {
  value: number;
  higherIsWorse?: boolean;
  suffix?: string;
  prefix?: string;
  /** Formats the absolute value (e.g. fmtGBP); defaults to grouped digits after the prefix. */
  format?: (n: number) => string;
}) {
  if (value === 0)
    return (
      <span style={{ fontSize: 12, color: C.textMut, fontFamily: MONO }}>
        ■ 0{suffix}
      </span>
    );
  const worse = higherIsWorse ? value > 0 : value < 0;
  return (
    <span
      style={{
        fontSize: 12,
        fontWeight: 700,
        fontFamily: MONO,
        color: worse ? C.red : C.green,
      }}
    >
      {value > 0 ? "▲ +" : "▼ −"}
      {format ? format(Math.abs(value)) : prefix}
      {format ? "" : Math.abs(value).toLocaleString("en-GB")}
      {suffix}
    </span>
  );
}

export const fmtN = (n: number) => n.toLocaleString("en-GB");

/** £ in one style everywhere, the same rule as cco.money(): £6.5m, £881k, £23k, £1,809. */
export const fmtGBP = (n: number) =>
  n >= 1_000_000
    ? `£${(n / 1_000_000).toFixed(1)}m`
    : n >= 10_000
      ? `£${Math.round(n / 1000).toLocaleString("en-GB")}k`
      : `£${Math.round(n).toLocaleString("en-GB")}`;
