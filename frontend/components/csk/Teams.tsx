"use client";

import { useCsk } from "./state";
import { Bar, crore, many, num, Panel, Rupee, Sources, usePosts } from "./ui";

const ABOUT = {
  cricket: "mostly about their cricket",
  price: "mostly about the price",
  welcome: "mostly good wishes",
};

export function Teams() {
  const { b } = useCsk();
  const former = b.fan?.former;
  const { teams, contrasts, purse } = b.facts;
  const matched = teams.filter((t) => t.lost);
  const talk = b.fan?.talk ?? [];
  const { overs } = b.facts;
  const posts = usePosts();
  const name = (id: string) => teams.find((t) => t.id === id)?.name ?? id;
  return (
    <>
      <section className="hero">
        <div>
          <h1>Who bowls the last overs? CSK and Rajasthan side by side</h1>
          <p>
            Both clubs bought pace bowlers. What did fans want to know, and what
            did each club explain?
          </p>
        </div>
        <div className="tiles">
          {overs.sides.map((x) => (
            <div key={x.team}>
              <b className="mono">
                <Rupee n={x.spent} />
              </b>
              <span>
                crore on {x.on}, {name(x.team)}
              </span>
            </div>
          ))}
        </div>
      </section>
      <Panel title={overs.question} tag="both">
        <div className="two sides">
          {overs.sides.map((x) => {
            const ph = b.fan?.phases.find((y) => y.team === x.team);
            const thin = b.fan?.phasesThin.find((y) => y.team === x.team);
            return (
              <article key={x.team} className={x.team === "csk" ? "us" : ""}>
                <h3>{name(x.team)}</h3>
                <div className="pt">
                  <span>
                    {ph
                      ? `What fans mention · ${num(ph.any)} ${posts}`
                      : "What fans mention"}
                  </span>
                  {ph ? (
                    <div className="bars">
                      {ph.by.map((y) => (
                        <Bar
                          key={y.name}
                          label={y.name}
                          value={y.n}
                          max={ph.any}
                          shown={`${Math.round((y.n / ph.any) * 100)}%`}
                          hot={x.team === "csk"}
                        />
                      ))}
                    </div>
                  ) : (
                    <p>
                      {thin
                        ? `${thin.any ? `Only ${num(thin.any)}` : "None"} of ${many(thin.of, posts)} ${thin.any === 1 ? "names" : "name"} a part of the innings. Too few to compare`
                        : "No fan posts read yet"}
                    </p>
                  )}
                </div>
                <div className="pt">
                  <span>Who came in</span>
                  <p>{x.buys}</p>
                </div>
                <div className="pt">
                  <span>What the club explained</span>
                  <p>{x.club}</p>
                </div>
                <div className="pt">
                  <span>An independent view</span>
                  <p>{x.reaction}</p>
                </div>
              </article>
            );
          })}
        </div>
        <p className="lesson">{overs.decision}</p>
        <p>
          {overs.moves}.
          {former?.n
            ? ` ${many(former.n, posts)} by Rajasthan fans mention one of them${former.about ? `, ${ABOUT[former.about]}` : ". What they ask is not clear yet"}.`
            : ""}
        </p>
        <p className="note">
          Each team's own communities, 16 Dec onwards. A post can name more than
          one part of the innings. A few threads cannot show a team-wide
          difference.
        </p>
      </Panel>
      <Panel title="Three teams that lost an overseas player" tag="mixed">
        <div className="match">
          {matched.map((t) => {
            const open = purse.overseasMax - t.overseas;
            return (
              <article key={t.id} className={t.id === "csk" ? "us" : ""}>
                <h3>{t.name}</h3>
                <dl>
                  <dt>Lost before the auction</dt>
                  <dd>{t.lost?.player}</dd>
                  <dt>Money returned</dt>
                  <dd>{crore(t.lost?.returned ?? 0)}</dd>
                  <dt>Overseas places</dt>
                  <dd>
                    <span
                      className="slots"
                      role="img"
                      aria-label={`${t.overseas} of ${purse.overseasMax} filled`}
                    >
                      {Array.from({ length: purse.overseasMax }, (_, i) => (
                        <i
                          // biome-ignore lint/suspicious/noArrayIndexKey: fixed places, never reordered
                          key={i}
                          className={i < t.overseas ? "in" : ""}
                        />
                      ))}
                    </span>
                    {open ? `${open} open` : "All filled"}
                  </dd>
                </dl>
              </article>
            );
          })}
        </div>
        <p className="note">
          Lucknow is the closest case to CSK here: two overseas places still
          open. The withdrawals are press reports.
        </p>
      </Panel>
      {b.fan ? (
        <Panel title="Role or money, by team" tag="fans">
          {talk.length ? (
            <div className={`mini${talk.length === 4 ? " four" : ""}`}>
              {talk.map((t) => (
                <div key={t.team}>
                  <b className="mono">{Math.round((t.role / t.any) * 100)}%</b>
                  <span>
                    {name(t.team)}, {num(t.role)} of {num(t.any)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
          <p className="note">
            Posts that mention the role, out of posts on role or money. Each
            team's own communities, from 16 Dec.
            {b.fan?.thin.length
              ? ` Not enough posts to say: ${b.fan.thin.map(name).join(", ")}.`
              : ""}
          </p>
        </Panel>
      ) : null}
      <div className="two">
        <Panel title="Purse left after the auction, ₹ crore" tag="official">
          <div className="bars">
            {teams.map((t) => (
              <Bar
                key={t.id}
                label={t.name}
                value={t.left}
                max={teams[0].left}
                shown={num(t.left)}
                hot={t.id === "csk"}
              />
            ))}
          </div>
        </Panel>
        <Panel title="What others can teach" tag="mixed">
          <ul className="said">
            {contrasts.map((c) => (
              <li key={c.team}>
                <span className="when">{c.team}</span>
                <b>{c.fact}</b>
                <p>{c.ask}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <p className="note">
        {b.fan
          ? `Fan posts read for: ${b.fan.read.map(name).join(", ")}. Other teams' fans are not covered yet.`
          : "No team's fan posts are loaded yet."}
      </p>
      <Sources
        ids={[
          "ipl",
          "outlook",
          "khelnow",
          "gulf",
          "rcb",
          "rr",
          "rrcontest",
          "samson",
          "deshpande",
          "zaheerpace",
          "ashwin",
          "srikkanth",
        ]}
      />
    </>
  );
}
