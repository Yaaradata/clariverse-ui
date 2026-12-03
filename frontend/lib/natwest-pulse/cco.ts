import type { AskQA } from "./askAnswers";
import type { PeriodId } from "./periods";
import type { Persona } from "./types";

/** Shape of data/out/natwest_pulse/cco.json (scripts/natwest_pulse/cco.py): the Chief Customer Officer page, brief v2. */

export type DutyState = "strain" | "building" | "settling" | "quiet";

export type CcoDecisionRow = {
  n: number;
  id: string;
  title: string;
  short: string;
  size: string;
  question: string | null;
  owner: string;
  due: string | null;
  flagged: string | null;
  evidence: "public" | "internal";
  outcome: string;
  /** Working days from today to the due day (0 = due today). */
  working_days: number | null;
  /** "Due today" or "Due Tue 17 Nov · 2 working days"; red at <= 2 working days, orange <= 5, grey otherwise. */
  chip: string;
  chip_tone: "red" | "orange" | "grey";
  per_day: number | null;
  per_day_label: string | null;
  /** £ at risk if this waits until the coming Friday (ASSUMPTION, NW-D116). */
  by_friday: number | null;
  by_friday_label: string | null;
  if_nothing: string | null;
  href: string | null;
};

export type CcoHeatCell = {
  group: string;
  state: DutyState;
  label: string;
  figure: number | null;
  n: number;
  indicative: boolean;
};

export type CcoHeatRow = {
  id: string;
  label: string;
  plain: string;
  driver: string;
  cells: CcoHeatCell[];
  evidence: string[];
  patterns: string[];
  changed: string;
};

export type CcoLadder = {
  id: string;
  title: string;
  measure: string;
  lower_better: boolean;
  rungs: { rank: number; bank: string; value: number; label: string }[];
  rank: number;
  of: number;
  distance: string;
  distance_share: number;
  movement: string | null;
  move: "up" | "down" | "same" | null;
  source: string;
};

export type CcoGapRow = {
  id: string;
  label: string;
  /** "% of contacts", "per 1,000 contacts", "% of open issues", "per 1,000 complaints". */
  unit_line: string;
  all: number;
  vulnerable: number;
  all_label: string;
  vulnerable_label: string;
  gap: number;
  /** By the measure's fixed direction (NW-D117), not the sign of the gap. */
  worse: boolean;
  better: boolean;
  higher_is_better: boolean;
  unit: string;
  /** "Worse by 7.3 pts", "Better by 5.5" or "Same". */
  chip: string;
  gap_label: string;
  prev_gap: number | null;
  n_all: number;
  n_vulnerable: number;
  n_noun: string;
};

export type CcoFunnelStep = {
  id: string;
  label: string;
  count: number;
  delta: number;
  gbp: number;
  gbp_label: string;
};

export type CcoLeakRow = {
  id: string;
  label: string;
  expressed: number;
  logged: number;
  leak: number;
  drop: number;
};

export type CcoRanked = {
  id: string;
  ref: string;
  customer: string;
  product: string;
  category: string;
  text: string;
  owner: string;
  tags: string[];
};

export type CcoFailure = {
  channels: { id: string; label: string; cost: number }[];
  rows: {
    id: string;
    label: string;
    by_channel: Record<string, number>;
    contacts: number;
    cost: number;
  }[];
  total: { by_channel: Record<string, number>; contacts: number; cost: number };
  volume: number;
  share: number | null;
  delta: number;
  prev: number;
  cost_delta: number;
};

export type CcoLogRow = {
  date: string;
  iso: string;
  who: string;
  decision: string;
  next: string;
  metric: string;
  before: number | null;
  after: number | null;
  improved: boolean | null;
  before_dates: string;
  after_dates: string | null;
  status: "closed" | "open" | "watching";
};

export type CcoBoardCard = {
  tone: "red" | "amber" | "green";
  heading: string;
  text: string;
  owner: string;
  outcome: string;
};

export type CcoPeriod = {
  /** NW-D118: what LisN read this window, against a manual QA sample at 1%. */
  coverage: { contacts: number; posts: number; sample: number; line: string };
  id: PeriodId;
  compare: string;
  decisions: {
    days: { label: string; today: boolean }[];
    rows: CcoDecisionRow[];
    summary: string | null;
    friday: string;
    later: { title: string; due: string }[];
  };
  heatmap: {
    groups: { id: string; label: string }[];
    rows: CcoHeatRow[];
    kpi: {
      strain: number;
      strain_labels: string[];
      worse: number;
      worse_line: string;
      covered: number;
      covered_labels: string[];
    };
  };
  gap: {
    rows: CcoGapRow[];
    widest: { label: string; gap: string; line: string } | null;
    open_issue: { open: number; alerted: number; of: number };
    cues: {
      n: number;
      drivers: { label: string; n: number }[];
      owner: string;
    };
  };
  exposure: {
    steps: CcoFunnelStep[];
    total: number;
    total_label: string;
    since: string;
    causes: { label: string; count: number }[];
  };
  leak: {
    rows: CcoLeakRow[];
    steepest: string | null;
    expressed: number;
    leak: number;
    share: number | null;
    open: number;
    share_of_open: number | null;
    ranked: CcoRanked[];
  };
  failure: CcoFailure;
  board: { cards: CcoBoardCard[] };
  ask: AskQA[];
};

export type CcoFile = {
  freeze: string;
  /** NW-D119: Customer signal trail input for each masked ref the page lists. */
  trails: Persona[];
  ladders: { tiles: CcoLadder[] };
  deadline: {
    count: number;
    until: string;
    by_product: { id: string; label: string; count: number }[];
  };
  log: { rows: CcoLogRow[]; track: string };
  periods: Record<PeriodId, CcoPeriod>;
};
