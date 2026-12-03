import type { AskQA } from "./askAnswers";
import type { OmbudsmanBlock, PeriodId, PulseList } from "./periods";

/** Shape of data/out/natwest_pulse/cco.json (scripts/natwest_pulse/cco.py): the Chief Customer Officer page, NW-D103. */

export type DutyState = "strain" | "building" | "settling" | "quiet";

export type CcoDecisionCard = {
  id: string;
  status: "needs_decision" | "owner_acting";
  product: string;
  evidence: "public" | "internal";
  title: string;
  size: string;
  facts: string[];
  question: string | null;
  owner: string;
  confirmed: string | null;
  outcome: string;
  href: string | null;
};

export type CcoPeerTile = {
  id: string;
  title: string;
  numeral: string;
  caption: string;
  bars: { bank: string; value: number; label: string }[];
  lower_better: boolean;
  source: string;
  period: string;
};

export type CcoUnlogged = {
  now: { open: number; count: number; escalation: number; older: number };
  prev: { open: number; count: number; escalation: number; older: number };
  delta: number;
  delta_escalation: number;
  delta_older: number;
  share: number | null;
  escalation_share: number | null;
  older_share: number | null;
  rows: {
    id: string;
    ref: string;
    customer: string;
    product: string;
    category: string;
    text: string;
    owner: string;
    tags: string[];
  }[];
};

export type CcoFailure = {
  channels: { id: string; label: string; cost: number }[];
  rows: {
    id: string;
    label: string;
    by_channel: Record<string, number>;
    contacts: number;
    cost: number;
    series: number[];
  }[];
  total: {
    by_channel: Record<string, number>;
    contacts: number;
    cost: number;
    series: number[];
  };
  volume: number;
  share: number | null;
  delta: number;
  prev: number;
  cost_delta: number;
  top: { label: string; contacts: number; cost: number };
};

export type CcoBriefItem = {
  outcome: string;
  status: string;
  title: string;
  text: string;
  owner: string;
};

export type CcoPeriod = {
  id: PeriodId;
  compare: string;
  overlay: {
    compare_detail: string;
    lists: (PulseList & {
      contacts?: number;
      owner?: string;
      drivers?: { label: string; contacts: number }[];
    })[];
    bank_response: {
      n: number;
      m: number;
      pct: number | null;
      indicative: boolean;
      rows: {
        source: string;
        label: string;
        n: number;
        m: number;
        pct: number | null;
        indicative: boolean;
      }[];
    };
    high_impact_change_pct: number | null;
    high_impact_delta: number;
    ombudsman?: OmbudsmanBlock;
    external_change_pct?: number | null;
  };
  decisions: {
    need_you: number;
    owner_acting: number;
    moving: number;
    themes: number;
    since: { new: number; updates: number; unchanged: number };
    cards: CcoDecisionCard[];
    stable: {
      fixed: number;
      good_news: number;
      set_aside: number;
      settling: number;
      within_range: number;
      rows: { id: string; title: string; status: string }[];
    };
    pattern_outcomes: Record<string, string | null>;
  };
  unlogged: CcoUnlogged;
  failure: CcoFailure;
  brief: {
    needs_you: CcoBriefItem[];
    building: CcoBriefItem[];
    improving: CcoBriefItem[];
    retail: { breaking: number; hot: number };
  };
  ask: AskQA[];
};

export type CcoFile = {
  freeze: string;
  peers: { tiles: CcoPeerTile[] };
  deadline: {
    count: number;
    until: string;
    by_product: { id: string; label: string; count: number }[];
  };
  outcomes: {
    rows: {
      id: string;
      label: string;
      plain: string;
      all: DutyState;
      vulnerable: DutyState;
      evidence: string[];
      patterns: number;
      pattern_ids: string[];
      changed: string | null;
    }[];
  };
  log: {
    rows: {
      date: string;
      iso: string;
      who: string;
      decision: string;
      next: string;
    }[];
    track: string;
  };
  periods: Record<PeriodId, CcoPeriod>;
};
