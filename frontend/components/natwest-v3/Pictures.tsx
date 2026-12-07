"use client";

import { useState } from "react";

import { COPY } from "@/lib/natwest-v3/copy";
import type { Picture } from "@/lib/natwest-v3/types";

import { useV3 } from "./state";
import { BarRow, fmtDay, fmtWDay, QuoteCard, useBoxWidth } from "./ui";

type Pt = { date: string; value: number };

/** Daily bars with a faint 90-day-maximum line, onset and flag marks, and app-version marks (p01). */
function DailyBars({ p }: { p: Picture }) {
  const [box, W] = useBoxWidth();
  const series: { date: string; count: number }[] = p.series;
  const H = 340;
  const top = 48;
  const max = Math.max(...series.map((s) => s.count), 1);
  const bw = W / series.length;
  const y = (v: number) => H - (v / max) * (H - top);
  const xOf = (d: string) =>
    series.findIndex((s) => s.date === d) * bw + bw / 2;
  // A long window ticks the 1st of each month; a short one (the last 30 days) ticks every 7 days back from the end.
  const ticks =
    series.length > 45
      ? series.filter((s) => s.date.endsWith("-01"))
      : series.filter((_, i) => (series.length - 1 - i) % 7 === 0);
  return (
    <div ref={box}>
      <svg
        viewBox={`0 0 ${W} ${H + 26}`}
        width={W}
        height={H + 26}
        className="chart"
        role="img"
        aria-label="Daily count of matching reviews"
      >
        {series.map((s, i) => (
          <rect
            key={s.date}
            x={i * bw + 0.6}
            width={Math.max(1, bw - 1.2)}
            y={y(s.count)}
            height={H - y(s.count)}
            fill={
              s.date >= (p.marks?.[1]?.date ?? "9999")
                ? "url(#v3-bar-accent)"
                : "url(#v3-bar-cyan)"
            }
          />
        ))}
        {p.maxLine != null ? (
          <>
            <line
              x1={0}
              x2={W}
              y1={y(p.maxLine)}
              y2={y(p.maxLine)}
              stroke="var(--dim)"
              strokeDasharray="3 4"
              strokeWidth={1}
            />
            <text x={6} y={y(p.maxLine) - 6} fontSize={13} fill="var(--mut)">
              {p.maxLabel}
            </text>
          </>
        ) : null}
        {(p.versionMarks ?? []).map((m: { date: string; label: string }) => (
          <g key={m.date}>
            <line
              x1={xOf(m.date)}
              x2={xOf(m.date)}
              y1={top}
              y2={H}
              stroke="var(--border2)"
              strokeWidth={1}
            />
            <text
              x={xOf(m.date) - 4}
              y={top + 14}
              fontSize={12}
              fill="var(--mut)"
              textAnchor="end"
            >
              {m.label}
            </text>
          </g>
        ))}
        {(p.marks ?? []).map(
          (m: { date: string; label: string; accent?: boolean }, i: number) => (
            <g key={m.date}>
              <line
                x1={xOf(m.date)}
                x2={xOf(m.date)}
                y1={8 + i * 18}
                y2={H}
                stroke={m.accent ? "#6D28D9" : "var(--dim)"}
                strokeWidth={m.accent ? 1.5 : 1}
                strokeDasharray={m.accent ? "5 4" : undefined}
              />
              <text
                x={xOf(m.date) - 6}
                y={20 + i * 18}
                fontSize={14}
                fontWeight={m.accent ? 700 : 400}
                fill={m.accent ? "var(--accent-ink)" : "var(--sec)"}
                textAnchor="end"
              >
                {m.label}
              </text>
            </g>
          ),
        )}
        {ticks.map((t) => (
          <text
            key={t.date}
            x={xOf(t.date)}
            y={H + 18}
            fontSize={13}
            fill="var(--sec)"
            textAnchor={
              t.date === series[series.length - 1].date ? "end" : "start"
            }
          >
            {fmtDay(t.date)}
          </text>
        ))}
      </svg>
    </div>
  );
}

/** Line chart with a range band, marks, known dates (solid grey) and owner-entered dates (dashed, with tooltip). */
function LineChart({
  series,
  range,
  marks = [],
  knownDates = [],
  ownerDates = [],
  showOwner = true,
}: {
  series: { key: string; label: string; points: Pt[]; accent?: boolean }[];
  range?: [number, number];
  marks?: { date: string; label: string; accent?: boolean; green?: boolean }[];
  knownDates?: { date: string; label: string }[];
  ownerDates?: { date: string; label: string; tooltip?: string }[];
  showOwner?: boolean;
}) {
  const [box, W] = useBoxWidth();
  const H = 240;
  const top = 40;
  const all = series.flatMap((s) => s.points);
  const dates = [...new Set(all.map((p) => p.date))].sort();
  const vals = all.map((p) => p.value).concat(range ?? []);
  const lo = Math.floor(Math.min(...vals) * 0.9);
  const hi = Math.ceil(Math.max(...vals) * 1.05);
  const x = (d: string) =>
    (Math.max(0, dates.indexOf(d)) / Math.max(1, dates.length - 1)) * (W - 40) +
    20;
  const y = (v: number) => H - ((v - lo) / Math.max(1, hi - lo)) * (H - top);
  const [tip, setTip] = useState<string | null>(null);
  const colours =
    series.length > 1
      ? ["var(--accent)", "var(--cyan)", "var(--amber)"]
      : ["var(--cyan)"];
  return (
    <div ref={box} style={{ position: "relative" }}>
      <svg
        viewBox={`0 0 ${W} ${H + 26}`}
        width={W}
        height={H + 26}
        className="chart"
        role="img"
        aria-label="Daily series with normal range"
      >
        {range ? (
          <rect
            x={20}
            width={W - 40}
            y={y(range[1])}
            height={y(range[0]) - y(range[1])}
            fill="var(--grey-soft)"
          />
        ) : null}
        {range ? (
          <text x={24} y={y(range[1]) - 5} fontSize={12} fill="var(--mut)">
            Normal range {range[0]}–{range[1]}
          </text>
        ) : null}
        {knownDates.map((k) => (
          <g key={k.date}>
            <line
              x1={x(k.date)}
              x2={x(k.date)}
              y1={top - 6}
              y2={H}
              stroke="var(--mut)"
              strokeWidth={1.2}
            />
            <text
              x={x(k.date) > W * 0.6 ? x(k.date) - 5 : x(k.date) + 5}
              y={H - 8}
              fontSize={13}
              fill="var(--sec)"
              textAnchor={x(k.date) > W * 0.6 ? "end" : "start"}
            >
              {k.label}
            </text>
          </g>
        ))}
        {showOwner
          ? ownerDates.map((k) => (
              // biome-ignore lint/a11y/noStaticElementInteractions: hover shows the owner's note; the same text is in the trail
              <g
                key={k.date}
                onMouseEnter={() => setTip(k.tooltip ?? null)}
                onMouseLeave={() => setTip(null)}
                style={{ cursor: "help" }}
              >
                <line
                  x1={x(k.date)}
                  x2={x(k.date)}
                  y1={top - 6}
                  y2={H}
                  stroke="var(--text)"
                  strokeDasharray="5 4"
                  strokeWidth={1.4}
                />
                <text
                  x={x(k.date) - 5}
                  y={H - 28}
                  fontSize={13}
                  fill="var(--text)"
                  textAnchor="end"
                >
                  {k.label}
                </text>
                <rect
                  x={x(k.date) - 8}
                  width={16}
                  y={top}
                  height={H - top}
                  fill="transparent"
                />
              </g>
            ))
          : null}
        {series[0] ? (
          <polygon
            fill={
              series.length > 1 ? "url(#v3-area-accent)" : "url(#v3-area-cyan)"
            }
            points={`${x(series[0].points[0]?.date ?? "")},${H} ${series[0].points
              .map((p) => `${x(p.date)},${y(p.value)}`)
              .join(
                " ",
              )} ${x(series[0].points[series[0].points.length - 1]?.date ?? "")},${H}`}
          />
        ) : null}
        {series.map((s, i) => (
          <polyline
            key={s.key}
            fill="none"
            stroke={
              s.accent === false ? "var(--grey)" : colours[i % colours.length]
            }
            strokeWidth={i === 0 ? 2.6 : 2}
            points={s.points.map((p) => `${x(p.date)},${y(p.value)}`).join(" ")}
          />
        ))}
        {marks.map((m, i) => (
          <g key={m.date + m.label}>
            <circle cx={x(m.date)} cy={top - 18 + 0} r={0} />
            <line
              x1={x(m.date)}
              x2={x(m.date)}
              y1={top - 4}
              y2={H}
              stroke={
                m.accent
                  ? "var(--accent)"
                  : m.green
                    ? "var(--green)"
                    : "var(--border2)"
              }
              strokeWidth={m.accent ? 2 : 1}
            />
            <text
              x={x(m.date) > W * 0.6 ? x(m.date) - 5 : x(m.date) + 5}
              textAnchor={x(m.date) > W * 0.6 ? "end" : "start"}
              y={12 + (i % 2) * 16}
              fontSize={14}
              fontWeight={m.accent ? 700 : 400}
              fill={
                m.accent
                  ? "var(--accent-ink)"
                  : m.green
                    ? "var(--green)"
                    : "var(--sec)"
              }
            >
              {m.label}
            </text>
          </g>
        ))}
        {dates
          .filter((d) => d.endsWith("-01") || d.endsWith("-15"))
          .map((d) => (
            <text
              key={d}
              x={x(d)}
              y={H + 18}
              fontSize={13}
              fill="var(--mut)"
              textAnchor="middle"
            >
              {fmtDay(d)}
            </text>
          ))}
      </svg>
      {series.length > 1 ? (
        <div className="chips xs" style={{ marginTop: 4 }}>
          {series.map((s, i) => (
            <span key={s.key} className="chip">
              <span
                style={{
                  width: 14,
                  height: 3,
                  background: colours[i % colours.length],
                  display: "inline-block",
                }}
              />{" "}
              {s.label}
            </span>
          ))}
        </div>
      ) : null}
      {tip ? (
        <div
          className="pop xs"
          style={{ position: "absolute", top: 40, right: 0, maxWidth: 320 }}
        >
          {tip}
        </div>
      ) : null}
    </div>
  );
}

function WeeklyLines({
  chart,
  marks,
}: {
  chart: Picture;
  marks?: { week: string; label: string; accent?: boolean }[];
}) {
  const pts = chart.series as { week: string; group: number; others: number }[];
  return (
    <div className="tile" style={{ background: "var(--surface)" }}>
      <div style={{ fontWeight: 600 }}>{chart.title}</div>
      <div className="mid">
        {chart.from} → <span className="flagged">{chart.to}</span>
      </div>
      <LineChart
        series={[
          {
            key: "g",
            label: "Customers with a support need recorded",
            points: pts.map((p) => ({ date: p.week, value: p.group })),
          },
          {
            key: "o",
            label: "Other customers",
            points: pts.map((p) => ({ date: p.week, value: p.others })),
            accent: false,
          },
        ]}
        marks={(marks ?? []).map((m) => ({
          date: m.week,
          label: m.label,
          accent: m.accent,
        }))}
      />
      <div className="small muted">{chart.othersLine}</div>
    </div>
  );
}

function Ladder({ p }: { p: Picture }) {
  const n = p.steps.length;
  const stopped: number | undefined = p.stoppedAfter;
  return (
    <div className="ladder" style={{ marginTop: 10 }}>
      <div
        className="bracket"
        style={{ left: `${(1 / n) * 50}%`, width: `${(1.5 / n) * 100}%` }}
      >
        <span>{p.bracket}</span>
      </div>
      {p.steps.map(
        (
          s: { label: string; accent?: boolean; hatched?: boolean },
          i: number,
        ) => (
          <div
            key={s.label}
            className={`lstep${s.accent ? " accent" : ""}${s.hatched ? " hatched" : ""}${stopped != null && i >= stopped ? " is-grey" : ""}`}
          >
            {s.label}
          </div>
        ),
      )}
      {stopped != null ? (
        <div
          className="pill is-fixed"
          style={{ position: "absolute", right: 0, top: 0 }}
        >
          Stopped here
        </div>
      ) : null}
    </div>
  );
}

/** The decision question in the walk-through. Buttons live once, in the decision bar (08 A11). */
function Decision({ p }: { p: Picture }) {
  return (
    <div
      className="ownercard"
      style={{ borderColor: "var(--accent)", borderWidth: 2 }}
    >
      <div style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>
        {p.question}
      </div>
      <div className="small muted">{p.watch}</div>
    </div>
  );
}

/** Renders a step picture by kind. Every value comes from the bundle. */
export function PictureView({ p }: { p: Picture; opsHidden?: boolean }) {
  const { brandName } = useV3();
  switch (p.kind) {
    case "dailyBars":
      return <DailyBars p={p} />;
    case "pairedBars":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="chips small">
            <span className="chip">
              <span className="mk mk-strain" /> {p.groupLabel}
            </span>
            <span className="chip">
              <span className="mk" style={{ background: "var(--grey)" }} />{" "}
              {p.compareLabel}
            </span>
          </div>
          <div className="grid2">
            {p.rows.map(
              (r: { label: string; value: number; compare: number }) => (
                <div
                  key={r.label}
                  className="tile"
                  style={{ background: "var(--surface)" }}
                >
                  <div style={{ fontWeight: 600 }}>{r.label}</div>
                  <BarRow
                    label={p.groupLabel}
                    value={r.value}
                    max={70}
                    accent
                  />
                  <BarRow label={p.compareLabel} value={r.compare} max={70} />
                </div>
              ),
            )}
          </div>
        </div>
      );
    case "quotes":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="grid2">
            {p.quotes.map(
              (q: { text: string; channel: string; dateLabel: string }) => (
                <QuoteCard key={q.text} q={q} />
              ),
            )}
          </div>
          {p.facts ? (
            <div className="grid2">
              {p.facts.map((f: string) => (
                <div key={f} className="tile">
                  <div style={{ fontSize: 20, fontWeight: 600 }}>{f}</div>
                </div>
              ))}
            </div>
          ) : null}
          {p.mix ? (
            <div>
              <div className="lbl" style={{ marginBottom: 6 }}>
                Channel mix of these contacts
              </div>
              <div
                style={{
                  display: "flex",
                  height: 28,
                  borderRadius: 8,
                  overflow: "hidden",
                }}
              >
                {p.mix.map((m: { label: string; value: number }, i: number) => (
                  <div
                    key={m.label}
                    title={`${m.label} ${m.value}%`}
                    style={{
                      width: `${m.value}%`,
                      background:
                        i === 0
                          ? "var(--text)"
                          : `rgba(23,23,31,${0.55 - i * 0.1})`,
                    }}
                  />
                ))}
              </div>
              <div className="chips xs" style={{ marginTop: 6 }}>
                {p.mix.map((m: { label: string; value: number }) => (
                  <span key={m.label}>
                    {m.label} {m.value}%
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      );
    case "bigBars": {
      const max = Math.max(
        ...p.rows.map((r: { value: number }) => Math.abs(r.value)),
        1,
      );
      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            maxWidth: 900,
          }}
        >
          {p.rows.map(
            (r: { label: string; value: number; accent: boolean }) => (
              <div key={r.label}>
                <div
                  style={{
                    fontSize: 20,
                    marginBottom: 8,
                    fontWeight: r.accent ? 700 : 400,
                  }}
                >
                  {r.label}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    className="bar"
                    style={{ height: 34, flex: 1, borderRadius: 8 }}
                  >
                    <span
                      className={r.accent ? "accent" : ""}
                      style={{
                        width: `${(Math.abs(r.value) / max) * 100}%`,
                        borderRadius: 8,
                      }}
                    />
                  </div>
                  <div
                    className="big mono"
                    style={{ minWidth: 110, textAlign: "right" }}
                  >
                    {p.signed && r.value > 0 ? "+" : ""}
                    {r.value === 0
                      ? "0"
                      : r.value < 0
                        ? `−${Math.abs(r.value)}`
                        : r.value}
                    %
                  </div>
                </div>
              </div>
            ),
          )}
          {p.line ? <div style={{ fontSize: 20 }}>{p.line}</div> : null}
        </div>
      );
    }
    case "trail":
      return (
        <div className="grid2" style={{ alignItems: "start" }}>
          <ol className="trail" style={{ margin: 0, padding: 0 }}>
            {p.trail.map(
              (t: {
                date: string;
                status: string;
                by: string;
                enteredBy: string;
                note?: string;
              }) => (
                <li key={t.date + t.status} className={t.enteredBy}>
                  <div className="small muted">
                    {fmtDay(t.date)} · {t.by}
                  </div>
                  <div style={{ fontWeight: 600 }}>{t.status}</div>
                  {t.note ? <div className="small">{t.note}</div> : null}
                </li>
              ),
            )}
          </ol>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {p.ownerCard ? (
              <figure className="ownercard" style={{ margin: 0 }}>
                <q>{p.ownerCard.text}</q>
                <figcaption className="small muted">
                  — {p.ownerCard.by}
                </figcaption>
              </figure>
            ) : null}
            {p.line ? (
              <div style={{ fontSize: 19, fontWeight: 600 }}>{p.line}</div>
            ) : null}
            <div className="chips xs muted">
              <span>LiSN</span>
              <span>● Owner</span>
              <span style={{ color: "var(--accent-ink)" }}>● Decision</span>
            </div>
          </div>
        </div>
      );
    case "ladder":
      return <Ladder p={p} />;
    case "decision":
      return <Decision p={p} />;
    case "brandLines": {
      const series = (p.brands as string[]).map((bid) => ({
        key: bid,
        label: brandName(bid),
        points: (p.series as { brandId: string; date: string; value: number }[])
          .filter((s) => s.brandId === bid)
          .map((s) => ({ date: s.date, value: s.value })),
      }));
      return (
        <div>
          <div className="lbl">{p.unit}</div>
          <LineChart
            series={series}
            range={p.range}
            marks={p.marks}
            knownDates={p.knownDates}
            ownerDates={p.ownerDates}
          />
        </div>
      );
    }
    case "line":
      return (
        <div>
          <div className="lbl">{p.unit}</div>
          <LineChart
            series={[
              {
                key: "s",
                label: p.unit,
                points: (p.series as Pt[]).map((s) => ({
                  date: s.date,
                  value: s.value,
                })),
              },
            ]}
            range={p.range}
            marks={p.marks}
          />
        </div>
      );
    case "groupTable":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <table className="t" style={{ fontSize: 18 }}>
            <thead>
              <tr>
                {p.columns.map((c: string, i: number) => (
                  <th key={c} className={i ? "n" : ""}>
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r: string[], ri: number) => (
                <tr
                  key={r[0]}
                  style={ri === 0 ? { fontWeight: 700 } : undefined}
                >
                  {r.map((c, i) => (
                    <td
                      key={`${r[0]}-${p.columns[i]}`}
                      className={i ? "n" : ""}
                    >
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="small muted">{p.note}</div>
          <div style={{ fontSize: 19 }}>{p.line}</div>
        </div>
      );
    case "weeklyPair":
      return (
        <div className={p.charts.length > 1 ? "grid2" : ""}>
          {p.charts.map((c: Picture) => (
            <WeeklyLines key={c.title} chart={c} marks={p.marks} />
          ))}
        </div>
      );
    case "single":
      return (
        <div
          className="tile"
          style={{ background: "var(--surface)", maxWidth: 720 }}
        >
          <div className="big mono">{p.value}</div>
          <div style={{ fontSize: 20 }}>{p.label}</div>
          <div className="small muted">{p.line}</div>
        </div>
      );
    case "outcome":
      return (
        <div className="outcome">
          {p.tiles.map((t: string) => (
            <div key={t}>{t}</div>
          ))}
        </div>
      );
    case "versionTable":
      return (
        <table className="t">
          <thead>
            <tr>
              <th>App version</th>
              <th>{p.firstSeenHeader ?? "First seen"}</th>
              <th className="n">Reviews</th>
              <th className="n">One-star</th>
              <th className="n">Mention older phones</th>
            </tr>
          </thead>
          <tbody>
            {p.rows.map(
              (r: {
                version: string;
                firstSeenLabel: string;
                reviews: number;
                oneStarPct: number;
                mentions: number;
              }) => (
                <tr key={r.version}>
                  <td className="mono">{r.version}</td>
                  <td>{r.firstSeenLabel}</td>
                  <td className="n">{r.reviews}</td>
                  <td className="n">
                    {r.reviews < 30 ? COPY.insight.tooFew : `${r.oneStarPct}%`}
                  </td>
                  <td className="n">{r.mentions}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      );
    default:
      return null;
  }
}

export { fmtWDay };
