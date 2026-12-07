"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { COPY } from "@/lib/natwest-v4/copy";
import { fmtDay } from "@/lib/natwest-v4/format";
import type { Step } from "@/lib/natwest-v4/types";

import { Dot } from "./Brief";
import { PictureView } from "./Pictures";
import { useV3 } from "./state";
import { ActionLine, BarRow, LayerChip, nf, Pill, QuoteCard } from "./ui";

const ORDER = ["p01", "p02", "p03", "p04"];

function StepBody({ s, ops }: { s: Step; ops: boolean }) {
  return (
    <>
      <div className="panel-h">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {s.tag ? <span className="tag">{s.tag}</span> : null}
          <h2 className="headline">{s.headline}</h2>
        </div>
        <LayerChip layer={s.layer} />
      </div>
      <PictureView p={s.picture} opsHidden={ops} />
      {s.caption ? <div className="cap">{s.caption}</div> : null}
    </>
  );
}

function OpsPanel({ id }: { id: string }) {
  const { b } = useV3();
  const o = b.stories[id]?.ops;
  if (!o) return null;
  return (
    <section className="panel">
      <div className="panel-h">
        <h3>For the teams who fix it</h3>
        <LayerChip layer="internal" />
      </div>
      <div className="grid4">
        <div className="tile">
          <div className="lbl">Repeat contact within 7 days</div>
          <div className="mid mono">
            {o.repeatContact7dPct}%{" "}
            <span className="small muted">usual {o.usualRepeatPct}%</span>
          </div>
        </div>
        <div className="tile">
          <div className="lbl">Open over 48 hours</div>
          <div className="mid mono">{nf(o.openOver48h)}</div>
        </div>
        <div className="tile">
          <div className="lbl">Complaints logged on this theme</div>
          <div className="mid mono">{nf(o.complaintsLogged)}</div>
        </div>
        <div className="tile">
          <div className="lbl">Complaints clock</div>
          <div className="small">
            <b>{nf(o.within8Weeks)}</b> within 8 weeks ·{" "}
            <b>{nf(o.past8Weeks)}</b> past 8 weeks with no final response
          </div>
        </div>
      </div>
      <div className="xs muted">
        Final response due within 8 weeks; 15 business days for payment-services
        complaints.
      </div>
      <div>
        <div style={{ fontWeight: 600, marginBottom: 6 }}>
          For a colleague to review
        </div>
        <table className="t">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Reason</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            {o.review.map((r) => (
              <tr key={r.ref}>
                <td className="mono">{r.ref}</td>
                <td>{r.reason}</td>
                <td>{r.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="xs muted" style={{ marginTop: 6 }}>
          LiSN recommends. People call.
        </div>
      </div>
    </section>
  );
}

/** D1: one decision bar — the question, who decides, one set of buttons, what to watch, the owner's confirmation. */
function DecisionBar({ id }: { id: string }) {
  const { b, actionState, decide } = useV3();
  const dec = b.stories[id].decision;
  if (!dec) return null;
  const acts = b.actions.filter((a) => dec.actionIds.includes(a.id));
  return (
    <section className="decbar">
      <div className="decq">{dec.question}</div>
      {dec.outcome ? (
        <div className="outcome" style={{ marginTop: 4 }}>
          {dec.outcome.map((t) => (
            <div key={t}>{t}</div>
          ))}
        </div>
      ) : null}
      <div className="small">
        <span className="muted">Decision with: </span>
        {dec.with}
      </div>
      <div className="ia" style={{ borderTop: 0, paddingTop: 0 }}>
        {acts.map((a) => (
          <ActionLine
            key={a.id}
            a={a}
            st={actionState(a)}
            onDecide={(st) => decide(a.id, st)}
            compact
          />
        ))}
      </div>
      <div className="decfoot">
        {dec.watch ? <span>{dec.watch}</span> : null}
        <span>
          {dec.confirmation} <Dot layer="internal" />
        </span>
      </div>
      <div className="ia-cap">{b.acceptCaption}</div>
    </section>
  );
}

/** D2: how much earlier, on one line. */
function LadderLine({ step }: { step?: Step }) {
  if (!step) return null;
  return (
    <section className="panel ladderline">
      <div className="panel-h">
        <h3>{step.headline}</h3>
        <LayerChip layer={step.layer} />
      </div>
      <PictureView p={step.picture} />
      {step.caption ? <div className="cap">{step.caption}</div> : null}
    </section>
  );
}

/** D3: three columns — since when, what they say, who and what they did next. */
function ThreeColumns({ id }: { id: string }) {
  const { b } = useV3();
  const steps = b.stories[id].steps;
  const get = (k: string) => steps.find((x) => x.key === k);
  const since = get("since");
  const say = get("say");
  const who = get("who");
  const did = get("do");
  const sayHead =
    (say?.picture.facts?.[0] as string | undefined) ?? say?.headline;
  return (
    <div className="ov3">
      {since ? (
        <section className="panel">
          <div className="panel-h">
            <h3>{COPY.pattern.steps[0]}</h3>
            <LayerChip layer={since.layer} />
          </div>
          <div className="ovhead">{since.headline}</div>
          <PictureView
            p={
              since.picture.kind === "weeklyPair" &&
              did?.picture.kind === "weeklyPair"
                ? { ...since.picture, charts: since.picture.charts.slice(0, 1) }
                : since.picture
            }
          />
          {since.caption ? <div className="cap">{since.caption}</div> : null}
        </section>
      ) : null}
      {say ? (
        <section className="panel">
          <div className="panel-h">
            <h3>{COPY.pattern.steps[2]}</h3>
            <LayerChip layer={say.layer} />
          </div>
          <div className="ovhead">{sayHead}</div>
          {id === "p01" && b.facts?.p01?.oneStarMentioning ? (
            <div className="small">
              {b.facts.p01.oneStarMentioning} of {b.facts.p01.oneStarTotalSince}{" "}
              one-star App Store reviews since 8 Nov mention it.
            </div>
          ) : null}
          {(say.picture.quotes ?? [])
            .slice(0, 2)
            .map((q: { text: string; channel: string; dateLabel: string }) => (
              <QuoteCard key={q.text} q={q} />
            ))}
        </section>
      ) : null}
      <section className="panel">
        <div className="panel-h">
          <h3 className="whohead">Who, and what they did next</h3>
          <LayerChip layer="internal" />
        </div>
        {who ? <div className="ovhead">{who.headline}</div> : null}
        <CompactPicture p={did?.picture} />
        <CompactPicture p={who?.picture} />
        {did?.caption ? <div className="cap">{did.caption}</div> : null}
      </section>
    </div>
  );
}

/** Compact bars for the one-screen view: the same figures as the walk-through, drawn small. */
function CompactPicture({ p }: { p?: Step["picture"] }) {
  if (!p) return null;
  if (p.kind === "bigBars") {
    const max = Math.max(
      ...p.rows.map((r: { value: number }) => Math.abs(r.value)),
      1,
    );
    return (
      <div className="pairs">
        {p.rows.map((r: { label: string; value: number; accent: boolean }) => (
          <div key={r.label} className="pair">
            <span className="small">{r.label}</span>
            <span className="mono small">
              <b>
                {r.value}
                {p.unit ?? "%"}
              </b>
            </span>
            <div className="bar">
              <span
                className={r.accent ? "accent" : ""}
                style={{ width: `${(Math.abs(r.value) / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {p.line ? <div className="small">{p.line}</div> : null}
      </div>
    );
  }
  if (p.kind === "pairedBars") {
    return (
      <div className="pairs">
        {p.rows.map((r: { label: string; value: number; compare: number }) => (
          <div key={r.label} className="pair">
            <span className="small">{r.label}</span>
            <span className="mono small">
              <b>{r.value}%</b> <span className="muted">vs {r.compare}%</span>
            </span>
            <div className="bar">
              <span className="accent" style={{ width: `${r.value}%` }} />
            </div>
          </div>
        ))}
        <div className="xs muted">
          {p.groupLabel} vs {p.compareLabel.toLowerCase()}
        </div>
      </div>
    );
  }
  if (p.kind === "groupTable") {
    return (
      <div>
        <table className="t">
          {p.columns ? (
            <thead>
              <tr>
                {(p.columns as string[]).map((c, k) => (
                  <th key={c} className={k ? "n" : undefined}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
          ) : null}
          <tbody>
            {(p.rows as string[][]).map((r) => (
              <tr key={r[0]}>
                <td className="small">{r[0]}</td>
                {r.slice(1).map((v, k) => (
                  <td key={`${r[0]}-${k}`} className="n">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {p.note ? <div className="xs muted">{p.note}</div> : null}
        {p.line ? <div className="small">{p.line}</div> : null}
      </div>
    );
  }
  if (p.kind === "single") {
    return (
      <div>
        <div className="mid mono">{p.value}</div>
        {p.label ? <div className="small">{p.label}</div> : null}
        <div className="small muted">{p.line}</div>
      </div>
    );
  }
  return <PictureView p={p} />;
}

/** D4: what changed — the owner's words once, and the trail as dated points. */
function Changed({ step }: { step?: Step }) {
  if (!step) return null;
  const trail = (step.picture.trail ?? []) as {
    date: string;
    status: string;
    by: string;
    enteredBy: string;
  }[];
  const points =
    trail.length > 5
      ? [trail[0], trail[1], trail[3], trail[trail.length - 1]]
      : trail;
  return (
    <section className="panel">
      <div className="panel-h">
        <h3>{COPY.pattern.steps[4]}</h3>
        <LayerChip layer={step.layer} />
      </div>
      <div className="changed">
        {step.picture.ownerCard ? (
          <figure className="ownercard" style={{ margin: 0 }}>
            <q>{step.picture.ownerCard.text}</q>
            <figcaption className="small muted">
              — {step.picture.ownerCard.by}
            </figcaption>
          </figure>
        ) : null}
        <ol className="trailrow">
          {points.map((t) => (
            <li key={t.date + t.status} className={t.enteredBy}>
              <span className="mono xs">{fmtDay(t.date)}</span>
              <span className="small">{t.status}</span>
              <span className="xs muted">{t.by}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function PatternPage({ id }: { id: string }) {
  const { b, pattern, openAsk, setDrawer } = useV3();
  const p = pattern(id);
  const story = b.stories[id];
  const steps = story.steps;
  const params = useSearchParams();
  const router = useRouter();
  const [ops, setOps] = useState(false);
  // D0: the page opens on the one-screen view; "Walk me through" keeps the seven steps for the presenter.
  const [walk, setWalk] = useState(Boolean(params.get("step")));
  useEffect(() => setWalk(Boolean(params.get("step"))), [params]);
  const order = steps;
  const [i, setI] = useState(
    Math.max(
      0,
      order.findIndex((st) => st.key === params.get("step")),
    ),
  );
  useEffect(
    () =>
      setI(
        Math.max(
          0,
          order.findIndex((st) => st.key === params.get("step")),
        ),
      ),
    [params, order],
  );
  useEffect(() => {
    if (params.get("ask") === "2")
      openAsk("Where is 'Clear and upfront' under strain?");
  }, [params, openAsk]);
  const go = useCallback(
    (n: number) => setI((x) => Math.min(order.length - 1, Math.max(0, x + n))),
    [order.length],
  );
  useEffect(() => {
    if (!walk) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, walk]);
  const nextId = ORDER[ORDER.indexOf(id) + 1];
  const nextHref = nextId
    ? `/signal-brief-v4/pattern/${nextId}`
    : "/signal-brief-v4";
  const canOps = Boolean(story.ops);
  const labelOf = (key: string) =>
    COPY.pattern.steps[COPY.pattern.stepKeys.indexOf(key as never)];
  const cur = order[Math.min(i, order.length - 1)];
  const get = (k: string) => steps.find((x) => x.key === k);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="phead">
        <div style={{ minWidth: 0 }}>
          <button
            type="button"
            className="btn small ghost backbtn"
            onClick={() =>
              window.history.length > 1
                ? router.back()
                : router.push("/signal-brief-v4")
            }
          >
            ← Back
          </button>
          <div className="crumb">
            <Link href="/signal-brief-v4">{COPY.brief.title}</Link> ›{" "}
            {p.productLineLabel}
          </div>
          <h1 style={{ fontSize: 28 }}>{p.title}</h1>
          <div className="cardtop" style={{ marginTop: 6 }}>
            <Pill>{p.statusLabel}</Pill>
            <span className="metaline">{p.metaLine}</span>
          </div>
          <div style={{ marginTop: 4 }}>
            <LayerChip
              layer={p.layer}
              note={p.layer === "public" ? b.copy.mixedHeaderNote : undefined}
            />
          </div>
          {p.businessView ? (
            <div
              className="metaline"
              style={{ fontStyle: "italic", marginTop: 4 }}
            >
              {COPY.pattern.businessView}: “{p.businessView}”
            </div>
          ) : null}
          <div className="xs muted" style={{ marginTop: 6 }}>
            Built from: {p.builtFrom} {COPY.frame.builtFromSuffix}
          </div>
        </div>
        <div className="pctl">
          {canOps ? (
            // biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset
            <div className="seg" role="group" aria-label="View">
              <button
                type="button"
                aria-pressed={!ops}
                onClick={() => setOps(false)}
              >
                {COPY.pattern.customerView}
              </button>
              <button
                type="button"
                aria-pressed={ops}
                onClick={() => setOps(true)}
              >
                {COPY.pattern.opsView}
              </button>
            </div>
          ) : null}
          <button
            type="button"
            className={walk ? "btn small" : "btn small ghost"}
            aria-pressed={walk}
            onClick={() => {
              const next = !walk;
              setWalk(next);
              router.replace(
                next
                  ? `/signal-brief-v4/pattern/${id}?step=${order[i]?.key ?? "since"}`
                  : `/signal-brief-v4/pattern/${id}`,
                { scroll: false },
              );
            }}
          >
            {walk ? COPY.pattern.full : COPY.pattern.walk}
          </button>
        </div>
      </div>
      {ops ? <div className="small muted">{COPY.pattern.opsLine}</div> : null}
      {ops ? <OpsPanel id={id} /> : null}

      {walk ? (
        <>
          <div className="steps" role="tablist" aria-label="Steps">
            {order.map((st, k) => (
              <button
                key={st.key}
                type="button"
                role="tab"
                aria-current={k === i ? "step" : undefined}
                aria-selected={k === i}
                className={k < i ? "done" : ""}
                onClick={() => {
                  setI(k);
                  router.replace(
                    `/signal-brief-v4/pattern/${id}?step=${st.key}`,
                    {
                      scroll: false,
                    },
                  );
                }}
              >
                {labelOf(st.key)}
              </button>
            ))}
          </div>
          <section className="stage" aria-live="polite">
            {cur.key === "next" ? (
              <>
                <h2 className="headline">{cur.headline}</h2>
                <DecisionBar id={id} />
              </>
            ) : (
              <StepBody s={cur} ops={ops} />
            )}
          </section>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <button
              type="button"
              className="btn ghost"
              onClick={() => go(-1)}
              aria-disabled={i === 0}
            >
              ← {i > 0 ? labelOf(order[i - 1].key) : ""}
            </button>
            {i < order.length - 1 ? (
              <button type="button" className="btn" onClick={() => go(1)}>
                {labelOf(order[i + 1].key)} →
              </button>
            ) : (
              <Link className="btn" href={nextHref}>
                {COPY.pattern.next} →
              </Link>
            )}
          </div>
        </>
      ) : (
        <>
          <DecisionBar id={id} />
          {p.promisePlain ? (
            <div className="affected">
              Promise affected: <b>{p.promisePlain}.</b>
            </div>
          ) : null}
          <LadderLine step={get("earlier")} />
          <ThreeColumns id={id} />
          <Changed step={get("changed")} />
        </>
      )}
      <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
        <button
          type="button"
          className="linkbtn"
          onClick={() => openAsk(COPY.pattern.whereElse)}
        >
          {COPY.pattern.whereElse}
        </button>
        <button
          type="button"
          className="linkbtn"
          onClick={() => setDrawer({ kind: "why", patternId: id })}
        >
          {COPY.frame.why}
        </button>
        <Link href={nextHref} className="linkbtn">
          {COPY.pattern.next}
        </Link>
      </div>
    </div>
  );
}
