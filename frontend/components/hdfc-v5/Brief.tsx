"use client";

/**
 * The second scroll of the MD's office / Head of CX view (30 Sep review, changes_30sep.md B): today's morning brief,
 * built from the business cards beneath it, the reputation pulse by product, MD-marked mail and the actions.
 * Everything follows the period filter except the actions, which are labelled with their own period.
 */

import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { fmt, fmtDate, fmtPct } from "@/lib/hdfc-v5/format";
import type { BriefItem, Business, Period } from "@/lib/hdfc-v5/periods";
import { SmallRing, titled, withPeriod } from "./Pulse";
import { C, MONO, Tile, tint } from "./primitives";

const CARDS_VIEW = "/hdfc-pulse/v5/business/cards";
const BRIEF_ORDER = [
  "cards",
  "payzapp",
  "accounts",
  "personal_loans",
  "home_loans",
  "insurance",
];

const ROW = { display: "flex", gap: 12, alignItems: "center", minHeight: 92 };
const LINE = { fontSize: 13.5, color: C.textSec, lineHeight: 1.45 };

/** A change against the previous period, beside the figure it belongs to. */
function Change({ pct }: { pct: number | null }) {
  if (pct === null) return null;
  return (
    <span style={{ fontWeight: 700, color: C.textSec, whiteSpace: "nowrap" }}>
      {pct > 0 ? "▲" : pct < 0 ? "▼" : "■"} {Math.abs(Math.round(pct))}%
    </span>
  );
}

/* ---------------------------------------------------------------- morning brief */

function BriefColumn({
  title,
  items,
  color,
  scroll = false,
}: {
  title: string;
  items: BriefItem[];
  color: string;
  /** Scrolls inside, so the column takes the height of its neighbours (user, 9 Dec). */
  scroll?: boolean;
}) {
  return (
    <div
      style={{
        background: C.cardAlt,
        border: `1px solid ${C.border}`,
        borderTop: `3px solid ${color}`,
        borderRadius: 12,
        padding: "12px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        minWidth: 0,
      }}
    >
      <strong style={{ fontSize: 15 }}>{title}</strong>
      {items.length ? (
        <div
          style={
            scroll
              ? { flex: 1, position: "relative", minHeight: 240 }
              : { display: "contents" }
          }
        >
          <div
            data-testid={scroll ? "brief-scroll" : undefined}
            style={
              scroll
                ? {
                    position: "absolute",
                    inset: 0,
                    overflowY: "auto",
                    paddingRight: 6,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }
                : { display: "contents" }
            }
          >
            {items.map((it) => {
              const head = (
                <>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color,
                    }}
                  >
                    {it.business_label}
                    {it.status ? ` · ${it.status}` : ""}
                  </span>
                  {it.issue ? (
                    <span
                      style={{ fontSize: 14.5, fontWeight: 650, color: C.text }}
                    >
                      {it.issue}
                    </span>
                  ) : null}
                  <span
                    style={{
                      fontSize: 13.5,
                      color: C.textSec,
                      lineHeight: 1.45,
                    }}
                  >
                    {it.text}
                  </span>
                </>
              );
              const box = {
                display: "flex",
                flexDirection: "column" as const,
                gap: 3,
                borderLeft: `2px solid ${tint(color, 0.5)}`,
                paddingLeft: 10,
              };
              return it.signal ? (
                <Link
                  key={`${it.business}-${it.issue ?? ""}`}
                  href={`/hdfc-pulse/v5/signal/${it.signal}?from=mds-office`}
                  data-testid="brief-signal"
                  style={{ ...box, color: "inherit", textDecoration: "none" }}
                >
                  {head}
                  <span
                    style={{
                      fontSize: 12.5,
                      color: C.brandInk,
                      fontWeight: 650,
                    }}
                  >
                    See the evidence →
                  </span>
                </Link>
              ) : (
                <div key={`${it.business}-${it.issue ?? ""}`} style={box}>
                  {head}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <span style={{ fontSize: 13.5, color: C.textMut }}>
          Nothing met the rule in this period.
        </span>
      )}
    </div>
  );
}

function BusinessCard({ x, p }: { x: Business; p: Period }) {
  const i = x.internal;
  const e = x.external;
  const r = e.responded;
  const body = (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 8,
        }}
      >
        <strong style={{ fontSize: 16 }}>{x.label}</strong>
        {x.id === "cards" ? (
          <Link
            href={withPeriod(CARDS_VIEW, p)}
            data-testid="deep-dive"
            style={{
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
            }}
          >
            Deep dive <ChevronRight size={14} />
          </Link>
        ) : null}
      </div>
      {/* UX review, 2 Dec: each figure says what it is of, on one line; each ring sits beside its own sentence. */}
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontFamily: MONO, fontSize: 26, fontWeight: 750 }}>
            {fmt(x.overall_volume)}
          </span>
          <span style={{ fontSize: 13.5, color: C.textMut }}>contacts</span>
        </span>
        <span style={{ fontSize: 13, color: C.textSec }}>
          {fmt(i.volume)} bank cases <Change pct={i.change_pct} /> ·{" "}
          {fmt(e.volume)} public {e.volume === 1 ? "post" : "posts"}{" "}
          <Change pct={e.change_pct} />
        </span>
      </div>
      <div style={ROW}>
        {e.negative_share === null ? (
          <span style={{ fontSize: 13, color: C.textMut }}>
            {fmt(e.volume)} public {e.volume === 1 ? "post" : "posts"} · too few
            for a share
          </span>
        ) : (
          <>
            <SmallRing value={e.negative_share} color={C.red} size={92} />
            <span
              style={LINE}
              title="Negative posts divided by all public posts for this business in the period."
            >
              of {fmt(e.volume)} public posts are negative ⓘ
            </span>
          </>
        )}
      </div>
      <div style={ROW}>
        <SmallRing
          value={i.volume ? (100 * i.open) / i.volume : null}
          color={C.amber}
          size={92}
        />
        <span style={LINE}>
          <strong style={{ color: C.text }}>{fmt(i.open)}</strong> of{" "}
          {fmt(i.volume)} cases open
          <br />
          <span style={{ color: C.textMut }}>
            {fmt(i.waiting_on_customer)} waiting on customer ·{" "}
            {fmtPct(i.volume ? (100 * i.negative) / i.volume : null)} of cases
            negative
          </span>
        </span>
      </div>
      <div
        style={{
          fontSize: 13.5,
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <span>
          <span style={{ color: C.textMut }}>Top issue: </span>
          <strong>{x.top_issue?.label ?? "—"}</strong>
          {x.top_issue?.source === "internal" ? (
            <span style={{ color: C.textMut }}>
              {" "}
              · from bank cases; too few public posts
            </span>
          ) : null}
        </span>
        {r.reviews ? (
          <span style={{ fontSize: 13, color: C.textSec }}>
            Store reviews replied:{" "}
            <strong style={{ color: C.text }}>
              {fmt(r.responded)} of {fmt(r.reviews)}
            </strong>
          </span>
        ) : null}
      </div>
      <div
        style={{
          fontSize: 13,
          color: x.anecdote ? C.textSec : C.textMut,
          borderLeft: `2px solid ${C.border}`,
          paddingLeft: 8,
          lineHeight: 1.45,
          alignSelf: "end",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {x.anecdote ? (
          <>
            &ldquo;{x.anecdote.summary}&rdquo;
            <span style={{ color: C.textMut }}>
              {" "}
              · {x.anecdote.source_label}, {fmtDate(x.anecdote.date)}
            </span>
          </>
        ) : (
          "No quote for this period."
        )}
      </div>
    </>
  );
  const style = {
    background: C.cardAlt,
    border: `1px solid ${x.id === "cards" ? tint(C.brand, 0.35) : C.border}`,
    borderRadius: 12,
    padding: "12px 14px",
    // Rule B: six sections, one per subgrid row, so cards in a row line up section by section.
    display: "grid",
    gridRow: "span 6",
    gridTemplateRows: "subgrid",
    rowGap: 10,
    minWidth: 0,
    textDecoration: "none",
    color: "inherit",
  };
  return (
    <div data-testid="business-card" style={style}>
      {body}
    </div>
  );
}

export function MorningBrief({ p }: { p: Period }) {
  const by = Object.fromEntries(p.businesses.map((x) => [x.id, x]));
  const cards = BRIEF_ORDER.map((id) => by[id]).filter(Boolean);
  return (
    <Tile
      id="morning-brief"
      title={titled("Today's morning brief", p)}
      sub="Bank-wide, built from the six businesses below. Each item names its business."
      prov={["internal", "public"]}
      tone="violet"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: 10,
          alignItems: "stretch",
        }}
      >
        <BriefColumn
          title="What needs you"
          items={p.brief.needs_you}
          color={C.red}
        />
        <BriefColumn
          title="Signals that are building"
          items={p.brief.building}
          color={C.amber}
          scroll
        />
        <BriefColumn
          title="What's improving or stable"
          items={p.brief.improving}
          color={C.green}
        />
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, max(360px, calc((100% - 20px) / 3))), 1fr))",
          gap: 10,
        }}
      >
        {cards.map((x) => (
          <BusinessCard key={x.id} x={x} p={p} />
        ))}
      </div>
      {p.brief.other ? (
        <span
          data-testid="brief-other"
          style={{ fontSize: 13, color: C.textSec, lineHeight: 1.5 }}
        >
          {p.brief.other.label}:{" "}
          <strong style={{ fontFamily: MONO }}>
            {fmt(p.brief.other.public)}
          </strong>{" "}
          public posts,{" "}
          <strong style={{ fontFamily: MONO }}>
            {fmt(p.brief.other.cases)}
          </strong>{" "}
          bank cases (
          <strong style={{ fontFamily: MONO }}>
            {fmt(p.brief.other.open)}
          </strong>{" "}
          open),{" "}
          <strong style={{ fontFamily: MONO }}>
            {fmt(p.brief.other.store_replied)} of{" "}
            {fmt(p.brief.other.store_reviews)}
          </strong>{" "}
          store reviews replied. With the six tiles above they make the bank
          totals: {fmt(p.brief.other.bank.public)} posts,{" "}
          {fmt(p.brief.other.bank.cases)} cases, {fmt(p.brief.other.bank.open)}{" "}
          open, {fmt(p.brief.other.bank.store_replied)} of{" "}
          {fmt(p.brief.other.bank.store_reviews)} store reviews replied.
        </span>
      ) : null}
    </Tile>
  );
}
