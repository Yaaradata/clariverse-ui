"use client";

/**
 * B11 · HDFC demo V4 (Vidya's 13 Oct review): additions to the validated screens, never a redesign of them.
 *   1 the interaction hierarchy with a "how to read this" strip; every derived figure names its denominator
 *   2 open too long, by segment and timeline, with its list
 *   3 the priority-customer slice for a business
 *   4 the action layer (assign · notify · export · status trail) and today's 15 to close
 *   5 social response oversight; 6 the top 15 complaints with evidence
 * Figures come from periods.json (scripts/hdfc_v3/v4_blocks.py). Actions stay in this browser (phase 1).
 */

import { ChevronDown, ChevronRight, Download, Info, Mail } from "lucide-react";
import { type ReactNode, useState } from "react";
import { DEFS } from "@/lib/hdfc-v5/defs";
import { fmt, fmtPct } from "@/lib/hdfc-v5/format";
import {
  type ActionStatus,
  type CloseRow,
  downloadCsv,
  type Hierarchy,
  type OpenTooLong,
  parseTeamCsv,
  type Service,
  type SliceBlock,
  type Social,
  STATUSES,
  type TopComplaint,
  useActions,
  useTeamRoles,
} from "@/lib/hdfc-v5/v4";
import { C, cols, MONO, MutedNote, Reveal, Tile, tint } from "./primitives";

export { DEFS };

const pct = (a: number, b: number) => (b ? (100 * a) / b : null);
/** A table header that stays visible while its table scrolls. */
const STICKY_TH = {
  position: "sticky" as const,
  top: 0,
  background: C.cardAlt,
  zIndex: 1,
};
/** "of 9,280 interactions · 98%": base first, then the share (figure-first rule, 2 Dec). */
/** "6 minutes" under an hour, else "4.2 hours". */
const medianText = (h: number | null | undefined) =>
  h == null
    ? "—"
    : h < 1
      ? `${Math.round(h * 60)} minute${Math.round(h * 60) === 1 ? "" : "s"}`
      : `${h} hour${h === 1 ? "" : "s"}`;
const ofN = (a: number, b: number, what: string) =>
  `of ${fmt(b)} ${what} · ${fmtPct(pct(a, b))}`;

/* ---------------------------------------------------------------- small parts */

export function InfoTip({ text }: { text: string }) {
  return (
    <span
      role="img"
      aria-label={text}
      title={text}
      style={{
        display: "inline-flex",
        color: C.textMut,
        cursor: "help",
        verticalAlign: "middle",
      }}
    >
      <Info size={13} />
    </span>
  );
}

const box = {
  background: C.cardAlt,
  border: `1px solid ${C.border}`,
  borderRadius: 12,
  padding: "12px 14px",
  minWidth: 0,
} as const;

/** One figure with its denominator under it. */
function Fig({
  label,
  value,
  of,
  tone,
  def,
}: {
  label: string;
  value: number;
  of?: string;
  tone?: string;
  def: string;
}) {
  return (
    <div data-testid="v4-fig" style={{ minWidth: 0 }}>
      <div
        style={{
          fontSize: 12,
          color: C.textMut,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          display: "flex",
          gap: 5,
          alignItems: "center",
        }}
      >
        {label} <InfoTip text={def} />
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontSize: 26,
          fontWeight: 800,
          color: tone ?? C.text,
        }}
      >
        {fmt(value)}
      </div>
      {of ? <div style={{ fontSize: 12.5, color: C.textSec }}>{of}</div> : null}
    </div>
  );
}

const Arrow = () => (
  <span style={{ color: C.textMut, fontSize: 18, alignSelf: "center" }}>→</span>
);

/* ---------------------------------------------------------------- 1 · hierarchy */

export function InteractionHierarchy({
  h,
  title,
}: {
  h: Hierarchy;
  title: ReactNode;
}) {
  const i = h.inside;
  const pu = h.public;
  const kinds = (["complaint", "query", "request"] as const).map((k) => ({
    k,
    ...i.kinds[k],
  }));
  const cell = { padding: "6px 8px", textAlign: "right" as const };
  return (
    <Tile
      id="hierarchy"
      title={title}
      sub="One hierarchy, left to right: total interactions, then inside the bank and public."
      prov={["internal", "public"]}
      tone="violet"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(150px, 0.6fr) auto minmax(0, 2fr)",
          gap: 12,
          alignItems: "stretch",
        }}
        className="v4-hier"
      >
        <div style={box}>
          {/* 2 Dec: no "inside + public" line; the two boxes on the right carry those figures. */}
          <Fig
            label="Total customer interactions"
            value={h.total}
            def={DEFS.total}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              marginTop: 14,
            }}
          >
            {[
              ...kinds.map((x) => ({
                label: x.label,
                n: x.volume,
                tone: C.violet,
              })),
              { label: "Public", n: pu.volume, tone: C.cyan },
            ].map((x) => (
              <div key={x.label} style={{ fontSize: 12.5, color: C.textSec }}>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <span>{x.label}</span>
                  <span style={{ fontFamily: MONO }}>
                    {fmtPct(pct(x.n, h.total))}
                  </span>
                </div>
                <div
                  style={{
                    height: 6,
                    borderRadius: 3,
                    background: C.border,
                    marginTop: 3,
                  }}
                >
                  <div
                    style={{
                      height: 6,
                      borderRadius: 3,
                      background: x.tone,
                      width: `${Math.max(1, pct(x.n, h.total) ?? 0)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <Arrow />
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={box}>
            <Fig
              label="Inside the bank"
              value={i.volume}
              of={ofN(i.volume, h.total, "interactions")}
              def={DEFS.inside}
            />
            <div style={{ overflowX: "auto", marginTop: 8 }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 13,
                }}
              >
                <thead>
                  <tr style={{ color: C.textMut, fontSize: 12 }}>
                    <th style={{ ...cell, textAlign: "left" }}>Type</th>
                    <th style={cell}>
                      Received · share of {fmt(i.volume)}{" "}
                      <InfoTip text={DEFS.inside} />
                    </th>
                    <th style={cell}>
                      Resolved <InfoTip text={DEFS.resolved} />
                    </th>
                    <th style={cell}>
                      Open <InfoTip text={DEFS.open} />
                    </th>
                    <th style={cell}>
                      Open too long <InfoTip text={DEFS.otl} />
                    </th>
                    <th style={cell}>
                      Waiting on customer <InfoTip text={DEFS.waiting} />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {kinds.map((x) => (
                    <tr
                      key={x.k}
                      data-testid="v4-kind"
                      style={{ borderTop: `1px solid ${C.border}` }}
                    >
                      <td style={{ ...cell, textAlign: "left" }}>
                        <strong>{x.label}</strong> <InfoTip text={DEFS[x.k]} />
                      </td>
                      <td style={{ ...cell, whiteSpace: "nowrap" }}>
                        <span style={{ fontFamily: MONO }}>
                          {fmt(x.volume)}
                        </span>
                        <span style={{ fontSize: 12.5, color: C.textMut }}>
                          {" · "}
                          {fmtPct(pct(x.volume, i.volume))}
                        </span>
                      </td>
                      {(
                        [
                          ["resolved", C.green],
                          ["open", C.amber],
                          ["open_too_long", C.red],
                          ["waiting_on_customer", C.cyan],
                        ] as const
                      ).map(([key, tone]) => (
                        <td key={key} style={cell}>
                          <span style={{ fontFamily: MONO, color: tone }}>
                            {fmt(x[key])}
                          </span>
                          {/* One line (reviewer, 2 Dec): the base is in the row's Volume cell or, for too long, its Open cell. */}
                          <span style={{ fontSize: 12.5, color: C.textMut }}>
                            {" · "}
                            {key === "open_too_long"
                              ? fmtPct(pct(x[key], x.open))
                              : fmtPct(pct(x[key], x.volume))}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div style={box}>
            <Fig
              label="Public"
              value={pu.volume}
              of={ofN(pu.volume, h.total, "interactions")}
              def={DEFS.public}
            />
            <div style={{ ...cols(3, 150, 10), marginTop: 8 }}>
              {(["positive", "neutral", "negative"] as const).map((s) => {
                const x = pu.sentiments[s];
                const tone =
                  s === "positive"
                    ? C.green
                    : s === "negative"
                      ? C.red
                      : C.textSec;
                return (
                  <div
                    key={s}
                    data-testid="v4-sentiment"
                    style={{
                      border: `1px solid ${C.border}`,
                      borderRadius: 10,
                      padding: "8px 10px",
                    }}
                  >
                    <div style={{ fontSize: 13, color: tone, fontWeight: 700 }}>
                      {s[0].toUpperCase() + s.slice(1)}
                    </div>
                    <div style={{ fontSize: 12.5, color: C.textMut }}>
                      <span
                        style={{
                          fontFamily: MONO,
                          fontWeight: 700,
                          color: tone,
                        }}
                      >
                        {fmt(x.volume)}
                      </span>{" "}
                      of {fmt(pu.volume)} public ·{" "}
                      {fmtPct(pct(x.volume, pu.volume))}
                    </div>
                    {/* 2 Dec: responded / not sits once, in Social response oversight below. */}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 720px) { .v4-hier { grid-template-columns: minmax(0,1fr) !important; } .v4-hier > span { display: none; } }`}</style>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4 · actions */

export function ActionControls({
  id,
  overdue,
}: {
  id: string;
  overdue?: boolean;
}) {
  const a = useActions();
  const team = useTeamRoles(OWNERS);
  const s = a.get(id);
  const [mail, setMail] = useState(false);
  const late = overdue && s.status !== "Closed";
  const sel = {
    fontSize: 12.5,
    background: C.cardAlt,
    color: C.text,
    border: `1px solid ${C.borderLight}`,
    borderRadius: 6,
    padding: "3px 4px",
    maxWidth: 160,
  };
  return (
    <div
      data-testid="v4-actions"
      style={{
        display: "flex",
        gap: 6,
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      <select
        aria-label={`Assign ${id}`}
        value={s.owner ?? ""}
        onChange={(e) => e.target.value && a.assign(id, e.target.value)}
        style={sel}
      >
        <option value="">Assign…</option>
        {team.roles.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <select
        aria-label={`Status of ${id}`}
        value={s.status}
        onChange={(e) => a.setStatus(id, e.target.value as ActionStatus)}
        style={sel}
        title={
          s.trail.length
            ? s.trail
                .map(
                  (t) =>
                    `${t.status}${t.owner ? ` (${t.owner})` : ""} · ${new Date(t.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`,
                )
                .join("\n")
            : "Status trail: New"
        }
      >
        {STATUSES.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => setMail(true)}
        disabled={!s.owner}
        title={s.owner ? "Notify the owner" : "Assign an owner first"}
        style={{
          ...sel,
          cursor: s.owner ? "pointer" : "not-allowed",
          display: "inline-flex",
          gap: 4,
          alignItems: "center",
          opacity: s.owner ? 1 : 0.5,
        }}
      >
        <Mail size={13} /> {s.notified ? "Notified" : "Notify"}
      </button>
      {late ? (
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 800,
            color: C.red,
            border: `1px solid ${tint(C.red, 0.4)}`,
            borderRadius: 999,
            padding: "1px 7px",
          }}
        >
          Overdue
        </span>
      ) : null}
      {mail && s.owner ? (
        <MailPreview
          id={id}
          owner={s.owner}
          onClose={() => setMail(false)}
          onSend={() => {
            a.notify(id);
            setMail(false);
          }}
        />
      ) : null}
    </div>
  );
}

let OWNERS: string[] = [
  "Escalations lead",
  "Upgrades lead",
  "Premium cards lead",
  "Service-delivery head",
];

/** The owner roles come from periods.json (v4.owner_roles); roles, never names. */
export function setOwnerRoles(roles: string[] | undefined) {
  if (roles?.length) OWNERS = roles;
}

function MailPreview({
  id,
  owner,
  onClose,
  onSend,
}: {
  id: string;
  owner: string;
  onClose: () => void;
  onSend: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-label="Notify preview"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        background: "rgba(0,0,0,0.45)",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div
        style={{
          background: C.card,
          border: `1px solid ${C.borderLight}`,
          borderRadius: 14,
          padding: 18,
          width: "min(520px, calc(100vw - 28px))",
          display: "flex",
          flexDirection: "column",
          gap: 10,
          fontSize: 14,
        }}
      >
        <strong>Notify: in-app notice and email preview</strong>
        <div style={{ ...box, fontSize: 13.5, lineHeight: 1.6 }}>
          <div>To: {owner}</div>
          <div>Subject: Assigned to you: {id}</div>
          <div style={{ marginTop: 6, color: C.textSec }}>
            {id} has been assigned to you in LiSN. Please acknowledge and close
            it within its limit. Open LiSN to see the case and its status trail.
          </div>
        </div>
        <MutedNote>
          Preview only: no email is sent. The in-app notice is recorded on this
          screen. Phase 2: live email and acknowledgement tracking.
        </MutedNote>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button type="button" onClick={onClose} style={btn(false)}>
            Cancel
          </button>
          <button type="button" onClick={onSend} style={btn(true)}>
            Record in-app notice
          </button>
        </div>
      </div>
    </div>
  );
}

const btn = (primary: boolean) => ({
  fontSize: 13,
  borderRadius: 8,
  padding: "6px 12px",
  cursor: "pointer",
  border: `1px solid ${primary ? C.brand : C.borderLight}`,
  background: primary ? C.brand : C.cardAlt,
  color: primary ? "#fff" : C.text,
  display: "inline-flex",
  gap: 6,
  alignItems: "center",
});

export function ExportButton({
  name,
  head,
  rows,
}: {
  name: string;
  head: string[];
  rows: string[][];
}) {
  return (
    <button
      type="button"
      data-testid="v4-export"
      onClick={() => downloadCsv(name, head, rows)}
      style={btn(false)}
    >
      <Download size={13} /> Export CSV
    </button>
  );
}

/** A list of items, each with its action controls, and an export of the whole list. */
export function ActionList({
  name,
  head,
  rows,
  max = 15,
}: {
  name: string;
  head: string[];
  rows: { id: string; cells: ReactNode[]; csv: string[]; overdue?: boolean }[];
  max?: number;
}) {
  const a = useActions();
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, max);
  const cell = { padding: "6px 8px", textAlign: "left" as const };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ overflowX: "auto" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ color: C.textMut, fontSize: 12 }}>
              {head.map((h) => (
                <th key={h} style={cell}>
                  {h}
                </th>
              ))}
              <th style={cell}>Owner · status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr
                key={r.id}
                title={r.id}
                data-testid="v4-row"
                style={{ borderTop: `1px solid ${C.border}` }}
              >
                {r.cells.map((c, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed columns
                  <td key={i} style={cell}>
                    {c}
                  </td>
                ))}
                <td style={cell}>
                  <ActionControls id={r.id} overdue={r.overdue} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <ExportButton
          name={name}
          head={[...head, "Owner", "Status"]}
          rows={rows.map((r) => [
            ...r.csv,
            a.get(r.id).owner ?? "",
            a.get(r.id).status,
          ])}
        />
        {rows.length > max ? (
          <button type="button" onClick={() => setAll(!all)} style={btn(false)}>
            {all ? "Show fewer" : `Show all ${rows.length}`}
          </button>
        ) : null}
        <span style={{ fontSize: 12, color: C.textMut }}>
          Status trail: New → Assigned → Acknowledged → Closed (hover the
          status).{" "}
          <InfoTip text="Phase 2: status writes back to CRM and social tools." />
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- 2 · open too long */

export function OpenTooLongTile({
  o,
  title,
  businesses,
}: {
  o: OpenTooLong;
  title: ReactNode;
  businesses?: {
    id: string;
    label: string;
    count: number;
    open: number;
    share_of_open: number | null;
  }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Tile
      id="open-too-long"
      title={title}
      sub="Open past its limit, by segment and timeline. Click the figure for the list."
      prov="internal"
      tone="red"
    >
      <div
        style={{
          display: "flex",
          gap: 18,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button
          type="button"
          data-testid="otl-dial"
          onClick={() => setOpen(!open)}
          style={{
            all: "unset",
            cursor: "pointer",
            ...box,
            display: "flex",
            gap: 10,
            alignItems: "center",
          }}
        >
          <div>
            <Fig
              label="Open too long"
              value={o.count}
              of={`of ${fmt(o.open)} open · ${fmtPct(o.share_of_open)}`}
              tone={C.red}
              def={DEFS.otl}
            />
          </div>
          {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>
        <div
          style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          {o.by_limit
            .filter((x) => x.count > 0)
            .map((x) => (
              <div key={x.id} style={{ fontSize: 13, color: C.textSec }}>
                <span style={{ fontFamily: MONO, color: C.text }}>
                  {fmt(x.count)}
                </span>{" "}
                {x.label}
              </div>
            ))}
          <InfoTip text="Each item counts once, under its strictest limit: a customer on both lists counts under Ultra-sensitive (5 hours), so the Ultra-HNI figure here can be lower than the Ultra-HNI too-long count on the priority-customer cards." />
        </div>
      </div>
      {businesses ? (
        <Reveal label="by business">
          <div style={cols(4, 170, 8)}>
            {businesses.map((b) => (
              <div key={b.id} data-testid="otl-business" style={box}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{b.label}</div>
                {/* One line (reviewer, 2 Dec): "910 of 2,525 open · 38%". */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: 6,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontFamily: MONO,
                      color: C.red,
                      fontSize: 20,
                      fontWeight: 750,
                    }}
                  >
                    {fmt(b.count)}
                  </span>
                  <span style={{ fontSize: 12.5, color: C.textMut }}>
                    of {fmt(b.open)} open · {fmtPct(b.share_of_open)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      ) : null}
      {open ? (
        <ActionList
          name="open-too-long.csv"
          head={[
            "Case",
            "Business",
            "Issue",
            "Type",
            "Channel",
            "Age",
            "Over by",
            "Limit",
          ]}
          rows={o.list.map((r, i) => ({
            id: r.id,
            overdue: true,
            cells: [
              `Case ${i + 1}`,
              r.product,
              r.theme,
              r.kind,
              r.channel,
              r.age,
              r.over_by,
              r.limit,
            ],
            csv: [
              r.id,
              r.product,
              r.theme,
              r.kind,
              r.channel,
              r.age,
              r.over_by,
              r.limit,
            ],
          }))}
        />
      ) : null}
    </Tile>
  );
}

/* ---------------------------------------------------------------- 3 · priority slice */

export function PrioritySlice({
  blocks,
  business,
}: {
  blocks: SliceBlock[];
  business: string;
}) {
  return (
    <Tile
      id="priority-slice"
      title={`Priority customers: ${business}`}
      sub={`The same blocks as the priority-customer row on the MD's view, for ${business} only. High-impact is a property of the complaint, never of the person.`}
      prov="internal"
      tone="violet"
    >
      <div style={cols(3, 240, 10)}>
        {blocks.map((b) => (
          <div key={b.id} data-testid="slice-block" style={box}>
            <strong style={{ fontSize: 15 }}>{b.label}</strong>
            <div style={{ fontSize: 12.5, color: C.textMut }}>
              {fmt(b.volume)} contacts in the period
            </div>
            <div style={{ ...cols(3, 70, 8), marginTop: 8 }}>
              <Fig
                label="Open"
                value={b.open}
                of={`of ${fmt(b.volume)} contacts · ${fmtPct(pct(b.open, b.volume))}`}
                tone={C.amber}
                def={DEFS.open}
              />
              <Fig
                label="Too long"
                value={b.open_too_long}
                of={`of ${fmt(b.open)} open · ${fmtPct(pct(b.open_too_long, b.open))}`}
                tone={C.red}
                def={DEFS.otl}
              />
              <Fig
                label="Negative posts"
                value={b.negative_mentions}
                of="social inbox"
                def="Negative posts in the social inbox, linked to the customer by the bank's own records. LiSN never matches people from public data."
              />
            </div>
          </div>
        ))}
      </div>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 4 · today's 15 to close */

export function TodaysToClose({ rows }: { rows: CloseRow[] }) {
  return (
    <Tile
      id="to-close"
      title={`Today's ${rows.length} to close`}
      sub="Open Cards items: listed customers first (Ultra-sensitive, then Ultra-HNI), then the most times past their limit. Assign each one and track it to Closed."
      prov="internal"
      tone="amber"
    >
      <ActionList
        name="todays-15-to-close.csv"
        head={[
          "Case",
          "Issue",
          "Type",
          "Channel",
          "Age",
          "Limit",
          "Suggested owner",
        ]}
        rows={rows.map((r, i) => ({
          id: r.id,
          overdue: r.overdue,
          cells: [
            `Case ${i + 1}`,
            r.theme,
            r.kind,
            r.channel,
            r.age,
            r.limit,
            r.suggested_owner,
          ],
          csv: [
            r.id,
            r.theme,
            r.kind,
            r.channel,
            r.age,
            r.limit,
            r.suggested_owner,
          ],
        }))}
      />
    </Tile>
  );
}

/* ---------------------------------------------------------------- 5 · social response oversight */

export function SocialOversight({ s, scope }: { s: Social; scope: string }) {
  const m = s.matrix;
  const maxDay = Math.max(1, ...s.daily.map((d) => d.negative));
  const maxB = Math.max(1, ...s.response_time.buckets.map((b) => b.count));
  const cell = { padding: "6px 10px", textAlign: "right" as const };
  return (
    <Tile
      id="social-oversight"
      title={`Social response oversight: ${scope}`}
      sub="Did the bank answer public voice, and how fast? Daily, not monthly. Play Store replies are collected; replies on every other source are simulated."
      prov="public"
      tone="cyan"
    >
      <div style={cols(2, 320, 12)}>
        <div style={box}>
          <strong style={{ fontSize: 14 }}>
            Sentiment × responded <InfoTip text={DEFS.responded} />
          </strong>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 13,
              marginTop: 6,
            }}
          >
            <thead>
              <tr style={{ color: C.textMut, fontSize: 12 }}>
                <th style={{ ...cell, textAlign: "left" }} />
                <th style={cell}>Responded</th>
                <th style={cell}>Not responded</th>
              </tr>
            </thead>
            <tbody>
              {(["positive", "neutral", "negative"] as const).map((k) => (
                <tr key={k} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ ...cell, textAlign: "left" }}>
                    {k[0].toUpperCase() + k.slice(1)}
                  </td>
                  <td style={{ ...cell, fontFamily: MONO, color: C.green }}>
                    {fmt(m[k].responded)}
                  </td>
                  <td
                    style={{
                      ...cell,
                      fontFamily: MONO,
                      color: k === "negative" ? C.red : C.text,
                    }}
                  >
                    {fmt(m[k].not_responded)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={box}>
          <strong style={{ fontSize: 14 }}>
            Time to first reply{" "}
            <InfoTip
              text={`${s.response_time.basis}: ${fmt(s.response_time.n)} replies in the period.`}
            />
          </strong>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              marginTop: 8,
            }}
          >
            {s.response_time.buckets.map((b) => (
              <div
                key={b.label}
                style={{
                  display: "grid",
                  gridTemplateColumns: "110px 1fr 40px",
                  gap: 8,
                  alignItems: "center",
                  fontSize: 13,
                }}
              >
                <span>
                  {b.label.replace(/(\d) h\b/g, (_, d: string) => `${d} hours`)}
                </span>
                <span
                  style={{
                    height: 8,
                    borderRadius: 4,
                    background: C.cyan,
                    width: `${(100 * b.count) / maxB}%`,
                  }}
                />
                <span style={{ fontFamily: MONO, textAlign: "right" }}>
                  {fmt(b.count)}
                </span>
              </div>
            ))}
          </div>
          <MutedNote>
            Median {medianText(s.response_time.median_hours)}, {scope} only,
            Play Store replies (the one source with reply times).
          </MutedNote>
        </div>
      </div>
      <div style={box}>
        <strong style={{ fontSize: 14 }}>
          Negatives per day, and how many were answered
        </strong>
        <div
          data-testid="social-daily"
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 2,
            height: 80,
            marginTop: 8,
          }}
        >
          {s.daily.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.negative} negative, ${d.responded} answered`}
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                height: "100%",
              }}
            >
              <div
                style={{
                  height: `${(100 * (d.negative - d.responded)) / maxDay}%`,
                  background: C.red,
                  borderRadius: "2px 2px 0 0",
                }}
              />
              <div
                style={{
                  height: `${(100 * d.responded) / maxDay}%`,
                  background: C.green,
                }}
              />
            </div>
          ))}
        </div>
        <MutedNote>
          Green: answered. Red: not answered. The bank&apos;s agency report is
          monthly; this is daily.
        </MutedNote>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <strong style={{ fontSize: 14 }}>
          Negatives not responded beyond 24 hours:{" "}
          <span style={{ fontFamily: MONO, color: C.red }}>
            {fmt(s.unanswered_negatives.count)}
          </span>
        </strong>
        <MutedNote>{s.unanswered_negatives.rule}</MutedNote>
        <ActionList
          name="unanswered-negatives.csv"
          max={8}
          head={["Post", "Source", "Issue", "Age", "Reach"]}
          rows={s.unanswered_negatives.list.map((r, i) => ({
            id: r.id,
            overdue: true,
            cells: [
              `Post ${i + 1}`,
              r.source,
              r.theme,
              r.age,
              r.reach ? fmt(r.reach) : "—",
            ],
            csv: [r.id, r.source, r.theme, r.age, String(r.reach)],
          }))}
        />
      </div>
      <MutedNote>{s.note}</MutedNote>
    </Tile>
  );
}

/* ---------------------------------------------------------------- 6 · top 15 complaints */

export function TopComplaints({ rows }: { rows: TopComplaint[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const cell = { padding: "6px 8px", textAlign: "left" as const };
  // One product in every row (a Cards page): the column says nothing, so it is dropped. Kept in the CSV.
  const showProduct = new Set(rows.map((r) => r.product)).size > 1;
  return (
    <Tile
      id="top-complaints"
      title={`Top ${rows.length} complaints: Cards`}
      sub="Complaint themes by count. Click a row for the evidence (redacted); assign each row."
      prov="internal"
      tone="red"
    >
      <div style={{ overflowX: "auto" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ color: C.textMut, fontSize: 12 }}>
              {[
                "Theme",
                ...(showProduct ? ["Product"] : []),
                "Complaints",
                "Oldest open",
                "Escalation language",
                "Ombudsman risk",
                "Owner · status",
              ].map((h) => (
                <th key={h} style={cell}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <TopRow
                key={r.id}
                r={r}
                showProduct={showProduct}
                open={openId === r.id}
                toggle={() => setOpenId(openId === r.id ? null : r.id)}
              />
            ))}
          </tbody>
        </table>
      </div>
      <ExportButton
        name="top-complaints.csv"
        head={[
          "Theme",
          "Product",
          "Complaints",
          "Open",
          "Oldest open",
          "Escalation language",
          "Ombudsman risk",
        ]}
        rows={rows.map((r) => [
          r.theme,
          r.product,
          String(r.count),
          String(r.open),
          r.oldest_open,
          r.escalation_language ? "yes" : "no",
          String(r.ombudsman_risk),
        ])}
      />
    </Tile>
  );
}

function TopRow({
  r,
  showProduct,
  open,
  toggle,
}: {
  r: TopComplaint;
  showProduct: boolean;
  open: boolean;
  toggle: () => void;
}) {
  const cell = { padding: "6px 8px", textAlign: "left" as const };
  return (
    <>
      <tr
        data-testid="top-complaint"
        style={{ borderTop: `1px solid ${C.border}` }}
      >
        <td style={cell}>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            style={{
              all: "unset",
              cursor: "pointer",
              display: "inline-flex",
              gap: 4,
              alignItems: "center",
              fontWeight: 700,
            }}
          >
            {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            {r.theme}
          </button>
        </td>
        {showProduct ? <td style={cell}>{r.product}</td> : null}
        <td style={{ ...cell, fontFamily: MONO }}>{fmt(r.count)}</td>
        <td style={cell}>{r.oldest_open}</td>
        <td
          style={{
            ...cell,
            color: r.escalation_language ? C.amber : C.textMut,
          }}
        >
          {r.escalation_language ? "Yes" : "No"}
        </td>
        <td style={{ ...cell, color: r.ombudsman_flag ? C.red : C.textMut }}>
          {r.ombudsman_flag ? `Yes · ${fmt(r.ombudsman_risk)}` : "No"}
        </td>
        <td style={cell}>
          <ActionControls id={r.id} overdue={r.ombudsman_flag} />
        </td>
      </tr>
      {open ? (
        <tr>
          <td colSpan={showProduct ? 7 : 6} style={{ padding: "4px 8px 10px" }}>
            <div style={{ ...box, fontSize: 13 }}>
              <strong>Evidence (redacted): earliest cases in the period</strong>
              {r.evidence.map((e) => (
                <div
                  key={e.case}
                  style={{
                    borderTop: `1px solid ${C.border}`,
                    padding: "6px 0",
                    color: C.textSec,
                  }}
                >
                  <span style={{ fontFamily: MONO, color: C.text }}>
                    {e.case}
                  </span>{" "}
                  · received {e.received} by {e.channel} · {e.contacts} further
                  contacts across {e.channels_touched} channels · escalation:{" "}
                  {e.escalation} · {e.status} · ombudsman: {e.ombudsman}
                </div>
              ))}
              <MutedNote>
                Case timelines only; customer text and identifiers are not
                shown. Internal · illustrative.
              </MutedNote>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}

export function Phase2Note() {
  return (
    <MutedNote>
      Actions stay inside LiSN; nothing is sent.{" "}
      <InfoTip text="Phase 1: assign, notify (in-app notice and email preview), export and the status trail work inside LiSN only; nothing is sent. Phase 2: status writes back to CRM and social tools." />
    </MutedNote>
  );
}

/* ---------------------------------------------------------------- P1 · service metrics teaser */

// Fix brief B18: the illustrative tag sits directly under each number, at the caption's size.
const ILLUS_TAG = { fontSize: 12, color: C.violet, fontWeight: 650 } as const;

export function ServiceMetrics({
  s,
  scope,
  businesses,
}: {
  s: Service;
  scope: string;
  businesses?: { id: string; label: string; service: Service }[];
}) {
  const cell = { padding: "6px 8px", textAlign: "right" as const };
  return (
    <Tile
      id="service-metrics"
      title={`Service metrics: ${scope}`}
      sub={
        <>
          Same-day resolution and first-time resolution, computed from the
          interactions.{" "}
          <InfoTip text="Same-day resolution, first-time resolution and first-time not resolved, computed from the interactions. A teaser: the definitions are confirmed in discovery." />
        </>
      }
      prov="internal"
      tone="cyan"
    >
      <div style={cols(2, 180, 10)}>
        <div style={box}>
          <Fig
            label="Same-day resolution"
            value={s.sdr}
            of={`of ${fmt(s.volume)} interactions · ${fmtPct(s.sdr_pct)}`}
            tone={C.green}
            def="Same-day resolution: of the period's interactions, those closed on the calendar day they came in."
          />
          <span data-testid="service-illustrative" style={ILLUS_TAG}>
            Illustrative: definitions confirmed in discovery
          </span>
        </div>
        <div style={box}>
          <Fig
            label="Resolved first time"
            value={s.ftr}
            of={`of ${fmt(s.resolved)} resolved · ${fmtPct(s.ftr_pct)}`}
            tone={C.green}
            def="First-time resolution: of the resolved, those closed with no repeat contact on the issue."
          />
          <span style={ILLUS_TAG}>
            Illustrative: definitions confirmed in discovery
          </span>
        </div>
      </div>
      {businesses?.length ? (
        // Behind "Show by business" (FB-008: one table on MD views); scrolls inside the tile, header in place.
        <Reveal label="by business">
          <div
            data-testid="service-business-table"
            style={{
              overflow: "auto",
              maxHeight: 232,
              border: `1px solid ${C.border}`,
              borderRadius: 10,
            }}
          >
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 13,
              }}
            >
              <thead>
                <tr style={{ color: C.textMut, fontSize: 12 }}>
                  <th style={{ ...cell, ...STICKY_TH, textAlign: "left" }}>
                    Business
                  </th>
                  <th style={{ ...cell, ...STICKY_TH }}>Same-day resolution</th>
                  <th style={{ ...cell, ...STICKY_TH }}>Resolved first time</th>
                </tr>
              </thead>
              <tbody>
                {businesses.map((b) => (
                  <tr
                    key={b.id}
                    data-testid="service-business"
                    style={{ borderTop: `1px solid ${C.border}` }}
                  >
                    <td style={{ ...cell, textAlign: "left" }}>{b.label}</td>
                    <td style={{ ...cell, fontFamily: MONO }}>
                      {fmtPct(b.service.sdr_pct)}
                    </td>
                    <td style={{ ...cell, fontFamily: MONO }}>
                      {fmtPct(b.service.ftr_pct)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      ) : null}
    </Tile>
  );
}

/* ---------------------------------------------------------------- P1 · team roles upload */

const SAMPLE_ROWS = [
  ["Escalations lead", "Cards service", "Service-delivery head"],
  ["Upgrades lead", "Cards product", "Head of Cards"],
  ["Premium cards lead", "Cards premium", "Head of Cards"],
  ["Service-delivery head", "Cards service", "Head of CX"],
  ["Social care lead", "CX social", "Head of CX"],
];

/** Load a team structure (a CSV of roles) that Assign then offers. Roles only: emails and phone numbers are refused. */
export function TeamRolesUpload() {
  const team = useTeamRoles(OWNERS);
  const [msg, setMsg] = useState<string | null>(null);
  const rows =
    team.loaded ??
    team.roles.map((r) => ({ role: r, team: "", reports_to: "" }));
  return (
    <Tile
      id="team-roles"
      title="Team structure"
      sub="Load your team's roles from a CSV; Assign then offers them. This shows how a team structure would be loaded."
      prov="internal"
      tone="violet"
    >
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <label style={{ ...btn(true), cursor: "pointer" }}>
          Load team roles (CSV)
          <input
            type="file"
            accept=".csv,text/csv"
            data-testid="team-roles-input"
            style={{ display: "none" }}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const r = parseTeamCsv(await f.text());
              if (r.error) {
                setMsg(r.error);
              } else {
                team.save(r.roles);
                setMsg(
                  `${r.roles.length} roles loaded${r.refused ? `; ${r.refused} rows refused (they looked like a person: an email or a phone number)` : ""}.`,
                );
              }
              e.target.value = "";
            }}
          />
        </label>
        <button
          type="button"
          onClick={() =>
            downloadCsv(
              "team-roles-sample.csv",
              ["role", "team", "reports_to"],
              SAMPLE_ROWS,
            )
          }
          style={btn(false)}
        >
          <Download size={13} /> Sample CSV
        </button>
        {team.loaded ? (
          <button
            type="button"
            onClick={() => {
              team.save(null);
              setMsg("Back to the default roles.");
            }}
            style={btn(false)}
          >
            Use default roles
          </button>
        ) : null}
      </div>
      {msg ? (
        <div
          data-testid="team-roles-msg"
          style={{ fontSize: 13, color: C.textSec }}
        >
          {msg}
        </div>
      ) : null}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ color: C.textMut, fontSize: 12, textAlign: "left" }}>
              <th style={{ padding: "6px 8px" }}>Role</th>
              <th style={{ padding: "6px 8px" }}>Team</th>
              <th style={{ padding: "6px 8px" }}>Reports to</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.role}
                data-testid="team-role"
                style={{ borderTop: `1px solid ${C.border}` }}
              >
                <td style={{ padding: "6px 8px" }}>{r.role}</td>
                <td style={{ padding: "6px 8px", color: C.textSec }}>
                  {r.team || "—"}
                </td>
                <td style={{ padding: "6px 8px", color: C.textSec }}>
                  {r.reports_to || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <MutedNote>
        {team.loaded ? "Loaded in this browser. " : "Default roles shown. "}
        Roles only: a row with an email or a phone number is refused. Phase 2:
        the hierarchy comes from the bank&apos;s HR or CRM system.
      </MutedNote>
    </Tile>
  );
}
