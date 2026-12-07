"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { COPY } from "@/lib/natwest-v4/copy";
import type { Pattern } from "@/lib/natwest-v4/types";

import { PromiseGrid } from "./PromiseGrid";
import { useV3 } from "./state";
import {
  LayerChip,
  MetaLine,
  nf,
  Pill,
  QuoteCard,
  Sparkline,
  WeeklyBars,
} from "./ui";

/** 8 Dec B1: an illustrative line is marked by a small INTERNAL chip placed after it (was a 5px "○" before it). */
export function Dot({ layer }: { layer: "public" | "internal" }) {
  const { b } = useV3();
  return (
    <span className={`layer layer-${layer} layer-sm`}>
      {b.scenario.chips[layer]}
    </span>
  );
}

/** Breaking card, 10 §3: [deadline pill] brand · product, the layer line, the title; hollow dots only on a public card. */
function BreakingCard({ p }: { p: Pattern }) {
  const mixed = p.layer === "public";
  return (
    <article className={`bcard lp-${p.layer}`}>
      <div className="cardtop">
        <Pill>{p.dayBadge ?? p.attentionTag}</Pill>
        <span className="metaline">{p.metaLine}</span>
      </div>
      <div className="chips">
        <LayerChip layer={p.layer} />
        {mixed ? (
          <>
            <LayerChip layer="internal" />
            <span className="layer-note">marks illustrative lines</span>
          </>
        ) : null}
      </div>
      <h3>{p.title}</h3>
      {p.sizeLine ? (
        <p className="size">
          {p.sizeLine} {mixed ? <Dot layer="internal" /> : null}
        </p>
      ) : null}
      <ul className="facts">
        {(p.factLines ?? []).map((f) => (
          <li key={f.text}>
            {f.text}{" "}
            {mixed && f.layer === "internal" ? <Dot layer="internal" /> : null}
          </li>
        ))}
      </ul>
      <div className="decision">{p.decision}</div>
      <div className="small">
        Owner: {p.ownerLine} {mixed ? <Dot layer="internal" /> : null}
      </div>
      {p.whyLine ? <div className="small muted">{p.whyLine}</div> : null}
      <div className="expo">
        <span className="small">{p.exposure}.</span>
        <span className="nextseen">{p.nextSeen}</span>
        <Link
          className="btn small"
          href={`/signal-brief-v4/pattern/${p.id}`}
          style={{ marginLeft: "auto" }}
        >
          {COPY.brief.open}
        </Link>
      </div>
    </article>
  );
}

/** Hot rows, 10 §3: no pill (except the quiet day's "Decision coming"), the title, then one grey line. */
function HotRow({ p, tag }: { p: Pattern; tag?: string }) {
  const [open, setOpen] = useState(false);
  const full = p.detail === "full";
  const line = (
    <span className="hotline">
      {tag ? <Pill>{tag}</Pill> : null}
      <b>{p.shortTitle ?? p.title}</b>
      <span className="muted">{p.phrase}</span>
      <MetaLine p={p} layer />
    </span>
  );
  return (
    <div className={`row hot lp-${p.layer}`}>
      {full ? (
        <Link
          href={`/signal-brief-v4/pattern/${p.id}`}
          style={{ textDecoration: "none" }}
        >
          {line}
        </Link>
      ) : (
        <button
          type="button"
          className="rowbtn"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {line}
        </button>
      )}
      {open && !full ? <Expand p={p} /> : null}
    </div>
  );
}

/** E2 and E4: decisions with what happened next, and the track record. */
function DecisionsStrip() {
  const { b } = useV3();
  return (
    <section className="sec panel" id="decisions">
      <div className="panel-h">
        <h3>Decisions, and what happened next</h3>
        <LayerChip layer="internal" />
      </div>
      <table className="t">
        <thead>
          <tr>
            <th>Date</th>
            <th>Who decided</th>
            <th>Decision</th>
            <th>What happened next</th>
          </tr>
        </thead>
        <tbody>
          {b.decisionsStrip.map((r) => (
            <tr key={r.date + r.who}>
              <td className="mono" style={{ whiteSpace: "nowrap" }}>
                {r.dateLabel}
              </td>
              <td className="small">{r.who}</td>
              <td>{r.decision}</td>
              <td className="small">
                <Link href={`/signal-brief-v4/pattern/${r.patternId}`}>
                  {r.next}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="small">
        {b.trackRecord} <Dot layer="internal" />
      </div>
    </section>
  );
}

/** Hot and stable rows: p03 and p04 open their pages; the others expand in place (weekly chart, two quotes, owner, status). */
export function BriefRow({ p, stable }: { p: Pattern; stable?: boolean }) {
  const [open, setOpen] = useState(false);
  const full = p.detail === "full";
  const head = (
    <>
      <span className="rt">{p.shortTitle ?? p.title}</span>
      <MetaLine p={p} layer />
      {p.keyFigures ? <div className="rp keyfig">{p.keyFigures}</div> : null}
      {p.phrase ? <div className="rp">{p.phrase}</div> : null}
    </>
  );
  return (
    <div className={`row${stable ? " stable" : ""} lp-${p.layer}`}>
      {full ? (
        <Link
          href={`/signal-brief-v4/pattern/${p.id}`}
          style={{
            textDecoration: "none",
            display: "flex",
            flexDirection: "column",
            gap: 4,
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

function PatternList({ quiet }: { quiet?: boolean }) {
  const { b, pattern, brandChip } = useV3();
  const [brand, setBrand] = useState<string | null>(null);
  const [promise, setPromise] = useState<string | null>(null);
  const [layer, setLayer] = useState<string | null>(null);
  const all = quiet ? b.patterns.filter((p) => p.id !== "p01") : b.patterns;
  const rows = all.filter(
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
          {COPY.brief.allPatterns(all.length)} ▾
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
          b.bank.promises.map((x) => ({ id: x.id, label: x.plain })),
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
                    <Link href={`/signal-brief-v4/pattern/${p.id}`}>
                      {pattern(p.id).title}
                    </Link>
                  ) : (
                    p.title
                  )}
                </td>
                <td>{p.productName}</td>
                <td className="small">{p.metaLine.split(" · ")[0]}</td>
                <td>
                  <Sparkline data={p.weekly} />
                </td>
                <td className="since-c">{p.sinceLabel ?? "—"}</td>
                <td>
                  <Pill>
                    {(quiet ? b.quietDay.tags[p.id] : null) ??
                      p.pill ??
                      p.statusLabel}
                  </Pill>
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
  const { b, pattern, brandChip, inPeriod } = useV3();
  const params = useSearchParams();
  const quiet = params.get("view") === "quiet";
  const [promiseFilter, setPromiseFilter] = useState<string | null>(null);
  const [stableOpen, setStableOpen] = useState(false);
  const s = quiet
    ? { ...inPeriod(b.strip), ...b.quietDay.strip }
    : inPeriod(b.strip);
  const cols = quiet ? b.quietDay.columns : b.columns;
  const brandCols = b.bank.brands.map((x) => ({
    id: x.id,
    label: brandChip(x.id),
  }));
  const retail = b.patterns.filter((p) => p.businessId === "retail");
  const count = (ps: Pattern[], a: string) =>
    ps.filter((p) => p.attention === a).length;
  return (
    <div>
      {quiet ? <div className="quietbanner">{b.quietDay.banner}</div> : null}
      <section id="brief">
        <div className="titlerow">
          <h1>{COPY.brief.title}</h1>
          {quiet ? null : (
            <span className="since">
              {b.sinceYesterday.line} <Dot layer="internal" />
            </span>
          )}
        </div>
        <div className="strip2">
          <div className="needyou">
            <span className="v mono">{s.needYou}</span>
            <span className="k">
              {s.needYouLabel ?? COPY.brief.stripLabels[4]}
            </span>
          </div>
          <div className="steps2">
            <span>
              <b className="mono">{s.ownerActing}</b>{" "}
              {s.ownerActingLabel ?? "with an owner acting"}
            </span>
            <span>
              <b className="mono">{s.moving}</b> {COPY.brief.stripLabels[2]}
            </span>
            <span>
              <b className="mono">{nf(s.themes)}</b> {COPY.brief.stripLabels[1]}
            </span>
          </div>
          <div className="vol xs muted">{s.volumesLine}</div>
        </div>

        {quiet ? (
          <div className="quietcard">
            {b.quietDay.line} <Dot layer="internal" />
          </div>
        ) : (
          <>
            <div className="col-h" style={{ marginTop: 12 }}>
              <h2 className="flagged">{COPY.brief.colBreaking}</h2>
              <span className="small muted">
                {b.columns.breaking.length} patterns
              </span>
            </div>
            <div className="grid2" style={{ marginTop: 8 }}>
              {b.columns.breaking.map((id) => (
                <BreakingCard key={id} p={pattern(id)} />
              ))}
            </div>
          </>
        )}

        <section className="sec" id="promises" style={{ marginTop: 16 }}>
          <div className="sec-h">
            <h2>{COPY.brief.gridHeading}</h2>
            <span className="chip">{COPY.brief.gridChip}</span>
          </div>
          <div className="panel">
            <div className="panel-h" style={{ justifyContent: "flex-end" }}>
              <LayerChip layer="internal" />
            </div>
            <PromiseGrid
              rows={quiet ? b.quietDay.grid : b.grids.brand}
              columns={brandCols}
              onPromise={setPromiseFilter}
              activePromise={promiseFilter}
            />
            <div className="xs muted">
              P = public evidence · I = internal evidence
              {quiet ? (
                ". "
              ) : (
                <>
                  {" · "}
                  <span className="cdot" /> changed since yesterday.{" "}
                </>
              )}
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
        <div className="col-h hot-h" style={{ marginTop: 12 }}>
          <h2>{COPY.brief.colHot}</h2>
          <span className="small muted">{cols.hot.length} patterns</span>
        </div>
        <div className="hotlist">
          {cols.hot.map((id) => (
            <HotRow
              key={id}
              p={pattern(id)}
              tag={quiet ? b.quietDay.tags[id] : undefined}
            />
          ))}
        </div>

        <div className="stableline" id="stable">
          <button
            type="button"
            className="rowbtn"
            aria-expanded={stableOpen}
            onClick={() => setStableOpen(!stableOpen)}
          >
            <b>{COPY.brief.colStable}</b>{" "}
            <span>{quiet ? b.quietDay.stableLine : b.stableLine}</span>{" "}
            <span className="muted">{stableOpen ? "▴" : "▾"}</span>
          </button>
          {stableOpen ? (
            <div className="grid3" style={{ marginTop: 10 }}>
              {cols.stable.map((id) => (
                <BriefRow key={id} p={pattern(id)} stable />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {quiet ? null : <DecisionsStrip />}

      <section className="sec">
        <div className="sec-h">
          <h2>{COPY.brief.byBusiness}</h2>
        </div>
        <div className="grid3">
          {b.bank.businesses.map((biz) =>
            biz.active ? (
              <Link
                key={biz.id}
                href="/signal-brief-v4/business/retail"
                className="btile"
              >
                <h3>{biz.label}</h3>
                <div className="small">
                  {quiet
                    ? b.quietDay.retail.breaking
                    : count(retail, "breaking")}{" "}
                  breaking ·{" "}
                  {quiet ? b.quietDay.retail.hot : count(retail, "hot")} hot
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

      <PatternList quiet={quiet} />
    </div>
  );
}
