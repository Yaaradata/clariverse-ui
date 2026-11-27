"use client";

import Link from "next/link";
import { useState } from "react";

import { COPY } from "@/lib/natwest-v3/copy";
import type { Pattern } from "@/lib/natwest-v3/types";

import { PromiseGrid } from "./PromiseGrid";
import { useV3 } from "./state";
import {
  BrandChips,
  LayerChip,
  nf,
  PromiseChip,
  QuoteCard,
  Sparkline,
  StatusPill,
  WeeklyBars,
} from "./ui";

function BreakingCard({ p }: { p: Pattern }) {
  return (
    <article className="bcard">
      <div className="chips">
        <span className="chip accent">{p.attentionTag}</span>
        <PromiseChip id={p.promiseId} />
        <LayerChip layer={p.layer} />
        <BrandChips ids={p.brandIds} notes={p.brandNotes} />
      </div>
      <h3>{p.title}</h3>
      <p style={{ margin: 0 }}>{p.rowText}</p>
      <ul className="facts">
        {(p.facts ?? []).map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <div className="decision">{p.decision}</div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span className="xs muted" style={{ fontSize: 14 }}>
          Owner: {p.ownerLine}
        </span>
        <Link className="btn small" href={`/signal-brief/pattern/${p.id}`}>
          {COPY.brief.open}
        </Link>
      </div>
    </article>
  );
}

/** Hot and stable rows: p03 and p04 open their pages; the others expand in place (weekly chart, two quotes, owner, status). */
export function BriefRow({ p, stable }: { p: Pattern; stable?: boolean }) {
  const [open, setOpen] = useState(false);
  const full = p.detail === "full";
  const head = stable ? (
    <>
      <div className="chips rowhead" style={{ display: "flex" }}>
        <span className="rt">{p.shortTitle ?? p.title}</span>
        <StatusPill p={p} />
      </div>
      {p.phrase ? (
        <div className="rp" style={{ fontSize: 14 }}>
          {p.phrase}
        </div>
      ) : null}
    </>
  ) : (
    <>
      <div className="rt">{p.shortTitle ?? p.title}</div>
      <div className="chips">
        <PromiseChip id={p.promiseId} />
        <LayerChip layer={p.layer} />
      </div>
      <div className="rp">{p.phrase}</div>
    </>
  );
  return (
    <div className={`row${stable ? " stable" : ""}`}>
      {full ? (
        <Link
          href={`/signal-brief/pattern/${p.id}`}
          style={{
            textDecoration: "none",
            display: "flex",
            flexDirection: "column",
            gap: 5,
          }}
        >
          {head}
        </Link>
      ) : (
        <button
          type="button"
          className="rowbtn"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {head}
        </button>
      )}
      {open && !full ? <Expand p={p} /> : null}
    </div>
  );
}

function Expand({ p }: { p: Pattern }) {
  const { b } = useV3();
  const action = b.actions.find((a) => a.patternId === p.id);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        paddingTop: 8,
        borderTop: "1px solid var(--grey-soft)",
      }}
    >
      <div className="chips">
        <LayerChip layer={p.layer} />
      </div>
      {p.rowText ? <div className="small">{p.rowText}</div> : null}
      {p.id === "p09" && p.daily ? (
        <WeeklyBars
          data={p.daily.map((d) => ({ week: d.date, count: d.count }))}
          h={70}
        />
      ) : (
        <WeeklyBars data={p.weekly} h={70} />
      )}
      {(p.quotes ?? []).slice(0, 2).map((q) => (
        <QuoteCard key={q.text} q={q} />
      ))}
      <div className="small">
        <span className="muted">Owner: </span>
        {p.ownerRole ?? "None"}
      </div>
      <div className="small">{p.statusLine}</div>
      {action ? (
        <div className="small muted">Recommended: {action.text}</div>
      ) : null}
    </div>
  );
}

function PatternList() {
  const { b, pattern, brandChip } = useV3();
  const [brand, setBrand] = useState<string | null>(null);
  const [promise, setPromise] = useState<string | null>(null);
  const [layer, setLayer] = useState<string | null>(null);
  const rows = b.patterns.filter(
    (p) =>
      (!brand || p.brandIds.includes(brand)) &&
      (!promise || p.promiseId === promise) &&
      (!layer || p.layer === layer),
  );
  const seg = (
    val: string | null,
    set: (v: string | null) => void,
    opts: { id: string; label: string }[],
    aria: string,
  ) => (
    // biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset
    <div className="seg" role="group" aria-label={aria}>
      <button type="button" aria-pressed={!val} onClick={() => set(null)}>
        All
      </button>
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={val === o.id}
          onClick={() => set(val === o.id ? null : o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
  return (
    <details className="more sec" id="all-patterns">
      <summary>
        <h2 style={{ display: "inline" }}>
          {COPY.brief.allPatterns(b.patterns.length)} ▾
        </h2>
      </summary>
      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "14px 0" }}
      >
        {seg(
          brand,
          setBrand,
          b.bank.brands.map((x) => ({ id: x.id, label: brandChip(x.id) })),
          "Brand",
        )}
        {seg(
          promise,
          setPromise,
          b.bank.promises.map((x) => ({ id: x.id, label: x.label })),
          "Promise",
        )}
        {seg(
          layer,
          setLayer,
          [
            { id: "public", label: "Public" },
            { id: "internal", label: "Internal" },
          ],
          "Layer",
        )}
      </div>
      <div className="panel" style={{ padding: 0 }}>
        <table className="t">
          <thead>
            <tr>
              <th>Pattern</th>
              <th>Promise</th>
              <th>Product line</th>
              <th>Brands</th>
              <th>Weekly</th>
              <th>Since</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Layer</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.detail === "full" ? (
                    <Link href={`/signal-brief/pattern/${p.id}`}>
                      {pattern(p.id).title}
                    </Link>
                  ) : (
                    p.title
                  )}
                </td>
                <td>{p.promiseLabel ?? "—"}</td>
                <td>{p.productLineLabel}</td>
                <td>
                  <div className="chips">
                    <BrandChips ids={p.brandIds} />
                  </div>
                </td>
                <td>
                  <Sparkline data={p.weekly} />
                </td>
                <td>{p.sinceLabel ?? "—"}</td>
                <td>
                  <StatusPill p={p} />
                </td>
                <td>{p.ownerRole ?? "—"}</td>
                <td>
                  <LayerChip layer={p.layer} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export function Brief() {
  const { b, pattern, brandChip, inPeriod, period } = useV3();
  const [promiseFilter, setPromiseFilter] = useState<string | null>(null);
  const s = inPeriod(b.strip);
  const labels = COPY.brief.stripLabels.map((l, i) =>
    i === 0 && period !== b.scenario.defaultPeriod
      ? COPY.brief.stripFirstFull
      : l,
  );
  const vals = [
    s.contactsLabel,
    nf(s.themes),
    nf(s.moving),
    nf(s.withOwner),
    nf(s.needYou),
  ];
  const brandCols = b.bank.brands.map((x) => ({
    id: x.id,
    label: brandChip(x.id),
  }));
  const retail = b.patterns.filter((p) => p.businessId === "retail");
  const count = (ps: Pattern[], a: string) =>
    ps.filter((p) => p.attention === a).length;
  return (
    <div>
      <section id="brief">
        <h1 style={{ fontSize: 28, marginBottom: 2 }}>{COPY.brief.title}</h1>
        <p className="sub" style={{ fontSize: 17 }}>
          {COPY.brief.sub}
        </p>
        <div style={{ marginTop: 10 }}>
          <div className="strip">
            {vals.map((v, i) => (
              <div key={COPY.brief.stripLabels[i]}>
                <span className="v mono">{v}</span>
                <span className="k">{labels[i]}</span>
              </div>
            ))}
          </div>
          <div
            className="chips small"
            style={{ marginTop: 4, justifyContent: "space-between" }}
          >
            <span className="muted">{COPY.brief.stripLine}</span>
            <LayerChip layer="internal" />
          </div>
        </div>
        <div style={{ marginTop: 10 }}>
          <div className="ia-t" style={{ marginBottom: 6 }}>
            {COPY.brief.briefHeading}
          </div>
          <div className="cols">
            <div className="col">
              <div className="col-h">
                <h2 className="flagged">{COPY.brief.colBreaking}</h2>
                <span className="small muted">
                  {b.columns.breaking.length} patterns
                </span>
              </div>
              {b.columns.breaking.map((id) => (
                <BreakingCard key={id} p={pattern(id)} />
              ))}
            </div>
            <div className="col">
              <div className="col-h">
                <h2>{COPY.brief.colHot}</h2>
                <span className="small muted">
                  {b.columns.hot.length} patterns
                </span>
              </div>
              {b.columns.hot.map((id) => (
                <BriefRow key={id} p={pattern(id)} />
              ))}
            </div>
            <div className="col" id="stable">
              <div className="col-h">
                <h2>{COPY.brief.colStable}</h2>
                <span className="small muted">
                  {b.columns.stable.length} patterns and {b.quietThemes} quiet
                  themes
                </span>
              </div>
              {b.columns.stable.map((id) => (
                <BriefRow key={id} p={pattern(id)} stable />
              ))}
              <div className="small muted">
                {COPY.brief.quietClose(b.quietThemes)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="promises">
        <div className="sec-h">
          <h2>{COPY.brief.gridHeading}</h2>
          <span className="chip">{COPY.brief.gridChip}</span>
        </div>
        <div className="panel">
          <PromiseGrid
            rows={b.grids.brand}
            columns={brandCols}
            onPromise={setPromiseFilter}
            activePromise={promiseFilter}
          />
          <div className="xs muted">
            P = public evidence · I = internal evidence.{" "}
            {COPY.brief.gridFootnote}
          </div>
          {promiseFilter ? (
            <div className="small">
              Patterns against “
              {b.bank.promises.find((x) => x.id === promiseFilter)?.label}”:{" "}
              {b.patterns
                .filter((p) => p.promiseId === promiseFilter)
                .map((p) => p.shortTitle ?? p.title)
                .join(" · ")}
            </div>
          ) : null}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h">
          <h2>{COPY.brief.byBusiness}</h2>
        </div>
        <div className="grid3">
          {b.bank.businesses.map((biz) =>
            biz.active ? (
              <Link
                key={biz.id}
                href="/signal-brief/business/retail"
                className="btile"
              >
                <h3>{biz.label}</h3>
                <div className="small">
                  {count(retail, "breaking")} breaking · {count(retail, "hot")}{" "}
                  hot
                </div>
                <span className="small" style={{ textDecoration: "underline" }}>
                  Open {biz.label}
                </span>
              </Link>
            ) : (
              <div key={biz.id} className="btile off">
                <h3>{biz.label}</h3>
                <div className="small">
                  {biz.id === "private"
                    ? `${brandChip("coutts")}: settling`
                    : "Quiet"}
                </div>
                <span className="xs muted">{COPY.brief.notInDemo}</span>
              </div>
            ),
          )}
        </div>
      </section>

      <PatternList />
    </div>
  );
}
