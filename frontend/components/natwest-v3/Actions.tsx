"use client";

import Link from "next/link";

import { COPY, STATE_LABEL } from "@/lib/natwest-v3/copy";

import { useV3 } from "./state";
import { fmtDay, LayerChip } from "./ui";

/** Every recommended action with pattern, owner role, state and date (promoted from the v1 action queue). */
export function Actions() {
  const { b, pattern, actionState, decide } = useV3();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div className="crumb">
          <Link href="/signal-brief">{COPY.brief.title}</Link> ›{" "}
          {COPY.frame.actions}
        </div>
        <h1>{COPY.frame.actions}</h1>
        <p className="sub">
          Every recommended action, its owner and where it stands.
        </p>
      </div>
      <section className="panel" style={{ padding: 0 }}>
        <div className="panel-h" style={{ padding: "16px 18px 0" }}>
          <h3>What has LisN recommended, and who has it?</h3>
          <LayerChip layer="internal" />
        </div>
        <table className="t">
          <thead>
            <tr>
              <th>Pattern</th>
              <th>Recommended action</th>
              <th>Owner role</th>
              <th>State</th>
              <th>Date</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {b.actions.map((a) => {
              const st = actionState(a);
              const p = a.patternId ? pattern(a.patternId) : null;
              return (
                <tr key={a.id}>
                  <td>
                    {p ? (
                      p.detail === "full" ? (
                        <Link href={`/signal-brief/pattern/${p.id}`}>
                          {p.title}
                        </Link>
                      ) : (
                        p.title
                      )
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>{a.text}</td>
                  <td className="small">
                    {a.ownerRole ?? "—"}
                    {a.decisionWith ? (
                      <div className="xs muted">
                        Decision with {a.decisionWith}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <span
                      className={`chip${st.state === "recommended" ? " accent" : ""}`}
                    >
                      {STATE_LABEL[st.state]}
                    </span>
                  </td>
                  <td className="small">{st.date ? fmtDay(st.date) : "—"}</td>
                  <td>
                    {st.state === "recommended" ? (
                      <div className="chips">
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => decide(a.id, "accepted")}
                        >
                          {COPY.insight.buttons[0]}
                        </button>
                        <button
                          type="button"
                          className="btn small ghost"
                          onClick={() => decide(a.id, "reassigned")}
                        >
                          {COPY.insight.buttons[1]}
                        </button>
                        <button
                          type="button"
                          className="btn small ghost"
                          onClick={() => decide(a.id, "not_taken")}
                        >
                          {COPY.insight.buttons[2]}
                        </button>
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="ia-cap" style={{ padding: "0 18px 16px" }}>
          {b.acceptCaption}
        </div>
      </section>
    </div>
  );
}

/** "More views": the kept screens that are not on the demo click path (docs/routes.md). */
export function MoreViews() {
  const items: [string, string, string][] = [
    [
      "Actions",
      "/signal-brief/actions",
      "Every recommended action with owner and state.",
    ],
    ["Cards", "/signal-brief/product/cards", "The cards owner's view."],
    [
      "Every pattern page",
      "/signal-brief/pattern/p01",
      "App update, maturity letter, going quiet, card reissue.",
    ],
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div>
        <div className="crumb">
          <Link href="/signal-brief">{COPY.brief.title}</Link> ›{" "}
          <Link href="/signal-brief/business/retail">{COPY.retail.title}</Link>{" "}
          › {COPY.retail.more}
        </div>
        <h1>{COPY.retail.more}</h1>
        <p className="sub">
          Views kept from the earlier build, off the main path.
        </p>
      </div>
      <div className="grid3">
        {items.map(([t, h, s]) => (
          <Link key={h} href={h} className="btile">
            <h3>{t}</h3>
            <span className="small muted">{s}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
