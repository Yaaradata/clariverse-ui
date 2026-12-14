"use client";

import Link from "next/link";

import { PATTERNS, TWELVE_WEEKS } from "@/lib/natwest-bb/copy";

import { BASE } from "./Frame";
import { useBB } from "./state";
import { Count, Layer, Panel, plural, QuoteCard, Recommendation } from "./ui";

function Head({ title, builtFrom }: { title: string; builtFrom: string }) {
  return (
    <>
      <div className="crumb">
        <Link href={BASE}>← Back to Business Banking brief</Link>
      </div>
      <h1>{title}</h1>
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
  const weeks = a.weekly.filter((w) => w.count > 0);
  const named = a.named.map(
    (n) => `${n.name}${n.count > 1 ? ` (${n.count})` : ""}`,
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <Head
          title={PATTERNS.a.title}
          builtFrom={`${a.builtFrom.join(", ")} (public)`}
        />
      </div>

      <Panel
        title="What changed"
        layers={["public"]}
        count={<Count n={2} what="Mettle pages" />}
      >
        <div className="stated">
          <p className="sentence">
            “{a.stated.sentence} {a.stated.notice}”
          </p>
          <div className="small muted">
            <a href={a.stated.url} target="_blank" rel="noreferrer">
              {a.stated.page}
            </a>
            , captured {a.stated.captured.join(" and again ")}, unchanged.
          </div>
          <div className="small">
            Its help centre still says: “{a.stated.faqSentence}” (
            {a.stated.faqPage}).
          </div>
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
                  height: `${(w.count / Math.max(1, ...a.weekly.map((x) => x.count))) * 110}px`,
                }}
              />
              <span>{w.label}</span>
            </div>
          ))}
        </div>
        <p className="sentence">
          {plural(a.items, "public item")} in the window describe a slow,
          stalled or refused application:{" "}
          {weeks.map((w) => `${w.count} in the week ${w.label}`).join(", ")}.
          This week ({b.meta.thisWeek}) has {a.rising.this}, against an average
          of {a.rising.prevAvg} a week in the three weeks before.
        </p>
        {a.positiveQuote ? (
          <div className="small muted">
            One more item says approval took about four to five days (
            {a.positiveQuote.source}, {a.positiveQuote.dateLabel}).
          </div>
        ) : null}
      </Panel>

      <Panel
        title="What they say"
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
            ? `${a.namedItems} of the ${a.items} names another provider (${named.join(", ")}), and ${a.left} ${a.left === 1 ? "says they have" : "say they have"} already gone elsewhere.`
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
        <Link className="btn ghost" href={`${BASE}#decisions`}>
          ← Decisions on the brief
        </Link>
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
          builtFrom={`published Financial Ombudsman Service decisions; public reviews (${p.builtFrom.join(", ")}); (illustrative) review cohort file, contact summaries`}
        />
      </div>

      <Panel
        title="The journey"
        layers={["public", "internal", "synthetic"]}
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
          Steps 1 and 3 come from one public review ({p.quote.source},{" "}
          {p.quote.dateLabel}); steps 2 and 6 from the published decisions
          below. Each step carries its own tag.
        </div>
      </Panel>

      <Panel
        title="Published decisions"
        layers={["public"]}
        count={<Count n={fos.shown} what="decisions" />}
      >
        <div className="tscroll">
          <table className="dtable">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Decided</th>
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
          Decisions on NatWest and Mettle business accounts where a review led
          to a block or restriction, from the last 24 months. {fos.shown} of{" "}
          {fos.found} decisions found ({fos.foundUpheld} upheld overall).
          Decision dates are when the Financial Ombudsman Service published each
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
    </div>
  );
}

/** Screen 4: Pattern C, Tyl payouts held, as a synthetic example (NW-D131). Real counts stay beside it: the crawl has
 * no items about held payouts, and Tyl's own settlement promise is quoted from its site. */
export function PatternC() {
  const { b } = useBB();
  const c = b.c;
  const max = Math.max(1, ...c.weekly);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <Head
          title={PATTERNS.c.title}
          builtFrom="synthetic example, not from the crawl; Tyl by NatWest help pages (public)"
        />
      </div>

      <div className="synth" data-testid="c-banner">
        <div className="panel-h">
          <b>Synthetic example of this pattern</b>
          <Layer layer="synthetic" />
        </div>
        <div className="small">
          The crawl has {plural(c.items, "public item")} about held payouts in
          the window; all {c.tylPositive} of the {c.tylItems} Tyl items are
          positive. The panels below show what LiSN would show once the pattern
          appears.
        </div>
      </div>

      <Panel title="What Tyl promises" layers={["public"]}>
        <div className="stated">
          <p className="sentence">
            “{c.promise}.” “{c.promiseFaq}”
          </p>
          <div className="small muted">
            <a href={c.promiseUrl} target="_blank" rel="noreferrer">
              Tyl by NatWest help pages
            </a>
            , captured {c.promiseCaptured}.
          </div>
        </div>
      </Panel>

      <Panel title="Since when" layers={["synthetic"]}>
        <div
          className="wbars"
          role="img"
          aria-label="Synthetic items about held payouts, by week"
        >
          {c.weekly.map((n, i) => (
            <div key={c.weeks[i]} className={`wb${n ? "" : " zero"}`}>
              <b>{n}</b>
              <i
                style={{
                  height: `${(n / max) * 110}px`,
                  background: n
                    ? "repeating-linear-gradient(45deg,#B45309 0 6px,#F59E0B 6px 12px)"
                    : undefined,
                }}
              />
              <span>{c.weeks[i]}</span>
            </div>
          ))}
        </div>
        <div className="xs muted">
          Synthetic weekly counts. The real count for each week is 0.
        </div>
      </Panel>

      <Panel title="What they say" layers={["synthetic"]}>
        <div className="grid2">
          {c.says.map((t) => (
            <figure key={t} className="quote" style={{ margin: 0 }}>
              <q>{t}</q>
              <figcaption className="small muted">
                Synthetic example, not a real post
              </figcaption>
            </figure>
          ))}
        </div>
      </Panel>

      <Panel title="Where the complaint lands" layers={["synthetic"]}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {c.lands.map((r) => (
            <div key={r.label} className="sbar">
              <span>{r.label}</span>
              <span className="tr">
                <i style={{ width: `${r.share * 100}%` }} />
              </span>
              <span className="small">{r.value}</span>
            </div>
          ))}
        </div>
        <div className="xs muted">
          The point the panel makes: the bank brand carries the complaint.
        </div>
      </Panel>

      <Recommendation
        id="c"
        question={PATTERNS.c.question}
        owner={PATTERNS.c.owner}
        watch={PATTERNS.c.watch}
      />
    </div>
  );
}
