"use client";

import { Clapperboard, Hand, Megaphone } from "lucide-react";
import type { ReactNode } from "react";

import type { Kind, Signal } from "@/lib/csk/types";

import { type Choice, useCsk } from "./state";

export const BASE = "/csk-pulse";

const KIND: Record<Kind, { label: string; icon: ReactNode }> = {
  explain: { label: "Explain", icon: <Megaphone size={15} /> },
  make: { label: "Make", icon: <Clapperboard size={15} /> },
  hold: { label: "Leave alone", icon: <Hand size={15} /> },
};

export function KindTag({ kind }: { kind: Kind }) {
  return (
    <span className={`kind k-${kind}`}>
      {KIND[kind].icon}
      {KIND[kind].label}
    </span>
  );
}

const TAG = {
  official: "Public · official",
  reported: "Public · reported",
  scorecard: "Public · scorecards",
  mixed: "Public · official and reported",
  fans: "Public · fan posts",
  own: "Public · CSK on Instagram",
  players: "Public · scorecards and fan posts",
  lisn: "LiSN's reading",
  both: "Public · facts and fan posts",
} as const;

export function Panel({
  title,
  tag,
  children,
  className = "",
}: {
  title: string;
  tag?: keyof typeof TAG;
  children: ReactNode;
  className?: string;
}) {
  const { b } = useCsk();
  const made = b.state !== "loaded" && b.fan;
  const label =
    tag === "fans" && made
      ? "Sample · not real posts"
      : tag === "players" && made
        ? "Public scorecards · sample fan posts"
        : tag === "both" && made
          ? "Public facts · sample posts"
          : tag === "both" && !b.fan
            ? TAG.mixed
            : tag === "players" && !b.fan
              ? TAG.scorecard
              : tag && TAG[tag];
  return (
    <section className={`panel ${className}`}>
      <div className="panel-h">
        <h2>{title}</h2>
        {label ? (
          <span className={`tag${label.includes("ample") ? " smp" : ""}`}>
            {label}
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export const crore = (n: number) =>
  n < 1
    ? `₹${Math.round(n * 100)} lakh`
    : `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })} crore`;
/** A large rupee figure: the sign is set smaller than the digits. */
export function Rupee({ n }: { n: number }) {
  return (
    <>
      <small>₹</small>
      {n}
    </>
  );
}
export const num = (n: number) => n.toLocaleString("en-IN");

/** "fan posts", or "sample posts" while the crawl is not loaded. */
export function usePosts() {
  const { b } = useCsk();
  return b.state === "sample" || b.state === "test"
    ? "sample posts"
    : "fan posts";
}

/** "1 sample post", "12 sample posts". */
export const many = (n: number, posts: string) =>
  `${num(n)} ${n === 1 ? posts.replace(/s$/, "") : posts}`;

/** What the evidence says about a signal, in words. A person confirms it; the count alone only suggests. */
export function useStatus(s: Signal) {
  const { b } = useCsk();
  const v = b.fan?.signals[s.id].verdict.result;
  const posts = usePosts();
  const Posts = posts[0].toUpperCase() + posts.slice(1);
  if (b.state === "loaded" && s.confirmed !== null)
    return s.confirmed
      ? { cls: "st-yes", text: "Confirmed by fan posts" }
      : { cls: "st-no", text: s.test.no ?? "Not backed by fan posts" };
  if (v === "yes") return { cls: "st-yes", text: `${Posts} point this way` };
  if (v === "no")
    return {
      cls: "st-no",
      text: s.test.no ? `${s.test.no}` : `${Posts} do not back this. Drop it`,
    };
  if (v === "few")
    return {
      cls: "st-wait",
      text: `Too few ${posts}. An idea, not fan demand`,
    };
  return { cls: "st-wait", text: "To check against fan posts" };
}

export function Status({ s }: { s: Signal }) {
  const st = useStatus(s);
  return <span className={`status ${st.cls}`}>{st.text}</span>;
}

const CHOICES: [Choice, string][] = [
  ["act", "Act on it"],
  ["knew", "Already knew"],
  ["leave", "Leave it"],
];

/** The room's answer on a signal. Kept in this browser; nothing is sent or published. */
export function Decide({ s }: { s: Signal }) {
  const { choices, choose } = useCsk();
  return (
    // biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset
    <div
      className="seg decide"
      role="group"
      aria-label={`Your call on: ${s.question}`}
    >
      {CHOICES.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={choices[s.id] === id}
          onClick={() => choose(s.id, id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** Posts a day as a small line, for a card. */
export function Spark({ days, label }: { days: number[]; label: string }) {
  const max = Math.max(...days, 1);
  const pts = days
    .map(
      (v, i) =>
        `${(i / Math.max(1, days.length - 1)) * 200},${36 - (v / max) * 32}`,
    )
    .join(" ");
  return (
    <svg
      viewBox="0 0 200 38"
      preserveAspectRatio="none"
      className="spark"
      role="img"
      aria-label={label}
    >
      <polygon points={`0,38 ${pts} 200,38`} />
      <polyline points={pts} />
    </svg>
  );
}

/** One horizontal bar with its label and value. */
export function Bar({
  label,
  value,
  max,
  shown,
  hot,
}: {
  label: string;
  value: number;
  max: number;
  shown: string;
  hot?: boolean;
}) {
  return (
    <div className={`bar${hot ? " hot" : ""}`}>
      <span>{label}</span>
      <i>
        <b
          style={{
            width: `${value ? Math.max(0.8, (value / max) * 100) : 0}%`,
          }}
        />
      </i>
      <span className="mono">{shown}</span>
    </div>
  );
}

export function Sources({ ids }: { ids: (string | null | undefined)[] }) {
  const { b } = useCsk();
  const list = [...new Set(ids.filter((x): x is string => !!x))];
  return (
    <details className="sources">
      <summary>Sources for this screen ({list.length})</summary>
      <ul>
        {list.map((id) => (
          <li key={id}>
            <a
              href={b.facts.sources[id].url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {b.facts.sources[id].label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
