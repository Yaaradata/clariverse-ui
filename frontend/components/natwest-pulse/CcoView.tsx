"use client";

/**
 * Chief Customer Officer (NW-D103 onward). Built only from the Head of Customer Experience page's components, tokens and
 * grid: Tile sections, cardAlt cards, Dial, Sparkline, Table, BarRow, ProvenanceTag, the morning-brief columns, the
 * collapsed-row toggle and the Shell around it. Order: decisions, Consumer Duty outcomes, standing against peers, the
 * customer pulse, the Financial Ombudsman watch, dissatisfaction not logged as complaints, failure demand, the decision
 * log and the morning brief. Every figure comes from periods.json and cco.json for the selected period; decisions taken
 * here are recorded for the session only.
 */

import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useState } from "react";

import type {
  CcoDecisionCard,
  CcoFile,
  CcoPeriod,
  DutyState,
} from "@/lib/natwest-pulse/cco";
import { fmt } from "@/lib/natwest-pulse/format";
import type { Period } from "@/lib/natwest-pulse/periods";
import type { Bundle } from "@/lib/natwest-pulse/types";
import { BriefColumn } from "./Brief";
import { OmbudsmanWatch } from "./Ombudsman";
import {
  CcoVariantContext,
  CustomerPulse,
  Delta,
  Dial,
  Sparkline,
  usePeriod,
  withPeriod,
} from "./Pulse";
import {
  BarRow,
  C,
  cols,
  MONO,
  ProvenanceTag,
  Table,
  Tile,
  tint,
} from "./primitives";

const MDS = "/natwest-pulse/v1/mds-office";

/* ---------------------------------------------------------------- shared bits (existing tokens only) */

const CARD: CSSProperties = {
  background: C.cardAlt,
  border: `1px solid ${C.border}`,
  borderRadius: 12,
  padding: "12px 14px",
  minWidth: 0,
};

const LABEL_CAPS: CSSProperties = {
  fontSize: 12,
  color: C.textMut,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

const PRIMARY: CSSProperties = {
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

const SECONDARY: CSSProperties = {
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

const TEXT_BUTTON: CSSProperties = {
  background: "transparent",
  border: "none",
  color: C.textSec,
  fontSize: 13,
  padding: "5px 4px",
  cursor: "pointer",
};

const TOGGLE: CSSProperties = {
  alignSelf: "flex-start",
  background: "transparent",
  border: `1px solid ${C.border}`,
  color: C.textSec,
  borderRadius: 999,
  padding: "4px 12px",
  fontSize: 12.5,
  cursor: "pointer",
  display: "inline-flex",
  gap: 4,
  alignItems: "center",
};

function OutlineChip({ label, color }: { label: string; color: string }) {
  return (
    <span
      data-testid="status-chip"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12.5,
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
        style={{ width: 7, height: 7, borderRadius: 999, background: color }}
      />
      {label}
    </span>
  );
}

const money = (n: number) => `£${fmt(Math.round(n))}`;

/** n-rule (SW-D18) for a ring: a share from fewer than 3 reads "—". */
const ringOf = (n: number, of: number) =>
  of >= 3 && n >= 3 ? (100 * n) / of : null;

type LogRow = {
  date: string;
  who: string;
  decision: string;
  next: string;
  today?: boolean;
};

/* ---------------------------------------------------------------- 1. decisions */

const CHOICE_LABEL = {
  accept: "Accepted",
  assign: "Assigned to someone else",
  later: "Not now",
} as const;
type Choice = keyof typeof CHOICE_LABEL;

function DecisionCard({
  c,
  choice,
  onChoose,
  highlight,
  p,
}: {
  c: CcoDecisionCard;
  choice?: Choice;
  onChoose: (c: CcoDecisionCard, x: Choice) => void;
  highlight: boolean;
  p: Period;
}) {
  return (
    <div
      data-testid="decision-card"
      data-outcome={c.outcome}
      style={{
        ...CARD,
        display: "flex",
        flexDirection: "column",
        gap: 9,
        outline: highlight ? `2px solid ${C.brand}` : "none",
        outlineOffset: 2,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        {choice ? (
          <OutlineChip
            label={`Decided · ${CHOICE_LABEL[choice]}`}
            color={C.green}
          />
        ) : c.status === "needs_decision" ? (
          <OutlineChip label="Needs a decision" color={C.red} />
        ) : (
          <OutlineChip label="Owner acting" color={C.amber} />
        )}
        <span style={{ fontSize: 12.5, color: C.textMut }}>
          NatWest · {c.product}
        </span>
      </div>
      <div>
        {c.evidence === "public" ? (
          <ProvenanceTag kind="public" label="Public · real, to 13 Nov" />
        ) : (
          <ProvenanceTag kind="internal" short />
        )}
      </div>
      <strong
        style={{
          fontSize: 15,
          lineHeight: 1.3,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {c.title}
      </strong>
      {c.size ? (
        <span style={{ fontSize: 13, color: C.textMut, lineHeight: 1.4 }}>
          {c.size}
        </span>
      ) : null}
      <ul
        style={{
          margin: 0,
          padding: 0,
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          gap: 2,
          fontSize: 12.5,
          color: C.textSec,
        }}
      >
        {c.facts.map((f) => (
          <li key={f}>▸ {f}</li>
        ))}
      </ul>
      {c.question ? (
        <div
          style={{
            borderLeft: `3px solid ${C.violet}`,
            background: tint(C.violet, 0.08),
            borderRadius: 6,
            padding: "8px 10px",
            fontSize: 13.5,
            color: C.text,
            lineHeight: 1.45,
          }}
        >
          {c.question}
        </div>
      ) : null}
      <span style={{ fontSize: 12.5, color: C.textSec }}>
        Owner: <strong style={{ color: C.text }}>{c.owner}</strong>
        {c.confirmed ? (
          <span style={{ color: C.textMut }}> · {c.confirmed}</span>
        ) : null}
      </span>
      <div
        style={{
          marginTop: "auto",
          display: "flex",
          gap: 6,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {choice ? null : (
          <>
            <button
              type="button"
              data-testid="accept"
              style={PRIMARY}
              onClick={() => onChoose(c, "accept")}
            >
              Accept
            </button>
            <button
              type="button"
              data-testid="assign"
              style={SECONDARY}
              onClick={() => onChoose(c, "assign")}
            >
              Assign to someone else
            </button>
            <button
              type="button"
              data-testid="not-now"
              style={TEXT_BUTTON}
              onClick={() => onChoose(c, "later")}
            >
              Not now
            </button>
          </>
        )}
        {c.href ? (
          <Link
            href={withPeriod(c.href, p)}
            data-testid="open-pattern"
            style={{ ...SECONDARY, marginLeft: "auto" }}
          >
            Open <ChevronRight size={14} />
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function Decisions({
  cp,
  p,
  choices,
  onChoose,
  highlight,
}: {
  cp: CcoPeriod;
  p: Period;
  choices: Record<string, Choice>;
  onChoose: (c: CcoDecisionCard, x: Choice) => void;
  highlight: string | null;
}) {
  const [open, setOpen] = useState(false);
  const d = cp.decisions;
  const s = d.stable;
  const fig = (n: number, label: string) => (
    <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6 }}>
      <strong style={{ fontFamily: MONO, fontSize: 18 }}>{fmt(n)}</strong>
      <span style={LABEL_CAPS}>{label}</span>
    </span>
  );
  return (
    <Tile
      id="decisions"
      title="Decisions that need you"
      sub="Patterns LisN has routed to an owner. You decide; LisN records it."
      prov="internal"
      tone="violet"
    >
      <div
        data-testid="decisions-strip"
        style={{
          ...CARD,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            display: "flex",
            gap: 14,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <span style={{ ...PRIMARY, cursor: "default", fontSize: 14 }}>
            <span style={{ fontFamily: MONO }}>{fmt(d.need_you)}</span> need you
          </span>
          {fig(d.owner_acting, "with an owner acting")}
          {fig(d.moving, "patterns moving")}
          {fig(d.themes, "themes tracked")}
        </span>
        <span style={{ fontSize: 12.5, color: C.textMut }}>
          Since yesterday: {fmt(d.since.new)} new needs you ·{" "}
          {fmt(d.since.updates)} owner update · {fmt(d.since.unchanged)}{" "}
          unchanged
        </span>
      </div>
      <div style={{ ...cols(3, 300, 10), alignItems: "stretch" }}>
        {d.cards.map((c) => (
          <DecisionCard
            key={c.id}
            c={c}
            p={p}
            choice={choices[c.id]}
            onChoose={onChoose}
            highlight={highlight === c.outcome}
          />
        ))}
      </div>
      <button
        type="button"
        data-testid="stable-toggle"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={TOGGLE}
      >
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        Stable · {s.fixed} fixed · {s.good_news} good news · {s.set_aside} set
        aside · {s.settling} settling · {fmt(s.within_range)} themes within
        range
      </button>
      {open ? (
        <ul
          data-testid="stable-list"
          style={{
            margin: 0,
            padding: 0,
            listStyle: "none",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            fontSize: 13.5,
          }}
        >
          {s.rows.map((r) => (
            <li key={r.id}>
              {r.title} <span style={{ color: C.textMut }}>· {r.status}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </Tile>
  );
}

/* ---------------------------------------------------------------- 2. Consumer Duty outcomes */

const STATE_CELL: Record<
  DutyState,
  { label: string; bg: string; color: string; mark: ReactNode }
> = {
  strain: {
    label: "Under strain",
    bg: C.violet,
    color: "#fff",
    mark: (
      <span
        aria-hidden
        style={{ width: 8, height: 8, borderRadius: 999, background: "#fff" }}
      />
    ),
  },
  building: {
    label: "Building",
    bg: tint(C.violet, 0.18),
    color: C.text,
    mark: (
      <span
        aria-hidden
        style={{
          width: 8,
          height: 8,
          borderRadius: 999,
          border: `1.5px solid ${C.violet}`,
        }}
      />
    ),
  },
  settling: {
    label: "Settling",
    bg: tint(C.cyan, 0.16),
    color: C.text,
    mark: <span aria-hidden>✓</span>,
  },
  quiet: {
    label: "Quiet",
    bg: C.inner,
    color: C.textMut,
    mark: <span aria-hidden>—</span>,
  },
};

function StateCell({ s }: { s: DutyState }) {
  const x = STATE_CELL[s];
  return (
    <span
      data-testid="duty-cell"
      data-state={s}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        width: "100%",
        boxSizing: "border-box",
        background: x.bg,
        color: x.color,
        borderRadius: 6,
        padding: "4px 8px",
        fontSize: 12.5,
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {x.mark}
      {x.label}
    </span>
  );
}

function Outcomes({
  cco,
  onPatterns,
}: {
  cco: CcoFile;
  onPatterns: (outcome: string) => void;
}) {
  return (
    <Tile
      id="outcomes"
      title="Customer outcomes, Consumer Duty"
      sub="The four Consumer Duty outcomes, all customers against vulnerable customers. Evidence: P = public, I = internal."
      prov="internal"
      tone="violet"
    >
      <Table
        widths={["28%", "16%", "16%", "8%", "10%", "22%"]}
        head={[
          "Outcome",
          "All customers",
          "Vulnerable customers",
          "Evidence",
          "Patterns",
          "Changed since yesterday",
        ]}
        align={["left", "left", "left", "left", "right", "left"]}
        rows={cco.outcomes.rows.map((r) => [
          <span key="o" style={{ display: "flex", flexDirection: "column" }}>
            <strong style={{ color: C.text }}>{r.label}</strong>
            <span style={{ fontSize: 12.5, color: C.textMut }}>{r.plain}</span>
          </span>,
          <StateCell key="a" s={r.all} />,
          <StateCell key="v" s={r.vulnerable} />,
          <span key="e" style={{ display: "inline-flex", gap: 4 }}>
            {r.evidence.length
              ? r.evidence.map((m) => (
                  <span
                    key={m}
                    style={{
                      display: "inline-grid",
                      placeItems: "center",
                      width: 18,
                      height: 18,
                      border: `1px solid ${C.borderLight}`,
                      borderRadius: 3,
                      fontSize: 11,
                      fontWeight: 700,
                      color: C.textSec,
                    }}
                  >
                    {m}
                  </span>
                ))
              : "—"}
          </span>,
          <button
            key="n"
            type="button"
            data-testid="outcome-patterns"
            title="Show these in Decisions that need you"
            onClick={() => onPatterns(r.label)}
            style={{
              background: "transparent",
              border: "none",
              padding: 0,
              fontFamily: MONO,
              fontSize: 14,
              fontWeight: 700,
              color: r.patterns ? C.brandInk : C.textMut,
              cursor: "pointer",
            }}
          >
            {fmt(r.patterns)}
          </button>,
          <span
            key="c"
            style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            {r.changed ? (
              <span
                aria-hidden
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: C.amber,
                  flexShrink: 0,
                }}
              />
            ) : null}
            <span style={{ color: C.textMut }}>{r.changed ?? "—"}</span>
          </span>,
        ])}
      />
      <div style={{ fontSize: 12.5, color: C.textMut, lineHeight: 1.5 }}>
        Under strain: a pattern is rising against this outcome and customers
        then do something that costs them or the bank. Building: rising, below
        the 30% line. Settling: falling back. Quiet: within the normal range.
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 3. peers */

function Peers({ cco }: { cco: CcoFile }) {
  return (
    <Tile
      id="peers"
      title="Where NatWest stands"
      sub="Published figures, NatWest against five peers. Source and period on every tile."
      prov="internal"
      tone="cyan"
    >
      <div style={{ ...cols(4, 260, 10), alignItems: "stretch" }}>
        {cco.peers.tiles.map((t) => {
          const max = Math.max(...t.bars.map((b) => b.value), 1);
          return (
            <div
              key={t.id}
              data-testid="peer-tile"
              style={{
                ...CARD,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <strong style={{ fontSize: 14.5 }}>{t.title}</strong>
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 28,
                  fontWeight: 750,
                  lineHeight: 1.1,
                }}
              >
                {t.numeral}
              </span>
              <span style={{ fontSize: 12.5, color: C.textMut }}>
                {t.caption}
              </span>
              <div style={{ display: "flex", flexDirection: "column" }}>
                {t.bars.map((b) => (
                  <BarRow
                    key={b.bank}
                    label={
                      b.bank === "NatWest" ? (
                        <strong style={{ color: C.text }}>{b.bank}</strong>
                      ) : (
                        b.bank
                      )
                    }
                    value={b.value}
                    max={max}
                    right={b.label}
                    color={b.bank === "NatWest" ? C.violet : C.neutral}
                  />
                ))}
              </div>
              <span
                style={{
                  marginTop: "auto",
                  fontSize: 11.5,
                  color: C.textMut,
                  lineHeight: 1.4,
                }}
              >
                {t.source} · {t.period}
              </span>
            </div>
          );
        })}
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 6. before it's a complaint */

function BeforeComplaint({
  cp,
  marks,
  onMark,
}: {
  cp: CcoPeriod;
  marks: Record<string, "logged" | "aside">;
  onMark: (id: string, ref: string, x: "logged" | "aside") => void;
}) {
  const u = cp.unlogged;
  const cmp = cp.compare;
  return (
    <Tile
      id="before-complaint"
      title="Before it's a complaint"
      sub="Contacts that express dissatisfaction and are not logged as complaints. The FCA counts any expression of dissatisfaction as a complaint."
      prov="internal"
      tone="red"
    >
      <div style={{ ...cols(3, 260, 10), alignItems: "stretch" }}>
        <div style={CARD}>
          <Dial
            value={u.now.count >= 3 ? u.share : null}
            color={C.red}
            big={fmt(u.now.count)}
            label="Not logged as complaints"
            sub={<Delta n={u.delta} label={cmp} goodDown />}
          />
        </div>
        <div style={CARD}>
          <Dial
            value={ringOf(u.now.escalation, u.now.count)}
            color={C.amber}
            big={fmt(u.now.escalation)}
            label="With escalation language"
            sub={
              <>
                of the {fmt(u.now.count)} above ·{" "}
                <Delta n={u.delta_escalation} label={cmp} goodDown compact />
              </>
            }
          />
        </div>
        <div style={CARD}>
          <Dial
            value={ringOf(u.now.older, u.now.count)}
            color={C.violet}
            big={fmt(u.now.older)}
            label="Older than 15 business days"
            sub={
              <>
                would already be past the first-reply standard if logged ·{" "}
                <Delta n={u.delta_older} label={cmp} goodDown compact />
              </>
            }
          />
        </div>
      </div>
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {u.rows.map((r, i) => {
          const mark = marks[r.id];
          return (
            <li
              key={r.id}
              data-testid="unlogged-row"
              style={{
                background: C.cardAlt,
                border: `1px solid ${C.border}`,
                borderLeft: `3px solid ${C.amber}`,
                borderRadius: 10,
                padding: "10px 12px",
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) auto",
                gap: 10,
                alignItems: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  minWidth: 0,
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 13 }}>
                  {i + 1}. {r.ref}{" "}
                  <span style={{ color: C.textMut }}>· {r.customer}</span>
                </span>
                <div style={{ fontSize: 14, fontWeight: 650 }}>
                  {r.product}
                  <span style={{ fontWeight: 400, color: C.textMut }}>
                    {" "}
                    · {r.category}
                  </span>
                </div>
                <div
                  style={{ fontSize: 13, color: C.textSec, lineHeight: 1.45 }}
                >
                  {r.text}
                </div>
                <div style={{ fontSize: 12.5, color: C.textMut }}>
                  Owner: <strong style={{ color: C.text }}>{r.owner}</strong>
                  {r.tags.length ? ` · ${r.tags.join(", ")}` : ""}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {mark === "logged" ? (
                  <OutlineChip label="Logged" color={C.green} />
                ) : mark === "aside" ? (
                  <OutlineChip label="Set aside" color={C.textMut} />
                ) : (
                  <>
                    <button
                      type="button"
                      data-testid="log-complaint"
                      style={SECONDARY}
                      onClick={() => onMark(r.id, r.ref, "logged")}
                    >
                      Log as complaint
                    </button>
                    <button
                      type="button"
                      data-testid="not-complaint"
                      style={SECONDARY}
                      onClick={() => onMark(r.id, r.ref, "aside")}
                    >
                      Not a complaint
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <div style={{ fontSize: 12.5, color: C.textMut, lineHeight: 1.5 }}>
        Ranked by the same signals as the save list: negative, repeat contact,
        escalation language, unresolved, status-chasing. Scoring is a ranking,
        not a probability.
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 7. failure demand */

function FailureDemand({ cp }: { cp: CcoPeriod }) {
  const f = cp.failure;
  const chans = f.channels;
  return (
    <Tile
      id="failure-demand"
      title="Cost of failure demand"
      sub="Contacts the bank should not have needed to take, priced by channel."
      prov="internal"
      tone="cyan"
    >
      <div style={{ ...cols(3, 260, 10), alignItems: "stretch" }}>
        <div style={CARD}>
          <Dial
            value={f.share}
            color={C.violet}
            big={fmt(f.total.contacts)}
            label="Avoidable contacts"
            sub={<Delta n={f.delta} label={cp.compare} goodDown />}
          />
        </div>
        <div
          style={{
            ...CARD,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            textAlign: "center",
          }}
        >
          <span style={LABEL_CAPS}>Cost this window</span>
          <span style={{ fontFamily: MONO, fontSize: 28, fontWeight: 750 }}>
            {money(f.total.cost)}
          </span>
          <span style={{ fontSize: 12.5, color: C.textSec }}>
            at the channel costs below ·{" "}
            <span style={{ whiteSpace: "nowrap" }}>
              <strong
                style={{ color: f.cost_delta > 0 ? C.red : C.green }}
                title={cp.compare}
              >
                {f.cost_delta > 0 ? "▲ +" : f.cost_delta < 0 ? "▼ −" : "■ "}
                {money(Math.abs(f.cost_delta))}
              </strong>{" "}
              <span style={{ color: C.textMut }}>{cp.compare}</span>
            </span>
          </span>
        </div>
        <div
          style={{
            ...CARD,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            textAlign: "center",
          }}
        >
          <span style={LABEL_CAPS}>Top friction point</span>
          <strong style={{ fontSize: 15 }}>{f.top.label}</strong>
          <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 750 }}>
            {money(f.top.cost)}
          </span>
          <span style={{ fontSize: 12.5, color: C.textMut }}>
            {fmt(f.top.contacts)} contacts
          </span>
        </div>
      </div>
      <Table
        head={[
          "Reason",
          ...chans.map((c) => (
            <span key={c.id}>
              {c.label}
              <br />
              <span
                style={{
                  textTransform: "none",
                  fontWeight: 400,
                  letterSpacing: 0,
                }}
              >
                £{c.cost.toFixed(2)}
              </span>
            </span>
          )),
          "Contacts",
          "£",
          "Trend",
        ]}
        align={[
          "left",
          ...chans.map(() => "right" as const),
          "right",
          "right",
          "right",
        ]}
        bold={[f.rows.length]}
        rows={[...f.rows, { id: "total", label: "Total", ...f.total }].map(
          (r) => [
            r.label,
            ...chans.map((c) => (
              <span key={c.id} style={{ fontFamily: MONO }}>
                {fmt(r.by_channel[c.id] ?? 0)}
              </span>
            )),
            <strong key="n" style={{ fontFamily: MONO, color: C.text }}>
              {fmt(r.contacts)}
            </strong>,
            <strong key="c" style={{ fontFamily: MONO, color: C.text }}>
              {money(r.cost)}
            </strong>,
            <span key="t" style={{ display: "inline-block" }}>
              <Sparkline
                values={r.series}
                color={C.violet}
                width={70}
                height={20}
              />
            </span>,
          ],
        )}
      />
    </Tile>
  );
}

/* ---------------------------------------------------------------- 8. decision log */

function DecisionLog({ cco, session }: { cco: CcoFile; session: LogRow[] }) {
  const rows: LogRow[] = [...session].reverse().concat(cco.log.rows);
  return (
    <Tile
      id="decision-log"
      title="Decisions, and what happened next"
      sub="Every decision LisN recorded, and what the numbers did afterwards."
      prov="internal"
      tone="violet"
    >
      <Table
        head={["Date", "Who decided", "Decision", "What happened next"]}
        rows={rows.map((r) => [
          <span key="d" style={{ fontFamily: MONO, whiteSpace: "nowrap" }}>
            {r.date}
          </span>,
          r.who,
          r.decision,
          r.today ? (
            <span key="n">
              — <span style={{ color: C.textMut }}>(recorded today)</span>
            </span>
          ) : (
            r.next
          ),
        ])}
      />
      <div style={{ fontSize: 12.5, color: C.textMut }}>{cco.log.track}</div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 9. morning brief */

function Brief({ cp, p }: { cp: CcoPeriod; p: Period }) {
  const as = (xs: CcoPeriod["brief"]["needs_you"]) =>
    xs.map((x) => ({
      business: `${x.outcome}-${x.title}`,
      business_label: x.outcome,
      status: x.status.toLowerCase() as "watch",
      issue: x.title,
      text: x.text,
      owner: x.owner,
    }));
  const r = cp.brief.retail;
  const biz = (title: string, line: string, extra: ReactNode) => (
    <div
      data-testid="business-card"
      style={{ ...CARD, display: "flex", flexDirection: "column", gap: 8 }}
    >
      <strong style={{ fontSize: 16 }}>{title}</strong>
      <span style={{ fontSize: 14, color: C.textSec }}>{line}</span>
      {extra}
    </div>
  );
  return (
    <Tile
      id="morning-brief"
      title="Today's morning brief"
      sub="Group retail, tagged by Consumer Duty outcome. Each item names its owner."
      prov="internal"
      tone="violet"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: 10,
          alignItems: "start",
        }}
      >
        <BriefColumn
          title="What needs you"
          items={as(cp.brief.needs_you)}
          color={C.red}
        />
        <BriefColumn
          title="Signals that are building"
          items={as(cp.brief.building)}
          color={C.amber}
        />
        <BriefColumn
          title="What's improving or stable"
          items={as(cp.brief.improving)}
          color={C.green}
        />
      </div>
      <strong style={{ fontSize: 15 }}>By business</strong>
      <div style={{ ...cols(3, 280, 10), alignItems: "stretch" }}>
        {biz(
          "Retail Banking",
          `${r.breaking} breaking · ${r.hot} hot`,
          <Link
            href={withPeriod(MDS, p)}
            data-testid="open-head-cx"
            style={{ ...PRIMARY, alignSelf: "flex-start" }}
          >
            Open Head of CX <ChevronRight size={14} />
          </Link>,
        )}
        {biz(
          "Private Banking & Wealth",
          "Coutts: settling",
          <span style={{ fontSize: 12.5, color: C.textMut }}>
            Not in this demo
          </span>,
        )}
        {biz(
          "Commercial & Institutional",
          "Quiet",
          <span style={{ fontSize: 12.5, color: C.textMut }}>
            Not in this demo
          </span>,
        )}
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- page */

export function CcoView({ b, cco }: { b: Bundle; cco: CcoFile }) {
  const p0 = usePeriod(b.periods);
  const cp = cco.periods[p0.id];
  const ov = cp.overlay;
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [marks, setMarks] = useState<Record<string, "logged" | "aside">>({});
  const [session, setSession] = useState<LogRow[]>([]);
  const [highlight, setHighlight] = useState<string | null>(null);

  // The reused sections read the period with this page's comparisons (the Full window against its first half).
  const cue = ov.lists.find((l) => l.id === "cues");
  const p: Period = {
    ...p0,
    compare: cp.compare,
    compare_detail: ov.compare_detail,
    customer_pulse: { ...p0.customer_pulse, lists: ov.lists },
    social_pulse: {
      ...p0.social_pulse,
      high_impact_change_pct: ov.high_impact_change_pct,
    },
    ombudsman: ov.ombudsman ?? p0.ombudsman,
  };

  const record = (decision: string) =>
    setSession((s) => [
      ...s,
      {
        date: "13 Nov",
        who: "Chief Customer Officer",
        decision,
        next: "",
        today: true,
      },
    ]);

  const onChoose = (c: CcoDecisionCard, x: Choice) => {
    setChoices((m) => ({ ...m, [c.id]: x }));
    record(`${CHOICE_LABEL[x]}: ${c.title}`);
  };
  const onMark = (id: string, ref: string, x: "logged" | "aside") => {
    setMarks((m) => ({ ...m, [id]: x }));
    record(
      x === "logged"
        ? `Logged as a complaint: ${ref}`
        : `Not a complaint: ${ref}, set aside`,
    );
  };
  const onPatterns = (outcome: string) => {
    setHighlight(outcome);
    document
      .getElementById("decisions")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <CcoVariantContext.Provider
      value={{
        bankResponse: ov.bank_response,
        highImpactDelta: ov.high_impact_delta,
        cue:
          cue?.contacts !== undefined && cue.owner && cue.drivers
            ? { contacts: cue.contacts, owner: cue.owner, drivers: cue.drivers }
            : undefined,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Decisions
          cp={cp}
          p={p}
          choices={choices}
          onChoose={onChoose}
          highlight={highlight}
        />
        <Outcomes cco={cco} onPatterns={onPatterns} />
        <Peers cco={cco} />
        <CustomerPulse p={p} />
        <OmbudsmanWatch
          o={p.ombudsman}
          p={p}
          scope="bank"
          note={
            <>
              <strong style={{ color: C.text, fontFamily: MONO }}>
                {fmt(cco.deadline.count)}
              </strong>{" "}
              complaints reach the 8-week deadline in the next 5 working days
              (to {cco.deadline.until}).
            </>
          }
        />
        <BeforeComplaint cp={cp} marks={marks} onMark={onMark} />
        <FailureDemand cp={cp} />
        <DecisionLog cco={cco} session={session} />
        <Brief cp={cp} p={p} />
      </div>
    </CcoVariantContext.Provider>
  );
}
