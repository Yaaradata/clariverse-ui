import Link from "next/link";
import type { CSSProperties } from "react";

import type { CcoDecisionRow } from "@/lib/natwest-pulse/cco";
import { C, ProvenanceTag } from "../primitives";
import {
  BODY_GREY,
  CARD,
  FILL,
  LABEL_CAPS,
  NUMERAL,
  OutlineChip,
  PRIMARY,
  SECONDARY,
  TEXT_BUTTON,
  TrackBar,
} from "./kit";

export type DecisionChoice = "accept" | "assign" | "later";

const CHOICE: Record<DecisionChoice, string> = {
  accept: "Accept",
  assign: "Assign",
  later: "Not now",
};

const CHIP: Record<CcoDecisionRow["chip_tone"], string> = {
  red: FILL.red,
  orange: FILL.orange,
  grey: C.textMut,
};

const BODY: CSSProperties = { fontSize: 13.5, color: C.text, lineHeight: 1.45 };

/**
 * DecisionBoard (NW-D116, replaces the runway and the separate decision rows of §4.1): a one-sentence summary, then
 * one row per decision sorted by £ at risk, each in three columns (22 / 48 / 30): when, what and why, decide. The bar
 * is this row's £ if it waits until Friday as a share of the largest row in the window, so the biggest always fills.
 */
export function DecisionBoard({
  rows,
  summary,
  later,
  friday,
  choices,
  onChoose,
}: {
  rows: CcoDecisionRow[];
  summary: string | null;
  later: { title: string; due: string }[];
  friday: string;
  choices: Record<string, DecisionChoice>;
  onChoose: (r: CcoDecisionRow, c: DecisionChoice) => void;
}) {
  const max = Math.max(1, ...rows.map((r) => r.by_friday ?? 0));
  return (
    <div data-testid="decision-board" style={{ ...CARD, padding: "14px 16px" }}>
      {summary ? (
        <p data-testid="decision-summary" style={{ ...BODY, margin: 0 }}>
          {summary}
        </p>
      ) : null}
      {rows.map((r) => (
        <Row
          key={r.id}
          r={r}
          share={(r.by_friday ?? 0) / max}
          friday={friday}
          chosen={choices[r.id]}
          onChoose={onChoose}
        />
      ))}
      {later.length ? (
        <p style={{ ...BODY_GREY, margin: "10px 0 0" }}>
          Due after {friday}: {later.length} —{" "}
          {later.map((x) => `${x.title}, due ${x.due}`).join("; ")}.
        </p>
      ) : null}
    </div>
  );
}

function Row({
  r,
  share,
  friday,
  chosen,
  onChoose,
}: {
  r: CcoDecisionRow;
  share: number;
  friday: string;
  chosen: DecisionChoice | undefined;
  onChoose: (r: CcoDecisionRow, c: DecisionChoice) => void;
}) {
  const col = (pct: number, min: number): CSSProperties => ({
    flex: `1 1 calc(${pct}% - 16px)`,
    minWidth: min,
    display: "flex",
    flexDirection: "column",
    gap: 6,
  });
  return (
    <div
      data-testid="decision-row"
      title={[
        r.title,
        `${r.chip}. Owner: ${r.owner}.${r.flagged ? ` Flagged ${r.flagged}.` : ""}`,
        r.size,
        r.by_friday_label
          ? `If this waits until ${friday}: ${r.by_friday_label} (${r.per_day_label}). That is the pattern's £ per day × the days to ${friday}, never more than its total £ impact.`
          : null,
        r.if_nothing,
        'Accept, Assign to someone else or Not now records your choice in "Decisions, and what they did". LisN routes the decision; the owner acts.',
      ]
        .filter(Boolean)
        .join("\n")}
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 20,
        borderTop: `1px solid ${C.border}`,
        marginTop: 12,
        paddingTop: 12,
      }}
    >
      {/* When */}
      <div style={col(22, 170)}>
        <span>
          {chosen ? (
            <OutlineChip
              label={`Decided · ${CHOICE[chosen]}`}
              color={C.green}
            />
          ) : (
            <OutlineChip label={r.chip} color={CHIP[r.chip_tone]} />
          )}
        </span>
        <span style={{ ...LABEL_CAPS, marginTop: 4 }}>Owner</span>
        <span style={BODY}>{r.owner}</span>
        {r.flagged ? (
          <>
            <span style={{ ...LABEL_CAPS, marginTop: 4 }}>Flagged</span>
            <span style={BODY}>{r.flagged}</span>
          </>
        ) : null}
      </div>
      <div style={col(48, 280)}>
        <strong
          title={r.title}
          style={{
            fontSize: 15,
            color: C.text,
            lineHeight: 1.35,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {r.title}
        </strong>
        <span style={BODY_GREY}>{r.size}</span>
        {r.by_friday_label ? (
          <>
            <span style={{ ...LABEL_CAPS, marginTop: 4 }}>
              If this waits until Friday
            </span>
            <div
              title={`${r.by_friday_label} if this waits until ${friday} (${r.per_day_label})`}
              style={{ display: "flex", alignItems: "center", gap: 10 }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <TrackBar share={share} color={FILL.red} height={10} />
              </div>
              <span style={{ ...NUMERAL, fontSize: 15, whiteSpace: "nowrap" }}>
                {r.by_friday_label}
              </span>
              <span
                style={{
                  fontSize: 12,
                  color: C.textMut,
                  whiteSpace: "nowrap",
                }}
              >
                ({r.per_day_label})
              </span>
            </div>
          </>
        ) : null}
        {r.if_nothing ? <span style={BODY}>{r.if_nothing}</span> : null}
      </div>
      <div style={col(30, 230)}>
        <span style={{ alignSelf: "flex-end" }}>
          {r.evidence === "public" ? (
            <ProvenanceTag kind="public" label="Public · real, to 13 Nov" />
          ) : (
            <ProvenanceTag kind="internal" short />
          )}
        </span>
        {r.question ? (
          <div
            style={{
              ...BODY,
              borderLeft: `3px solid ${C.borderLight}`,
              paddingLeft: 10,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
            title={r.question}
          >
            {r.question}
          </div>
        ) : null}
        {chosen ? null : (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              style={PRIMARY}
              onClick={() => onChoose(r, "accept")}
            >
              Accept
            </button>
            <button
              type="button"
              style={SECONDARY}
              onClick={() => onChoose(r, "assign")}
            >
              Assign to someone else
            </button>
            <button
              type="button"
              style={TEXT_BUTTON}
              onClick={() => onChoose(r, "later")}
            >
              Not now
            </button>
          </div>
        )}
        {r.href ? (
          <Link
            href={r.href}
            style={{ fontSize: 13, color: C.brandInk, textDecoration: "none" }}
          >
            See the pattern ›
          </Link>
        ) : null}
      </div>
    </div>
  );
}
