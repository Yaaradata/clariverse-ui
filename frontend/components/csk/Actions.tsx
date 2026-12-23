"use client";

import Link from "next/link";

import { useCsk } from "./state";
import { BASE, Decide, many, Sources, Status, usePosts } from "./ui";

const TEAMS = [
  ["Digital", "Make, recut or skip"],
  ["Marketing", "Say, hold or watch"],
] as const;

/** Who answers what, from the brief: one public position, and cricket detail stays with the cricket staff. */
const ASKED = [
  ["About the purse", "The managing director has already explained it"],
  ["About a trade", "Point to his dated statement, once checked as current"],
  ["About roles or selection", "Leave it to the head coach"],
] as const;

export function Actions() {
  const { b, choices } = useCsk();
  const posts = usePosts();
  const size = (id: string) => b.fan?.signals[id].posts ?? 0;
  const done = b.signals.filter((s) => choices[s.id]).length;
  // Both columns share the same rows, so cards line up across the two teams.
  const owned = (team: string) =>
    b.signals.filter((s) => s.owner === team).length;
  const rows = Math.max(owned("Digital"), owned("Marketing"));
  return (
    <>
      <section className="hero slim">
        <div>
          <h1>Who does what tomorrow</h1>
          <p>
            {["Make", "Recut", "Skip", "Hold", "Watch"]
              .map(
                (v) =>
                  `${b.signals.filter((s) => s.action === v).length} to ${v.toLowerCase()}`,
              )
              .join(", ")}
            . One thing to say if asked.
          </p>
        </div>
        <div className="tiles">
          <div>
            <b className="mono">
              {done} of {b.signals.length}
            </b>
            <span>decided in this session</span>
          </div>
        </div>
      </section>
      <div className="two teams">
        {TEAMS.map(([team, verbs]) => (
          <section
            className="panel"
            key={team}
            style={{ gridRow: `span ${rows + 1}` }}
          >
            <div className="panel-h">
              <h2>{team}</h2>
              <span className="when">{verbs} · LiSN's reading</span>
            </div>
            {b.signals
              .filter((s) => s.owner === team)
              .sort((x, y) => size(y.id) - size(x.id))
              .map((s, i) => (
                <article className={`act b-${s.kind}`} key={s.id}>
                  <span className={`verb k-${s.kind}`}>{s.action}</span>
                  <div>
                    <h3>
                      <Link href={`${BASE}/signal/${s.id}`}>{s.call}</Link>
                    </h3>
                    <p>
                      <b>Why</b> {s.changed}
                    </p>
                    {b.fan ? (
                      <p>
                        <b>Rank</b> No. {i + 1} for {team},{" "}
                        {many(size(s.id), posts)}
                      </p>
                    ) : null}
                    {s.format ? (
                      <p>
                        <b>Format</b> {s.format}
                      </p>
                    ) : null}
                    <p>
                      <b>Sign-off to confirm</b> {s.approval}
                    </p>
                    <p>
                      <b>Proposed date</b> {s.deadline}, look again by{" "}
                      {s.expires}
                    </p>
                    <Status s={s} />
                    <Decide s={s} />
                  </div>
                </article>
              ))}
          </section>
        ))}
      </div>
      <section className="panel">
        <div className="panel-h">
          <h2>If the question comes up</h2>
          <span className="when">Marketing says · LiSN's reading</span>
        </div>
        <ul className="said voices n3">
          {ASKED.map(([when, say]) => (
            <li key={when}>
              <span className="when">{when}</span>
              <b>{say}</b>
            </li>
          ))}
        </ul>
      </section>
      <Sources ids={b.signals.flatMap((s) => s.src)} />
    </>
  );
}
