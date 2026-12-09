"use client";

/**
 * Ombudsman watch (docs/demo-rebuild/ombudsman_watch_design.md). Internal · illustrative. A snapshot of the complaint
 * register as of the end of the selected period, compared with the end of the previous period; every figure comes from
 * periods.json. Eligibility and risk only: LiSN flags and recommends, people act, and nothing contacts a customer.
 */

import { Info, Scale } from "lucide-react";
import { fmt, fmtDateTime } from "@/lib/hdfc-v5/format";
import type {
  CardsOmbudsman,
  OmbudsmanBlock,
  OmbudsmanRisk,
  Period,
} from "@/lib/hdfc-v5/periods";
import { Delta, Dial, titled } from "./Pulse";
import { C, cols, MONO, MutedNote, Reveal, Tile, tint } from "./primitives";
import { ExportButton } from "./V4";

const pct = (a: number, b: number) => (b ? (100 * a) / b : null);

/** A dial's base, "of 22,803 open complaints": the figure and its share are already on the dial (UX audit, 8 Dec). */
function ShareOf({ open, def }: { n: number; open: number; def: string }) {
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      of {fmt(open)} open complaints{" "}
      <span
        role="img"
        aria-label={def}
        title={def}
        style={{
          display: "inline-flex",
          cursor: "help",
          verticalAlign: "-2px",
        }}
      >
        <Info size={12} />
      </span>
    </span>
  );
}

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
      {dot(C.amber, "On the brink")}
      {dot(C.red, "Eligible, no reply")}
      {dot(C.violet, "Unhappy with the reply")}
    </div>
  );
}

/** Split by business (MD view) or by category (Cards view): where the at-risk complaints come from. */
function _Split({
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
        {/* The definitions and RBI rules stay reachable without taking room on the tile. */}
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

export function OmbudsmanWatch({
  o,
  p,
  scope,
}: {
  o: OmbudsmanBlock | CardsOmbudsman;
  p: Period;
  scope: "bank" | "cards";
}) {
  const n = o.now;
  const since = `since ${fmtDateTime(o.prev_as_of)}`;
  const split =
    scope === "bank"
      ? o.by_business.map((x) => ({ id: x.id, label: x.label, r: x }))
      : [...(o as CardsOmbudsman).categories]
          .filter((c) => c.at_risk)
          .sort((a, b) => b.at_risk - a.at_risk)
          .map((c) => ({ id: c.id, label: c.label, r: c }));
  return (
    <Tile
      id="ombudsman-watch"
      title={titled(
        scope === "bank" ? "Ombudsman watch" : "Ombudsman watch: Cards",
        p,
      )}
      sub={`Complaints eligible to approach the RBI Ombudsman, or close to it. As of ${fmtDateTime(o.as_of)}; changes ${since}.`}
      prov="internal"
      tone="red"
    >
      {/* Top layer: the four dials across the full width; the full table per business below (2 Dec). */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            minWidth: 0,
            background: C.cardAlt,
            border: `1px solid ${C.border}`,
            borderRadius: 12,
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
              gap: "16px 12px",
              alignItems: "start",
            }}
          >
            <Dial
              value={pct(n.brink, n.open)}
              color={C.amber}
              big={fmt(n.brink)}
              label="On the brink"
              sub={
                <>
                  <ShareOf
                    n={n.brink}
                    open={n.open}
                    def="10 days or fewer left."
                  />
                  <br />
                  <Delta n={o.delta.brink} label={since} goodDown />
                </>
              }
            />
            <Dial
              value={pct(n.eligible, n.open)}
              color={C.red}
              big={fmt(n.eligible)}
              label="Already eligible"
              sub={
                <>
                  <ShareOf
                    n={n.eligible}
                    open={n.open}
                    def="Past day 30, no reply."
                  />
                  <br />
                  <Delta n={o.delta.eligible} label={since} goodDown />
                </>
              }
            />
            <Dial
              value={pct(n.unhappy, n.open)}
              color={C.violet}
              big={fmt(n.unhappy)}
              label="Unhappy with the reply"
              sub={
                <>
                  <ShareOf
                    n={n.unhappy}
                    open={n.open}
                    def="Eligible at any point."
                  />
                  <br />
                  <Delta n={o.delta.unhappy} label={since} goodDown />
                </>
              }
            />
            <Dial
              value={pct(n.awaiting_io, n.open)}
              color={C.cyan}
              big={fmt(n.awaiting_io)}
              label="Awaiting internal ombudsman review"
              sub={
                <>
                  <ShareOf
                    n={n.awaiting_io}
                    open={n.open}
                    def="Rejection held for review."
                  />
                  <br />
                  <Delta n={o.delta.awaiting_io} label={since} goodDown />
                </>
              }
            />
          </div>
        </div>
      </div>
      {/* Only the full table per business (2 Dec): the "At risk, by business" bars repeated it. */}
      {scope === "bank" ? (
        <Reveal label="by business">
          <OmbudsmanTable
            rows={split}
            scope={scope}
            info={`On the brink: no reply yet and 10 days or fewer to the 30-day limit. Already eligible: past day 30 with no reply, within the 90 days to file. Unhappy with the reply: after the reply the customer reopened the complaint or contacted the bank again about the issue. At risk counts each complaint once. ${o.rules}`}
          />
        </Reveal>
      ) : (
        <OmbudsmanTable
          rows={split}
          scope={scope}
          info={`On the brink: no reply yet and 10 days or fewer to the 30-day limit. Already eligible: past day 30 with no reply, within the 90 days to file. Unhappy with the reply: after the reply the customer reopened the complaint or contacted the bank again about the issue. At risk counts each complaint once. ${o.rules}`}
        />
      )}
    </Tile>
  );
}

/** P1: the Ombudsman watch per business (or per Cards category) as a table, with a CSV export. */
function OmbudsmanTable({
  rows,
  scope,
  info,
}: {
  rows: { id: string; label: string; r: OmbudsmanRisk }[];
  scope: "bank" | "cards";
  info: string;
}) {
  const head = [
    scope === "bank" ? "Business" : "Category",
    "On the brink",
    "Already eligible",
    "Unhappy with the reply",
    "Awaiting internal ombudsman review",
    "At risk",
  ];
  const keys = [
    "brink",
    "eligible",
    "unhappy",
    "awaiting_io",
    "at_risk",
  ] as const;
  const cell = { padding: "6px 8px", textAlign: "right" as const };
  return (
    <div data-testid="ombudsman-table">
      <strong style={{ fontSize: 14.5 }} title={info}>
        Per {scope === "bank" ? "business" : "category"} ⓘ
      </strong>
      <div style={{ overflowX: "auto", marginTop: 8 }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ color: C.textMut, fontSize: 12 }}>
              {head.map((h, i) => (
                <th
                  key={h}
                  style={{ ...cell, textAlign: i ? "right" : "left" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id} style={{ borderTop: `1px solid ${C.border}` }}>
                <td style={{ ...cell, textAlign: "left" }}>{x.label}</td>
                {keys.map((k) => (
                  <td
                    key={k}
                    style={{
                      ...cell,
                      fontFamily: MONO,
                      color: k === "at_risk" ? C.red : C.text,
                    }}
                  >
                    {fmt(x.r[k])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 8 }}>
        <ExportButton
          name={`ombudsman-watch-${scope === "bank" ? "by-business" : "cards-by-category"}.csv`}
          head={head}
          rows={rows.map((x) => [x.label, ...keys.map((k) => String(x.r[k]))])}
        />
      </div>
    </div>
  );
}

/** Cards: the ten at-risk complaints to call today, highest risk first. */
export function SaveList({ o, p }: { o: CardsOmbudsman; p: Period }) {
  return (
    <Tile
      id="save-list"
      title={titled("Save list: call today", p)}
      sub={
        <>
          The {o.save_list.length} Cards complaints most at risk as of{" "}
          {fmtDateTime(o.as_of)}, each with why and who owns it. LiSN
          recommends; people call.{" "}
          <span
            role="img"
            aria-label="Sample rows: these are from the rows kept for drill-down, and the counts above are bank scale."
            title="Sample rows: these are from the rows kept for drill-down, and the counts above are bank scale."
            style={{
              display: "inline-flex",
              cursor: "help",
              verticalAlign: "-2px",
            }}
          >
            <Info size={12} />
          </span>
        </>
      }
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
              title={r.id}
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
                <span style={{ fontSize: 13 }}>
                  Case {i + 1}{" "}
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
      {o.joined_case ? (
        <div
          data-testid="joined-case"
          style={{
            background: C.cardAlt,
            border: `1px solid ${C.border}`,
            borderLeft: `3px solid ${C.violet}`,
            borderRadius: 10,
            padding: "10px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            <strong style={{ fontSize: 14 }}>
              One customer, four channels: {o.joined_case.issue}
            </strong>
            <span style={{ fontSize: 12, fontWeight: 700, color: C.violet }}>
              Illustrative · {o.joined_case.customer} · {o.joined_case.limit}
            </span>
          </div>
          <ol
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
              gap: 8,
            }}
          >
            {o.joined_case.steps.map((st, i) => {
              const flag = i === o.joined_case?.flagged_at;
              return (
                <li
                  key={st.at}
                  style={{
                    border: `1px solid ${flag ? tint(C.red, 0.5) : C.border}`,
                    background: flag ? tint(C.red, 0.06) : "transparent",
                    borderRadius: 8,
                    padding: "6px 8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                    fontSize: 12.5,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>
                    {i + 1}. {st.channel}
                  </span>
                  <span style={{ color: C.textMut }}>{fmtDateTime(st.at)}</span>
                  <span style={{ color: C.textSec, lineHeight: 1.4 }}>
                    {st.text}
                  </span>
                  {flag ? (
                    <span style={{ color: C.red, fontWeight: 700 }}>
                      LiSN flags here
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <MutedNote>{o.joined_case.note}</MutedNote>
        </div>
      ) : null}
      <MutedNote>
        Ordered by a points score from signals LiSN already holds: days to the
        limit or eligibility, an unhappy reply, repeat contacts, channels used,
        escalation language, the bank&apos;s lists and a public post that
        reached the social inbox. The score orders the list; it is not a
        probability. Owners are roles. Internal ombudsman timeline: confirm with
        the bank.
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
      title={`Ombudsman risk: ${fmt(r.at_risk)} at risk (${fmt(r.brink)} on the brink, ${fmt(r.eligible)} eligible with no reply, ${fmt(r.unhappy)} unhappy with the reply)`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 12.5,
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
      {fmt(r.at_risk)} at risk
    </span>
  );
}
