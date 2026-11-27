"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import { COPY } from "@/lib/natwest-v3/copy";
import type { Step } from "@/lib/natwest-v3/types";

import { PictureView } from "./Pictures";
import { useV3 } from "./state";
import {
  ActionLine,
  BrandChips,
  LayerChip,
  nf,
  PromiseChip,
  StatusPill,
} from "./ui";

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

function SidePanel({ s }: { s: Step }) {
  if (!s.side) return null;
  return (
    <section className="panel" style={{ marginTop: 16 }}>
      <div className="panel-h">
        <h3>{s.side.title}</h3>
        <LayerChip layer="public" />
      </div>
      <PictureView p={s.side} />
      <div className="xs muted">{s.side.note}</div>
    </section>
  );
}

function Recommended({ ids }: { ids: string[] }) {
  const { b, actionState, decide } = useV3();
  const acts = b.actions.filter((a) => ids.includes(a.id));
  if (!acts.length) return null;
  return (
    <div className="ia">
      {acts.map((a) => (
        <ActionLine
          key={a.id}
          a={a}
          st={actionState(a)}
          onDecide={(s) => decide(a.id, s)}
          compact
        />
      ))}
      <div className="ia-cap">{b.acceptCaption}</div>
    </div>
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
          LisN recommends. People call.
        </div>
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
  const [full, setFull] = useState(false);
  const order = useMemo(() => {
    if (!ops) return steps;
    const first = ["changed", "since"];
    return [
      ...first.map((k) => steps.find((s) => s.key === k)).filter(Boolean),
      ...steps.filter((s) => !first.includes(s.key)),
    ] as Step[];
  }, [ops, steps]);
  const initial = Math.max(
    0,
    order.findIndex((s) => s.key === params.get("step")),
  );
  const [i, setI] = useState(initial);
  useEffect(
    () =>
      setI(
        Math.max(
          0,
          order.findIndex((s) => s.key === params.get("step")),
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
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);
  const nextId = ORDER[ORDER.indexOf(id) + 1];
  const nextHref = nextId ? `/signal-brief/pattern/${nextId}` : "/signal-brief";
  const canOps = Boolean(story.ops);
  const labelOf = (key: string) =>
    COPY.pattern.steps[COPY.pattern.stepKeys.indexOf(key as never)];
  const cur = order[Math.min(i, order.length - 1)];
  const last = (s: Step) =>
    s.actionIds?.length ? <Recommended ids={s.actionIds} /> : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div className="crumb">
          <Link href="/signal-brief">{COPY.brief.title}</Link> ›{" "}
          {p.productLineLabel}
        </div>
        <h1>{p.title}</h1>
        <div className="chips" style={{ marginTop: 8 }}>
          <PromiseChip id={p.promiseId} />
          <span className="chip">{p.productLineLabel}</span>
          <BrandChips ids={p.brandIds} notes={p.brandNotes} />
          <StatusPill p={p} />
          <span className="chip">{p.anchorLabel}</span>
        </div>
        <div className="small muted" style={{ marginTop: 8 }}>
          Built from: {p.builtFrom} {COPY.frame.builtFromSuffix}
        </div>
      </div>
      {p.businessView ? (
        <div
          className="tile"
          style={{
            background: "var(--surface)",
            flexDirection: "row",
            gap: 10,
            alignItems: "baseline",
          }}
        >
          <span className="ia-t">{COPY.pattern.businessView}:</span>
          <span style={{ fontSize: 19 }}>“{p.businessView}”</span>
        </div>
      ) : null}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <div className="steps" role="tablist" aria-label="Steps">
          {order.map((s, k) => (
            <button
              key={s.key}
              type="button"
              role="tab"
              aria-current={!full && k === i ? "step" : undefined}
              aria-selected={!full && k === i}
              className={k < i ? "done" : ""}
              onClick={() => {
                setFull(false);
                setI(k);
                router.replace(`/signal-brief/pattern/${id}?step=${s.key}`, {
                  scroll: false,
                });
              }}
            >
              {labelOf(s.key)}
            </button>
          ))}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset */}
        <div className="seg" role="group" aria-label="Layout">
          <button
            type="button"
            aria-pressed={!full}
            onClick={() => setFull(false)}
          >
            {COPY.pattern.story}
          </button>
          <button
            type="button"
            aria-pressed={full}
            onClick={() => setFull(true)}
          >
            {COPY.pattern.full}
          </button>
        </div>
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
      </div>
      {ops ? <div className="small muted">{COPY.pattern.opsLine}</div> : null}
      {ops ? <OpsPanel id={id} /> : null}

      {full ? (
        order.map((s) => (
          <section key={s.key} className="stage" style={{ minHeight: 0 }}>
            <StepBody s={s} ops={ops} />
            {last(s)}
            <SidePanel s={s} />
          </section>
        ))
      ) : (
        <>
          <section className="stage" aria-live="polite">
            <StepBody s={cur} ops={ops} />
            {last(cur)}
          </section>
          <SidePanel s={cur} />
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
        <Link href={nextHref}>{COPY.pattern.next}</Link>
      </div>
    </div>
  );
}
