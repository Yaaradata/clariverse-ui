"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { COPY, STATE_LABEL } from "@/lib/natwest-v3/copy";
import { fmtDay, fmtWDay } from "@/lib/natwest-v3/format";
import type {
  Action,
  Layer,
  Pattern,
  Quote,
  Weekly,
} from "@/lib/natwest-v3/types";

import { useV3 } from "./state";

export const nf = (n: number) => n.toLocaleString("en-GB");

/** The layer, as small-caps text (10 §4): "PUBLIC · REAL, TO 13 NOV" or "INTERNAL · ILLUSTRATIVE". Never shortened. */
export function LayerChip({ layer, note }: { layer: Layer; note?: string }) {
  const { b } = useV3();
  return (
    <span className={`layer layer-${layer}`}>
      {b.scenario.chips[layer]}
      {note ? <span className="layer-note"> {note}</span> : null}
    </span>
  );
}

/** The one pill a row may carry (10 §5): a deadline or a status. "Fixed" is green. */
export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className={`pill1${children === "Fixed" ? " is-fixed" : ""}`}>
      {children}
    </span>
  );
}

/** The grey line: brand · product, then optionally the layer label (10 §1, §3). */
export function MetaLine({ p, layer }: { p: Pattern; layer?: boolean }) {
  return (
    <div className="metaline">
      {p.metaLine}
      {layer ? (
        <>
          {" · "}
          <LayerChip layer={p.layer} />
        </>
      ) : null}
    </div>
  );
}

export function PromiseChip({ id }: { id: string | null }) {
  const { b } = useV3();
  const p = b.bank.promises.find((x) => x.id === id);
  return p ? <span className="chip promise">{p.label}</span> : null;
}

export function BrandChips({
  ids,
  notes,
}: {
  ids: string[];
  notes?: Record<string, string>;
}) {
  const { b, brandChip } = useV3();
  const order = new Map(b.bank.brands.map((x) => [x.id, x.order]));
  return (
    <>
      {[...ids]
        .sort((a, c) => (order.get(a) ?? 0) - (order.get(c) ?? 0))
        .map((id) => (
          <span key={id} className="chip brand">
            {brandChip(id)}
            {notes?.[id] ? ` (${notes[id]})` : ""}
          </span>
        ))}
    </>
  );
}

export function StatusPill({ p }: { p: Pattern }) {
  const cls =
    p.pill === "Fixed"
      ? "pill is-fixed"
      : p.pill === "Good news"
        ? "pill good"
        : "pill";
  return <span className={cls}>{p.pill ?? p.statusLabel}</span>;
}

/** Small-sample rule: a share on fewer than 30 items shows the count and "too few to show a share". */
export function Share({
  part,
  of,
  suffix = "",
}: {
  part: number;
  of: number;
  suffix?: string;
}) {
  if (of < 30) {
    return (
      <span>
        {nf(of)} items · <span className="muted">{COPY.insight.tooFew}</span>
      </span>
    );
  }
  return (
    <span className="mono">
      {Math.round((100 * part) / of)}%{suffix}
    </span>
  );
}

/** The InsightAction footer: "What this tells you", then "Recommended" with owner role, state chip and buttons. */
export function InsightAction({
  insight,
  action,
}: {
  insight: string;
  action: Action | null | "nothing";
}) {
  const { actionState, decide } = useV3();
  return (
    <div className="ia">
      <div className="ia-t">{COPY.insight.tells}</div>
      <div className="ia-s">{insight}</div>
      {action && action !== "nothing" ? (
        <ActionLine
          a={action}
          st={actionState(action)}
          onDecide={(s) => decide(action.id, s)}
        />
      ) : (
        <div className="ia-row small">
          <span className="ia-t">{COPY.insight.recommended}</span>
          <span>{COPY.insight.nothing}</span>
        </div>
      )}
    </div>
  );
}

export function ActionLine({
  a,
  st,
  onDecide,
  compact,
}: {
  a: Action;
  st: { state: string; date: string | null; by?: string };
  onDecide: (s: "accepted" | "reassigned" | "not_taken") => void;
  compact?: boolean;
}) {
  const caption = useV3().b.acceptCaption;
  const label =
    st.state === "accepted"
      ? `Accepted by ${st.by ?? a.ownerRole ?? "the owner"}${st.date ? `, ${fmtDay(st.date)}` : ""}`
      : STATE_LABEL[st.state];
  return (
    <>
      <div className="ia-row small">
        <span className="ia-t">{COPY.insight.recommended}</span>
        <span>
          {a.text}
          {a.ownerRole ? <> → {a.ownerRole}</> : null}
        </span>
        <span className={`chip${st.state === "recommended" ? " accent" : ""}`}>
          {label}
        </span>
      </div>
      {st.state === "recommended" ? (
        <div className="ia-row">
          <button
            type="button"
            className="btn small"
            onClick={() => onDecide("accepted")}
          >
            {COPY.insight.buttons[0]}
          </button>
          <button
            type="button"
            className="btn small ghost"
            onClick={() => onDecide("reassigned")}
          >
            {COPY.insight.buttons[1]}
          </button>
          <button
            type="button"
            className="btn small ghost"
            onClick={() => onDecide("not_taken")}
          >
            {COPY.insight.buttons[2]}
          </button>
        </div>
      ) : null}
      {compact ? null : <div className="ia-cap">{caption}</div>}
    </>
  );
}

export { fmtDay, fmtWDay };

/** A widget: question title, one layer chip, one picture, then the InsightAction footer. */
export function Panel({
  title,
  layer,
  insight,
  action,
  children,
  right,
  id,
}: {
  title: string;
  layer: Layer;
  insight?: string;
  action?: Action | null | "nothing";
  children: ReactNode;
  right?: ReactNode;
  id?: string;
}) {
  return (
    <section className="panel" id={id}>
      <div className="panel-h">
        <h3>{title}</h3>
        <div className="chips">
          {right}
          <LayerChip layer={layer} />
        </div>
      </div>
      {children}
      {insight ? (
        <InsightAction insight={insight} action={action ?? "nothing"} />
      ) : null}
    </section>
  );
}

export function QuoteCard({ q }: { q: Quote }) {
  return (
    <figure className="quote" style={{ margin: 0 }}>
      <q>{q.text}</q>
      <figcaption className="src">
        {q.channel}, {q.dateLabel}
      </figcaption>
    </figure>
  );
}

export function Sparkline({
  data,
  w = 110,
  h = 30,
}: {
  data: Weekly[];
  w?: number;
  h?: number;
}) {
  if (!data.length) return null;
  const max = Math.max(...data.map((d) => d.count), 1);
  const min = Math.min(...data.map((d) => d.count));
  const span = Math.max(1, max - min);
  const pts = data.map(
    (d, i) =>
      `${(i / Math.max(1, data.length - 1)) * w},${h - 3 - ((d.count - min) / span) * (h - 6)}`,
  );
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polygon
        points={`0,${h} ${pts.join(" ")} ${w},${h}`}
        fill="url(#v3-area-cyan)"
      />
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="1.8"
      />
    </svg>
  );
}

/** Weekly bars for inline expands: one series, the last bar picked out. */
export function WeeklyBars({ data, h = 90 }: { data: Weekly[]; h?: number }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const w = 100 / data.length;
  return (
    <div>
      <svg
        width="100%"
        height={h}
        viewBox={`0 0 100 ${h}`}
        preserveAspectRatio="none"
        role="img"
        aria-label="Weekly count"
      >
        <title>Weekly count</title>
        {data.map((d, i) => (
          <rect
            key={d.week}
            x={i * w + w * 0.15}
            width={w * 0.7}
            y={h - (d.count / max) * (h - 4)}
            height={(d.count / max) * (h - 4)}
            fill={
              i === data.length - 1
                ? "url(#v3-bar-accent)"
                : "url(#v3-bar-cyan)"
            }
          />
        ))}
      </svg>
      <div
        className="xs muted"
        style={{ display: "flex", justifyContent: "space-between" }}
      >
        <span>w/c {fmtDay(data[0].week)}</span>
        <span>w/c {fmtDay(data[data.length - 1].week)}</span>
      </div>
    </div>
  );
}

export function BarRow({
  label,
  value,
  max,
  accent,
  unit = "%",
}: {
  label: string;
  value: number;
  max: number;
  accent?: boolean;
  unit?: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(0,1fr) 60px",
        gap: 10,
        alignItems: "center",
      }}
    >
      <div>
        <div className="small" style={{ marginBottom: 4 }}>
          {label}
        </div>
        <div className="bar">
          <span
            className={accent ? "accent" : ""}
            style={{ width: `${(Math.abs(value) / Math.max(1, max)) * 100}%` }}
          />
        </div>
      </div>
      <div className="mono" style={{ textAlign: "right", fontWeight: 700 }}>
        {value}
        {unit}
      </div>
    </div>
  );
}

export function PatternLink({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return <Link href={`/signal-brief/pattern/${id}`}>{children}</Link>;
}

/** A ring gauge in the v1 Head of CX style: a share drawn as an arc, the figure in the middle. */
export function Ring({
  pct,
  label,
  value,
  sub,
  colour = "var(--cyan)",
  size = 92,
}: {
  pct: number;
  label: string;
  value: string;
  sub?: string;
  colour?: string;
  size?: number;
}) {
  const r = size / 2 - 7;
  const c = 2 * Math.PI * r;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        textAlign: "center",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${label} ${value}`}
      >
        <title>{`${label} ${value}`}</title>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--track)"
          strokeWidth={7}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={colour}
          strokeWidth={7}
          strokeLinecap="round"
          strokeDasharray={`${(Math.max(0, Math.min(100, pct)) / 100) * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 4px ${colour})` }}
        />
        <text
          x="50%"
          y="54%"
          textAnchor="middle"
          fontSize={16}
          fontWeight={700}
          fill="var(--text)"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {pct < 1 && pct > 0 ? pct.toFixed(1) : Math.round(pct)}%
        </text>
      </svg>
      <div className="mid" style={{ fontSize: 22 }}>
        {value}
      </div>
      <div className="lbl">{label}</div>
      {sub ? <div className="xs muted">{sub}</div> : null}
    </div>
  );
}

/** 09 C: the YaaraLabs mark, as supplied (no recolouring), stored in the repo so there is no network call. */
export function YaaraMark({ size }: { size: number }) {
  return (
    // biome-ignore lint/performance/noImgElement: a fixed local 800px mark; next/image adds nothing here
    <img
      className="yaara-mark"
      src="/natwest-v3/yaaralabs-logo.png"
      alt="YaaraLabs"
      width={size}
      height={size}
    />
  );
}

/**
 * Width of a chart's box in CSS pixels, so a chart is drawn at its real size and its text stays at its real size
 * (a fixed 1000-wide viewBox shrinks labels to ~6px in a one-third-width card).
 */
export function useBoxWidth(initial = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => setW(Math.max(240, Math.round(el.clientWidth)));
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}
