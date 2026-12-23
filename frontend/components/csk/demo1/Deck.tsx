"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import type { Demo, Evidence, Fact, Step, Story } from "@/lib/csk/demo1";

import { CSS } from "./styles";

const HEAD = [
  "What they wanted",
  "How they reacted",
  "What changed",
  "What CSK has said",
  "What others show",
];
const LABEL = {
  supported: "Supported",
  early_signal: "Early signal",
  editorial_idea: "Editorial idea",
};
/** Words and look for each kind of speaker. Fans are never named. */
const WHO: Record<string, [string, string]> = {
  fan_or_unknown: ["Public post", "fan"],
  former_player: ["Former player", "expert"],
  commentator: ["Commentator", "expert"],
  journalist: ["Journalist", "press"],
  media_or_analyst: ["Media", "press"],
  player: ["Player", "player"],
  coach: ["Coach", "coach"],
  franchise: ["Franchise", "club"],
  league: ["League", "press"],
};
const PLACE: Record<string, string> = {
  reddit: "Reddit",
  x: "X",
  web: "Web",
  news: "Web",
  youtube: "YouTube",
  instagram: "Instagram",
  facebook: "Facebook",
};
const LAST = 7;

const day = (iso: string | null) =>
  iso
    ? new Date(`${iso}T00:00:00Z`)
        .toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
        .replace("Sept", "Sep")
    : "Date not shown";
const when = (e: Evidence) =>
  (/approx/i.test(e.date_basis ?? "") && e.date_ist ? "About " : "") +
  day(e.date_ist);
/** Grows the words in a box that has little to say, until they fill the box. */
function fill(slide: HTMLElement) {
  const boxes = [
    ...slide.querySelectorAll<HTMLElement>(".step:not(.off),.call>div"),
  ];
  for (const b of boxes) b.style.removeProperty("--k");
  // Stacked boxes on a phone are already as tall as their words.
  if (getComputedStyle(slide.closest(".d1") ?? slide).position !== "fixed")
    return;
  const room = boxes.map((b) => b.clientHeight);
  boxes.forEach((b, i) => {
    const most = b.matches(".step") ? 1.5 : 1.3;
    for (let k = most; k > 1; k -= 0.02) {
      b.style.setProperty("--k", k.toFixed(2));
      if (b.scrollHeight <= room[i] && b.clientHeight <= room[i]) return;
    }
    b.style.removeProperty("--k");
  });
}
/** Keeps a hyphenated word on one line. */
const whole = (text: string) =>
  text.split(/(\S+-\S+)/).map((x, i) => (i % 2 ? <em key={x}>{x}</em> : x));
const cleared = (e: Evidence) => e.original_checked && !!e.approved_by;

function Who({ e }: { e: Evidence }) {
  const [word, look] = WHO[e.speaker_type] ?? ["Source", "press"];
  const name =
    look === "fan" ? null : e.speaker_name?.replaceAll(" ", "\u00a0");
  return (
    <span className={`who w-${look}`}>{name ? `${word} · ${name}` : word}</span>
  );
}

const Lead = ({ seen }: { seen?: boolean }) => (
  <span className="lead">
    {seen ? "NOT APPROVED YET" : "LEAD, NOT CHECKED"}
  </span>
);

/** Short form, used on a step and on the hold screen. */
function Bit({ e }: { e: Evidence }) {
  return (
    <div className="bit">
      <Who e={e} />
      <p>{e.card_text ?? e.display_text}</p>
      <small>{when(e)}</small>
      {cleared(e) ? null : <Lead seen={e.original_checked} />}
    </div>
  );
}

/** Full form, used in the drawer. */
function Full({ e }: { e: Evidence }) {
  const quote = !e.is_paraphrase;
  return (
    <div className="bit">
      <div className="tags">
        <Who e={e} />
        {cleared(e) ? null : <Lead seen={e.original_checked} />}
      </div>
      {quote ? (
        <blockquote>“{e.original_text ?? e.display_text}”</blockquote>
      ) : (
        <p>{e.display_text}</p>
      )}
      {quote && e.original_text && e.original_text !== e.display_text ? (
        <p>In English: {e.display_text}</p>
      ) : null}
      <small>
        {[
          quote ? null : "Paraphrased",
          e.translation_checked === false ? "Translation not checked" : null,
          when(e),
          PLACE[e.platform] ?? "Web",
        ]
          .filter(Boolean)
          .join(" · ")}
      </small>
      <a href={e.url} target="_blank" rel="noreferrer">
        Open the source
      </a>
    </div>
  );
}

function FactItem({ f }: { f: Fact }) {
  return (
    <div className="bit">
      <div className="tags">
        <span className={`who${f.tag ? " w-club" : ""}`}>
          {f.tag ?? "Reported fact"}
        </span>
        {f.official_check ? null : <Lead />}
      </div>
      <p>{f.statement}</p>
      <small>
        {[f.event_date_ist ? day(f.event_date_ist) : null, f.context_limit]
          .filter(Boolean)
          .join(" · ")}
      </small>
      {f.url ? (
        <a href={f.url} target="_blank" rel="noreferrer">
          Open the source
        </a>
      ) : null}
    </div>
  );
}

/** Short form of a fact, used on a step. */
function FactBit({ f }: { f: Fact }) {
  return (
    <div className="bit">
      <span className={`who w-${f.tag?.startsWith("Fans") ? "fan" : "club"}`}>
        {f.tag ?? "Reported fact"}
      </span>
      <p>{f.card ?? f.statement}</p>
      {f.event_date_ist ? <small>{day(f.event_date_ist)}</small> : null}
      {f.official_check ? null : <Lead />}
    </div>
  );
}

type Open = {
  title: string;
  ids: string[];
  facts: Fact[];
  against: Fact[];
  heads: [string, string];
};

function Drawer({
  demo,
  open,
  close,
}: {
  demo: Demo;
  open: Open;
  close: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const col = (side: "supports" | "opposes", head: string, facts: Fact[]) => {
    const list = open.ids
      .map((i) => demo.evidence[i])
      .filter((e) => e.side === side);
    if (!list.length && !facts.length) return null;
    return (
      <section className={side === "opposes" ? "opp" : ""}>
        <h3>{head}</h3>
        {facts.map((f) => (
          <FactItem key={f.event_id} f={f} />
        ))}
        {list.map((e) => (
          <Full key={e.evidence_id} e={e} />
        ))}
      </section>
    );
  };
  return (
    <>
      <div className="veil" aria-hidden="true" />
      <div
        className="panel"
        role="dialog"
        aria-modal="true"
        aria-label={open.title}
      >
        <header>
          <h2>{open.title}</h2>
          <button ref={ref} type="button" onClick={close}>
            Close
          </button>
        </header>
        <div className="cols">
          {col("supports", open.heads[0], open.facts)}
          {col("opposes", open.heads[1], open.against)}
        </div>
      </div>
    </>
  );
}

function StepCard({
  demo,
  step,
  n,
  on,
  compact,
  joined,
  tight,
  show,
}: {
  demo: Demo;
  step: Step;
  n: number;
  on: boolean;
  compact: boolean;
  joined: boolean;
  tight: boolean;
  show: () => void;
}) {
  const title = (
    <h2>
      <i>{n + 1}</i>
      {HEAD[n]}
    </h2>
  );
  if (!on) return <div className="step off">{title}</div>;
  const total = step.evidence.length + step.facts.length + step.against.length;
  // A short sentence leaves room for a third item.
  const long = step.statement?.length ?? 0;
  const room = long > 115 && tight ? 1 : long < 75 && !tight ? 3 : 2;
  const known = step.facts.slice(0, room);
  const seen = step.evidence
    .slice(0, room - known.length)
    .map((i) => demo.evidence[i]);
  const extra = total - (compact ? 0 : known.length + seen.length);
  return (
    <button
      type="button"
      className={`step${joined ? " joined" : ""}`}
      onClick={show}
    >
      {title}
      <div className="line">
        {step.statement ? <p className="say">{step.statement}</p> : null}
      </div>
      {compact ? null : known.map((f) => <FactBit key={f.event_id} f={f} />)}
      {compact ? null : seen.map((e) => <Bit key={e.evidence_id} e={e} />)}
      {extra > 0 ? (
        <span className="more">
          {compact ? `${extra} to read` : `${extra} more`}
        </span>
      ) : null}
    </button>
  );
}

function StoryScreen({
  demo,
  s,
  phase,
  open,
}: {
  demo: Demo;
  s: Story;
  phase: number;
  open: (o: Open) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: fit again when the story or the step changes
  useLayoutEffect(() => {
    const run = () => ref.current && fill(ref.current);
    run();
    document.fonts.ready.then(run);
    window.addEventListener("resize", run);
    return () => window.removeEventListener("resize", run);
  }, [s.id, phase]);
  const at = s.join_steps.map((k) => s.steps.findIndex((x) => x.key === k));
  const [from, to] = [Math.min(...at), Math.max(...at)];
  const joined = phase > 5;
  const compact = phase >= LAST;
  // Larger words when the story has little to show, so the space is used.
  const short = s.steps.every((x) => (x.statement?.length ?? 0) < 100);
  const few = s.steps.every((x) => x.evidence.length + x.facts.length < 3);
  const size = (compact ? short : few) ? " roomy" : "";
  return (
    <div ref={ref} className={`slide${compact ? " compact" : ""}${size}`}>
      <div className="head">
        <h1>{s.headline}</h1>
        <span className={`label ${s.label}`}>{LABEL[s.label]}</span>
      </div>
      <div className="steps">
        {s.steps.map((x, n) => (
          <StepCard
            key={x.key}
            demo={demo}
            step={x}
            n={n}
            on={phase > n}
            compact={compact}
            joined={joined && at.includes(n)}
            tight={joined}
            show={() =>
              open({
                title: HEAD[n],
                ids: x.evidence,
                facts: x.facts,
                against: x.against,
                heads: ["For", "Against"],
              })
            }
          />
        ))}
      </div>
      {joined ? (
        <>
          <div className="joinrow" aria-hidden="true">
            {s.steps.map((x, n) =>
              n < from || n > to ? (
                <span key={x.key} />
              ) : (
                <i
                  key={x.key}
                  className={n === from ? "a" : n === to ? "z" : "m"}
                />
              ),
            )}
          </div>
          <p className="join">{s.connection}</p>
        </>
      ) : null}
      {compact ? (
        <div className="call">
          <div className="do">
            <span>We recommend</span>
            <b>{whole(s.recommendation)}</b>
            <p>{whole(s.recommendation_detail)}</p>
          </div>
          <div>
            <span>The limit</span>
            <p>{whole(s.limit)}</p>
          </div>
          <div>
            <span>What would change our mind</span>
            <p>{s.changes_our_mind}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Hold({ demo, open }: { demo: Demo; open: (o: Open) => void }) {
  const h = demo.hold;
  const by = (side: string) =>
    h.evidence.filter((i) => demo.evidence[i].side === side);
  return (
    <div className="slide hold">
      <h1>{h.headline}</h1>
      <p className="stop">{h.call}</p>
      <p className="big">{h.line}</p>
      <p className="tally">{h.count_line}</p>
      <div className="two">
        {h.sides.map(({ side, heading }) => {
          const ids = by(side);
          if (!ids.length) return null;
          return (
            <div className="side" key={side}>
              <h2>{heading}</h2>
              <Bit e={demo.evidence[ids[0]]} />
              {ids.length > 1 ? (
                <button
                  type="button"
                  className="all"
                  onClick={() =>
                    open({
                      title: h.headline,
                      ids: h.evidence,
                      facts: [],
                      against: [],
                      heads: [
                        h.sides.find((x) => x.side === "supports")?.heading ??
                          "For",
                        h.sides.find((x) => x.side === "opposes")?.heading ??
                          "Against",
                      ],
                    })
                  }
                >
                  See both sides
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mid">{h.changes_our_mind}</p>
    </div>
  );
}

function Thursday({ demo }: { demo: Demo }) {
  const t = demo.thursday;
  return (
    <div className="slide thu">
      <div className="head">
        <h1>{t.title}</h1>
        {demo.reviewMode && t.recheck ? (
          <span className="lead">FIXTURES TO RECHECK</span>
        ) : null}
      </div>
      <div className="two">
        {t.fixtures.map((f) => (
          <div className="fx" key={f.match}>
            <b>{f.match}</b>
            <span>
              {f.venue}, {day(t.date_ist)}, {f.start_ist} IST
            </span>
            <span>Player: {f.player}</span>
          </div>
        ))}
      </div>
      <h2>{t.table_title}</h2>
      <table>
        <thead>
          <tr>
            <th>If this happens</th>
            <th>We suggest</th>
          </tr>
        </thead>
        <tbody>
          {t.rules.map(([a, b]) => (
            <tr key={a}>
              <td>{a}</td>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Pos = { slide: string; phase: number };

export function Deck({ demo }: { demo: Demo }) {
  const [pos, setPos] = useState<Pos>({ slide: "open", phase: 0 });
  const [hidden, setHidden] = useState<string[]>([]);
  const [open, setOpen] = useState<Open | null>(null);
  const picked = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const story = demo.stories.find((s) => s.id === pos.slide);
  const told = demo.stories.filter((s) => s.show_screen);

  const go = useCallback((slide: string, phase = 0) => {
    setOpen(null);
    picked.current = null;
    setPos({ slide, phase });
    window.history.replaceState(null, "", `#${slide}.${phase}`);
    window.scrollTo(0, 0);
    root.current?.focus({ preventScroll: true });
  }, []);
  const shut = useCallback(() => {
    setOpen(null);
    root.current?.focus({ preventScroll: true });
  }, []);

  const order = [
    "open",
    ...told.filter((s) => !hidden.includes(s.id)).map((s) => s.id),
    "hold",
    "thursday",
    "close",
  ];
  const step = (d: 1 | -1) => {
    if (open) return shut();
    const next = pos.phase + d;
    if (story && next >= 0 && next <= LAST) return go(pos.slide, next);
    // A story hidden after it was opened by number still has a place to go on from.
    const all = ["open", ...told.map((s) => s.id), "hold", "thursday", "close"];
    let i = all.indexOf(pos.slide) + d;
    while (all[i] && !order.includes(all[i])) i += d;
    if (all[i])
      go(all[i], d < 0 && told.some((s) => s.id === all[i]) ? LAST : 0);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: read the address once, on load
  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const [slide, phase] = window.location.hash.slice(1).split(".");
    const p = Number(phase);
    const isStory = told.some((s) => s.id === slide);
    if (isStory || ["hold", "thursday", "close"].includes(slide))
      setPos({
        slide,
        phase: isStory && p > 0 ? Math.min(Math.floor(p), LAST) : 0,
      });
  }, []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const onControl = (e.target as HTMLElement).closest?.("a,button");
      const k = e.key.toLowerCase();
      if (k === "arrowright" || (k === " " && !onControl)) {
        e.preventDefault();
        step(1);
      } else if (k === "arrowleft") {
        e.preventDefault();
        step(-1);
      } else if (k === "escape") shut();
      else if (k === "h") go("hold");
      else if (k === "t") go("thursday");
      else if (/^[123]$/.test(k)) {
        const s = demo.stories[Number(k) - 1];
        if (s?.show_screen) go(s.id);
      } else if (k === "d" && pos.slide === "open" && picked.current) {
        const id = picked.current;
        picked.current = null;
        setHidden((x) => [...x, id]);
        root.current?.focus({ preventScroll: true });
      } else if (k === "tab" && open) {
        const f = [
          ...document.querySelectorAll<HTMLElement>(
            ".d1 .panel a,.d1 .panel button",
          ),
        ];
        const edge = e.shiftKey ? f[0] : f[f.length - 1];
        if (
          document.activeElement === edge ||
          !f.includes(document.activeElement as HTMLElement)
        ) {
          e.preventDefault();
          (e.shiftKey ? f[f.length - 1] : f[0])?.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the keys are handled on the window
    // biome-ignore lint/a11y/noStaticElementInteractions: a click anywhere is the presenter's "next"
    <div
      className="d1"
      ref={root}
      tabIndex={-1}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("a,button,.panel")) step(1);
      }}
    >
      <style>{CSS}</style>
      <main className="stage" inert={!!open}>
        {pos.slide === "open" ? (
          <div className="slide open">
            <h1>{demo.opening.title}</h1>
            <div className="cards">
              {demo.stories
                .filter((s) => !hidden.includes(s.id))
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!s.show_screen}
                    onMouseEnter={() => {
                      picked.current = s.id;
                    }}
                    onFocus={() => {
                      picked.current = s.id;
                    }}
                    onClick={() => go(s.id)}
                  >
                    <b>{s.headline}</b>
                    <span>{s.card_line}</span>
                  </button>
                ))}
            </div>
            <button type="button" className="quiet" onClick={() => go("hold")}>
              {demo.opening.leave}
            </button>
            <p className="meta">
              Collected {demo.meta.collection_window}, with a few older posts
              and match records. {demo.meta.sources_covered.join(", ")}.{" "}
              {demo.meta.languages_covered.join(" and ")}.
            </p>
          </div>
        ) : null}
        {story ? (
          <StoryScreen demo={demo} s={story} phase={pos.phase} open={setOpen} />
        ) : null}
        {pos.slide === "hold" ? <Hold demo={demo} open={setOpen} /> : null}
        {pos.slide === "thursday" ? <Thursday demo={demo} /> : null}
        {pos.slide === "close" ? (
          <div className="slide close">
            <h1>{demo.close.line}</h1>
            <h2>{demo.close.ask}</h2>
            <p>{demo.close.under}</p>
          </div>
        ) : null}
        <footer>
          <span>{demo.footer}</span>
          {demo.reviewMode ? (
            <span className="lead">REVIEW COPY, NOT FOR THE MEETING</span>
          ) : null}
        </footer>
      </main>
      {open ? <Drawer demo={demo} open={open} close={shut} /> : null}
    </div>
  );
}
