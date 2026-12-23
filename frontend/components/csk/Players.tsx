"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import type { Player } from "@/lib/csk/types";

import { useCsk } from "./state";
import { BASE, crore, many, num, Panel, Sources, usePosts } from "./ui";

function Tile({ p }: { p: Player }) {
  const { b } = useCsk();
  const posts = usePosts();
  const m = p.form[0];
  const fan = b.fan?.players[p.id];
  const side = b.fan?.lineups;
  const inSide = side?.names.find(
    (x) => x.buy === p.id || p.name.split(" ").includes(x.name),
  );
  return (
    <article className={`pcard${m ? "" : " quiet"}`}>
      <h3>
        {p.signal ? (
          <Link href={`${BASE}/signal/${p.signal}`}>
            {p.name} <ArrowRight size={15} />
          </Link>
        ) : (
          p.name
        )}
      </h3>
      <span className="when">
        {p.price === null ? "Retained" : crore(p.price)} ·{" "}
        {p.team ?? "side to confirm"}
      </span>
      <div className="pt">
        <span>
          {m?.date === "16 Dec 2026" ? "On auction day" : "Since the auction"}
        </span>
        {m ? (
          <p className="form">
            {m.soft ? (
              <span className="soft">{m.soft}</span>
            ) : (
              <b className="mono">{m.figure}</b>
            )}
            <span>
              {m.vs ? `v ${m.vs}, ` : ""}
              {m.date}
              {m.live ? ", in progress" : ""} ·{" "}
              <a
                href={b.facts.sources[m.src].url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {m.src === "csk21" ? "CSK's post" : b.facts.sources[m.src].kind}
              </a>
              {m.also ? `. ${m.also}` : ""}
            </span>
          </p>
        ) : (
          <p>No scorecard found</p>
        )}
      </div>
      <div className="pt">
        <span>With fans</span>
        <p>
          {side && inSide
            ? `In ${num(inSide.n)} of ${num(side.people)} fans' own sides`
            : "To check against fan posts"}
        </p>
        {fan ? <em>{many(fan.since, posts)} since the auction</em> : null}
      </div>
      <div className="pt">
        <span>Best Instagram post</span>
        {fan?.best ? (
          <p>
            <a href={fan.best.url} target="_blank" rel="noopener noreferrer">
              {num(fan.best.likes)} likes
            </a>
            , {fan.best.date}
          </p>
        ) : (
          <p>None found on his own</p>
        )}
      </div>
      <div className="pt">
        <span>To find out</span>
        <p>{p.question}</p>
      </div>
      <p className="next">{p.next}</p>
    </article>
  );
}

export function Players() {
  const { b } = useCsk();
  const all = b.facts.players;
  const { match } = b.facts;
  // The headline is about one match, so it shows that match's figures even when a later scorecard is loaded.
  const pair = match.by.flatMap((id) => {
    const p = all.find((x) => x.id === id);
    const m = p?.form.find((x) => x.date === match.date && x.vs === match.vs);
    return p && m ? [{ p, m }] : [];
  });
  const both = pair.length === match.by.length;
  return (
    <>
      <section className="hero duo">
        <div>
          <h1>{both ? match.title : "How the seven arrivals are doing"}</h1>
          <p>{both ? match.text : "Figures come from public scorecards."}</p>
        </div>
        <div className="tiles">
          {pair.map(({ p, m }) => (
            <div key={p.id}>
              <b className="mono" data-metric={`form-${p.id}`}>
                {m.figure}
              </b>
              <span>
                {p.name} · {m.note.toLowerCase()}
              </span>
              <em>
                {p.price === null ? "Retained" : `Bought for ${crore(p.price)}`}
              </em>
            </div>
          ))}
        </div>
      </section>
      <Panel title="The seven arrivals" tag="players">
        <div className="pgrid">
          {all
            .filter((p) => p.group === "buy")
            .map((p) => (
              <Tile key={p.id} p={p} />
            ))}
          <aside className="pcard key">
            <h3>Reading these</h3>
            <span className="when">Mostly Vijay Hazare Trophy, 50 overs</span>
            <div className="pt">
              <span>The figures</span>
              <p>* means not out. 3/30 is three wickets for 30 runs</p>
            </div>
            <div className="pt">
              <span>What they cannot show</span>
              <p>T20 form, or who should play</p>
            </div>
          </aside>
        </div>
      </Panel>
      <Panel title="Already at CSK" tag="players">
        <div className="pgrid of3">
          {all
            .filter((p) => p.group === "retained")
            .map((p) => (
              <Tile key={p.id} p={p} />
            ))}
        </div>
      </Panel>
      <Sources
        ids={[
          ...all.flatMap((p) => p.form.map((m) => m.src)),
          "squads",
          "squad",
        ]}
      />
    </>
  );
}
