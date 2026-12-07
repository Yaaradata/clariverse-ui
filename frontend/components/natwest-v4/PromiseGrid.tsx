"use client";

import Link from "next/link";
import { Fragment, useState } from "react";

import { PROMISE_EVIDENCE } from "@/lib/natwest-v4/copy";
import type { GridRow } from "@/lib/natwest-v4/types";

import { useV3 } from "./state";

/** Mark only: no numbers, scores, totals or colour scale (spec P1-D). */
export function Mark({ state }: { state: string }) {
  if (state === "settling" || state === "fixed")
    return <span className={`mk mk-${state}`}>✓</span>;
  return <span className={`mk mk-${state}`} />;
}

/**
 * The promise grid, by brand (P1-D) or by product line (PB-A). Computed in the pipeline from the patterns; never typed.
 * Clicking a cell lists its patterns and the service standards behind the promise. Clicking a promise filters the list.
 */
export function PromiseGrid({
  rows,
  columns,
  onPromise,
  activePromise,
  onlyRow,
}: {
  rows: GridRow[];
  columns: { id: string; label: string }[];
  onPromise?: (id: string | null) => void;
  activePromise?: string | null;
  onlyRow?: string;
}) {
  const { b, pattern } = useV3();
  const [open, setOpen] = useState<string | null>(null);
  const shown = onlyRow ? rows.filter((r) => r.promiseId === onlyRow) : rows;
  return (
    <div className="pgwrap">
      <table className="pg">
        <thead>
          <tr>
            <th scope="col">Promise</th>
            {columns.map((c) => (
              <th key={c.id} scope="col">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((r) => {
            const openCell = r.cells.find(
              (c) => open === `${r.promiseId}:${c.col}`,
            );
            return (
              <Fragment key={r.promiseId}>
                <tr>
                  <td>
                    {onPromise ? (
                      <button
                        type="button"
                        className="linkbtn"
                        style={{
                          textDecoration:
                            activePromise === r.promiseId
                              ? "underline"
                              : "none",
                          fontWeight: 600,
                        }}
                        onClick={() =>
                          onPromise(
                            activePromise === r.promiseId ? null : r.promiseId,
                          )
                        }
                      >
                        {r.label}
                      </button>
                    ) : (
                      <span style={{ fontWeight: 600 }}>{r.label}</span>
                    )}
                    <div className="plain">{r.plain}</div>
                  </td>
                  {r.cells.map((c) => {
                    const key = `${r.promiseId}:${c.col}`;
                    return (
                      <td key={c.col} className="cell">
                        <button
                          type="button"
                          aria-expanded={open === key}
                          onClick={() => setOpen(open === key ? null : key)}
                          title={`${c.label} · Consumer Duty outcome: ${r.dutyOutcome}`}
                        >
                          <Mark state={c.state} />
                          <span>{c.label}</span>
                          {c.mark ? (
                            <span className="pmark">{c.mark}</span>
                          ) : null}
                          {c.changed ? (
                            <span
                              className="cdot"
                              title="Changed since yesterday"
                            />
                          ) : null}
                        </button>
                      </td>
                    );
                  })}
                </tr>
                {openCell ? (
                  <tr>
                    <td
                      colSpan={columns.length + 1}
                      style={{ padding: "4px 0 14px" }}
                    >
                      <div className="pop">
                        <div className="small" style={{ fontWeight: 600 }}>
                          {r.label} ·{" "}
                          {columns.find((c) => c.id === openCell.col)?.label}:{" "}
                          {openCell.label}
                        </div>
                        {openCell.patternIds.length ? (
                          openCell.patternIds.map((pid) => {
                            const p = pattern(pid);
                            return (
                              <div key={pid} className="small">
                                {p.detail === "full" ? (
                                  <Link
                                    href={`/signal-brief-v4/pattern/${pid}`}
                                  >
                                    {p.title}
                                  </Link>
                                ) : (
                                  p.title
                                )}
                                <span className="muted">
                                  {" "}
                                  · {p.statusLabel}
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <div className="small muted">
                            No pattern is moving against this promise here.
                          </div>
                        )}
                        <div className="xs muted">
                          Service standards behind this promise:{" "}
                          {(PROMISE_EVIDENCE[r.promiseId] ?? []).join(" · ")}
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
      <div className="legend">
        {b.copy.gridLegendStates
          ? Object.entries(b.copy.gridLegendStates)
              .filter(([st]) =>
                rows.some((r) => r.cells.some((c) => c.state === st)),
              )
              .map(([st, t]) => <span key={st}>{t}</span>)
          : b.copy.gridLegend}
      </div>
    </div>
  );
}
