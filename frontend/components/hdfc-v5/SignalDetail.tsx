"use client";

import type { ReactNode } from "react";

import {
  fmt,
  fmtDate,
  fmtPct,
  halfLabel,
  rangeLong,
} from "@/lib/hdfc-v5/format";
import { routedList, trendWords } from "@/lib/hdfc-v5/selectors";
import type { Bundle, Evidence, StatusValue, Theme } from "@/lib/hdfc-v5/types";
import { DigitalModule } from "./ModuleView";
import {
  ActionChip,
  AnswerLine,
  BaselineCaption,
  C,
  Kpi,
  MutedNote,
  OwnerChip,
  ProvenanceTag,
  STATUS_TONE,
  Status,
  Table,
  Tile,
  tint,
  WeeklyBars,
} from "./primitives";
import { EscalationChip, escalationWords } from "./V3Blocks";

/** True when the full quote already opens with the summary, so showing both would say it twice. */
function quoteStartsWith(quote: string | undefined, summary: string): boolean {
  if (!quote || !summary) return false;
  const norm = (x: string) =>
    x
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const s = norm(summary);
  return s.length > 0 && norm(quote).startsWith(s);
}
const BUSINESS: Record<string, string> = {
  retail_banking: "Retail banking",
  cards: "Cards",
  loans: "Loans",
  payments: "Payments",
  wealth: "Wealth",
  sme_merchant: "SME and merchant",
  corporate: "Corporate",
  group_company: "Group company",
};
const SOURCE: Record<string, string> = {
  x: "X",
  reddit: "Reddit",
  forum: "Forums",
  playstore: "Play Store",
  appstore: "App Store",
};

function Section({
  n,
  title,
  children,
  id,
}: {
  n: number;
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <div
      id={id}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 8,
        borderTop: `1px solid ${C.border}`,
        paddingTop: 12,
        scrollMarginTop: 90,
      }}
    >
      <div
        style={{
          fontSize: 13,
          color: C.violet,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span
          style={{
            width: 20,
            height: 20,
            borderRadius: 6,
            display: "grid",
            placeItems: "center",
            fontSize: 11.5,
            background: tint(C.violet, 0.15),
          }}
        >
          {n}
        </span>
        {title}
      </div>
      {children}
    </div>
  );
}

export function EvidenceList({ items }: { items: Evidence[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((e) => (
        <div
          key={e.id}
          id={`ev-${e.id}`}
          data-testid="evidence"
          style={{
            background: C.cardAlt,
            border: `1px solid ${C.border}`,
            borderLeft: `3px solid ${
              e.sentiment === "negative"
                ? C.red
                : e.sentiment === "positive"
                  ? C.green
                  : C.cyan
            }`,
            borderRadius: 10,
            padding: "10px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            scrollMarginTop: 90,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              flexWrap: "wrap",
              fontSize: 12.5,
              color: C.textMut,
            }}
          >
            <span>
              {e.place}
              {e.app_name ? ` · ${e.app_name}` : ""}
              {e.app_version ? ` v${e.app_version}` : ""}
              {e.rating ? ` · ${e.rating}★` : ""} · {fmtDate(e.created_at)}
            </span>
          </div>
          {quoteStartsWith(e.redacted_text, e.summary) ? null : (
            <div
              style={{
                fontSize: 14.5,
                color: C.text,
                fontWeight: 600,
                lineHeight: 1.45,
              }}
            >
              {e.summary}
            </div>
          )}
          <div style={{ fontSize: 13.5, color: C.textSec, lineHeight: 1.55 }}>
            {e.title ? <strong>{e.title} · </strong> : null}
            {e.redacted_text}
          </div>
        </div>
      ))}
      <MutedNote>
        Anonymised: people's names and personal handles are replaced with a
        role, such as [staff member]; numbers and IDs are redacted. Quotes that
        make an allegation against a named person are not shown. Summaries are
        paraphrased. Quotes are labelled by source and date; the demo does not
        link to the original posts.
      </MutedNote>
    </div>
  );
}

function ThemeSignal({ b, t }: { b: Bundle; t: Theme }) {
  const routed = routedList(b).find((r) => r.theme === t.id);
  const status: StatusValue = routed ? "routed" : t.status;
  const ev = t.exemplars
    .map((id) => b.evidence[id])
    .filter(Boolean)
    .slice(0, 5);
  const total = Object.values(t.by_source).reduce((s, v) => s + v, 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Tile prov="public" accent tone={STATUS_TONE[status]}>
        <AnswerLine sub={t.definition}>
          {t.label}: {fmt(t.count)} public items, {trendWords(t)}. Owner{" "}
          {t.owner_label}; recommended action{" "}
          {status === "improving" ? "Monitor" : t.action.toLowerCase()}.
        </AnswerLine>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Status value={status} />
          <OwnerChip owner={t.owner} />
          <EscalationChip rung={t.rung} />
          <ActionChip action={status === "improving" ? "Monitor" : t.action} />
        </div>
        <Section n={1} title="What">
          <div style={{ fontSize: 15, color: C.textSec, lineHeight: 1.5 }}>
            Customers talk about {t.label.toLowerCase()}: {fmt(t.count)} HDFC
            Bank items in the window, {fmtPct(t.share_negative)} negative.
            {t.count_group_companies
              ? ` A further ${fmt(t.count_group_companies)} items concern group companies and are kept separate.`
              : ""}
          </div>
        </Section>
        <Section n={2} title="Is it real">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: 8,
            }}
          >
            <div
              title={`First seen in the window ${fmtDate(t.first_seen)}; latest ${fmtDate(t.latest)}.`}
            >
              <Kpi
                label="Volume"
                value={`${fmt(t.count)} posts`}
                sub={`${fmtPct(t.share_negative)} negative`}
              />
            </div>
            <Kpi
              label="Trend"
              value={
                t.rise_pct === null
                  ? "—"
                  : `${t.rise_pct > 0 ? "+" : "−"}${Math.abs(Math.round(t.rise_pct))}%`
              }
              sub={
                t.trend_mode === "vs_baseline"
                  ? "vs baseline"
                  : `${halfLabel(t.trend.second_half_dates)} vs ${halfLabel(t.trend.first_half_dates)}`
              }
              tone={
                t.rise_pct === null
                  ? undefined
                  : t.rise_pct > 0
                    ? "red"
                    : "green"
              }
            />
            <Kpi
              label="Overnight"
              value={fmt(t.last_day_count)}
              sub="since yesterday's 8:30"
              tone="amber"
            />
          </div>
          <WeeklyBars data={t.weekly} height={170} />
          <div
            title={
              t.trend_mode === "trend_within_window"
                ? "Compared as a source-weighted share of trend-basis posts in each half: each source counts by its share of the window; Reddit, whose collector changed on 1 Sep, is left out. Seasonal check: in discovery, using your history."
                : "Seasonal check: in discovery, using your history."
            }
          >
            <BaselineCaption>
              {t.trend_mode === "vs_baseline" && t.vs_baseline
                ? `vs baseline: ${t.vs_baseline.window_share}% of store reviews in the window against ${t.vs_baseline.baseline_share}% in the 26 weeks before the window.`
                : t.trend_mode === "insufficient"
                  ? "Most items come from sources that start or change collection mid-window (X collected more deeply from 1 Dec), so no trend is claimed."
                  : `${fmt(t.trend.second_half)} posts (${halfLabel(t.trend.second_half_dates)}) vs ${fmt(t.trend.first_half)} (${halfLabel(t.trend.first_half_dates)}).`}
            </BaselineCaption>
          </div>
          <MutedNote>
            One problem counted once: each post or review counts once for this
            theme, however many phrasings it uses. Reposts and near-duplicates
            are kept, because repetition is signal.
          </MutedNote>
        </Section>
        <Section n={3} title="Where">
          {/* Fix brief C4: the same theme by business and by channel in one row: the proof of "heard in parts". */}
          <div
            data-testid="signal-where-row"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
              gap: 12,
              alignItems: "start",
            }}
          >
            <Table
              head={["Business", "Items", "Share"]}
              align={["left", "right", "right"]}
              rows={Object.entries(t.by_business)
                .sort((a, c) => c[1] - a[1])
                .map(([k, v]) => [
                  BUSINESS[k] ?? k,
                  fmt(v),
                  fmtPct((100 * v) / total),
                ])}
            />
            <Table
              head={["Channel", "Items", "Share"]}
              align={["left", "right", "right"]}
              rows={Object.entries(t.by_source)
                .sort((a, c) => c[1] - a[1])
                .map(([k, v]) => [
                  SOURCE[k] ?? k,
                  fmt(v),
                  fmtPct((100 * v) / total),
                ])}
            />
          </div>
          <MutedNote>
            {`Heard in ${Object.keys(t.by_business).length} businesses and ${Object.keys(t.by_source).length} channels; no single business or channel team sees the whole of it.`}
          </MutedNote>
        </Section>
        <Section n={4} title="How high">
          <div style={{ fontSize: 15, color: C.textSec, lineHeight: 1.5 }}>
            Highest escalation heard: <strong>{escalationWords(t.rung)}</strong>
            . {fmt(t.escalation_count)} items ({fmtPct(t.share_escalation)})
            mention the RBI, the ombudsman, a court or a complaint number;{" "}
            {fmt(t.repeat_count)} say they have raised it before.
          </div>
        </Section>
        <Section n={5} title="Who and what next">
          <div style={{ fontSize: 15, color: C.textSec, lineHeight: 1.5 }}>
            Owner: <strong>{t.owner_label}</strong>. Recommended action:{" "}
            <strong>{status === "improving" ? "Monitor" : t.action}</strong>,
            routed with evidence
            {routed
              ? ` to the ${routed.system}; acknowledged ${routed.acknowledged_at}`
              : " into the owner's system"}
            .
          </div>
          {routed ? (
            <ProvenanceTag
              kind="internal"
              style={{ alignSelf: "flex-start" }}
            />
          ) : null}
        </Section>
        <Section n={6} title="Evidence" id="evidence">
          <EvidenceList items={ev} />
        </Section>
        <Section n={7} title="Provenance">
          <MutedNote>
            Public voice from X, Reddit, consumer forums, Play Store and App
            Store, {rangeLong(b.meta.window.start, b.meta.window.end)}, HDFC
            Bank only. Classified by LiSN; counts reproduce from the classified
            data.
          </MutedNote>
        </Section>
      </Tile>
    </div>
  );
}

export function SignalDetail({ b, id }: { b: Bundle; id: string }) {
  if (id === "release-pulse") return <DigitalModule b={b} />;
  const t = b.themes.themes.find((x) => x.id === id);
  if (!t) return <MutedNote>Signal not found.</MutedNote>;
  return <ThemeSignal b={b} t={t} />;
}
