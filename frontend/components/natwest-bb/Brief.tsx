"use client";

import Link from "next/link";
import { Fragment, useState } from "react";

import {
  LOOK_FIRST,
  PATTERNS,
  STATE_LABEL,
  STATE_NOTE,
  TWELVE_WEEKS,
} from "@/lib/natwest-bb/copy";
import type { Cell } from "@/lib/natwest-bb/types";

import { BASE } from "./Frame";
import { useBB } from "./state";
import { Count, Layer, Panel, plural, QuoteCard, useScrollTarget } from "./ui";

/**
 * Screen 1, 1.2 (change list 03, changes 1 to 3): "What 30 days of public voice shows". The business profile review
 * leads, with the illustrative deadline-week ratio as its headline; the Mettle gap is one row under it.
 */
function NeedsYou() {
  const { b, s1, period } = useBB();
  const when =
    period === "7d"
      ? "in the last 7 days"
      : `from ${b.meta.periods.find((p) => p.id === "full")?.label.replace(/^Full window \((.*)\)$/, "$1")}`;
  const fos = b.b.decisions;
  const win =
    period === "7d"
      ? (b.meta.periods.find((p) => p.id === "7d")?.label ?? "")
      : (b.meta.periods
          .find((p) => p.id === "full")
          ?.label.replace(/^Full window \((.*)\)$/, "$1") ?? "");
  return (
    <>
      <div className="col-h" style={{ marginTop: 12 }}>
        <h2 className="flagged">What 30 days of public voice shows</h2>
        <span className="owners-note">
          Owners are roles {b.meta.ownersNote}
        </span>
      </div>
      <div className="grid2" style={{ marginTop: 8 }}>
        <article className="bcard lp-public" data-testid="card-b">
          <div className="cardtop">
            <span className="pill1">Worth a look</span>
            <span className="metaline">
              {PATTERNS.b.job} ·{" "}
              {b.doors.find((d) => d.id === "natwest")?.label}
            </span>
          </div>
          <div className="chips">
            <Layer layer="public" />
            <Layer layer="internal" />
          </div>
          <h3>{PATTERNS.b.title}</h3>
          <p className="headfig">
            Contacts rise to{" "}
            <span className="mono">{b.internal.b_weeks.at(-1)?.value}</span>{" "}
            usual in deadline week (illustrative)
          </p>
          <div className="small">
            {fos.shown} published Financial Ombudsman Service decisions:{" "}
            {fos.upheld} upheld, {fos.shown - fos.upheld} not upheld
          </div>
          <div className="small">
            Plus {s1.cards.b}{" "}
            {s1.cards.b === 1 ? "public review" : "public reviews"} {when}
          </div>
          <div className="small">Owner: {PATTERNS.b.owner}</div>
          <div className="ask-q">{PATTERNS.b.question}</div>
          <div className="expo">
            <Link
              className="btn small"
              href={`${BASE}/pattern/b`}
              style={{ marginLeft: "auto" }}
            >
              Open
            </Link>
          </div>
        </article>
        <article className="bcard lp-public" data-testid="card-m">
          <div className="cardtop">
            <span className="pill1">Worth a look</span>
            <span className="metaline">
              {PATTERNS.m.job} · {b.doors.find((d) => d.id === "mettle")?.label}
            </span>
          </div>
          <div className="chips">
            <Layer layer="public" />
            <Layer layer="synthetic" />
          </div>
          <h3>{PATTERNS.m.title}</h3>
          <div className="small">{PATTERNS.m.line}</div>
          <div className="small">
            {s1.cards.m}{" "}
            {s1.cards.m === 1 ? "public item mentions" : "public items mention"}{" "}
            a Mettle limit, {win}
          </div>
          <div className="small">Owner: {PATTERNS.m.owner}</div>
          <div className="expo">
            <Link
              className="btn small"
              href={`${BASE}/pattern/m`}
              style={{ marginLeft: "auto" }}
            >
              Open
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}

/** 1.3 Coming up: row D, the tax deadline watch (change 4: strip and "What LiSN would watch" only). */
function TaxCard() {
  const { b } = useBB();
  const d = b.d;
  return (
    <>
      <div className="col-h hot-h" style={{ marginTop: 16 }}>
        <h2>Coming up</h2>
      </div>
      <section className="panel dcard" id="tax" style={{ marginTop: 8 }}>
        <div className="panel-h">
          <div>
            <h3>{PATTERNS.d.title}</h3>
            <div className="small muted" style={{ marginTop: 4 }}>
              Owner: {PATTERNS.d.owner} · Status: {PATTERNS.d.status}
            </div>
          </div>
          <div className="chips">
            <Layer layer="public" />
          </div>
        </div>
        <div className="xs muted">{d.source}</div>
        <ol className="dstrip" aria-label="Quarterly deadlines">
          {d.deadlines.map((x) => (
            <li key={x.date} className={x.highlight ? "hi" : undefined}>
              <span className="pt" />
              <span>{x.label}</span>
              {x.highlight ? (
                <span className="note">{PATTERNS.d.highlightNote}</span>
              ) : null}
            </li>
          ))}
        </ol>
        <div className={d.enough ? "grid2" : undefined}>
          {d.enough ? (
            <div className="tile">
              <div className="lbl">What was said around 7 November</div>
              <div className="small">
                {Object.entries(d.byDoor)
                  .map(([door, n]) => `${door} ${n}`)
                  .join(" · ")}
              </div>
              <Count n={d.items} />
            </div>
          ) : null}
          <div className="tile">
            <div className="lbl">What LiSN would watch</div>
            <ul className="watch">
              {PATTERNS.d.watchList.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

/** 1.4 Stable: one sentence from the crawl, no table. */
function Stable() {
  const { s1 } = useBB();
  const st = s1.stable;
  return (
    <div className="stableline" id="stable">
      <div className="hotline">
        <b>Stable</b>
        <span>
          The most common praise is “{st.theme}”, in {st.count} of {st.positive}{" "}
          positive items; {st.doorCount} of them are about {st.door}.
        </span>
        <Count n={s1.items} />
        <Layer layer="public" />
      </div>
    </div>
  );
}

function Mark({ state }: { state: string }) {
  if (state === "good") return <span className="mk mk-settling">✓</span>;
  return <span className={`mk mk-${state}`} />;
}

/** 1.5 One customer, five doors: jobs by doors. Cells under five public items stay Quiet (brief). */
function DoorsGrid() {
  const { b, s1, door } = useBB();
  const [open, setOpen] = useState<string | null>(null);
  const present = new Set(s1.grid.flatMap((r) => r.cells.map((c) => c.state)));
  const cellBody = (c: Cell) => (
    <>
      <Mark state={c.state} />
      <span>{STATE_LABEL[c.state]}</span>
      {c.public ? <span className="pmark">P</span> : null}
      {c.internal ? <span className="pmark">I</span> : null}
    </>
  );
  const title = (job: string, c: Cell) =>
    c.pattern
      ? `${job} · ${door(c.door)}: ${plural(c.items, "public item")}${c.topTheme ? `; ${c.topThemeCount} about ${c.topTheme}` : ""}. Opens the pattern.`
      : `${job} · ${door(c.door)}: ${STATE_LABEL[c.state]}. ${plural(c.items, "public item")}${c.internal ? "; internal illustrative evidence" : ""}.`;
  return (
    <section className="sec" id="doors">
      <div className="sec-h">
        <h2>One customer, five doors</h2>
        <span className="chip">
          Jobs by doors · patterns join by theme and date only
        </span>
      </div>
      <div className="panel">
        <div className="panel-h" style={{ justifyContent: "flex-end" }}>
          <div className="chips">
            <Count n={s1.items} />
            <Layer layer="public" />
            <Layer layer="internal" />
          </div>
        </div>
        <div className="pgwrap">
          <table className="pg">
            <thead>
              <tr>
                <th scope="col">Job</th>
                {b.doors.map((d) => (
                  <th key={d.id} scope="col" title={d.long}>
                    {d.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s1.grid.map((r) => {
                const oc = r.cells.find((c) => open === `${r.job}:${c.door}`);
                return (
                  <Fragment key={r.job}>
                    <tr>
                      <td>
                        <span style={{ fontWeight: 600 }}>{r.label}</span>
                      </td>
                      {r.cells.map((c) => {
                        const key = `${r.job}:${c.door}`;
                        const href =
                          c.pattern === "m" || c.pattern === "b"
                            ? `${BASE}/pattern/${c.pattern}`
                            : c.pattern === "d"
                              ? `${BASE}#tax`
                              : null;
                        return (
                          <td key={c.door} className="cell" data-cell={key}>
                            {href ? (
                              <Link
                                href={href}
                                title={title(r.label, c)}
                                className="cell-link"
                                onClick={(e) => {
                                  // same screen: scroll without a #hash in the URL (see SectionLink)
                                  if (c.pattern !== "d") return;
                                  e.preventDefault();
                                  document
                                    .getElementById("tax")
                                    ?.scrollIntoView({ block: "start" });
                                }}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  gap: 8,
                                  padding: "12px 6px",
                                  fontSize: 15,
                                  color: "var(--sec)",
                                  textDecoration: "none",
                                  borderRadius: 10,
                                  outline: "1.5px dashed var(--accent)",
                                }}
                              >
                                {cellBody(c)}
                              </Link>
                            ) : (
                              <button
                                type="button"
                                aria-expanded={open === key}
                                title={title(r.label, c)}
                                onClick={() =>
                                  setOpen(open === key ? null : key)
                                }
                              >
                                {cellBody(c)}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    {oc ? (
                      <tr>
                        <td
                          colSpan={b.doors.length + 1}
                          style={{ padding: "4px 0 14px" }}
                        >
                          <div className="pop">
                            <div className="small" style={{ fontWeight: 600 }}>
                              {r.label} · {door(oc.door)}:{" "}
                              {STATE_LABEL[oc.state]}
                            </div>
                            <div className="small">
                              {plural(oc.items, "public item")}, {oc.negative}{" "}
                              negative
                              {oc.topTheme
                                ? `. Most common theme: ${oc.topTheme} (${oc.topThemeCount}).`
                                : "."}
                            </div>
                            {oc.quotes.length ? (
                              <div className="grid2">
                                {oc.quotes.map((q) => (
                                  <QuoteCard key={q.url + q.text} q={q} />
                                ))}
                              </div>
                            ) : null}
                            <div className="xs muted">
                              {STATE_NOTE[oc.state]}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="legend">
          {Object.keys(STATE_NOTE)
            .filter((st) => present.has(st as Cell["state"]))
            .map((st) => (
              <span key={st}>{STATE_NOTE[st]}</span>
            ))}
        </div>
        <div className="xs muted">
          P = public evidence · I = internal illustrative evidence. Dashed cells
          open a pattern; every other cell opens its items and quotes.
        </div>
      </div>
    </section>
  );
}

/** 1.6 Public voice by door, then the busiest week. */
function Voice() {
  const { b, s1, door } = useBB();
  const busiest = b.periods.full.busiest;
  return (
    <section className="sec" id="voice">
      <div className="sec-h">
        <h2>Public voice by door</h2>
      </div>
      <div className="panel">
        <div className="panel-h" style={{ justifyContent: "flex-end" }}>
          <div className="chips">
            <Count n={s1.items} />
            <Layer layer="public" />
          </div>
        </div>
        <table className="t">
          <thead>
            <tr>
              <th>Door</th>
              <th className="n">Items</th>
              <th className="n">Negative</th>
              <th className="n">
                Negative items answered (where the site shows replies)
              </th>
              <th>Top theme</th>
            </tr>
          </thead>
          <tbody>
            {s1.voice.map((v) => (
              <tr key={v.door}>
                <td>{door(v.door)}</td>
                {v.items === 0 ? (
                  <td colSpan={4} className="txt small muted">
                    No items in this period
                  </td>
                ) : (
                  <>
                    <td className="n">{v.items}</td>
                    <td className="n">
                      {v.toned ? (
                        `${v.negative} of ${v.toned}`
                      ) : (
                        <span className="txt">No toned items</span>
                      )}
                    </td>
                    <td className="n">
                      {v.negReplyBase ? (
                        `${v.negReplied} of ${v.negReplyBase}`
                      ) : v.negative ? (
                        <span className="txt">Source shows no replies</span>
                      ) : (
                        <span className="txt">No negative items</span>
                      )}
                    </td>
                    <td>
                      {v.topTheme
                        ? `${v.topTheme} (${v.topThemeCount})`
                        : "No items"}
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="small">
          {b.meta.items} public items,{" "}
          {b.meta.periods
            .find((p) => p.id === "full")
            ?.label.replace(/^Full window \((.*)\)$/, "$1")}
          :{" "}
          {Object.entries(b.meta.bySource)
            .map(([src, n]) => `${src} ${n}`)
            .join(" · ")}
          .
        </div>
        <div className="xs muted">
          Negative is counted among items with a tone (posts on X carry none).
          Replies are counted where the source shows them.
        </div>
        {busiest ? (
          <div className="small">
            Busiest week in the full window: {busiest.label}, with{" "}
            {busiest.count} items.
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** 1.7 Decisions: the two §6 examples, with this session's choices on top. */
export function Decisions() {
  const { b, choices } = useBB();
  const session = (["m", "b"] as const).filter(
    (id) => choices[id] === "accepted",
  );
  return (
    <section className="sec" id="decisions">
      <Panel title="Decisions, and what happened next" layers={["internal"]}>
        <div className="sentence" style={{ fontSize: 15 }}>
          Example of how a decision is logged
        </div>
        <table className="t">
          <thead>
            <tr>
              <th>Decision</th>
              <th>Owner</th>
              <th>What happened next</th>
            </tr>
          </thead>
          <tbody>
            {session.map((id) => (
              <tr key={`s-${id}`} data-testid={`logged-${id}`}>
                <td>
                  <span className="pill is-fixed" style={{ marginRight: 8 }}>
                    Accepted now
                  </span>
                  {PATTERNS[id].logged}
                </td>
                <td className="small">{PATTERNS[id].owner}</td>
                <td className="small">Watching: {PATTERNS[id].watch}</td>
              </tr>
            ))}
            {b.internal.decisions
              .filter((r) => choices[r.pattern] !== "accepted")
              .map((r) => (
                <tr key={r.decision}>
                  <td>{r.decision}</td>
                  <td className="small">{r.owner}</td>
                  <td className="small">{r.result}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </Panel>
    </section>
  );
}

/** Change 13: the last panel, "Where should LiSN look first?". Picking a tile shows the three test extracts. */
function LookFirst() {
  const [pick, setPick] = useState<string | null>(null);
  const [other, setOther] = useState("");
  return (
    <section className="sec" id="look-first">
      <Panel title="Where should LiSN look first?" layers={[]}>
        <div className="small muted">{LOOK_FIRST.lead}</div>
        <div className="lookgrid">
          {LOOK_FIRST.tiles.map((t) => (
            <button
              key={t.id}
              type="button"
              className="looktile"
              aria-pressed={pick === t.id}
              onClick={() => setPick(pick === t.id ? null : t.id)}
            >
              <b>{t.title}</b>
              <span className="small muted">{t.line}</span>
            </button>
          ))}
        </div>
        {pick === "other" ? (
          <input
            className="lookinput"
            aria-label="Where else should LiSN look?"
            placeholder="Type where LiSN should look"
            value={other}
            onChange={(e) => setOther(e.target.value)}
          />
        ) : null}
        {pick ? (
          <div className="lookout">
            <div className="small" style={{ fontWeight: 600 }}>
              What the test would use
            </div>
            <div className="xtiles">
              {TWELVE_WEEKS.tiles.map((t) => (
                <div key={t.title} className="xtile">
                  <b>{t.title}</b>
                  <span className="small muted">{t.body}</span>
                </div>
              ))}
            </div>
            <div className="small">{TWELVE_WEEKS.line}</div>
          </div>
        ) : null}
      </Panel>
    </section>
  );
}

export function Brief() {
  const { b } = useBB();
  useScrollTarget();
  return (
    <div>
      <section id="brief">
        <div className="titlerow">
          <h1>Business Banking brief</h1>
          <span className="since">
            {b.meta.headerCentre} · {b.meta.dateLabel}
          </span>
        </div>
        <NeedsYou />
        <TaxCard />
        <Stable />
      </section>
      <DoorsGrid />
      <Voice />
      <Decisions />
      <LookFirst />
      <section className="sec">
        <Link className="btn ghost" href={`${BASE}/register`}>
          Patterns register ({b.register.length}) ›
        </Link>
      </section>
    </div>
  );
}
