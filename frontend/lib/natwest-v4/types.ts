/** Shapes of data/out/natwest_v3/bundle.json, written by scripts/natwest_v3/build_bundle.py. */

export type Layer = "public" | "internal";
export type GridState = "strain" | "building" | "fixed" | "settling" | "quiet";
export type ActionState =
  | "recommended"
  | "accepted"
  | "not_taken"
  | "reassigned";

export type Brand = {
  id: string;
  label: string;
  chip: string;
  neutralLabel: string;
  order: number;
  hasPublicLayer: boolean;
};
export type Promise_ = {
  id: string;
  label: string;
  dutyOutcome: string;
  plain: string;
  order: number;
};
export type Owner = { id: string; role: string };

export type Quote = {
  id?: string;
  text: string;
  channel: string;
  dateLabel: string;
  layer?: Layer;
  trimmed?: boolean;
};

export type Weekly = { week: string; count: number };

export type Pattern = {
  id: string;
  title: string;
  shortTitle?: string;
  anchor: "public" | "illustrative";
  anchorLabel: string;
  layer: Layer;
  promiseId: string | null;
  promiseLabel: string | null;
  businessId: string;
  productLine: string;
  productLineLabel: string;
  attention: "breaking" | "hot" | "stable";
  attentionTag?: string;
  type: string;
  status: string;
  statusLabel: string;
  brandIds: string[];
  brandChips: string[];
  brandStates: Record<string, GridState>;
  brandNotes?: Record<string, string>;
  ownerId: string | null;
  ownerRole: string | null;
  ownerLine?: string;
  onsetDate?: string;
  sinceLabel?: string | null;
  aboveRangeDate?: string;
  flaggedDate?: string;
  daysEarlier?: number;
  reportDate?: string;
  detail: "full" | "inline";
  decision?: string;
  rowText?: string;
  phrase?: string;
  pill?: string;
  facts?: string[];
  businessView?: string | null;
  builtFrom: string;
  weekly: Weekly[];
  quotes?: Quote[];
  statusLine?: string;
  needsReview?: boolean;
  factLines?: { text: string; layer: Layer }[];
  metaLine: string;
  layerLabel: string;
  productName: string;
  promisePlain: string | null;
  promiseOutcome: string | null;
  sizeLine?: string;
  /** 8 Dec fixes 2.5 and 2.6: the agreed figures, shown under the title in pattern lists. */
  keyFigures?: string;
  whyLine?: string;
  exposure?: string;
  nextSeen?: string;
  dayBadge?: string;
  daily?: { date: string; count: number }[];
};

export type GridCell = {
  col: string;
  state: GridState;
  label: string;
  patternIds: string[];
  mark: "P" | "I" | null;
  changed?: boolean;
};
export type GridRow = {
  promiseId: string;
  label: string;
  dutyOutcome: string;
  plain: string;
  cells: GridCell[];
};

export type Action = {
  id: string;
  patternId?: string;
  patternTitle?: string;
  templateId?: string | null;
  text: string;
  ownerId: string | null;
  ownerRole: string | null;
  decisionWith?: string;
  state: ActionState;
  stateDate: string | null;
  ruleFired?: string;
};

// biome-ignore lint/suspicious/noExplicitAny: pictures are a tagged union read by kind in Story.tsx
export type Picture = { kind: string; [k: string]: any };
export type Step = {
  key: string;
  layer: Layer;
  headline: string;
  picture: Picture;
  caption?: string;
  tag?: string;
  side?: Picture;
  actionIds?: string[];
};
export type Decision = {
  question: string;
  with: string;
  watch: string;
  confirmation: string;
  actionIds: string[];
  outcome?: string[];
};

export type Story = {
  steps: Step[];
  decision?: Decision;
  ops?: {
    repeatContact7dPct: number;
    usualRepeatPct: number;
    openOver48h: number;
    complaintsLogged: number;
    within8Weeks: number;
    past8Weeks: number;
    review: { ref: string; reason: string; owner: string }[];
  };
};

export type Widget = {
  id: string;
  title: string;
  layer: Layer;
  insight: string;
  action: Action | null;
  // biome-ignore lint/suspicious/noExplicitAny: widget data differs per widget id
  [k: string]: any;
};

export type AskIntent = {
  id: number;
  question: string;
  keywords: string[];
  answer: string | null;
  show: string;
  layer: Layer | null;
  builtFrom: string;
  link: string | null;
  bars?: { label: string; value: number; accent?: boolean }[];
  quotes?: Quote[];
};

export type Bundle = {
  scenario: {
    today: string;
    todayLabel: string;
    periods: { id: string; label: string; start: string; end: string }[];
    defaultPeriod: string;
    banner: string;
    footer: string;
    chips: Record<Layer, string>;
    productName: string;
    headerCentre: string;
    risingRule: Record<Layer, string>;
    buildingThreshold: number;
  };
  bank: {
    displayMode: "natwest" | "neutral";
    groupLabel: Record<string, string>;
    brands: Brand[];
    promises: Promise_[];
    businesses: {
      id: string;
      label: string;
      brandIds: string[];
      active: boolean;
    }[];
    productLines: { id: string; label: string; inGrid: boolean }[];
    owners: Owner[];
  };
  strip: {
    contacts: number;
    contactsLabel: string;
    themes: number;
    moving: number;
    withOwner: number;
    needYou: number;
    ownerActing: number;
    needYouLabel?: string;
    ownerActingLabel?: string;
    publicItems: number;
    volumesLine: string;
    byPeriod?: Record<
      string,
      { contacts: number; contactsLabel: string; volumesLine?: string }
    >;
  };
  columns: Record<"breaking" | "hot" | "stable", string[]>;
  quietThemes: number;
  patterns: Pattern[];
  groups: { id: string; label: string; basis: string; size: number }[];
  grids: { brand: GridRow[]; product: GridRow[] };
  stories: Record<string, Story>;
  explain: Record<
    string,
    {
      versions?: Picture;
      rule: string;
      seenIn: { channel: string; count: number }[];
      compared: string;
      samples: Quote[];
    }
  >;
  actions: Action[];
  retail: {
    grid: GridRow[];
    gridInsight: string;
    gridAction?: Action;
    widgets: Widget[];
    productLines: ProductCard[];
    periodNotes: Record<string, string>;
  };
  // biome-ignore lint/suspicious/noExplicitAny: the Cards page reads many small tables; shapes documented in build_bundle.py
  cards: Record<string, any>;
  ask: AskIntent[];
  askPages: Record<string, number[]>;
  acceptCaption: string;
  // biome-ignore lint/suspicious/noExplicitAny: per-pattern figure blocks, keys documented in revision1.py
  facts: Record<string, Record<string, any>>;
  stableLine: string;
  sinceYesterday: {
    newNeedsYou: string[];
    ownerUpdates: { patternId: string; text: string }[];
    unchanged: number;
    line: string;
  };
  decisionsStrip: {
    date: string;
    dateLabel: string;
    who: string;
    decision: string;
    next: string;
    patternId: string;
  }[];
  trackRecord: string;
  quietDay: {
    banner: string;
    line: string;
    strip: {
      needYou: number;
      ownerActing: number;
      moving: number;
      themes: number;
    };
    columns: Record<"breaking" | "hot" | "stable", string[]>;
    tags: Record<string, string>;
    stableLine: string;
    quietThemes: number;
    grid: GridRow[];
    retail: { breaking: number; hot: number };
  };
  note: { subject: string; lines: string[]; cta: string };
  copy: {
    gridLegend: string;
    oneStarMentionLine?: string;
    gridLegendStates?: Record<string, string>;
    periodNote: string;
    phaseTitle: string;
    periodLabels: Record<string, string>;
    stripFull: string;
    publicWindow: string;
    collectedNote: string;
    mixedCardNote: string;
    mixedHeaderNote: string;
  };
};

export type ProductCard = {
  id: string;
  label: string;
  states: { promise: string; state: GridState; label: string }[];
  moving: number;
  patternIds: string[];
  topTheme: string;
  quote: Quote | null;
  openShare: number;
  setAside?: number;
  insight: string;
  href: string | null;
};
