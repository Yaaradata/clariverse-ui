"use client";

import Link from "next/link";
import { useState } from "react";

import { COPY } from "@/lib/natwest-v4/copy";
import type { ProductCard, Widget } from "@/lib/natwest-v4/types";

import { BriefRow } from "./Brief";
import { PromiseGrid } from "./PromiseGrid";
import { useV3 } from "./state";
import { LayerChip, nf, Panel, QuoteCard, Ring, Share } from "./ui";

function Who({ w }: { w: Widget }) {
  const { b } = useV3();
  return (
    <Panel
      title={w.title}
      layer={w.layer}
      insight={w.insight}
      action={w.action}
    >
      <div className="grid4">
        {w.tiles.map((t: Record<string, number | string>) => (
          <div key={t.label as string} className="tile">
            <div style={{ fontWeight: 600, fontSize: 16 }}>{t.label}</div>
            <div className="xs muted">
              {nf(t.customers as number)} customers in the list
            </div>
            <div className="mid mono">{nf(t.contacts as number)}</div>
            <div className="xs">
              {t.changePct == null ? (
                `contacts, ${b.copy.periodLabels.full}`
              ) : (
                <>
                  contacts ·{" "}
                  <span className="mono">
                    {(t.changePct as number) >= 0 ? "+" : "−"}
                    {Math.abs(t.changePct as number)}%
                  </span>{" "}
                  vs previous 14 days
                </>
              )}
            </div>
            <div className="xs muted">
              {nf(t.open as number)} open · {nf(t.waiting48 as number)} waiting
              over 48 hours
            </div>
            <div className="xs">
              In a moving pattern:{" "}
              <b className="mono">{nf(t.inPattern as number)}</b>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function PublicSaying({ w }: { w: Widget }) {
  const { periodLabel } = useV3();
  const p = w.panel;
  const stores = p.bySource.filter(
    (s: { source: string }) =>
      s.source === "App Store" || s.source === "Google Play",
  );
  return (
    <Panel
      title={w.title}
      layer={w.layer}
      insight={w.insight}
      action={w.action}
    >
      <div className="grid2">
        <div className="tile">
          <div className="lbl">Public items, {periodLabel}</div>
          <div className="big mono">{nf(p.items)}</div>
          <div className="xs muted">
            {p.previous == null
              ? ""
              : `${nf(p.previous)} in the 14 days before · `}
            busiest day {p.topDayLabel} ({nf(p.topDayCount)})
          </div>
        </div>
        <div className="tile">
          <div className="lbl">Google Play reviews with a bank reply</div>
          <div className="mid mono">
            {nf(p.playReplies)} of {nf(p.playTotal)}
          </div>
          <div className="xs muted">Whole window</div>
        </div>
      </div>
      <table className="t">
        <thead>
          <tr>
            <th>Source</th>
            <th className="n">Items, {periodLabel}</th>
            <th className="n">Average rating</th>
            <th className="n">One-star share, {periodLabel}</th>
          </tr>
        </thead>
        <tbody>
          {p.bySource.map(
            (s: {
              source: string;
              items: number;
              avg?: number;
              oneStarPct?: number;
              note?: string;
            }) => (
              <tr key={s.source}>
                <td>
                  {s.source}
                  {s.note ? (
                    <span className="xs muted"> · {s.note}</span>
                  ) : null}
                </td>
                <td className="n">{nf(s.items)}</td>
                <td className="n">
                  {stores.includes(s) && s.items >= 30 ? s.avg : "—"}
                </td>
                <td className="n">
                  {stores.includes(s) ? (
                    <Share
                      part={Math.round(((s.oneStarPct ?? 0) * s.items) / 100)}
                      of={s.items}
                    />
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    </Panel>
  );
}

function Channels({ w }: { w: Widget }) {
  const { b, period } = useV3();
  const sum = (k: string) =>
    w.rows.reduce((n: number, r: Record<string, number>) => n + r[k], 0);
  const total = sum("contacts");
  const share = (k: string) => (100 * sum(k)) / total;
  return (
    <Panel
      title={w.title}
      layer={w.layer}
      insight={w.insight}
      action={w.action}
    >
      <div className="grid5">
        <Ring
          pct={100}
          label="Contacts"
          value={nf(total)}
          colour="var(--accent)"
        />
        <Ring
          pct={share("resolved")}
          label="Resolved"
          value={nf(sum("resolved"))}
          colour="var(--green)"
        />
        <Ring
          pct={share("open")}
          label="Open"
          value={nf(sum("open"))}
          colour="var(--amber)"
        />
        <Ring
          pct={share("waiting")}
          label="Waiting on customer"
          value={nf(sum("waiting"))}
          colour="var(--cyan)"
        />
        <Ring
          pct={share("open48")}
          label="Open over 48 hours"
          value={nf(sum("open48"))}
          colour="var(--accent)"
        />
      </div>
      <table className="t">
        <thead>
          <tr>
            <th>Channel</th>
            <th className="n">Contacts</th>
            <th className="n">Resolved</th>
            <th className="n">Open</th>
            <th className="n">Waiting on customer</th>
            <th className="n">Open over 48 hours</th>
          </tr>
        </thead>
        <tbody>
          {w.rows.map((r: Record<string, number | string>) => (
            <tr key={r.channel as string}>
              <td>{r.channel}</td>
              <td className="n">{nf(r.contacts as number)}</td>
              <td className="n">{nf(r.resolved as number)}</td>
              <td className="n">{nf(r.open as number)}</td>
              <td className="n">{nf(r.waiting as number)}</td>
              <td className="n">
                {nf(r.open48 as number)}{" "}
                {r.open48Change == null ? null : (
                  <span
                    className={`xs ${(r.open48Change as number) > 10 ? "flagged" : "muted"}`}
                  >
                    {(r.open48Change as number) >= 0 ? "+" : "−"}
                    {Math.abs(r.open48Change as number)}%
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="xs muted">{b.retail.periodNotes[period]}</div>
    </Panel>
  );
}

function Clock({ w }: { w: Widget }) {
  const tot = (k: string) =>
    w.rows.reduce((n: number, r: Record<string, number>) => n + r[k], 0);
  const tiles: [string, string][] = [
    ["Within 8 weeks, 10 days or fewer left", "near"],
    ["Past 8 weeks, no final response", "past"],
    ["Unhappy with the final response (within 6 months)", "unhappy"],
    ["With the Financial Ombudsman Service", "withFos"],
  ];
  return (
    <Panel
      title={w.title}
      layer={w.layer}
      insight={w.insight}
      action={w.action}
      id="complaints-clock"
    >
      <div className="grid4">
        {tiles.map(([label, k]) => (
          <div key={k} className="tile">
            <div className="lbl">{label}</div>
            <div className="mid mono">{nf(tot(k))}</div>
          </div>
        ))}
      </div>
      <table className="t">
        <thead>
          <tr>
            <th>Product line</th>
            <th>Clock</th>
            <th className="n">10 days or fewer left</th>
            <th className="n">Past the deadline</th>
            <th className="n">Unhappy with the reply</th>
            <th className="n">With the Financial Ombudsman Service</th>
          </tr>
        </thead>
        <tbody>
          {w.rows.map((r: Record<string, number | string>) => (
            <tr key={r.productLine as string}>
              <td>{r.productLine}</td>
              <td className="small">{r.clock}</td>
              <td className="n">{nf(r.near as number)}</td>
              <td className="n">{nf(r.past as number)}</td>
              <td className="n">{nf(r.unhappy as number)}</td>
              <td className="n">{nf(r.withFos as number)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="xs muted">{w.footnote}</div>
    </Panel>
  );
}

function Satisfaction({ w }: { w: Widget }) {
  const { b } = useV3();
  return (
    <Panel
      title={w.title}
      layer={w.layer}
      insight={w.insight}
      action={w.action}
    >
      <table className="t">
        <thead>
          <tr>
            <th>Source</th>
            <th className="n">Items in the window</th>
            <th className="n">Average rating</th>
            <th className="n">Five-star share, {b.copy.publicWindow}</th>
            <th className="n">One-star share, {b.copy.publicWindow}</th>
          </tr>
        </thead>
        <tbody>
          {w.rows.map(
            (r: {
              source: string;
              fullItems: number;
              fullAvg?: number;
              fullFiveStarPct?: number;
              fullOneStarPct?: number;
              note?: string;
            }) => {
              const store =
                r.source === "App Store" || r.source === "Google Play";
              return (
                <tr key={r.source}>
                  <td>
                    {r.source}
                    {r.note ? (
                      <span className="xs muted"> · {r.note}</span>
                    ) : null}
                  </td>
                  <td className="n">{nf(r.fullItems)}</td>
                  <td className="n">{store ? r.fullAvg : "—"}</td>
                  <td className="n">
                    {store ? (
                      <Share
                        part={Math.round(
                          ((r.fullFiveStarPct ?? 0) * r.fullItems) / 100,
                        )}
                        of={r.fullItems}
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="n">
                    {store ? (
                      <Share
                        part={Math.round(
                          ((r.fullOneStarPct ?? 0) * r.fullItems) / 100,
                        )}
                        of={r.fullItems}
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            },
          )}
        </tbody>
      </table>
      <div className="xs muted">{w.note}</div>
    </Panel>
  );
}

function ProductLineCard({ c }: { c: ProductCard }) {
  const { pattern } = useV3();
  const [open, setOpen] = useState(false);
  return (
    <section className="panel">
      <div className="panel-h">
        <h3>{c.label}</h3>
        {c.href ? (
          <Link className="btn small" href={c.href}>
            Open {c.label}
          </Link>
        ) : (
          <button
            type="button"
            className="btn small ghost"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : `Open ${c.label}`}
          </button>
        )}
      </div>
      <div className="metaline">
        {c.states.length
          ? (["strain", "building", "fixed", "settling"] as const)
              .map(
                (st) =>
                  [st, c.states.filter((x) => x.state === st).length] as const,
              )
              .filter(([, n]) => n)
              .map(
                ([st, n]) =>
                  `${n} promise${n > 1 ? "s" : ""} ${{ strain: "under strain", building: "building", fixed: "fixed", settling: "settling" }[st]}`,
              )
              .join(" · ")
          : "Every promise quiet"}
      </div>
      <div className="tile">
        <div className="chips" style={{ justifyContent: "space-between" }}>
          <span className="lbl">Patterns moving</span>
          <LayerChip layer="internal" />
        </div>
        <div className="mid mono">
          {c.moving}
          {c.setAside ? (
            <span className="small muted"> · {c.setAside} set aside</span>
          ) : null}
        </div>
        <div className="xs muted">Open share of contacts: {c.openShare}%</div>
        <div className="small">Top theme: {c.topTheme}</div>
      </div>
      {c.quote ? (
        <div className="tile" style={{ background: "var(--surface)" }}>
          <div className="chips">
            <LayerChip layer="public" />
          </div>
          <QuoteCard q={c.quote} />
        </div>
      ) : null}
      {open ? (
        <div
          className="small"
          style={{ display: "flex", flexDirection: "column", gap: 4 }}
        >
          {c.patternIds.length ? (
            c.patternIds.map((id) => {
              const p = pattern(id);
              return (
                <div key={id}>
                  {p.detail === "full" ? (
                    <Link href={`/signal-brief-v4/pattern/${id}`}>
                      {p.title}
                    </Link>
                  ) : (
                    p.title
                  )}{" "}
                  · <span className="muted">{p.ownerRole}</span>
                </div>
              );
            })
          ) : (
            <span className="muted">
              No pattern is moving in this product line.
            </span>
          )}
          {c.id === "current" ? (
            <Link href="/signal-brief-v4/pattern/p01?step=since">
              Reviews by app version
            </Link>
          ) : null}
        </div>
      ) : null}
      <div className="ia">
        <div className="ia-t">{COPY.insight.tells}</div>
        <div className="ia-s">{c.insight}</div>
      </div>
    </section>
  );
}

export function Retail() {
  const { b, pattern, openAsk, inPeriod } = useV3();
  const r = b.retail;
  const cols = b.bank.productLines
    .filter((l) => l.inGrid)
    .map((l) => ({ id: l.id, label: l.label }));
  const w = Object.fromEntries(r.widgets.map((x) => [x.id, inPeriod(x)]));
  const retailPats = b.patterns.filter((p) => p.businessId === "retail");
  const byLine = b.bank.productLines
    .map((l) => ({ l, ps: retailPats.filter((p) => p.productLine === l.id) }))
    .concat([
      {
        l: { id: "children", label: "Children's money", inGrid: false },
        ps: retailPats.filter((p) => p.productLine === "children"),
      },
    ])
    .filter((x) => x.ps.length);
  return (
    <div>
      <div className="crumb">
        <Link href="/signal-brief-v4">{COPY.brief.title}</Link> ›{" "}
        {COPY.retail.crumb}
      </div>
      <h1>{COPY.retail.title}</h1>
      <p className="sub">{COPY.retail.sub}</p>
      <p className="small muted" style={{ margin: "4px 0 0" }}>
        {COPY.retail.brands}
      </p>

      <section className="sec">
        <Panel
          title={COPY.retail.gridHeading}
          layer="internal"
          insight={r.gridInsight}
          action={r.gridAction ?? "nothing"}
          right={<span className="chip">{COPY.brief.gridChip}</span>}
        >
          <PromiseGrid rows={r.grid} columns={cols} />
        </Panel>
      </section>

      <section className="sec">
        <div className="sec-h">
          <h2>{COPY.retail.briefHeading}</h2>
        </div>
        <div className="grid3">
          {[
            [COPY.retail.needs, "breaking"],
            [COPY.retail.building, "hot"],
            [COPY.retail.improving, "stable"],
          ].map(([h, a]) => (
            <div key={a} className="col">
              <h3>{h}</h3>
              {retailPats
                .filter((p) => p.attention === a)
                .map((p) => (
                  <BriefRow key={p.id} p={p} stable={a === "stable"} />
                ))}
            </div>
          ))}
        </div>
      </section>

      <section
        className="sec"
        style={{ display: "flex", flexDirection: "column", gap: 18 }}
      >
        <Who w={w.who} />
        <PublicSaying w={w.public} />
        <Satisfaction w={w.satisfaction} />
        <Channels w={w.channels} />
        <Clock w={w.clock} />
      </section>

      <section className="sec">
        <div className="sec-h">
          <h2>{COPY.retail.productLines}</h2>
        </div>
        <div className="grid3">
          {r.productLines.map((c) => (
            <ProductLineCard key={c.id} c={c} />
          ))}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h">
          <h2>{COPY.retail.patternsHeading}</h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {byLine.map(({ l, ps }, k) => (
            <details key={l.id} open={k === 0} className="panel">
              <summary
                style={{ cursor: "pointer", fontWeight: 700, fontSize: 19 }}
              >
                {l.label}{" "}
                <span className="small muted">
                  · {ps.length} {ps.length === 1 ? "pattern" : "patterns"}
                </span>
              </summary>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  marginTop: 10,
                }}
              >
                {ps.map((p) => (
                  <div
                    key={p.id}
                    className="chips"
                    style={{ justifyContent: "space-between" }}
                  >
                    <span>
                      {p.detail === "full" ? (
                        <Link href={`/signal-brief-v4/pattern/${p.id}`}>
                          {pattern(p.id).title}
                        </Link>
                      ) : (
                        p.title
                      )}
                    </span>
                    <span className="chips small">
                      <span className="muted">{p.ownerRole ?? "—"}</span>
                      <LayerChip layer={p.layer} />
                    </span>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="sec panel" style={{ alignItems: "flex-start" }}>
        <p style={{ margin: 0, fontSize: 20 }}>{COPY.retail.foot}</p>
        <button type="button" className="askbox" onClick={() => openAsk()}>
          <span aria-hidden="true">⌕</span> {COPY.frame.askPlaceholder}
        </button>
      </section>
      <p className="small" style={{ marginTop: 20 }}>
        <Link href="/signal-brief-v4/more">{COPY.retail.more}</Link>
      </p>
    </div>
  );
}
