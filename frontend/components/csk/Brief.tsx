"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { Signal } from "@/lib/csk/types";

import { Moved, Own } from "./Own";
import { useCsk } from "./state";
import { Timeline } from "./Timeline";
import {
  BASE,
  Bar,
  Decide,
  KindTag,
  many,
  num,
  Panel,
  Sources,
  Spark,
  Status,
  usePosts,
} from "./ui";

function Card({ s }: { s: Signal }) {
  const { b } = useCsk();
  const fan = b.fan?.signals[s.id];
  const posts = usePosts();
  return (
    <article className={`scard b-${s.kind}`}>
      <div className="row">
        <KindTag kind={s.kind} />
        <span className="owner">{s.owner}</span>
      </div>
      <h2>{s.question}</h2>
      <p className="kinds">
        <span>{s.type}</span>
        <span>
          {fan ? `Confidence: ${fan.confidence.level}` : "Not scored"}
        </span>
      </p>
      <div className="figline">
        {fan ? (
          <>
            <p>
              <b className="mono">{num(fan.since)}</b> {posts} since the auction
            </p>
            <Spark
              days={fan.days}
              label={`${posts} a day since 1 Dec: ${s.question}`}
            />
          </>
        ) : null}
      </div>
      <div className="pt">
        <span>What changed</span>
        <p>{s.changed}</p>
      </div>
      <div className="pt">
        <span>Only CSK?</span>
        <p>{s.onlyUs}</p>
      </div>
      <div className="pt">
        <span>The call</span>
        <p className="call">{s.call}</p>
      </div>
      <Status s={s} />
      <Decide s={s} />
      <div className="foot">
        <Link className="go" href={`${BASE}/signal/${s.id}`}>
          Follow it <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

/** The three reads as plain text, to paste into a message. Nothing is sent from here. */
function Forward() {
  const { b } = useCsk();
  const posts = usePosts();
  const [done, setDone] = useState("");
  const text = [
    b.state === "loaded" ? "" : "SAMPLE FAN DATA, NOT REAL POSTS",
    ...b.signals
      .filter((s) => s.main)
      .map((s) => {
        const f = b.fan?.signals[s.id];
        return [
          s.question,
          f
            ? `How widely: ${many(f.since, posts)} since the auction. Confidence: ${f.confidence.level}`
            : "How widely: not checked yet",
          `Only CSK? ${s.onlyUs}`,
          `The call: ${s.call}`,
          `Owner: ${s.owner}`,
        ].join("\n");
      }),
  ]
    .filter(Boolean)
    .join("\n\n");
  return (
    <section className="panel forward">
      <div>
        <h2>One read to pass on</h2>
        <p>What is asked, how widely, if it is only CSK, and the call.</p>
      </div>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => setDone("Copied"),
            () => setDone("Copying is blocked in this browser"),
          )
        }
      >
        Copy this brief
      </button>
      <output>{done}</output>
    </section>
  );
}

function Basis() {
  const { b } = useCsk();
  const posts = usePosts();
  const c = b.fan?.coverage;
  if (!c) return null;
  const names = c.sources.map((x) => x.name);
  const missing = ["YouTube", "Instagram", "X", "Reddit"].filter(
    (x) => !names.includes(x),
  );
  return (
    <Panel title="What this is based on" tag="fans">
      <p>
        <b className="mono">{num(c.posts)}</b> {posts} in CSK communities. This
        is a part of what fans say, not every fan. Reddit leans English.
      </p>
      <div className="bars">
        {c.sources.map((x) => (
          <Bar
            key={x.name}
            label={x.name}
            value={x.n}
            max={c.posts}
            shown={num(x.n)}
          />
        ))}
        {c.langs.map((x) => (
          <Bar
            key={x.name}
            label={x.name}
            value={x.n}
            max={c.posts}
            shown={num(x.n)}
          />
        ))}
      </div>
      {c.partial ? <p className="note">{c.partial}</p> : null}
      <p className="note">
        Kept apart: {num(c.groups.rival_community)} in rival communities,{" "}
        {num(c.groups.neutral)} in neutral ones. Left out as abusive:{" "}
        {num(c.abusive)}.
        {missing.length ? ` Not covered: ${missing.join(", ")}.` : ""}
      </p>
    </Panel>
  );
}

const LEAD = {
  moved: [
    "The money talk has faded. More fans are building their own CSK side.",
    "Here is what to say, what to make and what to leave alone.",
  ],
  wait: [
    "Is the money talk really about who does the job?",
    "₹19.35 crore was left. The open question may be about a role, not the purse.",
  ],
  part: [
    "The posts we read have moved on from the money. They ask who does the job.",
    "There is little Tamil in this sample, so it does not speak for every fan.",
  ],
  yes: [
    "Your fans have moved on from what you spent. They are asking who does the job.",
    "Here is what to say, what to make and what to leave alone.",
  ],
  open: [
    "What your fans asked since the auction, and what to do about each",
    "Here is what to say, what to make and what to leave alone.",
  ],
  no: [
    "Your fans are still asking about the money.",
    "The managing director's answer is the one to reuse, if a reply is needed.",
  ],
};

export function Brief() {
  const { b } = useCsk();
  const main = b.signals.filter((s) => s.main);
  const rest = b.signals.filter((s) => !s.main);
  // The headline follows a person's confirmation in decisions.json, never the count alone.
  const c = main[0].confirmed;
  const money = b.fan?.signals["purse-again"]?.verdict.result === "yes";
  const yes = b.fan?.coverage.tamilSocial ? "yes" : "part";
  const own = b.fan?.own;
  const xi = b.fan?.lineups;
  const pick = xi?.names.find((x) => x.buy);
  const m = b.fan?.moved ?? [];
  const [from, to] = [m[0], m[m.length - 1]];
  const part = (k: "money" | "lineup", x: (typeof m)[number]) =>
    x.all ? x[k] / x.all : 0;
  const moved =
    !!from &&
    !!to &&
    part("money", to) < part("money", from) / 2 &&
    part("lineup", to) > part("lineup", from);
  const [h, sub] =
    LEAD[
      c === true
        ? moved
          ? "moved"
          : yes
        : c === false
          ? money
            ? "no"
            : "open"
          : "wait"
    ];
  return (
    <>
      <section className="hero">
        <div>
          {b.state === "sample" ? (
            <span className="smp">Sample headline</span>
          ) : null}
          <h1>{h}</h1>
          <p>{sub}</p>
        </div>
        <div className="tiles">
          {own?.top && own.top.url === own.best[0].url ? (
            <div>
              <b className="mono" data-metric="top-likes">
                {num(own.top.likes)}
              </b>
              <span>
                likes on {own.best[0].name}'s welcome, CSK's most-liked
                Instagram post since the auction
              </span>
            </div>
          ) : null}
          {own ? (
            <div>
              <b className="mono" data-metric="choose-times">
                {Math.floor(own.choose.comments / own.usual.comments)}×
              </b>
              <span>the usual comments when CSK asks fans to choose</span>
            </div>
          ) : null}
          {xi && pick ? (
            <div>
              <b className="mono" data-metric="top-pick">
                {num(pick.n)} of {num(xi.people)}
              </b>
              <span>
                fans' own sides include {pick.name}, the most of any arrival
              </span>
            </div>
          ) : null}
        </div>
      </section>
      <div className="three">
        {main.map((s) => (
          <Card key={s.id} s={s} />
        ))}
      </div>
      <Own />
      <Moved />
      <Forward />
      <Timeline />
      <div className={b.fan ? "two" : "one"}>
        <Panel title="Also being tracked" tag="mixed">
          <ul className="also">
            {rest.map((s) => (
              <li key={s.id}>
                <Link href={`${BASE}/signal/${s.id}`}>
                  <KindTag kind={s.kind} />
                  <span>
                    <b>{s.question}</b>
                    <em>{s.changed}</em>
                  </span>
                  <ArrowRight size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Basis />
      </div>
      <Sources
        ids={[
          ...b.facts.events.map((e) => e.src),
          ...b.signals.flatMap((s) => s.src),
        ]}
      />
    </>
  );
}
