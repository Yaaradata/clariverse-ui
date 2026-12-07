"use client";

import { MEASURED } from "@/lib/natwest-v4/copy";
import type { Quote } from "@/lib/natwest-v4/types";
import { PictureView } from "./Pictures";
import { useV3 } from "./state";
import { LayerChip, QuoteCard } from "./ui";

/** P3 drawers: "Why LisN flagged this" (per pattern) and "How this is measured" (global). */
export function Drawers() {
  const { drawer, setDrawer, b, pattern } = useV3();
  if (!drawer) return null;
  const close = () => setDrawer(null);
  let title = "How this is measured";
  let body: React.ReactNode = null;
  if (drawer.kind === "why") {
    const p = pattern(drawer.patternId);
    const ex = b.explain[drawer.patternId];
    const action = b.actions.find((a) => a.patternId === drawer.patternId);
    const steps = b.stories[drawer.patternId]?.steps ?? [];
    const sayStep = steps.find((x) => x.key === "say");
    // The quotes not already on the page or in "Sample items" above.
    const shown = new Set(
      (b.explain[drawer.patternId]?.samples ?? []).map((q) => q.text),
    );
    const moreQuotes = ((sayStep?.picture.quotes ?? []) as Quote[])
      .slice(2)
      .filter((q) => !shown.has(q.text));
    const trail = steps.find((x) => x.key === "changed")?.picture.trail;
    const ladderCap = steps.find((x) => x.key === "earlier")?.caption;
    title = "Why LiSN flagged this";
    body = ex ? (
      <>
        <div className="chips">
          <LayerChip layer={p.layer} />
        </div>
        <h3>{p.title}</h3>
        <section>
          <div className="ia-t">The rule</div>
          <p style={{ margin: "4px 0 0" }}>{ex.rule}</p>
        </section>
        <section>
          <div className="ia-t">Seen in</div>
          <p style={{ margin: "4px 0 0" }}>
            {ex.seenIn
              .map((s) => `${s.channel} ${s.count.toLocaleString("en-GB")}`)
              .join(" · ")}
          </p>
          {drawer.patternId === "p01" && b.copy.oneStarMentionLine ? (
            <p style={{ margin: "4px 0 0" }}>{b.copy.oneStarMentionLine}</p>
          ) : null}
        </section>
        <section>
          <div className="ia-t">Compared with</div>
          <p style={{ margin: "4px 0 0" }}>{ex.compared}</p>
        </section>
        {action?.ruleFired ? (
          <section>
            <div className="ia-t">Why this recommendation</div>
            <p style={{ margin: "4px 0 0" }}>
              {action.ruleFired} ({action.templateId}).
            </p>
          </section>
        ) : null}
        <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="ia-t">Sample items</div>
          {ex.samples.map((q) => (
            <QuoteCard key={q.text} q={q} />
          ))}
        </section>
        {ex.versions ? (
          <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="chips" style={{ justifyContent: "space-between" }}>
              <div className="ia-t">{ex.versions.title}</div>
              <LayerChip layer="public" />
            </div>
            <PictureView p={ex.versions} />
            <div className="xs muted">{ex.versions.note}</div>
          </section>
        ) : null}
        {moreQuotes.length ? (
          <section
            style={{ display: "flex", flexDirection: "column", gap: 10 }}
          >
            <div className="ia-t">More in their words</div>
            {moreQuotes.map((q) => (
              <QuoteCard key={q.text} q={q} />
            ))}
          </section>
        ) : null}
        {trail ? (
          <section>
            <div className="ia-t">Full trail</div>
            <PictureView p={{ kind: "trail", trail }} />
          </section>
        ) : null}
        {ladderCap ? (
          <section>
            <div className="ia-t">How much earlier</div>
            <p className="small" style={{ margin: "4px 0 0" }}>
              {ladderCap}
            </p>
          </section>
        ) : null}
        <section>
          <div className="ia-t">What LiSN did not use</div>
          <p style={{ margin: "4px 0 0" }}>{MEASURED.notUsed}</p>
        </section>
        <p className="small muted" style={{ margin: 0 }}>
          {MEASURED.check}
        </p>
      </>
    ) : (
      <p>This pattern expands in place on the brief.</p>
    );
  } else {
    body = (
      <>
        <p className="small" style={{ margin: 0 }}>
          {b.copy.periodNote}
        </p>
        <p className="small" style={{ margin: 0 }}>
          {b.copy.collectedNote}
        </p>
        <table className="t">
          <thead>
            <tr>
              <th>Promise (example)</th>
              <th>What it means</th>
              <th>Consumer Duty outcome</th>
            </tr>
          </thead>
          <tbody>
            {b.bank.promises.map((x) => (
              <tr key={x.id}>
                <td>{x.label}</td>
                <td className="small">{x.plain}</td>
                <td className="small">{x.dutyOutcome}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {MEASURED.lines.map(([k, v]) => (
          <div key={k}>
            <div style={{ fontWeight: 600 }}>{k}</div>
            <div className="small muted">
              {v.replaceAll(
                "{threshold}",
                String(b.scenario.buildingThreshold),
              )}
            </div>
          </div>
        ))}
        <table className="t">
          <thead>
            <tr>
              <th>Phase 1: the 12-week test</th>
              <th>Phase 2</th>
            </tr>
          </thead>
          <tbody>
            {MEASURED.phase.map(([a, c]) => (
              <tr key={a}>
                <td>{a}</td>
                <td>{c}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ margin: 0, fontWeight: 600 }}>{MEASURED.closing}</p>
      </>
    );
  }
  return (
    <>
      <button
        type="button"
        className="drawer-bg"
        aria-label="Close"
        onClick={close}
      />
      <aside className="drawer" aria-label={title}>
        <div className="drawer-h">
          <h2>{title}</h2>
          <button
            type="button"
            className="iconbtn"
            onClick={close}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="drawer-b">{body}</div>
      </aside>
    </>
  );
}
