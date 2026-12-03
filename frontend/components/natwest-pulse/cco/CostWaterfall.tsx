import type { CSSProperties } from "react";

import type { CcoFailure } from "@/lib/natwest-pulse/cco";
import { C, MONO } from "../primitives";
import { DeltaText, FILL, fmtGBP, fmtN } from "./kit";

/**
 * CostWaterfall (brief v2 §3, §4.7): all contacts, the avoidable share, then one step per reason, each starting where
 * the previous one ended, to the cost this window. The reason steps are drawn on the avoidable scale.
 */
export function CostWaterfall({ f }: { f: CcoFailure }) {
  const avoid = Math.max(1, f.total.contacts);
  let at = 0;
  const steps = f.rows.map((r) => {
    const s = { r, from: at / avoid, w: r.contacts / avoid };
    at += r.contacts;
    return s;
  });
  return (
    <div
      data-testid="cost-waterfall"
      style={{ display: "flex", flexDirection: "column", gap: 8 }}
    >
      <Row
        label="Contacts on priced channels"
        help="Every contact on a channel with a unit cost: calls, Cora, secure message, email and branch. Public posts are not priced, so this is a little below the coverage line's total."
        right={fmtN(f.volume)}
        bar={
          <Track>
            <Seg from={0} w={1} color={FILL.track} />
            <Seg
              from={0}
              w={f.volume ? f.total.contacts / f.volume : 0}
              color={FILL.blue}
            />
          </Track>
        }
      />
      <Row
        label={`Avoidable · ${f.share ?? "—"}%`}
        help="Contacts we should not have needed: repeat contact, status-chasing, could not get through, app or login failure, letter or statement queries and card reissue. Share = avoidable ÷ priced contacts."
        right={fmtN(f.total.contacts)}
        bar={
          <Track>
            <Seg from={0} w={1} color={FILL.blue} />
          </Track>
        }
      />
      {steps.map(({ r, from, w }) => (
        <Row
          key={r.id}
          label={`${r.label} · ${fmtN(r.contacts)}`}
          help={`${r.label}: ${fmtN(r.contacts)} avoidable contacts in this window, each priced at its channel's unit cost (the table below), ${fmtGBP(r.cost)} in all.`}
          right={fmtGBP(r.cost)}
          muted
          bar={
            <Track>
              <Seg from={from} w={w} color={FILL.orange} />
            </Track>
          }
        />
      ))}
      <Row
        label="Cost this window"
        help="The sum of the reason rows above: what avoidable contacts cost in this window. The change is against the previous window of the same length."
        strong
        right={
          <span style={{ display: "flex", flexDirection: "column" }}>
            {fmtGBP(f.total.cost)}
            <DeltaText value={f.cost_delta} format={fmtGBP} />
          </span>
        }
        bar={
          <Track>
            <Seg from={0} w={1} color={FILL.red} />
          </Track>
        }
      />
    </div>
  );
}

function Row({
  label,
  right,
  bar,
  muted,
  strong,
  help,
}: {
  help?: string;
  label: string;
  right: React.ReactNode;
  bar: React.ReactNode;
  muted?: boolean;
  strong?: boolean;
}) {
  return (
    <div
      title={help}
      style={{
        cursor: help ? "help" : undefined,
        display: "grid",
        gridTemplateColumns: "minmax(110px, 1.1fr) minmax(60px, 2fr) 104px",
        gap: 10,
        alignItems: "center",
      }}
    >
      <span
        style={{
          fontSize: 13,
          color: muted ? C.textSec : C.text,
          fontWeight: strong ? 700 : 400,
          lineHeight: 1.3,
        }}
      >
        {label}
      </span>
      {bar}
      <span
        style={{
          fontFamily: MONO,
          fontSize: 13.5,
          fontWeight: strong ? 800 : 700,
          color: C.text,
          textAlign: "right",
          whiteSpace: "nowrap",
        }}
      >
        {right}
      </span>
    </div>
  );
}

const TRACK: CSSProperties = { position: "relative", height: 12, minWidth: 0 };

function Track({ children }: { children: React.ReactNode }) {
  return <div style={TRACK}>{children}</div>;
}

function Seg({ from, w, color }: { from: number; w: number; color: string }) {
  return (
    <span
      style={{
        position: "absolute",
        left: `${from * 100}%`,
        width: `max(3px, ${w * 100}%)`,
        top: 0,
        bottom: 0,
        background: color,
        borderRadius: 3,
      }}
    />
  );
}
