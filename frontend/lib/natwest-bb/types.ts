/** The NatWest Business Banking bundle, built by scripts/natwest_bb/build_bb.py from the crawl file. */

export type Quote = {
  text: string;
  source: string;
  date: string;
  dateLabel: string;
  url: string;
  job?: string;
};

export type Decision = {
  ref: string;
  date: string;
  dateLabel: string;
  upheld: boolean;
  outcome: string;
  summary: string;
  url: string;
  mettle: boolean;
};

export type LayerId = "public" | "internal" | "synthetic";

export type AskIntent = {
  id: string;
  question: string;
  keywords: string[];
  layer: LayerId;
  answer: string;
  points: string[];
  quotes: Quote[];
  builtFrom: string;
  link: string | null;
};

export type Week = { id: string; label: string; full: boolean; count: number };

export type Cell = {
  door: string;
  items: number;
  negative: number;
  state: "strain" | "building" | "quiet" | "good" | "pattern";
  public: boolean;
  internal: boolean;
  topTheme: string;
  topThemeCount: number;
  pattern: string | null;
  quotes: Quote[];
};

export type Voice = {
  door: string;
  items: number;
  toned: number;
  negative: number;
  negReplyBase: number;
  negReplied: number;
  topTheme: string;
  topThemeCount: number;
};

export type Screen1 = {
  items: number;
  grid: { job: string; label: string; cells: Cell[] }[];
  voice: Voice[];
  busiest: { label: string; count: number; of: number } | null;
  stable: {
    theme: string;
    count: number;
    positive: number;
    door: string;
    doorCount: number;
  };
  cards: { a: number; b: number; d: number; m: number };
};

export type RegisterRow = {
  id: string;
  title: string;
  job: string | null;
  door: string;
  weekly: number[];
  since: string;
  until: string;
  status: string;
  owner: string;
  layer: "public" | "internal" | "both" | "public+synthetic";
  items: number;
  href: string | null;
  recommendation?: string;
  watch?: string;
};

export type Bundle = {
  meta: {
    product: string;
    headerLeft: string;
    maker: string;
    headerCentre: string;
    dateLabel: string;
    windowStart: string;
    windowEnd: string;
    banner: string;
    footer: string;
    periods: { id: string; label: string }[];
    defaultPeriod: string;
    items: number;
    itemsAll: number;
    bySource: Record<string, number>;
    ownersNote: string;
    thisWeek: string;
    prevWeeks: string;
  };
  doors: { id: string; label: string; long: string }[];
  jobs: { id: string; label: string }[];
  owners: string[];
  weeks: { id: string; label: string; full: boolean }[];
  periods: Record<string, Screen1>;
  a: {
    items: number;
    itemsPositive: number;
    positiveQuote: Quote | null;
    builtFrom: string[];
    weekly: Week[];
    rising: { this: number; prevAvg: number; rising: boolean };
    quotes: Quote[];
    named: { name: string; count: number }[];
    namedItems: number;
    left: number;
    stated: {
      days: number;
      sentence: string;
      notice: string;
      page: string;
      url: string;
      faqSentence: string;
      faqHours: number;
      faqUrl: string;
      rechecked: string;
      faqPage: string;
      captured: string[];
    };
  };
  m: {
    items: number;
    builtFrom: string[];
    limits: {
      title: string;
      text: string;
      page: string;
      url: string;
      captured: string;
      capturedLabel: string;
    }[];
    waits: { days: number; faqHours: number };
    quotes: Quote[];
    named: { name: string; count: number }[];
    signs: { label: string; value: string; share: number }[];
    next90: { label: string; value: string; share: number }[];
    caption: string;
  };
  b: {
    items: number;
    builtFrom: string[];
    quote: Quote;
    journey: { step: string; evidence: string | null; layer: LayerId }[];
    decisions: {
      rows: Decision[];
      shown: number;
      upheld: number;
      inWindow: number;
      inWindowUpheld: number;
      found: number;
      foundUpheld: number;
    };
  };
  d: {
    deadlines: { date: string; label: string; highlight?: boolean }[];
    items: number;
    byDoor: Record<string, number>;
    quote: Quote | null;
    enough: boolean;
    source: string;
  };
  c: { items: number; shown: boolean };
  featureTop: {
    theme: string;
    items: number;
    shown: boolean;
  };
  more: MoreViews;
  register: RegisterRow[];
  internal: {
    a_contacts: { label: string; value: string; ratio: number };
    a_switch: { label: string; value: string; lo: number; hi: number };
    b_weeks: { label: string; value: string; ratio: number }[];
    b_share: string;
    decisions: {
      decision: string;
      owner: string;
      result: string;
      pattern: string;
    }[];
  };
  ask: {
    shown: boolean;
    intents: AskIntent[];
    pages: Record<string, string[]>;
  };
};

export type ShareRow = { label: string; share: number; vsUsual?: string };

export type MoreViews = {
  banner: string;
  channels: { title: string; rows: ShareRow[]; note: string };
  repeat: { title: string; rows: ShareRow[]; note: string };
  ages: { title: string; rows: ShareRow[]; note: string };
  call: {
    title: string;
    rows: { group: string; share: string; owner: string }[];
    note: string;
  };
};
