"use client";

import { useCsk } from "./state";
import { Bar, num, Panel } from "./ui";

const SHOWN = 8;
const WORD = ["None", "One", "Two", "Three", "Four", "Five"];

/** How many people named each player before the auction, with CSK's buys marked. */
export function Wish() {
  const { b } = useCsk();
  const w = b.fan?.wish;
  if (!w) return null;
  const top = w.names.slice(0, SHOWN);
  const five = top.slice(0, 5).filter((x) => x.buy).length;
  const all = top.filter((x) => x.buy);
  return (
    <Panel title="Who fans named before the auction" tag="fans">
      <p>
        {WORD[five]} of the five most named players came to CSK.
        {all.length
          ? ` ${all.map((x) => x.name).join(" and ")} did, from the top ${SHOWN}.`
          : ""}
      </p>
      <div className="bars wide named">
        {top.map((x) => (
          <Bar
            key={x.name}
            label={x.buy ? `${x.name}, bought` : x.name}
            value={x.n}
            max={top[0].n}
            shown={`${num(x.n)} people`}
            hot={!!x.buy}
          />
        ))}
      </div>
      <p className="note">
        {num(w.people)} people commented in CSK communities from 1 Dec until the
        auction began. Naming a player does not always mean wanting him.
      </p>
    </Panel>
  );
}
