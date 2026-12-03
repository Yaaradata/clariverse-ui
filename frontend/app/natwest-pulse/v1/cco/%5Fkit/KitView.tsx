"use client";

import type { CSSProperties, ReactNode } from "react";

import { BeforeAfterPair } from "@/components/natwest-pulse/cco/BeforeAfterPair";
import { CostWaterfall } from "@/components/natwest-pulse/cco/CostWaterfall";
import { DecisionBoard } from "@/components/natwest-pulse/cco/DecisionBoard";
import { ExposureFunnel } from "@/components/natwest-pulse/cco/ExposureFunnel";
import { GapDumbbell } from "@/components/natwest-pulse/cco/GapDumbbell";
import { LeagueLadder } from "@/components/natwest-pulse/cco/LeagueLadder";
import { LeakageSlope } from "@/components/natwest-pulse/cco/LeakageSlope";
import { OutcomeHeatmap } from "@/components/natwest-pulse/cco/OutcomeHeatmap";
import type { CcoFile } from "@/lib/natwest-pulse/cco";
import { DARK, LIGHT } from "@/lib/natwest-pulse/theme";

/**
 * NW-D103 (brief v2 §6, commit 2): client side of the kit page. The eight CCO instruments with props from the payload's Last 7 days, in dark and
 * light side by side. Development only, not linked: production answers 404.
 */
const vars = (t: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(t).map(([k, v]) => [`--v2-${k}`, v]),
  ) as CSSProperties;

function Panel({
  theme,
  children,
}: {
  theme: Record<string, string>;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        ...vars(theme),
        background: "var(--v2-bg)",
        color: "var(--v2-text)",
        padding: 16,
        borderRadius: 12,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        minWidth: 0,
      }}
    >
      {children}
    </div>
  );
}

function Item({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section
      style={{
        background: "var(--v2-card)",
        border: "1px solid var(--v2-border)",
        borderRadius: 10,
        padding: 14,
      }}
    >
      <h2
        style={{
          fontSize: 14,
          margin: "0 0 10px",
          color: "var(--v2-text-mut)",
        }}
      >
        {name}
      </h2>
      {children}
    </section>
  );
}

export function KitView({ cco }: { cco: CcoFile }) {
  const p = cco.periods["7d"];
  const log = cco.log.rows.find((r) => r.after !== null) ?? cco.log.rows[0];
  const kit = (
    <>
      <Item name="DecisionBoard">
        <DecisionBoard
          rows={p.decisions.rows}
          summary={p.decisions.summary}
          later={p.decisions.later}
          friday={p.decisions.friday}
          choices={{}}
          onChoose={() => {}}
        />
      </Item>
      <Item name="OutcomeHeatmap">
        <OutcomeHeatmap groups={p.heatmap.groups} rows={p.heatmap.rows} />
      </Item>
      <Item name="LeagueLadder">
        <LeagueLadder t={cco.ladders.tiles[1]} />
      </Item>
      <Item name="GapDumbbell">
        <GapDumbbell rows={p.gap.rows} />
      </Item>
      <Item name="ExposureFunnel">
        <ExposureFunnel
          steps={p.exposure.steps}
          totalLabel={p.exposure.total_label}
          since={p.exposure.since}
        />
      </Item>
      <Item name="LeakageSlope">
        <LeakageSlope rows={p.leak.rows} steepest={p.leak.steepest} />
      </Item>
      <Item name="CostWaterfall">
        <CostWaterfall f={p.failure} />
      </Item>
      <Item name="BeforeAfterPair">
        <BeforeAfterPair
          before={log.before}
          after={log.after}
          improved={log.improved}
          beforeDates={log.before_dates}
          afterDates={log.after_dates}
        />
      </Item>
    </>
  );
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 640px), 1fr))",
        gap: 16,
        padding: 16,
      }}
    >
      <Panel theme={DARK}>{kit}</Panel>
      <Panel theme={LIGHT}>{kit}</Panel>
    </div>
  );
}
