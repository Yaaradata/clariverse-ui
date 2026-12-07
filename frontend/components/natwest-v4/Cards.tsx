"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { COPY } from "@/lib/natwest-v4/copy";
import type { Action, Layer } from "@/lib/natwest-v4/types";

import { BriefRow } from "./Brief";
import { useV3 } from "./state";

/** 8 Dec fix 5.1: the case-level review list is hidden; the footer says "group-level figures only". */
const SHOW_CASE_LIST = false;

import {
  BarRow,
  InsightAction,
  LayerChip,
  nf,
  Panel,
  QuoteCard,
  Ring,
  Share,
  useBoxWidth,
} from "./ui";

/** A widget whose two sub-panels are different layers: one chip per sub-panel, never one for both. */
function Mixed({
  title,
  insight,
  action,
  children,
}: {
  title: string;
  insight: string;
  action?: Action | null;
  children: ReactNode;
}) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      <div className="grid2">{children}</div>
      <InsightAction insight={insight} action={action ?? "nothing"} />
    </section>
  );
}

function Sub({ layer, children }: { layer: Layer; children: ReactNode }) {
  return (
    <div className="tile" style={{ background: "var(--surface)" }}>
      <div className="chips" style={{ justifyContent: "flex-end" }}>
        <LayerChip layer={layer} />
      </div>
      {children}
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div>
      <div className="lbl">{label}</div>
      <div className="mid mono">{value}</div>
      {sub ? <div className="xs muted">{sub}</div> : null}
    </div>
  );
}

function Trend({
  data,
  range,
}: {
  data: { week: string; count: number }[];
  range: [number, number];
}) {
  const [box, W] = useBoxWidth();
  const H = 150;
  const max = Math.max(range[1], ...data.map((d) => d.count)) * 1.1;
  const x = (i: number) => (i / Math.max(1, data.length - 1)) * (W - 20) + 10;
  const y = (v: number) => H - (v / max) * (H - 10);
  return (
    <div ref={box}>
      <svg
        viewBox={`0 0 ${W} ${H + 20}`}
        width={W}
        height={H + 20}
        className="chart"
        role="img"
        aria-label="Weekly public card items with the usual range"
      >
        <rect
          x={10}
          width={W - 20}
          y={y(range[1])}
          height={y(range[0]) - y(range[1])}
          fill="var(--grey-soft)"
        />
        <polygon
          fill="url(#v3-area-cyan)"
          points={`${x(0)},${H} ${data.map((d, i) => `${x(i)},${y(d.count)}`).join(" ")} ${x(data.length - 1)},${H}`}
        />
        <polyline
          fill="none"
          stroke="var(--cyan)"
          strokeWidth={2.4}
          points={data.map((d, i) => `${x(i)},${y(d.count)}`).join(" ")}
        />
        <text
          x={W - 10}
          y={y(range[1]) - 4}
          fontSize={13}
          textAnchor="end"
          fill="var(--mut)"
        >
          Usual range {range[0]}–{range[1]} a week
        </text>
      </svg>
    </div>
  );
}

export function Cards() {
  const { b, pattern, inPeriod, periodLabel } = useV3();
  const c = inPeriod(b.cards);
  const ip = c.internalPulse;
  const pp = c.publicPulse;
  const t = c.tiles;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div className="crumb">
          <Link href="/signal-brief-v4">{COPY.brief.title}</Link> ›{" "}
          <Link href="/signal-brief-v4/business/retail">
            {COPY.retail.title}
          </Link>{" "}
          › {COPY.cards.title}
        </div>
        <h1>{COPY.cards.title}</h1>
        <p className="sub">{COPY.cards.sub}</p>
      </div>

      {/* 1. Patterns in Cards */}
      <section className="panel">
        <div className="panel-h">
          <h3>What is moving in Cards?</h3>
          <LayerChip layer="internal" />
        </div>
        <div className="grid2">
          {c.patternIds.map((id: string) => (
            <BriefRow
              key={id}
              p={pattern(id)}
              stable={pattern(id).attention === "stable"}
            />
          ))}
        </div>
        <InsightAction
          insight="One card pattern is with a colleague for review; one is fixed and back to normal."
          action={b.actions.find((a) => a.patternId === "p03") ?? null}
        />
      </section>

      {/* 2. Issue pulse, internal and public side by side */}
      <Mixed
        title="How are card customers getting in touch, and what are they saying in public?"
        insight={c.pulseInsight}
        action={c.pulseAction}
      >
        <Sub layer="internal">
          <div className="grid3">
            <Ring
              pct={(100 * ip.resolved) / ip.contacts}
              label="Resolved"
              value={nf(ip.resolved)}
              colour="var(--green)"
              size={80}
            />
            <Ring
              pct={ip.repeatPct}
              label="Repeat contact within 7 days"
              value={`usual ${ip.usualRepeatPct}%`}
              colour="var(--accent)"
              size={80}
            />
            <Ring
              pct={(100 * ip.escalated) / ip.contacts}
              label="Of which escalated"
              value={nf(ip.escalated)}
              colour="var(--amber)"
              size={80}
            />
          </div>
          <div className="grid3">
            <Stat
              label={`Contacts, ${periodLabel}`}
              value={nf(ip.contacts)}
              sub={
                ip.changePct == null
                  ? "No earlier data to compare"
                  : `${ip.changePct >= 0 ? "+" : "−"}${Math.abs(ip.changePct)}% vs the 14 days before`
              }
            />
            <Stat
              label="Open"
              value={nf(ip.open)}
              sub={`${nf(ip.waiting)} waiting on customer`}
            />
            <Stat label="Open over 48 hours" value={nf(ip.open48)} />
            <Stat label="Resolved" value={nf(ip.resolved)} />
            <Stat
              label="Of which, escalated to the complaints team"
              value={nf(ip.escalated)}
            />
            <Stat
              label="Repeat contact within 7 days"
              value={`${ip.repeatPct}%`}
              sub={`usual ${ip.usualRepeatPct}%`}
            />
          </div>
        </Sub>
        <Sub layer="public">
          <div className="grid3">
            <Stat
              label="Public card items, window"
              value={nf(pp.items)}
              sub={`${nf(pp.last14)} in the last 14 days`}
            />
            <Stat
              label="Average rating, app reviews (both stores)"
              value={pp.storeAvg ?? "—"}
            />
            <Stat
              label="Google Play replies"
              value={`${nf(pp.replies)} of ${nf(pp.playItems)}`}
            />
          </div>
        </Sub>
      </Mixed>

      <div className={SHOW_CASE_LIST ? "grid2" : undefined}>
        {/* 3. Complaints clock: cards */}
        <Panel
          title="Complaints clock: cards"
          layer="internal"
          insight={c.clockInsight}
          action={c.clockAction}
        >
          <table className="t">
            <thead>
              <tr>
                <th>Category</th>
                <th>Clock</th>
                <th className="n">10 days or fewer left</th>
                <th className="n">Past the deadline</th>
              </tr>
            </thead>
            <tbody>
              {c.clock.map((r: Record<string, string | number>) => (
                <tr key={r.category as string}>
                  <td>{r.category}</td>
                  <td className="small">{r.clock}</td>
                  <td className="n">{r.near}</td>
                  <td className="n">{r.past}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="xs muted">
            Disputes and unauthorised transactions are payment-services
            complaints: final response within 15 business days.
          </div>
        </Panel>

        {/* 4. For a colleague to review: hidden for 8 Dec (group-level figures only); flip SHOW_CASE_LIST to restore. */}
        {SHOW_CASE_LIST ? (
          <Panel
            title="Which card customers should a colleague review today?"
            layer="internal"
            insight="These five are closest to a deadline or have come back most often."
            action={{
              id: "w-c-review",
              text: "Each row: the named owner to call.",
              ownerId: null,
              ownerRole: null,
              state: "recommended",
              stateDate: null,
            }}
          >
            <table className="t">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Reason</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {c.review.map((r: Record<string, string>) => (
                  <tr key={r.ref}>
                    <td className="mono small" style={{ whiteSpace: "nowrap" }}>
                      {r.ref}
                    </td>
                    <td>
                      {r.reason}
                      <div className="xs muted">
                        {r.category} · {r.list}
                      </div>
                    </td>
                    <td className="small">{r.ownerRole}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="xs muted">
              The score orders the list; it is not a probability. LiSN
              recommends. People call.
            </div>
          </Panel>
        ) : null}
      </div>

      {/* 5. Issues by category */}
      <Panel
        title="Which card issues are customers raising?"
        layer="internal"
        insight={c.categoriesInsight}
        action={c.categoriesAction}
      >
        <div className="xs muted">
          Contacts, open and waiting: internal, illustrative. Public items: real
          reviews and posts about cards, {b.copy.publicWindow}, by theme.
        </div>
        <table className="t">
          <thead>
            <tr>
              <th>Category</th>
              <th className="n">Contacts</th>
              <th className="n">Open</th>
              <th className="n">Waiting over 48 hours</th>
              <th
                className="n"
                style={{ borderLeft: "1px dashed var(--border2)" }}
              >
                Public items <LayerChip layer="public" />
              </th>
              <th>Moving since</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {c.categories.map((r: Record<string, string | number | null>) => (
              <tr key={r.category as string}>
                <td>{r.category}</td>
                <td className="n">{nf(r.contacts as number)}</td>
                <td className="n">{nf(r.open as number)}</td>
                <td className="n">{nf(r.waiting48 as number)}</td>
                <td
                  className="n"
                  style={{ borderLeft: "1px dashed var(--border2)" }}
                >
                  {nf(r.publicItems as number)}
                </td>
                <td className={r.movingSince ? "flagged" : "muted"}>
                  {r.movingLabel}
                </td>
                <td className="small">{r.ownerRole ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <div className="grid2">
        {/* 6. What are card customers saying? */}
        <Panel
          title="What are card customers saying?"
          layer="public"
          insight={c.happy.insight}
        >
          {c.happy.themes.map(
            (th: {
              theme: string;
              label: string;
              count: number;
              quote: {
                text: string;
                channel: string;
                dateLabel: string;
              } | null;
            }) => (
              <div
                key={th.theme}
                className="tile"
                style={{ background: "var(--surface)" }}
              >
                <div
                  className="chips"
                  style={{ justifyContent: "space-between" }}
                >
                  <b>{th.label}</b>
                  <span className="mono small">{th.count} items</span>
                </div>
                {th.quote ? <QuoteCard q={th.quote} /> : null}
              </div>
            ),
          )}
        </Panel>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* 7. Is anything rising in public? */}
          <Panel
            title="Is anything rising in public?"
            layer="public"
            insight={c.rising.insight}
          >
            <div className="small muted">{b.scenario.risingRule.public}</div>
          </Panel>
          {/* 8. Are we keeping our service standards? */}
          <Mixed
            title="Are we keeping our service standards?"
            insight={c.service.insight}
            action={c.serviceAction}
          >
            <Sub layer="public">
              <Stat
                label="Public items describing a missed standard"
                value={nf(c.service.missedStandard)}
              />
            </Sub>
            <Sub layer="internal">
              <Stat
                label="Contacts waiting over 48 hours"
                value={nf(c.service.waiting48)}
                sub={`${c.service.askingWhere}% are asking where something is`}
              />
            </Sub>
          </Mixed>
        </div>
      </div>

      {/* 9. Five small tiles: say beside do */}
      <section className="panel">
        <h3>
          What are card customers saying they will do, and what are they doing?
        </h3>
        <div
          className="grid3 tiles6"
          style={{ gridTemplateColumns: "repeat(6,minmax(0,1fr))" }}
        >
          <div className="tile">
            <LayerChip layer="public" />
            <div className="lbl">Top pain</div>
            <div style={{ fontWeight: 700 }}>{t.painTheme}</div>
            <div className="xs muted">{t.painCount} items</div>
          </div>
          <div className="tile">
            <LayerChip layer="public" />
            <div className="lbl">Switching intent (say)</div>
            <div className="mid mono">{t.switchingSaid}</div>
            <div className="xs muted">items saying they would leave</div>
          </div>
          <div className="tile" style={{ outline: "1.5px solid var(--text)" }}>
            <LayerChip layer="internal" />
            <div className="lbl">Closed or switched away (do)</div>
            <div className="mid mono">{t.closedPct}%</div>
            <div className="xs muted">
              of card accounts, last 14 days · usual {t.usualClosedPct}%
            </div>
          </div>
          <div className="tile">
            <LayerChip layer="public" />
            <div className="lbl">Rising theme</div>
            <div style={{ fontWeight: 700 }}>
              {c.rising.rising ? c.rising.rising.theme : "None above range"}
            </div>
            <div className="xs muted">by the public rising rule</div>
          </div>
          <div className="tile">
            <LayerChip layer="public" />
            <div className="lbl">Strongly worded</div>
            <div className="mid mono">{t.highImpact}</div>
            <div className="xs muted">items written with strong feeling</div>
          </div>
          <div className="tile">
            <LayerChip layer="public" />
            <div className="lbl">Escalation language</div>
            <div className="mid mono">{t.escalation}</div>
            <div className="xs muted">
              items naming a complaint or the Financial Ombudsman Service
            </div>
          </div>
        </div>
        <InsightAction insight={c.tilesInsight} action="nothing" />
      </section>

      <div className="grid2">
        {/* 10. Journey stage */}
        <Panel
          title="Where in the card journey do contacts come from?"
          layer="internal"
          insight={c.journeyInsight}
          action={c.journeyAction}
        >
          <table className="t">
            <thead>
              <tr>
                <th>Stage</th>
                <th className="n">Contacts</th>
                <th className="n">Negative share</th>
                <th className="n">Repeat share</th>
              </tr>
            </thead>
            <tbody>
              {c.journey.map((r: Record<string, string | number>) => (
                <tr key={r.stage as string}>
                  <td>{r.stage}</td>
                  <td className="n">{nf(r.contacts as number)}</td>
                  <td className="n">{r.negative}%</td>
                  <td className="n">
                    {r.repeat}%{" "}
                    <span className="xs muted">usual {r.usualRepeat}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        {/* 11. Contacts by customer list */}
        <Panel
          title="Which customer lists make most card contacts?"
          layer="internal"
          insight={c.listsInsight}
          action={{
            id: "w-c-lists",
            text: "Open 'Customers with a support need going quiet after a missed card payment'.",
            ownerId: "fin_health",
            ownerRole: "Financial Health and Support lead",
            state: "recommended",
            stateDate: null,
          }}
        >
          <table className="t">
            <thead>
              <tr>
                <th>List</th>
                <th className="n">Share of card contacts</th>
                <th className="n">Share of card customers</th>
              </tr>
            </thead>
            <tbody>
              {c.lists.map((r: Record<string, string | number>) => (
                <tr key={r.label as string}>
                  <td>{r.label}</td>
                  <td className="n">{r.contactShare}%</td>
                  <td className="n">{r.baseShare}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/signal-brief-v4/pattern/p03" className="small">
            {pattern("p03").title}
          </Link>
        </Panel>
      </div>

      <div className="grid2">
        {/* 12. Repeat contact by category */}
        <Panel
          title="Which card issues bring customers back?"
          layer="internal"
          insight={c.repeatsInsight}
          action={c.repeatsAction}
        >
          {c.repeats.map((r: Record<string, string | number>) => (
            <BarRow
              key={r.category as string}
              label={`${r.category} · ${nf(r.repeats as number)} of ${nf(r.contacts as number)}`}
              value={Math.round(
                (100 * (r.repeats as number)) / (r.contacts as number),
              )}
              max={30}
            />
          ))}
          <div className="xs muted">
            Repeat contact within 30 days, by category.
          </div>
        </Panel>

        {/* 13. Public voice by source */}
        <Panel
          title="Where are card customers posting?"
          layer="public"
          insight={c.bySourceInsight}
        >
          <table className="t">
            <thead>
              <tr>
                <th>Source</th>
                <th className="n">Items</th>
                <th className="n">Positive</th>
                <th className="n">Neutral</th>
                <th className="n">Negative</th>
                <th className="n">Rating</th>
              </tr>
            </thead>
            <tbody>
              {c.bySource.map(
                (r: {
                  source: string;
                  items: number;
                  positive: number;
                  neutral: number;
                  negative: number;
                  avg: number | null;
                }) => (
                  <tr key={r.source}>
                    <td>{r.source}</td>
                    <td className="n">{r.items}</td>
                    <td className="n">
                      <Share part={r.positive} of={r.items} />
                    </td>
                    <td className="n">
                      <Share part={r.neutral} of={r.items} />
                    </td>
                    <td className="n">
                      <Share part={r.negative} of={r.items} />
                    </td>
                    <td className="n">{r.avg ?? "—"}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          <div className="xs muted">
            Shares from review sources are checked; X and Reddit shares are
            indicative.
          </div>
        </Panel>
      </div>

      {/* 14. Weekly trend */}
      <Panel
        title="Are public card items within their usual range?"
        layer="public"
        insight={c.trendInsight}
      >
        <Trend data={c.weekly} range={c.range} />
      </Panel>

      <div className="grid2">
        {/* 15. What customers are saying */}
        <Panel
          title="In their words: one quote per largest theme"
          layer="public"
        >
          {c.quotes.map(
            (q: { text: string; channel: string; dateLabel: string }) => (
              <QuoteCard key={q.text} q={q} />
            ),
          )}
        </Panel>

        {/* 16. Themes by Consumer Duty outcome */}
        <Panel
          title="Which Consumer Duty outcome do card themes fall under?"
          layer="public"
          insight={c.outcomesInsight}
        >
          <table className="t">
            <thead>
              <tr>
                <th>Outcome</th>
                <th className="n">Items</th>
                <th>Top themes</th>
              </tr>
            </thead>
            <tbody>
              {c.outcomes.map(
                (r: {
                  outcome: string;
                  items: number;
                  topThemeLabels: string[];
                }) => (
                  <tr key={r.outcome}>
                    <td>{r.outcome}</td>
                    <td className="n">{r.items}</td>
                    <td className="small">
                      {r.items < 30
                        ? `${r.items} items · ${COPY.insight.tooFew}`
                        : r.topThemeLabels.join(" · ")}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}
