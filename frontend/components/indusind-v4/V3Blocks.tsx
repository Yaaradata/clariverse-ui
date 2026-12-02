"use client";

/**
 * V3 exec blocks (B7 §1 E1): numbers first. Dials, the priority-relationships strip, the pulse-by-product table, the
 * product filter and customer memory. Every figure comes from the bundle; internal figures are tagged illustrative.
 */

import { ChevronRight, Users } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { fmt, fmtDate, fmtPct, fmtSigned } from "@/lib/indusind-v4/format";
import { MODULES, PRODUCT_ORDER } from "@/lib/indusind-v4/products";
import type {
  Bundle,
  InternalProductRow,
  ProductId,
  PublicProductRow,
  View,
} from "@/lib/indusind-v4/types";
import {
  C,
  MONO,
  MutedNote,
  OwnerChip,
  ProvenanceTag,
  rungColor,
  Table,
  Tile,
  tint,
} from "./primitives";

export { MODULES, PRODUCT_ORDER };

export function productHref(id: ProductId, from: string): string {
  const m = MODULES[id];
  return m
    ? `/role-based/indusind_bank/pulse-v4/module/${m}?from=${from}`
    : `/role-based/indusind_bank/pulse-v4/business/${id}?from=${from}`;
}

export function hoursLabel(h: number | null | undefined): string {
  if (h === null || h === undefined) return "—";
  if (h < 48) return `${Math.round(h)} h`;
  return `${(h / 24).toFixed(1)} days`;
}

/** Channel names inside a sentence: lower case, but acronyms stay ("IVR bot (phone menu)", not "ivr bot"). */
export function channelWords(label: string): string {
  if (/^ivr bot$/i.test(label)) return "IVR bot (phone menu)";
  return label
    .split(" ")
    .map((w) => (w.length > 1 && w === w.toUpperCase() ? w : w.toLowerCase()))
    .join(" ");
}

/* ---------------------------------------------------------------- escalation chip */

/** How far a complaint has gone, in plain words ("Rung" is an internal term). */
const ESCALATION_WORDS: Record<string, string> = {
  Voice: "public review",
  Repeat: "repeat contact",
  Grievance: "grievance",
  "MD's office": "MD's office",
  IO: "internal ombudsman",
  "RBI Ombudsman": "RBI Ombudsman",
  Public: "public post",
};

export function escalationWords(rung: string): string {
  return ESCALATION_WORDS[rung] ?? rung;
}

export function EscalationChip({ rung }: { rung: string }) {
  const color = rungColor(rung);
  return (
    <span
      title="How far it has gone: public review · repeat contact · grievance · MD's office · internal ombudsman · RBI Ombudsman · public post"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 12.5,
        color: C.textSec,
        border: `1px solid ${tint(color, 0.3)}`,
        borderRadius: 6,
        padding: "2px 8px",
        background: tint(color, 0.08),
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ color: C.textDim }}>Escalation:</span>
      <span style={{ fontWeight: 600, color }}>
        {ESCALATION_WORDS[rung] ?? rung}
      </span>
    </span>
  );
}

/* ---------------------------------------------------------------- dials */

function replyTime(min: number | null | undefined): string {
  if (min === null || min === undefined) return "—";
  if (min < 90) return `${Math.max(1, Math.round(min))} min`;
  return `${(min / 60).toFixed(1)} h`;
}

function Ring({
  value,
  color,
  label,
  big,
  sub,
  note,
  tip,
  pending,
  plain,
}: {
  value: number | null;
  color: string;
  label: string;
  big: string;
  sub: string;
  /** Optional second line: the one qualifier. */
  note?: string;
  /** Tooltip for the caption: the detail that does not fit on one line. */
  tip?: string;
  pending?: boolean;
  /** No ring: the figure is a total, so a ring would always be full. */
  plain?: boolean;
}) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const v = value === null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div
      data-testid="dial"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: C.cardAlt,
        border: `1px solid ${pending ? C.border : tint(color, 0.25)}`,
        borderRadius: 12,
        padding: "10px 12px",
        minWidth: 0,
      }}
    >
      {plain ? null : (
        <svg
          width="104"
          height="104"
          viewBox="0 0 104 104"
          role="img"
          aria-label={`${label}: ${big}`}
          style={{ flexShrink: 0 }}
        >
          <circle
            cx="52"
            cy="52"
            r={r}
            fill="none"
            stroke={C.inner}
            strokeWidth="9"
          />
          {pending ? null : (
            <circle
              cx="52"
              cy="52"
              r={r}
              fill="none"
              stroke={color}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${(circ * v) / 100} ${circ}`}
              transform="rotate(-90 52 52)"
            />
          )}
          <text
            x="52"
            y="58"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
            fill={pending ? C.textMut : color}
            fontFamily="JetBrains Mono, monospace"
          >
            {pending ? "—" : value === null ? "" : `${Math.round(v)}%`}
          </text>
        </svg>
      )}
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 12,
            color: C.textMut,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: pending ? 15 : 24,
            fontWeight: 800,
            fontFamily: pending ? undefined : MONO,
            color: pending ? C.textMut : C.text,
            lineHeight: 1.15,
            marginTop: 2,
          }}
        >
          {big}
        </div>
        <div
          title={tip}
          style={{ fontSize: 12.5, color: C.textSec, marginTop: 2 }}
        >
          {sub}
        </div>
        {note ? (
          <div style={{ fontSize: 12.5, color: C.textMut, marginTop: 1 }}>
            {note}
          </div>
        ) : null}
      </div>
    </div>
  );
}

const DIAL_GRID = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
  gap: 8,
} as const;

/** Four dials inside the bank (illustrative) and the same four outside (public). Optionally scoped to one product. */
export function DialsRow({ b, product }: { b: Bundle; product?: ProductId }) {
  const inside = product
    ? b.v3.products.find((p) => p.id === product)
    : b.v3.dials;
  const pub = product
    ? b.products.rows.find((r) => r.id === product)
    : undefined;
  const r = b.responses;
  if (!inside) return null;
  // Replies are visible on Play Store reviews only: bank-wide, or on the Play Store reviews tagged to the product.
  const rs = product ? (pub?.replies ?? undefined) : r.all;
  const rn = product ? undefined : r.negative;
  const outsideTotal = pub ? pub.count : b.themes.total_items;
  const outsideNeg = pub
    ? pub.negative
    : b.signals.ladder_public.voice_negative;
  return (
    <Tile
      id="dials"
      title="The numbers first"
      sub={`Inside the bank: ${fmt(inside.total)} interactions from ${fmt(b.v3.sample.customers)} fictional customers in the demo sample, ${fmtDate(b.v3.window.start)} to this morning (${Math.round((Date.parse(b.v3.window.end) - Date.parse(b.v3.window.start)) / 6048e5)} weeks). Outside: public posts and reviews, ${fmtDate(b.meta.window.start)} to ${fmtDate(b.meta.window.end)}.`}
      prov={["internal", "public"]}
      tone="violet"
    >
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 800,
          color: C.violet,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        Inside the bank <ProvenanceTag kind="internal" />
      </div>
      <div style={DIAL_GRID}>
        <Ring
          plain
          value={null}
          color={C.violet}
          label="Total signals"
          big={fmt(inside.total)}
          sub="calls, chats, emails, WhatsApp, branch, bot, social inbox"
        />
        <Ring
          value={inside.closed_or_responded_pct}
          color={C.green}
          label="Closed or responded"
          big={fmt(inside.closed_or_responded)}
          sub={`${fmt(inside.closed_or_responded)} of ${fmt(inside.total)} · ${fmtPct(inside.closed_or_responded_pct)}`}
          note={`${fmt(inside.closed)} closed · ${fmt(inside.closed_or_responded - inside.closed)} answered, not closed`}
        />
        <Ring
          value={inside.open_pct}
          color={C.amber}
          label="Open"
          big={fmt(inside.open)}
          sub={`${fmt(inside.open)} of ${fmt(inside.total)} · ${fmtPct(inside.open_pct)}`}
          tip={`A further ${fmt(inside.waiting_on_customer)} are waiting on the customer (illustrative): a resolution was sent, so they are not counted as open.`}
        />
        <Ring
          value={inside.open_too_long_pct_of_open}
          color={C.red}
          label="Open too long"
          big={fmt(inside.open_too_long)}
          sub={`${fmt(inside.open_too_long)} of ${fmt(inside.open)} open · ${fmtPct(inside.open_too_long_pct_of_open)}`}
          note="past the deliverable"
        />
      </div>
      <div
        style={{
          fontSize: 12.5,
          fontWeight: 800,
          color: C.cyan,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
          marginTop: 4,
        }}
      >
        Outside the bank <ProvenanceTag kind="public" />
      </div>
      <div style={DIAL_GRID}>
        <Ring
          plain
          value={null}
          color={C.cyan}
          label="Total signals"
          big={fmt(outsideTotal)}
          sub={`public posts and reviews · ${fmt(outsideNeg)} negative`}
        />
        {rs ? (
          <>
            <Ring
              value={rs.responded_pct}
              color={C.green}
              label="Responded"
              big={fmt(rs.responded)}
              sub={`${fmt(rs.responded)} of ${fmt(rs.reviews)} Play Store reviews replied · ${fmtPct(rs.responded_pct)}`}
              note={`median reply ${replyTime(rs.median_reply_minutes)}`}
            />
            <Ring
              value={rs.open_pct}
              color={C.amber}
              label="Open"
              big={fmt(rs.open)}
              sub={`${fmt(rs.open)} of ${fmt(rs.reviews)} Play Store reviews · ${fmtPct(rs.open_pct)}`}
              note="no bank reply yet"
            />
            <Ring
              value={rs.open_too_long_pct_of_reviews}
              color={C.red}
              label="Open too long"
              big={fmt(rs.open_too_long)}
              sub={`${fmt(rs.open_too_long)} of ${fmt(rs.reviews)} reviews · ${fmtPct(rs.open_too_long_pct_of_reviews)}`}
              note="no reply after 48 hours"
              tip={
                rs.open_too_long === rs.open
                  ? "Every unanswered review is older than 48 hours."
                  : undefined
              }
            />
          </>
        ) : (
          <div
            style={{
              gridColumn: "span 3",
              fontSize: 13.5,
              color: C.textMut,
              alignSelf: "center",
              lineHeight: 1.5,
            }}
          >
            No Play Store reviews are tagged to this product, so no bank replies
            are visible for it: its public voice is on X, Reddit and forums,
            where bank replies were not collected.
          </div>
        )}
      </div>
      {rs && rn ? (
        <div
          data-testid="redirect-line"
          style={{
            background: tint(C.amber, 0.06),
            border: `1px solid ${tint(C.amber, 0.3)}`,
            borderLeft: `3px solid ${C.amber}`,
            borderRadius: 10,
            padding: "10px 12px",
            fontSize: 14.5,
            color: C.textSec,
            lineHeight: 1.5,
          }}
        >
          <strong style={{ color: C.text }}>Responded is not resolved.</strong>{" "}
          Of {fmt(rn.responded)} replies to negative reviews,{" "}
          <strong style={{ color: C.amber }}>
            {fmt(rn.redirect_only)} ({fmtPct(rn.redirect_only_pct_of_replied)})
          </strong>{" "}
          only redirect the customer to email, phone, chat or a branch rather
          than answering.
        </div>
      ) : null}
      <MutedNote>
        {r.definition} {r.scope_note} Open too long inside the bank means open
        past the deliverable (RBI TAT where published, otherwise the bank TAT to
        confirm in discovery).
      </MutedNote>
    </Tile>
  );
}

/* ---------------------------------------------------------------- cohorts */

export function CohortStrip({
  b,
  from,
  product,
}: {
  b: Bundle;
  from: View;
  product?: ProductId;
}) {
  const cohorts = b.v3.cohorts;
  return (
    <Tile
      id="priority"
      title="Priority relationships"
      sub={
        product
          ? `Open issues for priority customers in ${b.products.rows.find((p) => p.id === product)?.label}, and across all their products. Cohorts come from the bank's own tiers and lists.`
          : "Customers on the bank's own priority lists and relationship tiers. Issues open over 5 hours and over 24 hours, and whether the RM knows."
      }
      prov="internal"
      tone="red"
      right={
        <Link
          href={`/role-based/indusind_bank/pulse-v4/priority?from=${from}`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 14,
            color: C.text,
            textDecoration: "none",
            border: `1px solid ${C.borderLight}`,
            borderRadius: 999,
            padding: "5px 12px",
            background: C.cardAlt,
          }}
        >
          <Users size={14} color={C.violet} /> Open priority relationships
          <ChevronRight size={14} />
        </Link>
      }
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 230px), 1fr))",
          gap: 10,
        }}
      >
        {cohorts.map((c) => {
          const inProduct = product
            ? (c.products_affected[product] ?? 0)
            : null;
          const neg = Object.values(c.negative_by_channel).reduce(
            (s, n) => s + n,
            0,
          );
          const hot = c.open_over_24h > 0;
          return (
            <Link
              key={c.id}
              href={`/role-based/indusind_bank/pulse-v4/priority?from=${from}#${c.id}`}
              style={{
                textDecoration: "none",
                color: "inherit",
                background: hot ? tint(C.red, 0.05) : C.cardAlt,
                border: `1px solid ${hot ? tint(C.red, 0.25) : C.border}`,
                borderRadius: 12,
                padding: "12px 14px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 15.5, fontWeight: 700 }}>
                  {c.label}
                </span>
                <span style={{ fontSize: 12.5, color: C.textMut }}>
                  {fmt(c.customers)} customers
                </span>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: 6,
                }}
              >
                <Mini
                  label={product ? "Open here" : "Open"}
                  value={fmt(inProduct ?? c.open)}
                  color={C.amber}
                />
                <Mini
                  label={product ? "Over 5 h, any product" : "Over 5 h"}
                  value={fmt(c.open_over_5h)}
                  color={C.amber}
                />
                <Mini
                  label={product ? "Over 24 h, any product" : "Over 24 h"}
                  value={fmt(c.open_over_24h)}
                  color={C.red}
                />
              </div>
              <div style={{ fontSize: 13, color: C.textSec, lineHeight: 1.45 }}>
                {fmt(c.customers_with_open_issue)} customers with an open issue
                · {fmt(neg)} negative contacts in the bank&apos;s channels since
                1 Jul.{" "}
                <span style={{ color: C.red, fontWeight: 600 }}>
                  RM told today: {fmt(c.rm_notified_today)} of{" "}
                  {fmt(c.rm_should_know)}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      <MutedNote>
        Flags prioritise service. They never restrict or downgrade it. A
        complaint&apos;s impact (a regulator named, legal language, a public
        post with reach) is marked on the complaint, never on the person.
      </MutedNote>
    </Tile>
  );
}

function Mini({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 8,
        padding: "6px 8px",
        minWidth: 0,
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: C.textMut,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 19,
          fontWeight: 800,
          fontFamily: MONO,
          color,
          lineHeight: 1.2,
        }}
      >
        {value}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- product pulse */

function trendCell(p: PublicProductRow): ReactNode {
  if (p.trend_change_pct === null)
    return <span style={{ color: C.textMut }}>too few to trend</span>;
  const up = p.trend_change_pct > 0;
  return (
    <span style={{ color: up ? C.amber : C.green, fontFamily: MONO }}>
      {fmtSigned(p.trend_change_pct)}
    </span>
  );
}

export function ProductPulseTable({ b, from }: { b: Bundle; from: View }) {
  const pub = Object.fromEntries(b.products.rows.map((r) => [r.id, r]));
  const inn = Object.fromEntries(b.v3.products.map((r) => [r.id, r])) as Record<
    string,
    InternalProductRow
  >;
  const ledger = b.v3.deliverables;
  // Public descriptions of a delay, per product: allocated promise-break mentions.
  return (
    <Tile
      id="by-product"
      title="Pulse by product"
      sub="The morning review, product by product. Public voice beside the bank's own queues. Each row opens its module or product page."
      prov={["public", "internal"]}
      tone="cyan"
    >
      <Table
        head={[
          "Product",
          "Negative signals (public)",
          "Trend",
          "Open / open too long (inside)",
          "Deliverables met / outside (inside)",
          "Public posts describing a delay",
          "Top issue",
          "Escalation language (public)",
          "",
        ]}
        align={[
          "left",
          "right",
          "right",
          "right",
          "right",
          "right",
          "left",
          "right",
          "right",
        ]}
        rows={PRODUCT_ORDER.map((id) => {
          const p = pub[id] as PublicProductRow;
          const i = inn[id];
          const thin = p.count < 30;
          return [
            <Link
              key={id}
              href={productHref(id, from)}
              style={{ color: C.text, fontWeight: 650, textDecoration: "none" }}
            >
              {p.label}
            </Link>,
            thin ? (
              <span key="n" style={{ color: C.textMut }}>
                {p.count
                  ? `${fmt(p.negative)} (thin)`
                  : "not tagged in public voice"}
              </span>
            ) : (
              <span key="n" style={{ fontFamily: MONO, color: C.text }}>
                {fmt(p.negative)}{" "}
                <span style={{ color: C.textMut }}>of {fmt(p.count)}</span>
              </span>
            ),
            trendCell(p),
            <span key="o" style={{ fontFamily: MONO }}>
              {fmt(i.open)} /{" "}
              <span style={{ color: i.open_too_long ? C.red : C.textSec }}>
                {fmt(i.open_too_long)}
              </span>
            </span>,
            <span key="d" style={{ fontFamily: MONO }}>
              {fmtPct(i.deliverables.met_pct)} /{" "}
              <span style={{ color: C.amber }}>
                {fmt(i.deliverables.outside)}
              </span>
            </span>,
            <span key="pb" style={{ fontFamily: MONO }}>
              {thin ? "—" : fmt(p.promise_break_mentions)}
            </span>,
            p.top_issue && !thin
              ? p.top_issue.label
              : (i.top_issue?.label ?? "—"),
            <span key="e" style={{ fontFamily: MONO }}>
              {thin ? "—" : fmt(p.escalation)}
            </span>,
            <Link
              key="go"
              href={productHref(id, from)}
              aria-label={`Open ${p.label}`}
              style={{ color: C.textMut }}
            >
              <ChevronRight size={16} />
            </Link>,
          ];
        })}
      />
      <MutedNote>
        Negative signals count each public item once (
        {fmt(b.products.total_rows)} items across these rows;{" "}
        {fmt(Object.values(b.products.excluded).reduce((s, n) => s + n, 0))}{" "}
        wealth, SME and corporate items sit outside the table). Loans are split
        by the loan apps and by keyword, so the split is approximate.{" "}
        {b.products.trend_rule} Deliverables are measured on closed items and on
        open items already past their TAT ({ledger.length} deliverable types).
        Group-company apps are excluded.
      </MutedNote>
    </Tile>
  );
}

/* ---------------------------------------------------------------- filter */

export function ProductFilter({
  current,
  from,
  b,
}: {
  current?: ProductId;
  from: View;
  b: Bundle;
}) {
  const label = Object.fromEntries(b.products.rows.map((r) => [r.id, r.label]));
  const chip = (href: string, text: string, on: boolean) => (
    <Link
      key={href}
      href={href}
      aria-current={on ? "page" : undefined}
      style={{
        padding: "4px 11px",
        borderRadius: 999,
        textDecoration: "none",
        fontSize: 13.5,
        color: on ? C.text : C.textSec,
        background: on ? C.brandSoft : "transparent",
        border: `1px solid ${on ? tint(C.brand, 0.4) : C.border}`,
        fontWeight: on ? 700 : 500,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </Link>
  );
  return (
    <div
      data-testid="product-filter"
      style={{
        display: "flex",
        gap: 6,
        flexWrap: "wrap",
        alignItems: "center",
      }}
    >
      <span style={{ fontSize: 13.5, color: C.textMut, marginRight: 2 }}>
        Product:
      </span>
      {chip(
        `/role-based/indusind_bank/pulse-v4/${from}`,
        "All products",
        !current,
      )}
      {PRODUCT_ORDER.map((id) =>
        chip(
          `/role-based/indusind_bank/pulse-v4/business/${id}?from=${from}`,
          label[id] as string,
          current === id,
        ),
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- customer memory */

export function CustomerMemory({ b, from }: { b: Bundle; from: View }) {
  const m = b.v3.customer_memory;
  const story = b.v3.personas.find((p) => p.story);
  return (
    <Tile
      id="customer-pulse"
      title="Customer pulse: one customer, every product"
      sub="LisN remembers each customer across products and channels. A flag set in one product follows the customer into the next."
      prov="internal"
      tone="violet"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 170px), 1fr))",
          gap: 8,
        }}
      >
        <MemoryStat
          label="Negative in 2+ products"
          value={fmt(m.negative_in_two_or_more_products)}
          sub={`of ${fmt(m.customers_with_signals)} customers with a signal`}
        />
        <MemoryStat
          label="Still open"
          value={fmt(m.with_open_issue)}
          sub="with an issue open today"
          color={C.amber}
        />
        <MemoryStat
          label="Open too long"
          value={fmt(m.with_open_too_long)}
          sub="past the deliverable in at least one product"
          color={C.red}
        />
        <MemoryStat
          label="Priority customers among them"
          value={fmt(m.priority_among_them)}
          sub="on a list or in the ultra-HNI or HNI tier"
          color={C.violet}
        />
      </div>
      <div style={{ fontSize: 13.5, color: C.textSec }}>
        Most common pairs:{" "}
        {m.pairs
          .slice(0, 3)
          .map((p) => `${p.pair} (${fmt(p.customers)})`)
          .join(" · ")}
      </div>
      {story ? (
        <Link
          href={`/role-based/indusind_bank/pulse-v4/customer/${story.masked_id}?from=${from}`}
          style={{
            textDecoration: "none",
            color: "inherit",
            background: tint(C.violet, 0.06),
            border: `1px solid ${tint(C.violet, 0.3)}`,
            borderLeft: `3px solid ${C.violet}`,
            borderRadius: 10,
            padding: "10px 12px",
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 14.5, color: C.textSec, lineHeight: 1.45 }}>
            <strong style={{ color: C.text }}>
              {story.persona} ({story.masked_id})
            </strong>
            : {story.trail.length} touchpoints across{" "}
            {new Set(story.trail.map((t) => t.team)).size} teams in{" "}
            {hoursLabel(
              (new Date(story.trail[story.trail.length - 1].at).getTime() -
                new Date(story.trail[0].at).getTime()) /
                3.6e6,
            )}
            {story.rm_alert_due && !story.rm_notified
              ? ". No one saw the pattern; the RM was not told."
              : ". No one saw the pattern."}
          </span>
          <ChevronRight size={16} color={C.textDim} style={{ flexShrink: 0 }} />
        </Link>
      ) : null}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <OwnerChip owner="cx" />
        <OwnerChip owner="rm" />
      </div>
    </Tile>
  );
}

function MemoryStat({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub: string;
  color?: string;
}) {
  return (
    <div
      style={{
        background: C.cardAlt,
        border: `1px solid ${C.border}`,
        borderRadius: 10,
        padding: "10px 12px",
      }}
    >
      <div
        style={{
          fontSize: 12,
          color: C.textMut,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 800,
          fontFamily: MONO,
          color: color ?? C.text,
          lineHeight: 1.2,
          marginTop: 2,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12.5, color: C.textSec, marginTop: 2 }}>
        {sub}
      </div>
    </div>
  );
}
