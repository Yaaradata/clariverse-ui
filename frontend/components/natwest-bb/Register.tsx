"use client";

import Link from "next/link";
import { Fragment, useState } from "react";

import { PATTERNS } from "@/lib/natwest-bb/copy";
import type { RegisterRow } from "@/lib/natwest-bb/types";

import { BASE } from "./Frame";
import { useBB } from "./state";
import { Count, Decide, Layer, SectionLink, Spark } from "./ui";

const LAYERS = [
  { id: "public", label: "Public" },
  { id: "internal", label: "Internal" },
  { id: "synthetic", label: "Synthetic" },
];

function Seg({
  label,
  value,
  set,
  opts,
}: {
  label: string;
  value: string | null;
  set: (v: string | null) => void;
  opts: { id: string; label: string }[];
}) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset
    <div className="seg" role="group" aria-label={label}>
      <button type="button" aria-pressed={!value} onClick={() => set(null)}>
        All
      </button>
      {opts.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => set(value === o.id ? null : o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function rowCopy(r: RegisterRow) {
  if (r.id === "a" || r.id === "b")
    return { question: PATTERNS[r.id].question, watch: PATTERNS[r.id].watch };
  if (r.id === "d")
    return {
      question: PATTERNS.d.watchList.join(" "),
      watch: "Questions in the weeks before 7 Feb 2027.",
    };
  return { question: r.recommendation ?? "", watch: r.watch ?? "" };
}

/** Screen 5: the patterns register. Five rows: A, B, D, the feature row (synthetic) and good news. C is out (NW-D132). */
export function Register() {
  const { b, door } = useBB();
  const [fd, setFd] = useState<string | null>(null);
  const [fj, setFj] = useState<string | null>(null);
  const [fl, setFl] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const jobLabel = (id: string | null) =>
    id ? (b.jobs.find((j) => j.id === id)?.label ?? id) : "Several";
  const rows = b.register.filter(
    (r) =>
      (!fd || r.door === fd) &&
      (!fj || r.job === fj) &&
      (!fl || r.layer === fl || (r.layer === "both" && fl !== "synthetic")),
  );
  return (
    <div>
      <div className="crumb">
        <Link href={BASE}>← Back to Business Banking brief</Link>
      </div>
      <h1>Patterns register</h1>
      <p className="sub">
        Every pattern LiSN is following for Business Banking, with its owner
        role.
      </p>
      <div className="filters">
        <Seg
          label="Door"
          value={fd}
          set={setFd}
          opts={b.doors.map((d) => ({ id: d.id, label: d.label }))}
        />
        <Seg label="Job" value={fj} set={setFj} opts={b.jobs} />
        <Seg label="Layer" value={fl} set={setFl} opts={LAYERS} />
      </div>
      <div className="panel" style={{ padding: 0 }}>
        <table className="t regt">
          <thead>
            <tr>
              <th>Pattern</th>
              <th>Job</th>
              <th>Door</th>
              <th>Weekly</th>
              <th>Since</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Layer</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="small muted">
                  {fd === "tyl"
                    ? `No pattern for Tyl: ${b.c.items} public items about held payouts in the window.`
                    : "No pattern for this filter in the window."}
                </td>
              </tr>
            ) : null}
            {rows.map((r) => {
              const c = rowCopy(r);
              return (
                <Fragment key={r.id}>
                  <tr className="reg-row">
                    <td>
                      {r.href ? (
                        <SectionLink href={r.href}>{r.title}</SectionLink>
                      ) : (
                        <button
                          type="button"
                          className="linkbtn"
                          aria-expanded={open === r.id}
                          onClick={() => setOpen(open === r.id ? null : r.id)}
                        >
                          {r.title}
                        </button>
                      )}
                      <div>
                        {r.layer === "synthetic" ? (
                          <span className="count">
                            {`real: ${r.items} ${r.items === 1 ? "item" : "items"}; weekly line is a synthetic example`}
                          </span>
                        ) : r.id === "b" ? (
                          <span className="count">
                            {b.b.decisions.shown} decisions, {r.items}{" "}
                            {r.items === 1 ? "review" : "reviews"}
                          </span>
                        ) : (
                          <Count n={r.items} />
                        )}
                      </div>
                    </td>
                    <td className="small">{jobLabel(r.job)}</td>
                    <td className="small">{door(r.door)}</td>
                    <td>
                      {r.items < 10 && r.layer !== "synthetic" ? (
                        <span className="mono small" title="Items each week">
                          {r.weekly.join(" · ")}
                        </span>
                      ) : (
                        <Spark data={r.weekly} />
                      )}
                    </td>
                    <td className="since-c">{r.since}</td>
                    <td>
                      <span
                        className={`pill wrap${r.status === "Good news" ? " good" : ""}`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="small">{r.owner}</td>
                    <td>
                      <div className="chips">
                        {r.layer === "synthetic" ? (
                          <Layer layer="synthetic" />
                        ) : (
                          <>
                            {r.layer === "internal" ? null : (
                              <Layer layer="public" />
                            )}
                            {r.layer === "public" ? null : (
                              <Layer layer="internal" />
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                  {open === r.id ? (
                    <tr className="reg-detail">
                      <td colSpan={8}>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                          }}
                        >
                          <div>
                            <b>Recommendation: </b>
                            {c.question}
                          </div>
                          <div>
                            <b>What to watch: </b>
                            {c.watch}
                          </div>
                          <Decide id={r.id} />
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
      <div className="xs muted" style={{ marginTop: 8 }}>
        Weekly: items per week, {b.weeks[0].label.split(" to ")[0]} to{" "}
        {b.weeks.at(-1)?.label.split(" to ")[1]}. The first week is part of a
        week.
      </div>
    </div>
  );
}
