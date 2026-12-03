"use client";

/**
 * Chief Customer Officer, brief v2 (NW-D103 onward). Same skin as the Head of Customer Experience page (Tile sections,
 * card surface, label caps, mono numerals, chips, buttons, Table, the Shell's header, toggle, Ask bar, rail and footer),
 * different instruments: the eight components in ./cco and nothing else from the Head of CX page's charts or cards.
 * Order: decide, outcomes, where we stand, the vulnerable gap, exposure, unlogged complaints, failure demand, decisions
 * and what they did, the board. Figures come from cco.json for the selected period; choices are recorded for the
 * session only.
 */

import Link from "next/link";
import { type CSSProperties, type ReactNode, useState } from "react";

import type {
  CcoDecisionRow,
  CcoFile,
  CcoPeriod,
  CcoRanked,
} from "@/lib/natwest-pulse/cco";
import type { Bundle } from "@/lib/natwest-pulse/types";
import { BeforeAfterPair } from "./cco/BeforeAfterPair";
import { CostWaterfall } from "./cco/CostWaterfall";
import { DecisionRunway } from "./cco/DecisionRunway";
import { ExposureFunnel } from "./cco/ExposureFunnel";
import { GapDumbbell } from "./cco/GapDumbbell";
import {
  BODY_GREY,
  CARD,
  FILL,
  fmtN,
  InfoTip,
  LABEL_CAPS,
  NUMERAL,
  OutlineChip,
  PRIMARY,
  SECONDARY,
  TEXT_BUTTON,
  TrackBar,
} from "./cco/kit";
import { LeagueLadder } from "./cco/LeagueLadder";
import { LeakageSlope } from "./cco/LeakageSlope";
import { OutcomeHeatmap } from "./cco/OutcomeHeatmap";
import { usePeriod } from "./Pulse";
import { C, cols, MONO, ProvenanceTag, Table, Tile } from "./primitives";

type Choice = "accept" | "assign" | "later";
const CHOICE_LABEL: Record<Choice, string> = {
  accept: "Accepted",
  assign: "Assigned to someone else",
  later: "Not now",
};
type SessionRow = { decision: string };

const ROW_SPLIT: CSSProperties = { display: "flex", flexWrap: "wrap", gap: 16 };

function Evidence({ kind }: { kind: "public" | "internal" }) {
  return kind === "public" ? (
    <ProvenanceTag kind="public" label="Public · real, to 13 Nov" />
  ) : (
    <ProvenanceTag kind="internal" short />
  );
}

function Figure({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}
    >
      <span style={LABEL_CAPS}>{label}</span>
      <span style={{ ...NUMERAL, fontSize: 26 }}>{value}</span>
      {sub ? <span style={BODY_GREY}>{sub}</span> : null}
    </div>
  );
}

/* ---------------------------------------------------------------- 4.1 */

function Decide({
  cp,
  choices,
  onChoose,
}: {
  cp: CcoPeriod;
  choices: Record<string, Choice>;
  onChoose: (r: CcoDecisionRow, c: Choice) => void;
}) {
  const d = cp.decisions;
  return (
    <Tile
      id="decide"
      prov="internal"
      tone="violet"
      title="What I must decide this week"
      sub="Three decisions LisN has routed to you, and what each day of waiting costs."
    >
      <div style={CARD}>
        <DecisionRunway
          days={d.days}
          items={d.rows.map((r) => ({ ...r, done: Boolean(choices[r.id]) }))}
          later={d.later}
          laterFrom={d.later_from}
        />
      </div>
      {d.rows.map((r) => {
        const chosen = choices[r.id];
        return (
          <div
            key={r.id}
            data-testid="decision-row"
            style={{ ...CARD, ...ROW_SPLIT }}
          >
            <div
              style={{
                flex: "3 1 340px",
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                <span
                  style={{
                    ...NUMERAL,
                    fontSize: 18,
                    color: chosen ? C.green : C.text,
                  }}
                >
                  {r.n}.
                </span>
                <strong
                  style={{ fontSize: 15, color: C.text, lineHeight: 1.35 }}
                >
                  {r.title}
                </strong>
              </div>
              <span style={BODY_GREY}>{r.size}</span>
              {r.question ? (
                <div
                  style={{
                    borderLeft: `3px solid ${C.borderLight}`,
                    paddingLeft: 10,
                    fontSize: 13.5,
                    color: C.text,
                    lineHeight: 1.45,
                  }}
                >
                  {r.question}
                </div>
              ) : null}
              <span style={{ fontSize: 12.5, color: C.textMut }}>
                Owner: {r.owner}
                {r.due ? ` · due ${r.due}` : ""}
                {r.flagged ? ` · ${r.flagged}` : ""}
              </span>
            </div>
            <div
              style={{
                flex: "2 1 240px",
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                alignItems: "flex-end",
              }}
            >
              <Evidence kind={r.evidence} />
              {chosen ? (
                <OutlineChip label={CHOICE_LABEL[chosen]} color={C.green} />
              ) : (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    justifyContent: "flex-end",
                  }}
                >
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
                  style={{
                    fontSize: 13,
                    color: C.brandInk,
                    textDecoration: "none",
                  }}
                >
                  See the pattern ›
                </Link>
              ) : null}
            </div>
          </div>
        );
      })}
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.2 */

function Outcomes({ cp }: { cp: CcoPeriod }) {
  const h = cp.heatmap;
  return (
    <Tile
      id="outcomes"
      prov="internal"
      tone="violet"
      title="Customer outcomes — Consumer Duty"
      sub="The four outcomes and the cross-cutting rule, by customer group. One number per cell says why."
    >
      <div style={CARD}>
        <OutcomeHeatmap groups={h.groups} rows={h.rows} />
      </div>
      <div style={cols(3, 220, 12)}>
        <div style={CARD}>
          <Figure
            label="Outcomes under strain"
            value={`${h.kpi.strain} of 5`}
            sub={h.kpi.strain_labels.join(", ")}
          />
        </div>
        <div style={CARD}>
          <Figure
            label="Groups worse than all customers"
            value={h.kpi.worse}
            sub={h.kpi.worse_line}
          />
        </div>
        <div style={CARD}>
          <Figure
            label="Evidence coverage"
            value={`${h.kpi.covered} of 5 outcomes`}
            sub="have both public and internal evidence this window"
          />
        </div>
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.3 */

function Peers({ cco }: { cco: CcoFile }) {
  return (
    <Tile
      id="peers"
      prov="internal"
      tone="cyan"
      title="Where we stand"
      sub="Published figures. NatWest against Lloyds, Barclays, HSBC UK, Monzo and Starling."
      right={<ProvenanceTag kind="public" label="Public · real, to 13 Nov" />}
    >
      <div style={cols(4, 230, 12)}>
        {cco.ladders.tiles.map((t) => (
          <LeagueLadder key={t.id} t={t} />
        ))}
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.4 */

function Gap({ cp }: { cp: CcoPeriod }) {
  const g = cp.gap;
  return (
    <Tile
      id="gap"
      prov="internal"
      tone="violet"
      title="The vulnerable-customer gap"
      sub="Where customers in vulnerable circumstances get a worse outcome than everyone else."
    >
      <div style={ROW_SPLIT}>
        <div style={{ ...CARD, flex: "62 1 380px" }}>
          <GapDumbbell rows={g.rows} />
        </div>
        <div
          style={{
            ...CARD,
            background: C.inner,
            flex: "38 1 260px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <Figure
            label="Widest gap"
            value={g.widest?.gap ?? "—"}
            sub={g.widest?.label ?? "No measure worse this window"}
          />
          <Figure
            label="Vulnerable customers with an open issue"
            value={fmtN(g.open_issue.open)}
            sub={`Owners alerted ${fmtN(g.open_issue.alerted)} of ${fmtN(g.open_issue.of)}`}
          />
          <Figure
            label="Cues heard, not on the register"
            value={fmtN(g.cues.n)}
            sub={
              <>
                Customers whose contacts carry vulnerability language and who
                are not on the bank's list ·{" "}
                {g.cues.drivers
                  .map((d) => `${d.label} ${fmtN(d.n)}`)
                  .join(" · ")}
                <br />
                Owner: {g.cues.owner}
              </>
            }
          />
        </div>
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.5 */

function Exposure({ cp, cco }: { cp: CcoPeriod; cco: CcoFile }) {
  const e = cp.exposure;
  const max = Math.max(1, ...e.causes.map((c) => c.count));
  return (
    <Tile
      id="exposure"
      prov="internal"
      tone="red"
      title="Ombudsman exposure"
      sub="Every complaint on one register, from open to referred, and what each step is worth."
    >
      <div style={CARD}>
        <ExposureFunnel
          steps={e.steps}
          totalLabel={e.total_label}
          since={e.since}
        />
      </div>
      <div style={cols(2, 300, 12)}>
        <div style={CARD}>
          <Figure
            label="Reach the 8-week deadline in the next 5 working days"
            value={fmtN(cco.deadline.count)}
            sub={`to ${cco.deadline.until} · by product: ${cco.deadline.by_product
              .slice(0, 3)
              .map((x) => `${x.label} ${fmtN(x.count)}`)
              .join(" · ")}`}
          />
        </div>
        <div
          style={{ ...CARD, display: "flex", flexDirection: "column", gap: 8 }}
        >
          <span style={LABEL_CAPS}>
            Root causes behind the referred
            <InfoTip text="Theme of each complaint on the referred step at the freeze, largest first." />
          </span>
          {e.causes.map((c) => (
            <div
              key={c.label}
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1.4fr) minmax(0, 1fr) 48px",
                gap: 10,
                alignItems: "center",
              }}
            >
              <span style={{ fontSize: 13, color: C.textSec }}>{c.label}</span>
              <TrackBar share={c.count / max} color={FILL.red} />
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 13.5,
                  fontWeight: 700,
                  textAlign: "right",
                }}
              >
                {fmtN(c.count)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.6 */

function Unlogged({
  cp,
  marks,
  onMark,
}: {
  cp: CcoPeriod;
  marks: Record<string, "logged" | "aside">;
  onMark: (r: CcoRanked, x: "logged" | "aside") => void;
}) {
  const l = cp.leak;
  return (
    <Tile
      id="unlogged"
      prov="internal"
      tone="red"
      title="Complaints we have not logged"
      sub="Contacts that express dissatisfaction but are not on the register. The FCA counts any expression of dissatisfaction as a complaint."
    >
      <div style={ROW_SPLIT}>
        <div
          style={{
            ...CARD,
            flex: "45 1 320px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <LeakageSlope rows={l.rows} steepest={l.steepest} />
          <span style={BODY_GREY}>
            Leak this window:{" "}
            <strong style={{ fontFamily: MONO, color: C.text }}>
              {fmtN(l.leak)}
            </strong>{" "}
            contacts ·{" "}
            <strong style={{ fontFamily: MONO, color: C.text }}>
              {l.share ?? "—"}%
            </strong>{" "}
            of expressed dissatisfaction is not on the register
          </span>
        </div>
        <div
          style={{
            flex: "55 1 360px",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {l.ranked.map((r, i) => {
            const m = marks[r.id];
            return (
              <div
                key={r.id}
                data-testid="unlogged-row"
                style={{ ...CARD, display: "flex", gap: 10, flexWrap: "wrap" }}
              >
                <span style={{ ...NUMERAL, fontSize: 16 }}>{i + 1}</span>
                <div
                  style={{
                    flex: "1 1 220px",
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                  }}
                >
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 12.5,
                      color: C.textMut,
                    }}
                  >
                    {r.ref} · {r.customer}
                  </span>
                  <span style={{ fontSize: 13.5 }}>
                    <strong style={{ color: C.text }}>{r.product}</strong>{" "}
                    <span style={{ color: C.textMut }}>{r.category}</span>
                  </span>
                  <span style={BODY_GREY}>{r.text}</span>
                  <span style={{ fontSize: 12.5, color: C.textMut }}>
                    Owner: {r.owner}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    alignItems: "flex-start",
                    marginLeft: "auto",
                  }}
                >
                  {m ? (
                    <OutlineChip
                      label={m === "logged" ? "Logged" : "Set aside"}
                      color={m === "logged" ? C.green : C.textMut}
                    />
                  ) : (
                    <>
                      <button
                        type="button"
                        style={SECONDARY}
                        onClick={() => onMark(r, "logged")}
                      >
                        Log as complaint
                      </button>
                      <button
                        type="button"
                        style={SECONDARY}
                        onClick={() => onMark(r, "aside")}
                      >
                        Not a complaint
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          <span style={{ fontSize: 12.5, color: C.textMut }}>
            Ranked by the save-list signals. A ranking, not a probability.
          </span>
        </div>
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.7 */

function FailureDemand({ cp }: { cp: CcoPeriod }) {
  const f = cp.failure;
  const n = (v: number) => <span style={{ fontFamily: MONO }}>{fmtN(v)}</span>;
  const total = (key: string, v: string) => (
    <strong key={key} style={{ color: C.text, fontFamily: MONO }}>
      {v}
    </strong>
  );
  return (
    <Tile
      id="failure-demand"
      prov="internal"
      tone="cyan"
      title="What failure demand is costing"
      sub="Contacts we should not have needed to take, priced by channel."
    >
      <div style={CARD}>
        <CostWaterfall f={f} />
      </div>
      <Table
        head={[
          "Reason",
          ...f.channels.map((c) => (
            <span
              key={c.id}
              style={{ display: "inline-flex", flexDirection: "column" }}
            >
              {c.label}
              <span style={{ fontSize: 12, color: C.textMut, fontWeight: 400 }}>
                £{c.cost.toFixed(2)}
              </span>
            </span>
          )),
          "Contacts",
          "£",
        ]}
        align={[
          "left",
          ...f.channels.map(() => "right" as const),
          "right",
          "right",
        ]}
        rows={[
          ...f.rows.map((r) => [
            r.label,
            ...f.channels.map((c) => (
              <span key={c.id}>{n(r.by_channel[c.id] ?? 0)}</span>
            )),
            n(r.contacts),
            <span key="c" style={{ fontFamily: MONO }}>
              £{fmtN(r.cost)}
            </span>,
          ]),
          [
            <strong key="t" style={{ color: C.text }}>
              Total
            </strong>,
            ...f.channels.map((c) =>
              total(c.id, fmtN(f.total.by_channel[c.id] ?? 0)),
            ),
            total("n", fmtN(f.total.contacts)),
            total("c", `£${fmtN(f.total.cost)}`),
          ],
        ]}
      />
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.8 */

const STATUS_CHIP: Record<string, { label: string; color: string }> = {
  closed: { label: "Closed", color: C.green },
  open: { label: "Open", color: C.amber },
  watching: { label: "Watching", color: C.textMut },
};

function DecisionLog({
  cco,
  session,
}: {
  cco: CcoFile;
  session: SessionRow[];
}) {
  const today = [...session].reverse().map((s) => [
    <span key="d" style={{ fontFamily: MONO }}>
      13 Nov
    </span>,
    "Chief Customer Officer",
    s.decision,
    "—",
    <span key="b" style={{ color: C.textMut }}>
      — (recorded today)
    </span>,
    <OutlineChip key="s" label="Open" color={C.amber} />,
  ]);
  const past = cco.log.rows.map((r) => [
    <span key="d" style={{ fontFamily: MONO, whiteSpace: "nowrap" }}>
      {r.date}
    </span>,
    r.who,
    r.decision,
    <span key="m" style={{ color: C.textSec }}>
      {r.metric}
    </span>,
    <BeforeAfterPair
      key="b"
      before={r.before}
      after={r.after}
      improved={r.improved}
      beforeDates={r.before_dates}
      afterDates={r.after_dates}
      pending="too recent to compare"
    />,
    <OutlineChip
      key="s"
      label={STATUS_CHIP[r.status].label}
      color={STATUS_CHIP[r.status].color}
    />,
  ]);
  return (
    <Tile
      id="log"
      prov="internal"
      tone="green"
      title="Decisions, and what they did"
      sub="Every decision LisN recorded, and the metric it was meant to move, before and after."
    >
      <Table
        head={[
          "Date",
          "Who decided",
          "Decision",
          "Metric",
          "Before → after",
          "Status",
        ]}
        rows={[...today, ...past]}
      />
      <span style={{ fontSize: 12.5, color: C.textMut }}>{cco.log.track}</span>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4.9 */

const BOARD_TONE = { red: C.red, amber: C.amber, green: C.green } as const;

/** Figures inline in the numeral style. */
function numerals(text: string): ReactNode[] {
  return text.split(/(£?\d[\d,.]*(?:%|m)?)/g).map((part, i) =>
    /^£?\d/.test(part) ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: positional split of a fixed sentence
      <span key={i} style={{ fontFamily: MONO, fontWeight: 700 }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function Board({ cp }: { cp: CcoPeriod }) {
  return (
    <Tile
      id="board"
      prov="internal"
      tone="violet"
      title="What I would tell the board today"
      sub="Three sentences, each with its number and its owner."
    >
      <div style={{ ...cols(3, 260, 12), alignItems: "stretch" }}>
        {cp.board.cards.map((c) => (
          <div
            key={c.heading}
            style={{
              ...CARD,
              borderTop: `3px solid ${BOARD_TONE[c.tone]}`,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <span
              style={{
                ...LABEL_CAPS,
                color: BOARD_TONE[c.tone],
                fontWeight: 700,
              }}
            >
              {c.heading}
            </span>
            <p
              style={{
                margin: 0,
                fontSize: 14,
                color: C.text,
                lineHeight: 1.5,
              }}
            >
              {numerals(c.text)}
            </p>
            <span
              style={{ fontSize: 12.5, color: C.textMut, marginTop: "auto" }}
            >
              Owner: {c.owner} · Outcome: {c.outcome}
            </span>
          </div>
        ))}
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- page */

export function CcoView({ b, cco }: { b: Bundle; cco: CcoFile }) {
  const p = usePeriod(b.periods);
  const cp = cco.periods[p.id];
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [marks, setMarks] = useState<Record<string, "logged" | "aside">>({});
  const [session, setSession] = useState<SessionRow[]>([]);
  const record = (decision: string) => setSession((s) => [...s, { decision }]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Decide
        cp={cp}
        choices={choices}
        onChoose={(r, x) => {
          setChoices((m) => ({ ...m, [r.id]: x }));
          record(`${CHOICE_LABEL[x]}: ${r.title}`);
        }}
      />
      <Outcomes cp={cp} />
      <Peers cco={cco} />
      <Gap cp={cp} />
      <Exposure cp={cp} cco={cco} />
      <Unlogged
        cp={cp}
        marks={marks}
        onMark={(r, x) => {
          setMarks((m) => ({ ...m, [r.id]: x }));
          record(
            x === "logged"
              ? `Logged as a complaint: ${r.ref}`
              : `Not a complaint: ${r.ref}, set aside`,
          );
        }}
      />
      <FailureDemand cp={cp} />
      <DecisionLog cco={cco} session={session} />
      <Board cp={cp} />
    </div>
  );
}
