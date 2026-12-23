"use client";

import { useState } from "react";

import type { Lens, StageId } from "@/lib/csk/types";

import { useCsk } from "./state";
import { many, Panel, usePosts } from "./ui";

type View = "all" | "fans" | Lens;
const VIEWS: [View, string][] = [
  ["all", "Everything"],
  ["fans", "Fans"],
  ["voice", "Cricket voices"],
  ["csk", "CSK"],
  ["cricket", "Cricket"],
];

/** One dated timeline. The reader switches between fans, cricket voices, CSK and verified cricket events. */
export function Timeline() {
  const { b } = useCsk();
  const posts = usePosts();
  const [view, setView] = useState<View>("all");
  const fan = b.fan;
  const before = fan?.coverage.before ?? { any: 0, role: 0, money: 0 };
  const top = (id: StageId) =>
    fan &&
    [...b.signals].sort(
      (x, y) => fan.signals[y.id].periods[id] - fan.signals[x.id].periods[id],
    )[0];
  return (
    <Panel title="Before, auction day and since" tag="both">
      {/* biome-ignore lint/a11y/useSemanticElements: a segmented button group, not a form fieldset */}
      <div className="seg lens" role="group" aria-label="Show on the timeline">
        {VIEWS.filter(([id]) => id !== "fans" || fan).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <ol className="track">
        {b.facts.stages.map((st) => {
          const items = b.facts.events.filter(
            (e) => e.stage === st.id && (view === "all" || view === e.lens),
          );
          const asked = top(st.id);
          return (
            <li key={st.id}>
              <span className="when">{st.dates}</span>
              <b>{st.label}</b>
              {items.map((e) => (
                <p key={e.text} className={`ev l-${e.lens}`}>
                  <a
                    href={b.facts.sources[e.src].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={b.facts.sources[e.src].label}
                  >
                    {e.text}
                  </a>
                  <span className="when">
                    {e.date}
                    {e.date.startsWith("Reported")
                      ? ""
                      : ` · ${b.facts.sources[e.src].kind}`}
                  </span>
                </p>
              ))}
              {(view === "all" || view === "fans") &&
              fan &&
              asked &&
              (st.id === "pre"
                ? before.any >= 30
                : fan.signals[asked.id].periods[st.id] > 0) ? (
                <p className="ev l-fans">
                  <span>
                    {st.id === "pre"
                      ? before.role > before.money
                        ? "Fans talked most about the job to fill"
                        : "Fans talked most about the money to spend"
                      : `Most mentioned: ${asked.question}`}
                  </span>
                  <span className="when">
                    {many(
                      st.id === "pre"
                        ? Math.max(before.role, before.money)
                        : fan.signals[asked.id].periods[st.id],
                      posts,
                    )}
                  </span>
                </p>
              ) : null}
              {(view === "all" || view === "fans") &&
              fan &&
              fan.coverage.periods[st.id] === 0 ? (
                <p className="note">Fan posts not covered for these dates</p>
              ) : null}
              {items.length || view === "fans" ? null : (
                <p className="note">Nothing found in public sources</p>
              )}
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
