"use client";

import Link from "next/link";

import { PATTERNS, TWELVE_WEEKS } from "@/lib/natwest-bb/copy";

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

/** Screen 2: Pattern A, Mettle applicants waiting. Thin data: counts as sentences, not charts (NW-D125). */
export function PatternA() {
  const { b } = useBB();
  const a = b.a;
  const ia = b.internal;
  const named = a.named.map(
    (n) => `${n.name}${n.count > 1 ? ` (${n.count})` : ""}`,
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <Head
          title={PATTERNS.a.title}
          builtFrom={`Mettle's own pages (2); ${plural(a.items, "public item")} (${a.builtFrom.join(", ")})`}
        />
      </div>

      <Panel
        title="What Mettle's own pages say"
        layers={["public"]}
        count={<Count n={2} what="Mettle pages" />}
      >
        <div className="grid2">
          <div className="stated">
            <div className="bigfig">{a.stated.days} days on average</div>
            <p className="small">“{a.stated.sentence}”</p>
            <a
              className="small"
              href={a.stated.url}
              target="_blank"
              rel="noreferrer"
            >
              {a.stated.page}
            </a>
          </div>
          <div className="stated">
            <div className="bigfig">around {a.stated.faqHours} hours</div>
            <p className="small">“{a.stated.faqSentence}”</p>
            <a
              className="small"
              href={a.stated.faqUrl}
              target="_blank"
              rel="noreferrer"
            >
              {a.stated.faqPage}
            </a>
          </div>
        </div>
        <div className="small">
          The onboarding page also says: “{a.stated.notice}”
        </div>
        <div className="xs muted">
          Captured {a.stated.captured[0]}; opened again {a.stated.rechecked},
          unchanged.
        </div>
      </Panel>

      <Panel
        title="Since when"
        layers={["public"]}
        count={<Count n={a.items} />}
      >
        <div
          className="wbars"
          role="img"
          aria-label="Items about application waits, by week"
        >
          {a.weekly.map((w) => (
            <div key={w.id} className={`wb${w.count ? "" : " zero"}`}>
              <b>{w.count}</b>
              <i
                style={{
                  height: `${(w.count / Math.max(1, ...a.weekly.map((x) => x.count))) * 60}px`,
                }}
              />
              <span>{w.label}</span>
            </div>
          ))}
        </div>
        <p className="sentence">
          {plural(a.items, "item")} in the 30-day window: too few to call a
          trend. The 12-week test measures the wait from the application file.
        </p>
        {a.positiveQuote ? (
          <div className="small muted">
            A reply in the same {a.positiveQuote.source} thread says approval
            took about four to five days ({a.positiveQuote.dateLabel}).
          </div>
        ) : null}
      </Panel>

      <Panel
        title="What applicants say"
        layers={["public"]}
        count={<Count n={a.items} />}
      >
        <div className="grid3">
          {a.quotes.map((q) => (
            <QuoteCard key={q.url + q.text} q={q} />
          ))}
        </div>
      </Panel>

      <Panel
        title="Where they say they are going"
        layers={["public"]}
        count={<Count n={a.items} />}
      >
        <p className="sentence">
          {a.namedItems
            ? a.namedItems === 1 && a.left === 1
              ? `1 of the ${a.items} names another provider: they say they have already moved to ${named.join(", ")}.`
              : `${a.namedItems} of the ${a.items} name another provider (${named.join(", ")}), and ${a.left} ${a.left === 1 ? "says they have" : "say they have"} already gone elsewhere.`
            : `None of the ${a.items} names another provider.`}
        </p>
      </Panel>

      <Panel title="What they did next" layers={["internal"]}>
        <div className="grid2">
          <div className="ratio">
            <div className="small">{ia.a_contacts.label}</div>
            <div className="band" aria-hidden="true">
              <span
                style={{
                  left: 0,
                  width: `${(ia.a_contacts.ratio / 2) * 100}%`,
                  background:
                    "linear-gradient(90deg,var(--accent2),var(--accent))",
                }}
              />
              <span className="usual" style={{ left: "50%" }} />
            </div>
            <div className="rv">{ia.a_contacts.value}</div>
            <div className="xs muted">The line marks usual.</div>
          </div>
          <div className="ratio">
            <div className="small">{ia.a_switch.label}</div>
            <div className="band" aria-hidden="true">
              <span
                style={{
                  left: `${ia.a_switch.lo * 100 * 4}%`,
                  width: `${(ia.a_switch.hi - ia.a_switch.lo) * 100 * 4}%`,
                }}
              />
            </div>
            <div className="rv">{ia.a_switch.value}</div>
            <div className="xs muted">The bar runs from none to 1 in 4.</div>
          </div>
        </div>
        <div className="ia-cap">
          Association, not proof of cause. Measured in the test from your
          application file.
        </div>
      </Panel>

      <Recommendation
        id="a"
        question={PATTERNS.a.question}
        owner={PATTERNS.a.owner}
        watch={PATTERNS.a.watch}
      />

      <Panel title="What twelve weeks adds" layers={[]}>
        <div className="xtiles">
          {TWELVE_WEEKS.tiles.map((t) => (
            <div key={t.title} className="xtile">
              <b>{t.title}</b>
              <span className="small muted">{t.body}</span>
            </div>
          ))}
        </div>
        <div className="small">{TWELVE_WEEKS.line}</div>
      </Panel>

      <div>
        <SectionLink className="btn ghost" href={`${BASE}#decisions`}>
          ← Decisions on the brief
        </SectionLink>
      </div>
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
