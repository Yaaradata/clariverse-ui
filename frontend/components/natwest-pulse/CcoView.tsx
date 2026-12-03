"use client";

/**
 * Chief Customer Officer page (brief v2, NW-D103..NW-D114): nine sections in the Head of CX chrome. Commit 1 of the
 * build: the route and the empty sections; the instruments land in the next commits.
 */
import type { CcoFile } from "@/lib/natwest-pulse/cco";
import type { Bundle } from "@/lib/natwest-pulse/types";
import { Tile } from "./primitives";

export function CcoView(_props: { b: Bundle; cco: CcoFile }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Tile
        id="decide"
        prov="internal"
        tone="violet"
        title="What I must decide this week"
        sub="Three decisions LisN has routed to you, and what each day of waiting costs."
      >
        {null}
      </Tile>
      <Tile
        id="outcomes"
        prov="internal"
        tone="violet"
        title="Customer outcomes — Consumer Duty"
        sub="The four outcomes and the cross-cutting rule, by customer group. One number per cell says why."
      >
        {null}
      </Tile>
      <Tile
        id="peers"
        prov="internal"
        tone="cyan"
        title="Where we stand"
        sub="Published figures. NatWest against Lloyds, Barclays, HSBC UK, Monzo and Starling."
      >
        {null}
      </Tile>
      <Tile
        id="gap"
        prov="internal"
        tone="violet"
        title="The vulnerable-customer gap"
        sub="Where customers in vulnerable circumstances get a worse outcome than everyone else."
      >
        {null}
      </Tile>
      <Tile
        id="exposure"
        prov="internal"
        tone="red"
        title="Ombudsman exposure"
        sub="Every complaint on one register, from open to referred, and what each step is worth."
      >
        {null}
      </Tile>
      <Tile
        id="unlogged"
        prov="internal"
        tone="red"
        title="Complaints we have not logged"
        sub="Contacts that express dissatisfaction but are not on the register. The FCA counts any expression of dissatisfaction as a complaint."
      >
        {null}
      </Tile>
      <Tile
        id="failure-demand"
        prov="internal"
        tone="cyan"
        title="What failure demand is costing"
        sub="Contacts we should not have needed to take, priced by channel."
      >
        {null}
      </Tile>
      <Tile
        id="log"
        prov="internal"
        tone="green"
        title="Decisions, and what they did"
        sub="Every decision LisN recorded, and the metric it was meant to move, before and after."
      >
        {null}
      </Tile>
      <Tile
        id="board"
        prov="internal"
        tone="violet"
        title="What I would tell the board today"
        sub="Three sentences, each with its number and its owner."
      >
        {null}
      </Tile>
    </div>
  );
}
