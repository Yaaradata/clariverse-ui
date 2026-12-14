"use client";

import Link from "next/link";

import { BarRow } from "@/components/natwest-v4/ui";

import { BASE } from "./Frame";
import { useBB } from "./state";
import { Panel } from "./ui";

/**
 * Change list 03, change 15: "More views we can build". Four V4 layouts relabelled for Business Banking, reached from
 * the rail only (never linked from the brief). Illustrative shares and "against usual" ratios only: no contact counts,
 * no pounds, no case references.
 */
export function MoreViews() {
  const { b } = useBB();
  const m = b.more;
  const max = (rows: { share: number }[]) =>
    Math.max(...rows.map((r) => r.share));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div className="crumb">
          <Link href={BASE}>← Back to Business Banking brief</Link>
        </div>
        <h1>More views we can build</h1>
        <div className="morebanner" role="note">
          {m.banner}
        </div>
      </div>

      <div className="grid2">
        <Panel title={m.channels.title} layers={["internal"]}>
          <div className="bars">
            {m.channels.rows.map((r) => (
              <div key={r.label} className="barline">
                <BarRow
                  label={r.label}
                  value={r.share}
                  max={max(m.channels.rows)}
                  accent={r.label === "Mettle in-app chat"}
                />
                <span className="small muted">{r.vsUsual}</span>
              </div>
            ))}
          </div>
          <div className="xs muted">{m.channels.note}</div>
        </Panel>

        <Panel title={m.repeat.title} layers={["internal"]}>
          <div className="bars">
            {m.repeat.rows.map((r, i) => (
              <BarRow
                key={r.label}
                label={r.label}
                value={r.share}
                max={max(m.repeat.rows)}
                accent={i === 0}
              />
            ))}
          </div>
          <div className="xs muted">{m.repeat.note}</div>
        </Panel>

        <Panel title={m.ages.title} layers={["internal"]}>
          <div className="bars">
            {m.ages.rows.map((r) => (
              <BarRow
                key={r.label}
                label={r.label}
                value={r.share}
                max={max(m.ages.rows)}
              />
            ))}
          </div>
          <div className="xs muted">{m.ages.note}</div>
        </Panel>

        <Panel title={m.call.title} layers={["internal"]}>
          <table className="t">
            <thead>
              <tr>
                <th>Group</th>
                <th>Share</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {m.call.rows.map((r) => (
                <tr key={r.group}>
                  <td>{r.group}</td>
                  <td className="small">{r.share}</td>
                  <td className="small">{r.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="xs muted">{m.call.note}</div>
        </Panel>
      </div>
    </div>
  );
}
