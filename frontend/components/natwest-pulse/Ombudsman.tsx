"use client";

/**
 * Ombudsman watch (docs/demo-rebuild/ombudsman_watch_design.md). Internal · illustrative. A snapshot of the complaint
 * register as of the end of the selected period, compared with the end of the previous period; every figure comes from
 * periods.json. Eligibility and risk only: LisN flags and recommends, people act, and nothing contacts a customer.
 */

import { Info, Scale } from "lucide-react";
import type { ReactNode } from "react";
import { fmt, fmtDateTime } from "@/lib/natwest-pulse/format";
import type {
  CardsOmbudsman,
  OmbudsmanBlock,
  OmbudsmanRisk,
  Period,
} from "@/lib/natwest-pulse/periods";
import { Delta, Dial, titled } from "./Pulse";
import { C, cols, MONO, MutedNote, Tile, tint } from "./primitives";

const pct = (a: number, b: number) => (b ? (100 * a) / b : null);

/** A small stacked bar: on the brink, eligible (no reply) and unhappy with the reply. */
function RiskBar({ r, max }: { r: OmbudsmanRisk; max: number }) {
  const w = (n: number) => `${(100 * n) / (max || 1)}%`;
  return (
    <div
      style={{
        display: "flex",
        height: 8,
        borderRadius: 999,
        overflow: "hidden",
        background: C.inner,
      }}
    >
      <div style={{ width: w(r.brink), background: C.amber }} />
      <div style={{ width: w(r.eligible), background: C.red }} />
      <div style={{ width: w(r.unhappy), background: C.violet }} />
    </div>
  );
}

function RiskLegend() {
  const dot = (color: string, label: string) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span
        aria-hidden
        style={{ width: 9, height: 9, borderRadius: 3, background: color }}
      />
      {label}
    </span>
  );
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        flexWrap: "wrap",
        fontSize: 12,
        color: C.textMut,
      }}
    >
      {dot(C.amber, "Within 8 weeks, 10 days or fewer left")}
      {dot(C.red, "Past 8 weeks, no final response")}
      {dot(C.violet, "Unhappy with the final response")}
    </div>
  );
}

/** Split by business (MD view) or by category (Cards view): where the at-risk complaints come from. */
function Split({
  title,
  info,
  rows,
}: {
  title: string;
  info: string;
  rows: { id: string; label: string; r: OmbudsmanRisk }[];
}) {
  const max = Math.max(...rows.map((x) => x.r.at_risk), 1);
  return (
    <div
      data-testid="ombudsman-split"
      style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}
    >
      <div
        style={{
          fontSize: 12,
          color: C.textMut,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {title}
        {/* The definitions and FCA rules stay reachable without taking room on the tile. */}
        <span
          role="img"
          aria-label={info}
          title={info}
          style={{
            display: "inline-flex",
            marginLeft: 6,
            cursor: "help",
            verticalAlign: "-2px",
          }}
        >
          <Info size={13} />
        </span>
      </div>
      <RiskLegend />
      {rows.map((x) => (
        <div
          key={x.id}
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr) 42px",
            gap: 10,
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 13.5,
              color: C.textSec,
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {x.label}
          </span>
          <RiskBar r={x.r} max={max} />
          <span
            style={{
              fontFamily: MONO,
              fontSize: 13.5,
              fontWeight: 700,
              textAlign: "right",
            }}
          >
            {fmt(x.r.at_risk)}
          </span>
        </div>
      ))}
    </div>
  );
}

const SHORT_LABEL: Record<string, string> = {
  current_accounts: "Current accounts",
  applications: "Applications",
  disputes: "Disputes and refunds",
  rewards: "Rewards",
};

export function OmbudsmanWatch({
  o,
  p,
  scope,
  note,
}: {
  o: OmbudsmanBlock | CardsOmbudsman;
  p: Period;
  scope: "bank" | "cards";
  /** NW-D108 (CCO page): one small grey line under the gauges. */
  note?: ReactNode;
}) {
  const n = o.now;
  const since = `since ${fmtDateTime(o.prev_as_of)}`;
  // Short labels for the bar list so each fits on one line at 390px (review round 1).
  const short = (id: string, label: string) => SHORT_LABEL[id] ?? label;
  const split =
    scope === "bank"
      ? o.by_business.map((x) => ({
          id: x.id,
          label: short(x.id, x.label),
          r: x,
        }))
      : [...(o as CardsOmbudsman).categories]
          .filter((c) => c.at_risk)
          .sort((a, b) => b.at_risk - a.at_risk)
          .map((c) => ({ id: c.id, label: short(c.id, c.label), r: c }));
  return (
    <Tile
      id="ombudsman-watch"
      title={titled(
        scope === "bank"
          ? "Financial Ombudsman watch"
          : "Financial Ombudsman watch: Credit cards",
        p,
      )}
      sub={`Complaints eligible to go to the Financial Ombudsman Service, or close to it. As of ${fmtDateTime(o.as_of)}; changes ${since}.`}
      prov="internal"
      tone="red"
    >
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <div
          style={{
            flex: "4 1 380px",
            minWidth: 0,
            background: C.cardAlt,
            border: `1px solid ${C.border}`,
            borderRadius: 12,
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "16px 8px",
              alignItems: "start",
            }}
          >
            <Dial
              value={pct(n.brink, n.received)}
              color={C.amber}
              big={fmt(n.brink)}
              label="Within 8 weeks, 10 days or fewer left"
              sub={
                <>
                  10 days or fewer left
                  <br />
                  <Delta n={o.delta.brink} label={since} goodDown />
                </>
              }
            />
            <Dial
              value={pct(n.eligible, n.received)}
              color={C.red}
              big={fmt(n.eligible)}
              label="Past 8 weeks, no final response"
              sub={
                <>
                  past 8 weeks, no final response
                  <br />
                  <Delta n={o.delta.eligible} label={since} goodDown />
                </>
              }
            />
            <Dial
              value={pct(n.unhappy, n.received)}
              color={C.violet}
              big={fmt(n.unhappy)}
              label="Unhappy with the final response"
              sub={
                <>
                  within 6 months of it
                  <br />
                  <Delta n={o.delta.unhappy} label={since} goodDown />
                </>
              }
            />
            <Dial
              value={pct(n.awaiting_io, n.received)}
              color={C.cyan}
              big={fmt(n.awaiting_io)}
              label="Referred to the Financial Ombudsman"
              sub={
                <>
                  with the Financial Ombudsman Service
                  <br />
                  <Delta n={o.delta.awaiting_io} label={since} goodDown />
                </>
              }
            />
          </div>
          {note ? (
            <div
              data-testid="ombudsman-note"
              style={{
                fontSize: 12.5,
                color: C.textMut,
                lineHeight: 1.45,
                marginTop: 12,
                borderTop: `1px solid ${C.border}`,
                paddingTop: 8,
              }}
            >
              {note}
            </div>
          ) : null}
        </div>
        <div
          style={{
            flex: "5 1 420px",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <Split
            title={
              scope === "bank" ? "At risk, by product" : "At risk, by category"
            }
            info={`Within 8 weeks, 10 days or fewer left: no final response yet and 10 days or fewer to the deadline (8 weeks; 15 business days for payment services). Past 8 weeks: no final response by the deadline. Unhappy with the reply: after the reply the customer reopened the complaint or contacted the bank again about the issue. At risk counts each complaint once. Rings show the share of all complaints received in the window; open complaints are only those with no final response yet and not referred. ${o.rules}`}
            rows={split}
          />
        </div>
      </div>
    </Tile>
  );
}

/** Cards: the ten at-risk complaints to call today, highest risk first. */
export function SaveList({ o, p }: { o: CardsOmbudsman; p: Period }) {
  return (
    <Tile
      id="save-list"
      title={titled("Save list: call today", p)}
      sub={`The ${o.save_list.length} credit card complaints most at risk as of ${fmtDateTime(o.as_of)}, each with why and who owns it. Sample rows: these are from the rows kept for drill-down, and the counts above are bank scale. LisN recommends; people call.`}
      prov="internal"
      tone="red"
    >
      {/* Cards, not a table: each complaint's reason stays readable on a phone. */}
      <ol
        style={{
          ...cols(2, 420, 10),
          listStyle: "none",
          margin: 0,
          padding: 0,
        }}
      >
        {o.save_list.map((r, i) => {
          const color = r.state === "eligible" ? C.red : C.amber;
          return (
            <li
              key={r.id}
              data-testid="save-row"
              style={{
                background: C.cardAlt,
                border: `1px solid ${C.border}`,
                borderLeft: `3px solid ${color}`,
                borderRadius: 10,
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: 5,
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 8,
                  flexWrap: "wrap",
                  alignItems: "baseline",
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 13 }}>
                  {i + 1}. {r.id}{" "}
                  <span style={{ color: C.textMut }}>· {r.customer}</span>
                </span>
                <strong style={{ color, whiteSpace: "nowrap", fontSize: 13.5 }}>
                  {r.state === "eligible"
                    ? "Eligible"
                    : `${r.days_left} day${r.days_left === 1 ? "" : "s"} left`}
                </strong>
              </div>
              <div style={{ fontSize: 14, fontWeight: 650 }}>
                {r.category}
                <span style={{ fontWeight: 400, color: C.textMut }}>
                  {" "}
                  · {r.issue}
                </span>
              </div>
              <div style={{ fontSize: 13, color: C.textSec, lineHeight: 1.45 }}>
                {r.reason}
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  fontSize: 12.5,
                  color: C.textMut,
                }}
              >
                <span>
                  Owner: <strong style={{ color: C.text }}>{r.owner}</strong>
                </span>
                {r.lists.length ? <span>· {r.lists.join(", ")}</span> : null}
              </div>
            </li>
          );
        })}
      </ol>
      <MutedNote>
        Ordered by a points score from signals LisN already holds: days to the
        limit or eligibility, an unhappy reply, repeat contacts, channels used,
        escalation language, the bank&apos;s lists and a public post that
        reached the social inbox. The score orders the list; it is not a
        probability. Owners are roles. Final response: 8 weeks (FCA DISP); 15
        business days for payment services.
      </MutedNote>
    </Tile>
  );
}

/** A pill for the issues accordion: at-risk complaints in the category or subcategory. */
export function RiskPill({ r }: { r?: OmbudsmanRisk }) {
  if (!r || !r.at_risk) return null;
  const hot = r.eligible + r.unhappy > 0;
  const color = hot ? C.red : C.amber;
  return (
    <span
      data-testid="ombudsman-pill"
      title={`Financial Ombudsman risk: ${r.at_risk} at risk (${r.brink} on the brink, ${r.eligible} eligible with no reply, ${r.unhappy} unhappy with the reply)`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 11.5,
        fontWeight: 700,
        color,
        background: tint(color, 0.1),
        border: `1px solid ${tint(color, 0.35)}`,
        borderRadius: 999,
        padding: "1px 7px",
        whiteSpace: "nowrap",
      }}
    >
      <Scale size={11} style={{ flexShrink: 0 }} />
      {r.at_risk} at risk
    </span>
  );
}
