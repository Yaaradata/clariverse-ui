"use client";

import Link from "next/link";

import { PATTERNS } from "@/lib/natwest-bb/copy";

import { BASE } from "./Frame";
import { useBB } from "./state";
import {
  Count,
  Layer,
  Panel,
  plural,
  QuoteCard,
  Recommendation,
  SectionLink,
} from "./ui";

function Head({
  title,
  builtFrom,
  sub,
}: {
  title: string;
  builtFrom: string;
  sub?: string;
}) {
  return (
    <>
      <div className="crumb">
        <Link href={BASE}>← Back to Business Banking brief</Link>
      </div>
      <h1>{title}</h1>
      {sub ? <div className="hsub">{sub}</div> : null}
      <div className="builtfrom">Built from: {builtFrom}</div>
      <div className="tabs">
        <span aria-current="page">Customer view</span>
      </div>
    </>
  );
}

/** Doc 04 (14 Dec 2026): Pattern M, "Outgrowing Mettle". The only screen with SYNTHETIC EXAMPLE panels. */
export function PatternM() {
  const { b, period } = useBB();
  const m = b.m;
  const full = b.meta.periods.find((p) => p.id === "full")?.label;
  const win = full?.replace(/^Full window \((.*)\)$/, "$1") ?? "";
  const synthCap = <div className="synthcap">{m.caption}</div>;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <Head
          title={PATTERNS.m.title}
          builtFrom={`Mettle's published account terms; ${plural(m.items, "public item")}; a synthetic example of account behaviour.`}
        />
      </div>

      <Panel
        title="The limits, as Mettle publishes them"
        layers={["public"]}
        count={<Count n={m.limits.length} what="pages" />}
      >
        <div className="grid2">
          {m.limits.map((t) => (
            <div key={t.url} className="stated">
              <b style={{ fontSize: 17 }}>{t.title}</b>
              <p className="sentence">“{t.text}”</p>
              <div className="xs muted">
                <a href={t.url} target="_blank" rel="noreferrer">
                  {t.page}
                </a>
                , captured {t.capturedLabel}
              </div>
            </div>
          ))}
        </div>
        <div className="small">
          Mettle&apos;s own pages also give two different application review
          times: {m.waits.days} days and {m.waits.faqHours} hours.
        </div>
      </Panel>

      <Panel
        title="What businesses say when they reach a limit"
        layers={["public"]}
        count={<Count n={m.items} />}
      >
        {m.quotes.length ? (
          <div className={m.quotes.length > 1 ? "grid3" : undefined}>
            {m.quotes.map((q) => (
              <QuoteCard key={q.url + q.text} q={q} />
            ))}
          </div>
        ) : (
          <p className="sentence">No public items in this 30-day window.</p>
        )}
        {m.items > 0 && m.items < 3 ? (
          <div className="small muted">Few public items in 30 days.</div>
        ) : null}
        {period === "7d" ? (
          <div className="xs muted">Quotes are from the full window.</div>
        ) : null}
      </Panel>

      <Panel
        title="Signs a business is outgrowing the account"
        layers={["synthetic"]}
      >
        <div className="mtable">
          <div className="mhead">
            <span />
            <span>Share of active customers in a quarter</span>
          </div>
          {m.signs.map((r) => (
            <div key={r.label} className="mrow">
              <span>{r.label}</span>
              <span className="mbar">
                <i style={{ width: `${r.share * 100 * 15}%` }} />
              </span>
              <span className="mval">{r.value}</span>
            </div>
          ))}
        </div>
        {synthCap}
      </Panel>

      <Panel title="What they do in the next 90 days" layers={["synthetic"]}>
        <div className="small">For businesses showing two or more signs.</div>
        <div className="stack" role="img" aria-label="Next 90 days, synthetic">
          {m.next90.map((r, k) => (
            <span
              key={r.label}
              className={`seg s${k}`}
              style={{ flex: r.share }}
            >
              {r.value}
            </span>
          ))}
        </div>
        <div className="stackkey">
          {m.next90.map((r, k) => (
            <span key={r.label}>
              <i className={`seg s${k}`} /> {r.label}: {r.value}
            </span>
          ))}
        </div>
        <p className="sentence">
          The bank cannot see where a business went. It can see activity fall.
          Public voice names the destinations.
        </p>
        {m.named.length ? (
          <div className="small">
            Providers named in Mettle items, {win}:{" "}
            {m.named.map((n) => `${n.name} ${n.count}`).join(" · ")}{" "}
            <Layer layer="public" />
          </div>
        ) : null}
        {synthCap}
      </Panel>

      <Recommendation
        id="m"
        question={PATTERNS.m.question}
        owner={PATTERNS.m.owner}
        watch={PATTERNS.m.watch}
      />

      <Panel title="Who sees what" layers={["synthetic"]}>
        <div className="grid3">
          <div className="tile">
            <div className="lbl">Managing director</div>
            <div className="small">Businesses ready to move up this month</div>
            <div className="bigfig">–</div>
            <div className="xs muted">from your data</div>
          </div>
          <div className="tile">
            <div className="lbl">Mettle product lead</div>
            <div className="small">Which limit businesses reach most</div>
            <ul className="watch">
              {m.signs.map((r) => (
                <li key={r.label}>{r.label}</li>
              ))}
            </ul>
          </div>
          <div className="tile">
            <div className="lbl">Business Banking onboarding lead</div>
            <div className="small">Businesses to contact this week</div>
            <div className="emptyframe">built in the test</div>
          </div>
        </div>
        {synthCap}
      </Panel>

      <Panel title="What twelve weeks adds" layers={[]}>
        <div className="xtiles">
          {PATTERNS.m.twelve.map((t) => (
            <div key={t.title} className="xtile">
              <b>{t.title}</b>
              <span className="small muted">{t.body}</span>
            </div>
          ))}
        </div>
        <div className="small">{PATTERNS.m.twelveLine}</div>
        <SectionLink href={`${BASE}#decisions`}>
          ← Decisions on the brief
        </SectionLink>
      </Panel>
    </div>
  );
}

/** Screen 3: Pattern B, the case file. 3.3 reads the published decisions delivered on 11 Dec (NW-D129). */
export function PatternB() {
  const { b } = useBB();
  const p = b.b;
  const ia = b.internal;
  const fos = p.decisions;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <Head
          title={PATTERNS.b.title}
          sub={PATTERNS.b.fixed}
          builtFrom={`${fos.shown} published Financial Ombudsman Service decisions; ${plural(p.items, "public review")} (${p.builtFrom.join(", ")}); illustrative contact ratios`}
        />
      </div>

      <Panel
        title="The journey"
        layers={[]}
        count={<Count n={p.items} what="reviews" />}
      >
        <ol className="journey">
          {p.journey.map((s, i) => (
            <li key={s.step} className={s.evidence ? undefined : "grey"}>
              <span className="n">Step {i + 1}</span>
              <span className="st">{s.step}</span>
              <span className="ev">
                {s.evidence ?? "No public evidence in this window"}
              </span>
              <span className="lt">
                <Layer layer={s.layer} />
              </span>
            </li>
          ))}
        </ol>
        <div className="xs muted">
          Steps 1 and 3: the one review quoted below; steps 2, 5 and 6: the
          decisions below.
        </div>
      </Panel>

      <Panel title="Reviews due, by deadline week" layers={["internal"]}>
        <table className="wtable">
          <thead>
            <tr>
              <th>Before the deadline</th>
              {ia.b_weeks.map((w) => (
                <th key={w.label}>{w.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Contact rate against usual</td>
              {ia.b_weeks.map((w, i) => (
                <td
                  key={w.label}
                  className={`r${i === ia.b_weeks.length - 1 ? " hot" : ""}`}
                >
                  {w.value}
                </td>
              ))}
            </tr>
            <tr>
              <td>Share quoting the same two form questions</td>
              <td colSpan={ia.b_weeks.length}>{ia.b_share}</td>
            </tr>
          </tbody>
        </table>
        <div className="ia-cap">
          Deadlines are known in advance. This is where the test would look
          first.
        </div>
      </Panel>

      <Recommendation
        id="b"
        question={PATTERNS.b.question}
        owner={PATTERNS.b.owner}
        watch={PATTERNS.b.watch}
        extra={<div className="fixed-line">{PATTERNS.b.fixed}</div>}
      />
      <Panel title="Who sees what" layers={["internal"]}>
        <div className="grid3">
          <div className="tile">
            <div className="lbl">Managing director</div>
            <div className="small">
              One line a week: the deadline weeks running hot, with the deadline
              week at {ia.b_weeks.at(-1)?.value} usual.
            </div>
          </div>
          <div className="tile">
            <div className="lbl">Customer due diligence lead</div>
            <div className="small">
              The cohort table by deadline week, and the two form questions that{" "}
              {ia.b_share} of contacts quote.
            </div>
          </div>
          <div className="tile">
            <div className="lbl">Service lead</div>
            <div className="small">
              Expected contact uplift by week, for staffing:{" "}
              {ia.b_weeks.map((w) => w.value).join(", ")}.
            </div>
          </div>
        </div>
      </Panel>

      <Panel
        title="Published decisions"
        layers={["public"]}
        count={<Count n={fos.shown} what="decisions" />}
      >
        <p className="sentence" style={{ fontSize: 16 }}>
          {fos.inWindow} published decisions on NatWest and Mettle business
          accounts in the last 24 months. In {fos.shown} of them a review led to
          a block or restriction: {fos.upheld} upheld, {fos.shown - fos.upheld}{" "}
          not upheld.
        </p>
        <p className="sentence" style={{ fontSize: 16, fontWeight: 600 }}>
          The bank was found to have acted fairly in {fos.shown - fos.upheld} of
          these {fos.shown}. In all {fos.shown} the business lost full use of
          its account.
        </p>
        <div className="tscroll">
          <table className="dtable">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Published</th>
                <th>Outcome</th>
                <th>What happened</th>
              </tr>
            </thead>
            <tbody>
              {fos.rows.map((r) => (
                <tr key={r.ref}>
                  <td className="mono nowrap">
                    <a href={r.url} target="_blank" rel="noreferrer">
                      {r.ref}
                    </a>
                  </td>
                  <td className="mono nowrap">{r.dateLabel}</td>
                  <td>
                    <span className={r.upheld ? "oc up" : "oc not"}>
                      {r.outcome}
                    </span>
                  </td>
                  <td className="sum">{r.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="xs muted">
          Dates are when the Financial Ombudsman Service published each
          decision, so they fall before the 7 Nov to 7 Dec posts window. Each
          reference opens the decision on its website.
        </div>
      </Panel>

      <Panel
        title="What customers say they could not do"
        layers={["public"]}
        count={<Count n={p.items} what="reviews" />}
      >
        <QuoteCard q={p.quote} tag={p.quote.job} />
      </Panel>
    </div>
  );
}
