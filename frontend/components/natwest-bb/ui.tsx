"use client";

import Link from "next/link";
import { type ReactNode, useEffect } from "react";

import type { LayerId, Quote } from "@/lib/natwest-bb/types";

import { type Choice, useBB } from "./state";

export const LAYER_TEXT = {
  public: "Public real",
  internal: "Internal illustrative",
  synthetic: "Synthetic example",
} as const;

/** The layer tags of brief §2 (solid public, dashed internal) plus a dotted tag for synthetic examples (NW-D130). */
export function Layer({ layer }: { layer: LayerId }) {
  return <span className={`layer layer-${layer}`}>{LAYER_TEXT[layer]}</span>;
}

/** Brief §2: every public panel shows its item count. */
export function Count({ n, what = "items" }: { n: number; what?: string }) {
  return (
    <span className="count">
      from {n} {n === 1 ? what.replace(/s$/, "") : what}
    </span>
  );
}

export function Panel({
  title,
  layers,
  count,
  children,
  id,
}: {
  title: string;
  layers: LayerId[];
  count?: ReactNode;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section className="panel" id={id}>
      <div className="panel-h">
        <h3>{title}</h3>
        <div className="chips">
          {count}
          {layers.map((l) => (
            <Layer key={l} layer={l} />
          ))}
        </div>
      </div>
      {children}
    </section>
  );
}

export function QuoteCard({ q, tag }: { q: Quote; tag?: string }) {
  return (
    <figure className="quote" style={{ margin: 0 }}>
      <q>{q.text}</q>
      <figcaption className="src">
        {q.source}, {q.dateLabel}
        {tag ? ` · Job affected: ${tag}` : ""}
      </figcaption>
    </figure>
  );
}

const CHOICE_LABEL: Record<Choice, string> = {
  accepted: "Accepted, and logged in Decisions",
  reassigned: "Assigned to someone else",
  not_taken: "Not now",
};

/** Accept / Assign to someone else / Not now. A choice is kept for this browser session only. */
export function Decide({ id }: { id: string }) {
  const { choices, decide } = useBB();
  const c = choices[id];
  if (c)
    return (
      <div className="ia-row">
        <span className={`pill${c === "accepted" ? " is-fixed" : ""}`}>
          {CHOICE_LABEL[c]}
        </span>
        <button
          type="button"
          className="linkbtn small"
          onClick={() => decide(id, null)}
        >
          Change
        </button>
      </div>
    );
  return (
    <div className="ia-row">
      <button
        type="button"
        className="btn small"
        onClick={() => decide(id, "accepted")}
      >
        Accept
      </button>
      <button
        type="button"
        className="btn small ghost"
        onClick={() => decide(id, "reassigned")}
      >
        Assign to someone else
      </button>
      <button
        type="button"
        className="btn small ghost"
        onClick={() => decide(id, "not_taken")}
      >
        Not now
      </button>
    </div>
  );
}

/** The recommendation block: the question, the owner role, the buttons and what to watch. */
export function Recommendation({
  id,
  question,
  owner,
  watch,
  extra,
}: {
  id: string;
  question: string;
  owner: string;
  watch: string;
  extra?: ReactNode;
}) {
  return (
    <section className="decbar" id="recommendation">
      <div className="ia-t">Recommendation</div>
      <p className="recq">{question}</p>
      <div className="decfoot">
        <span>
          <span className="muted">Owner: </span>
          {owner}
        </span>
        <span>
          <span className="muted">What to watch: </span>
          {watch}
        </span>
      </div>
      {extra}
      <Decide id={id} />
      <div className="ia-cap">
        LiSN recommends. People decide. Nothing is sent to customers.
      </div>
    </section>
  );
}

/** A small weekly line for the register: one series, no axis. */
export function Spark({ data }: { data: number[] }) {
  const w = 110;
  const h = 30;
  const max = Math.max(...data, 1);
  const pts = data.map(
    (v, i) =>
      `${(i / Math.max(1, data.length - 1)) * w},${h - 3 - (v / max) * (h - 6)}`,
  );
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Weekly items: ${data.join(", ")}`}
    >
      <title>{`Weekly items: ${data.join(", ")}`}</title>
      <polygon
        points={`0,${h} ${pts.join(" ")} ${w},${h}`}
        fill="url(#v3-area-cyan)"
      />
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke="var(--cyan)"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function plural(n: number, one: string, many?: string) {
  return `${n} ${n === 1 ? one : (many ?? `${one}s`)}`;
}

const SCROLL_KEY = "bb-scroll";

/**
 * A link to a section on another screen. It never puts a #hash in the URL: after a hash navigation the App Router
 * treated the rail's plain "/signal-brief-bb" link as a hash-only change and did nothing (handoff QA, 14 Dec 2026).
 * The target is handed over in sessionStorage and scrolled to by useScrollTarget on arrival.
 */
export function SectionLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const [path, target] = href.split("#");
  return (
    <Link
      href={path}
      className={className}
      onClick={() => {
        if (target) sessionStorage.setItem(SCROLL_KEY, target);
      }}
    >
      {children}
    </Link>
  );
}

/** On the screen that owns the sections: scroll to the section a SectionLink asked for, once. */
export function useScrollTarget() {
  useEffect(() => {
    const t = sessionStorage.getItem(SCROLL_KEY);
    if (!t) return;
    sessionStorage.removeItem(SCROLL_KEY);
    // the router scrolls to the top after a navigation, so scroll again once it has
    const go = () =>
      document.getElementById(t)?.scrollIntoView({ block: "start" });
    requestAnimationFrame(go);
    const timer = setTimeout(go, 250);
    return () => clearTimeout(timer);
  }, []);
}
