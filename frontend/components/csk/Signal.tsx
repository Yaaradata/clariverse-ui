"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { FanSignal, Signal, StageId } from "@/lib/csk/types";

import { useCsk } from "./state";
import {
  BASE,
  Bar,
  Decide,
  KindTag,
  many,
  num,
  Panel,
  Sources,
  Status,
  usePosts,
} from "./ui";
import { Wish } from "./Wish";

const GROUPS = {
  team_community: "CSK communities",
  rival_community: "Rival communities",
  neutral: "Neutral",
  unknown: "Not known",
};

/** Posts a day, with the auction and the two public answers marked. Drawn at its real width, so the labels keep their size. */
function Trend({ f, days }: { f: FanSignal; days: string[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new ResizeObserver(([e]) =>
      setW(Math.max(240, Math.round(e.contentRect.width))),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const h = 184;
  const top = 42;
  const base = h - 26;
  const max = Math.max(...f.days, 1);
  const x = (i: number) => 12 + (i / Math.max(1, days.length - 1)) * (w - 24);
  const y = (v: number) => base - (v / max) * (base - top);
  const pts = f.days.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const last = days.length - 1;
  const peak = f.days.indexOf(max);
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${w} ${h}`}
      className="trend"
      role="img"
      aria-label={`Fan posts a day from 1 Dec to ${days[last]}, highest ${max} on ${days[peak]}`}
    >
      {[
        [15, "Auction"],
        [17, "CSK's answer"],
        [20, "Matches"],
      ].map(([d, label], k) =>
        Number(d) <= last ? (
          <g key={label}>
            <line
              x1={x(Number(d))}
              x2={x(Number(d))}
              y1={top - 8}
              y2={base}
              className="mark"
            />
            <text
              x={x(Number(d))}
              y={k === 1 ? 29 : 12}
              textAnchor="middle"
              className="ev"
            >
              {label}
            </text>
          </g>
        ) : null,
      )}
      <polygon
        points={`${x(0)},${base} ${pts} ${x(last)},${base}`}
        className="area"
      />
      <polyline points={pts} className="line" />
      <circle cx={x(peak)} cy={y(max)} r="4.5" className="dot" />
      <text
        x={x(peak) + (peak < 2 ? 0 : -9)}
        y={y(max) + (peak < 2 ? 22 : 5)}
        textAnchor={peak < 2 ? "start" : "end"}
        className="val"
      >
        {num(max)}
      </text>
      {days.map((d, i) =>
        i % 5 === 0 || i === last ? (
          <text
            key={d}
            x={x(i)}
            y={h - 8}
            textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"}
          >
            {i > last - 3 && i !== last ? "" : d}
          </text>
        ) : null,
      )}
    </svg>
  );
}

const SIDES = ["asks", "opposite"] as const;

/** Which arrivals fans put in the sides they write out. */
function Sides() {
  const { b } = useCsk();
  const x = b.fan?.lineups;
  if (!x) return null;
  return (
    <Panel title="Which arrivals are in fans' own sides" tag="fans">
      <div className="bars wide named">
        {x.names
          .filter((n) => n.buy)
          .map((n) => (
            <Bar
              key={n.name}
              label={n.name}
              value={n.n}
              max={x.people}
              shown={`${num(n.n)} people`}
            />
          ))}
      </div>
      <p className="note">
        Out of {num(x.people)} people who wrote a side of 9 to 14 CSK players
        since the auction. Each person's latest side only. This is what fans
        wrote, not advice on who should play.
      </p>
    </Panel>
  );
}

function FanPanels({ s, f }: { s: Signal; f: FanSignal }) {
  const { b } = useCsk();
  const fan = b.fan;
  if (!fan) return null;
  const made = b.state !== "loaded";
  const quotes = fan.quotes.filter((q) => q.signal === s.id);
  const role =
    s.id === "missing-role" && fan.talk.find((t) => t.team === "csk");
  const max = Math.max(...f.langs.map((l) => l.n), 1);
  const groups = Object.entries(GROUPS).map(([k, label]) => ({
    label,
    n: f.spaces[k] ?? 0,
  }));
  const c = f.confidence;
  return (
    <>
      <div className="two">
        <Panel title="Fan posts a day" tag="fans">
          <Trend f={f} days={fan.days} />
          <p className="note">
            {f.verdict.detail}. {s.caveat}.
            {fan.coverage.partDay
              ? ` The last day ends at ${fan.coverage.partDay}.`
              : ""}
            {fan.coverage.emptyDays.length
              ? ` Few or no posts were collected on ${fan.coverage.emptyDays.length > 3 ? `${fan.coverage.emptyDays.length} days` : fan.coverage.emptyDays.join(", ")}.`
              : ""}
          </p>
        </Panel>
        <Panel title="Who is asking" tag="fans">
          <div className="mini">
            <div>
              <b className="mono">{num(f.posts)}</b>
              <span>posts since 1 Dec</span>
            </div>
            <div>
              <b className="mono">{num(f.people)}</b>
              <span>people</span>
            </div>
            <div>
              <b className="mono">{num(f.since)}</b>
              <span>since the auction</span>
            </div>
          </div>
          <div className="bars">
            {f.langs.map((l) => (
              <Bar
                key={l.name}
                label={l.name}
                value={l.n}
                max={max}
                shown={num(l.n)}
              />
            ))}
          </div>
          <p className="note">
            {f.sources.map((x) => `${x.name} ${num(x.n)}`).join(" · ")}
          </p>
        </Panel>
      </div>
      <div className="two">
        <Panel title="Where it was said" tag="fans">
          <div className="mini pairs">
            {groups.map((g) => (
              <div key={g.label}>
                <b className="mono">{num(g.n)}</b>
                <span>{g.label}</span>
              </div>
            ))}
          </div>
          <p className="note">
            Counted apart. The figures above are CSK communities only.
          </p>
        </Panel>
        <Panel title={`Confidence: ${c.level}`} tag="fans">
          <ul className="checks">
            {c.met.map((t) => (
              <li key={t} className="met">
                {t}
              </li>
            ))}
            {c.missing.map((t) => (
              <li key={t}>Not met: {t}</li>
            ))}
          </ul>
          <p className="note">
            {num(f.threads)} threads. The biggest holds {num(f.biggest)} of{" "}
            {num(f.posts)} posts.
          </p>
        </Panel>
      </div>
      {f.around ? (
        <Panel title="A day before, a day after" tag="fans">
          <div className="mini pairs">
            <div>
              <b className="mono">{num(f.around.before)}</b>
              <span>24 hours before</span>
            </div>
            <div>
              <b className="mono">{num(f.around.after)}</b>
              <span>24 hours after</span>
            </div>
          </div>
          <p className="note">
            Either side of {f.around.when}, when {f.around.what}. This does not
            show that it caused a change.
          </p>
        </Panel>
      ) : null}
      {f.note ? (
        <Panel title={f.note.title} tag="fans">
          <div className="bars wide named">
            {f.note.items.map((x) => (
              <Bar
                key={x.name}
                label={x.name}
                value={x.n}
                max={f.note?.people ?? 1}
                shown={`${num(x.n)} people`}
              />
            ))}
          </div>
          <p className="note">
            Out of {num(f.note.people)} people who {f.note.where}. {f.note.say}.
          </p>
        </Panel>
      ) : null}
      {s.wish ? <Wish /> : null}
      {role ? (
        <Panel title="Role or money, since the auction" tag="fans">
          <div className="mini pairs">
            <div>
              <b className="mono">{num(role.role)}</b>
              <span>Mention the role</span>
            </div>
            <div>
              <b className="mono">{num(role.money)}</b>
              <span>Mention the money</span>
            </div>
          </div>
          <p className="note">
            Of {num(role.any)} posts. A post can mention both.
          </p>
        </Panel>
      ) : null}
      {s.id === "fan-side" ? <Sides /> : null}
      {quotes.length ? (
        <div
          className={new Set(quotes.map((q) => q.side)).size > 1 ? "two" : ""}
        >
          {SIDES.filter((side) => quotes.some((q) => q.side === side)).map(
            (side) => (
              <Panel
                key={side}
                title={
                  side === "asks"
                    ? "In fans' words"
                    : "The strongest opposite view"
                }
                tag="fans"
              >
                {quotes
                  .filter((q) => q.side === side)
                  .map((q) => (
                    <figure key={q.text}>
                      <blockquote>{q.text}</blockquote>
                      {q.gloss ? <p>{q.gloss}</p> : null}
                      <figcaption>
                        {made ? "Sample post · " : ""}
                        {GROUPS[q.space as keyof typeof GROUPS]} · {q.lang} ·{" "}
                        {q.source} · {q.date}
                        {q.url ? (
                          <>
                            {" · "}
                            <a
                              href={q.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {q.source === "YouTube"
                                ? "Open the video"
                                : "Open the original"}
                            </a>
                          </>
                        ) : null}
                      </figcaption>
                    </figure>
                  ))}
              </Panel>
            ),
          )}
        </div>
      ) : null}
    </>
  );
}

export function SignalScreen({ id }: { id: string }) {
  const { b } = useCsk();
  const posts = usePosts();
  const s = b.signals.find((x) => x.id === id);
  if (!s) notFound();
  const f = b.fan?.signals[s.id];
  const voices = b.facts.voices.filter((v) => v.signals.includes(id));
  const heard = b.fan?.quotes.find((q) => q.signal === id && q.side === "asks");
  const span: Record<StageId, number> = {
    pre: 15,
    auction_day: 1,
    reaction: 2,
    latest: b.fan?.lastDays ?? 4,
  };
  return (
    <>
      <nav className="pick" aria-label="Questions">
        {b.signals.map((x) => (
          <Link
            key={x.id}
            href={`${BASE}/signal/${x.id}`}
            aria-current={x.id === id ? "page" : undefined}
          >
            {x.question}
          </Link>
        ))}
      </nav>
      <section className={`lead b-${s.kind}`}>
        <div className="row">
          <KindTag kind={s.kind} />
          <Status s={s} />
        </div>
        <h1>{s.question}</h1>
        <p>{s.call}</p>
        <p className="kinds">
          <span>{s.type}</span>
          <span>{s.lens}</span>
          <span>{s.answered}</span>
          {s.recur && f?.verdict.result !== "yes" ? (
            <span>{s.recur}</span>
          ) : null}
          <span>{f ? `Confidence: ${f.confidence.level}` : "Not scored"}</span>
        </p>
      </section>
      <Panel
        title={f ? "How the question moved" : "What has happened"}
        tag="both"
      >
        <ol className="track">
          {b.facts.stages.map((st) => (
            <li key={st.id}>
              <span className="when">{st.dates}</span>
              <b>{st.label}</b>
              <p>{s.track[st.id]}</p>
              {b.fan && f && b.fan.coverage.periods[st.id] === 0 ? (
                <span className="cnt">Fan posts not covered</span>
              ) : f && span[st.id] > 0 ? (
                <span className="cnt">
                  <b className="mono">
                    {num(Math.round(f.periods[st.id] / span[st.id]))}
                  </b>{" "}
                  {Math.round(f.periods[st.id] / span[st.id]) === 1
                    ? posts.replace(/s$/, "")
                    : posts}{" "}
                  a day
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      </Panel>
      {f ? <FanPanels s={s} f={f} /> : null}
      {voices.length || heard || !f ? (
        <Panel title="Who is saying what" tag="both">
          <ul className={`said voices n${voices.length + 1}`}>
            {voices.map((v) => (
              <li key={v.id}>
                <span className="when">
                  {v.role} · {v.claim} on {v.target} · {v.date}
                </span>
                <b>
                  <a
                    href={b.facts.sources[v.src].url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {v.who}
                  </a>
                </b>
                <p>{v.said}</p>
                <span className="when">{v.seen}</span>
              </li>
            ))}
            <li>
              <span className="when">CSK communities</span>
              <b>Supporters</b>
              <p>
                {heard
                  ? (heard.gloss ?? heard.text)
                  : f
                    ? "No post chosen to show yet"
                    : "To check against fan posts"}
              </p>
              <span className="when">
                {f
                  ? heard
                    ? `One of ${many(f.posts, posts)}`
                    : many(f.posts, posts)
                  : "Not loaded yet"}
              </span>
            </li>
          </ul>
          <p className="note">
            {voices.length
              ? "Named voices are not counted as fan posts."
              : "No named voice found on this so far."}
          </p>
        </Panel>
      ) : null}
      <Panel title="What CSK has already said" tag="mixed">
        {s.published.length ? (
          <ul className={`said voices n${s.published.length}`}>
            {s.published.map((p) => (
              <li key={p.what}>
                <span className="when">{p.date}</span>
                <b>{p.what}</b>
                <p>{p.gap}</p>
              </li>
            ))}
          </ul>
        ) : f?.own.length ? null : (
          <p className="empty">
            Nothing found in public sources so far. Check CSK's own posts before
            making anything.
          </p>
        )}
        {f?.own.length ? (
          <>
            <p className="when">
              {s.id === "fan-side"
                ? "CSK's Instagram posts that asked fans to choose"
                : "CSK's own Instagram posts about him since the auction"}
            </p>
            <ul className={`said voices n${f.own.length}`}>
              {f.own.map((x) => (
                <li key={x.url}>
                  <span className="when">{x.date}</span>
                  <b>
                    <a href={x.url} target="_blank" rel="noopener noreferrer">
                      {x.line}
                    </a>
                  </b>
                  <p>
                    {num(x.likes)} likes, {num(x.comments)} comments
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {f?.official.length && !f.own.length ? (
          <p className="note">
            Also mentioned in CSK's own posts:{" "}
            {f.official
              .map(
                (o) => `${o.channel}, ${Number(o.date.slice(8))} Dec (${o.n})`,
              )
              .join("; ")}
          </p>
        ) : null}
      </Panel>
      <Panel title="What fans asked next" tag="lisn">
        <ul
          className={`proof voices n${1 + [s.ask, s.reply, s.format].filter(Boolean).length}`}
        >
          <li>
            <span>{s.answered}</span>
            <b>{s.open}</b>
          </li>
          {[s.ask, s.reply].map((x) =>
            x ? (
              <li key={x[0]}>
                <span>{x[0]}</span>
                <b>{x[1]}</b>
              </li>
            ) : null,
          )}
          {s.format ? (
            <li>
              <span>Format</span>
              <b>{s.format}</b>
            </li>
          ) : null}
        </ul>
      </Panel>
      <div className="two">
        <Panel
          title={f ? "What would change our mind" : "What fan posts must show"}
          tag="lisn"
        >
          <ul className="proof">
            <li>
              <span className="yes">
                {s.kind === "hold" ? "Think again if" : "Go ahead if"}
              </span>
              <b>{s.test.say}</b>
            </li>
            <li>
              <span className="no">Drop it if</span>
              <b>{s.dropIf}</b>
            </li>
            <li>
              <span>Look again when</span>
              <b>
                {s.again}, or by {s.expires}
              </b>
            </li>
          </ul>
        </Panel>
        <Panel title="The other side" tag="lisn">
          <ul className="proof">
            <li>
              <span className="no">Against this call</span>
              <b>{s.against}</b>
            </li>
            <li>
              <span className="yes">Why it still stands</span>
              <b>{s.stands}</b>
            </li>
            <li>
              <span>Only CSK?</span>
              <b>{s.onlyUs}</b>
            </li>
          </ul>
        </Panel>
      </div>
      <section className="panel decision">
        <div>
          <h2>What we suggest</h2>
          <span className="when">LiSN's reading</span>
          <p className="call">{s.call}</p>
          <p className="note">{s.guard}</p>
        </div>
        <dl>
          <div>
            <dt>Owner</dt>
            <dd>{s.owner}</dd>
          </div>
          <div>
            <dt>Sign-off to confirm</dt>
            <dd>{s.approval}</dd>
          </div>
          <div>
            <dt>Proposed date</dt>
            <dd>{s.deadline}</dd>
          </div>
        </dl>
        <Decide s={s} />
      </section>
      <Sources
        ids={[
          ...s.src,
          ...s.published.map((p) => p.src),
          ...voices.map((v) => v.src),
        ]}
      />
    </>
  );
}
