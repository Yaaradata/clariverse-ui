/** The bundle written by scripts/csk/build_csk.py. */
export type Kind = "explain" | "make" | "hold";
export type StageId = "pre" | "auction_day" | "reaction" | "latest";
export type Source = {
  label: string;
  kind: "official" | "reported" | "scorecard";
  url: string;
};
export type Count = { name: string; n: number };

export type Signal = {
  id: string;
  main: boolean;
  kind: Kind;
  owner: "Marketing" | "Digital";
  approval: string;
  action: string;
  deadline: string;
  question: string;
  changed: string;
  onlyUs: string;
  call: string;
  guard: string;
  test: { say: string; no?: string };
  type:
    | "Fans want to know"
    | "Disagreement"
    | "Curiosity"
    | "Welcome"
    | "Abuse";
  /** What kind of reading this is, in V2's five types. */
  lens: string;
  answered: string;
  open: string;
  /** The best case against the call, and why the call still stands. */
  against: string;
  stands: string;
  ask: [string, string] | null;
  reply?: [string, string];
  format?: string;
  again: string;
  expires: string;
  /** What the numbers cannot show. */
  caveat: string;
  /** Show who fans named before the auction on this page. */
  wish?: boolean;
  /** Shown until real posts are loaded. */
  recur?: string;
  src: string[];
  dropIf: string;
  track: Record<StageId, string>;
  published: { date: string; what: string; src: string; gap: string }[];
  /** Set by a person in decisions.json after reading the posts. */
  confirmed: boolean | null;
};

/** One of CSK's own Instagram posts, as it stood in the crawl. */
export type OwnPost = {
  date: string;
  line: string;
  likes: number;
  comments: number;
  url: string;
};

export type FanSignal = {
  /** Posts from auction day on. */
  since: number;
  /** CSK's own Instagram posts about this player since the auction, best liked first. */
  own: OwnPost[];
  posts: number;
  people: number;
  threads: number;
  biggest: number;
  sources: Count[];
  langs: Count[];
  days: number[];
  periods: Record<StageId, number>;
  spaces: Record<string, number>;
  verdict: { result: "yes" | "no" | "few"; detail: string; holds: boolean };
  confidence: { level: string; met: string[]; missing: string[] };
  around: { what: string; when: string; before: number; after: number } | null;
  official: { date: string; channel: string; n: number }[];
  /** People who said a certain thing, in one place or since a date. */
  note?: {
    title: string;
    people: number;
    items: Count[];
    where: string;
    say: string;
  };
};

export type Quote = {
  signal: string;
  side: "asks" | "opposite";
  text: string;
  gloss?: string | null;
  lang: string;
  source: string;
  space: string;
  date: string;
  url?: string | null;
};

export type Player = {
  id: string;
  name: string;
  group: "buy" | "retained";
  price: number | null;
  team: string | null;
  form: {
    date: string;
    vs: string;
    figure: string;
    note: string;
    src: string;
    live?: boolean;
    /** Shown in place of the figure, in normal size. */
    soft?: string;
    also?: string;
  }[];
  /** The question page about this player, if there is one. */
  signal?: string;
  question: string;
  next: string;
};

export type FanPlayer = {
  posts: number;
  since: number;
  cricket: number;
  price: number;
  says: "cricket" | "price" | "welcome" | "other" | "few";
  match: "yes" | "no" | "none" | "few";
  best: OwnPost | null;
};

export type Voice = {
  id: string;
  who: string;
  role: string;
  group: string;
  date: string;
  said: string;
  src: string;
  /** How we know it: a recording, a report, or a title only. */
  seen: string;
  claim: "fact" | "opinion" | "question" | "rumour";
  /** What the claim is about: price, role, picks or auction. */
  target: string;
  signals: string[];
};

export type Lens = "cricket" | "csk" | "voice";
export type Event = {
  stage: StageId;
  date: string;
  lens: Lens;
  text: string;
  src: string;
};

export type Team = {
  id: string;
  name: string;
  left: number;
  overseas: number;
  lost: { player: string; returned: number; src: string } | null;
};

export type Bundle = {
  state: "waiting" | "sample" | "loaded" | "test";
  facts: {
    asOf: string;
    sources: Record<string, Source>;
    purse: {
      start: number;
      returned: number;
      entered: number;
      spent: number;
      left: number;
      overseas: number;
      overseasMax: number;
      squad: number;
      src: string[];
    };
    stages: { id: StageId; label: string; dates: string }[];
    players: Player[];
    teams: Team[];
    voices: Voice[];
    events: Event[];
    overs: {
      question: string;
      sides: {
        team: string;
        buys: string;
        club: string;
        reaction: string;
        spent: number;
        on: string;
        src: string;
      }[];
      decision: string;
      moves: string;
    };
    match: {
      date: string;
      vs: string;
      by: string[];
      title: string;
      text: string;
    };
    contrasts: {
      team: string;
      fact: string;
      ask: string;
      src: string | null;
    }[];
  };
  signals: Signal[];
  fan: null | {
    cutoff: string;
    total: number;
    days: string[];
    lastDays: number;
    hasTamil: boolean;
    signals: Record<string, FanSignal>;
    own: null | {
      posts: number;
      usual: { likes: number; comments: number };
      best: (OwnPost & { id: string; name: string })[];
      top: OwnPost | null;
      choose: { comments: number; items: (OwnPost & { label: string })[] };
    };
    /** People who wrote out a full side since the auction, and who they put in it. */
    lineups: {
      people: number;
      names: (Count & { buy: string | null })[];
    } | null;
    /** People commenting in each period since the auction, by what they raised. */
    moved: {
      id: StageId;
      all: number;
      role: number;
      money: number;
      lineup: number;
    }[];
    /** People who named each player before the auction, most first. */
    wish: { people: number; names: (Count & { buy: string | null })[] } | null;
    coverage: {
      posts: number;
      sources: Count[];
      langs: Count[];
      groups: Record<string, number>;
      periods: Record<StageId, number>;
      abusive: number;
      tamilSocial: boolean;
      emptyDays: string[];
      before: { any: number; role: number; money: number };
      /** The last day ends at this time, when it is not a full day. */
      partDay: string | null;
      /** What was only part collected, in one line. */
      partial?: string | null;
    };
    phases: { team: string; any: number; by: Count[] }[];
    /** Too few posts name a phase to compare: how many did, out of all read. */
    phasesThin: { team: string; any: number; of: number }[];
    former: { n: number; about: "cricket" | "price" | "welcome" | null };
    players: Record<string, FanPlayer>;
    talk: { team: string; any: number; role: number; money: number }[];
    /** Teams with too few posts to compare. */
    thin: string[];
    /** Teams whose own communities were read. */
    read: string[];
    quotes: Quote[];
  };
};
