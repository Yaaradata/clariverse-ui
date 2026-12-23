"use client";

import { useCsk } from "./state";
import { Bar, num, Panel } from "./ui";

/** What CSK's own Instagram posts showed: the arrivals' best welcomes, and posts that ask fans to choose. */
export function Own() {
  const { b } = useCsk();
  const own = b.fan?.own;
  if (!own) return null;
  const { best, choose, usual } = own;
  return (
    <div className="two">
      <Panel title="Which welcome fans liked most" tag="own">
        <p>
          {best[0].name} came first. Likes show warmth, not a view on cricket.
        </p>
        <div className="bars tall">
          {best.map((x, i) => (
            <Bar
              key={x.id}
              label={x.name}
              value={x.likes}
              max={best[0].likes}
              shown={num(x.likes)}
              hot={i === 0}
            />
          ))}
        </div>
        <p className="note">
          Likes on the most-liked Instagram post about each arrival alone, since
          16 Dec.
        </p>
      </Panel>
      <Panel title="What gets fans talking" tag="own">
        <p>Asking fans to name or choose a player.</p>
        <div className="bars tall">
          {choose.items.map((x) => (
            <Bar
              key={x.url}
              label={x.label}
              value={x.comments}
              max={choose.items[0].comments}
              shown={num(x.comments)}
              hot
            />
          ))}
          <Bar
            label="A usual post"
            value={usual.comments}
            max={choose.items[0].comments}
            shown={num(usual.comments)}
          />
        </div>
        <p className="note">
          Comments on CSK's Instagram posts since 1 Dec. Likes on these were
          about usual or lower, so the gain is in replies.
        </p>
      </Panel>
    </div>
  );
}

const TALK = [
  ["money", "raised the money"],
  ["role", "raised Livingstone's job"],
  ["lineup", "wrote their own CSK side"],
] as const;

export const share = (n: number, all: number) =>
  `${((n / all) * 100).toFixed(1)}%`;

/** How the talk changed from auction day to now, as a share of people commenting. */
export function Moved() {
  const { b } = useCsk();
  const m = b.fan?.moved;
  if (!m) return null;
  const from = m[0];
  const to = m[m.length - 1];
  if (!from.all || !to.all) return null;
  return (
    <Panel title="What moved since auction day" tag="fans">
      <div className="mini moved">
        {TALK.map(([k, label]) => (
          <div key={k}>
            <b className="mono">
              {share(from[k], from.all)} → {share(to[k], to.all)}
            </b>
            <span>
              {label}: {num(from[k])} people, then {num(to[k])}
            </span>
          </div>
        ))}
      </div>
      <p className="note">
        Auction day, then 19 Dec onwards. Out of {num(from.all)} and{" "}
        {num(to.all)} people commenting in CSK communities.
      </p>
    </Panel>
  );
}
