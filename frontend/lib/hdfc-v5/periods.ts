import type { V4File, V4Period } from "./v4";
/**
 * Period figures (30 Sep review, docs/demo-rebuild/changes_30sep.md): everything the MD's office / Head of CX view and
 * the Cards business-head view show, per period, as written by scripts/hdfc_v3/periods_v3.py from dated records.
 */

export type PeriodId = "brief" | "7d" | "30d" | "all";
export const PERIOD_IDS: PeriodId[] = ["brief", "7d", "30d", "all"];

export type Replies = {
  reviews: number;
  responded: number;
  positive_reviews: number;
  positive_responded: number;
  negative_reviews: number;
  negative_responded: number;
};

export type InternalFigures = {
  volume: number;
  prev_volume: number;
  change_pct: number | null;
  resolved: number;
  /** Open with the bank. A thread waiting on the customer is not open (30 Sep review, K4). */
  open: number;
  /** The bank has sent a resolution or proposed one; the thread is with the customer. */
  waiting_on_customer: number;
  /** Change against the comparison window as it stood at its own end. */
  open_delta: number;
  not_responded_delta: number | null;
  /** Null for the Morning brief: nothing in a 24-hour window can be 48 hours old. */
  open_too_long: number | null;
  not_responded_48h: number | null;
  negative: number;
  escalations: number;
};

export type ChannelFigures = {
  volume: number;
  open: number;
  waiting_on_customer: number;
  not_responded_48h: number | null;
  open_too_long?: number | null;
  resolved?: number;
};

export type PublicFigures = {
  volume: number;
  positive: number;
  negative: number;
  neutral: number;
  positive_share: number | null;
  negative_share: number | null;
  share_method: "source_weighted";
  change_pct: number | null;
  trend_basis: { current: number; previous: number; sources: string[] };
  escalation: number;
  repeat_contact: number;
  responded: Replies;
  high_impact: {
    volume: number;
    positive: number;
    negative: number;
    escalation: number;
    positive_share: number | null;
    negative_share: number | null;
    share_method: "source_weighted";
    responded: Replies;
  };
  source_mix: Record<string, number>;
};

export type PulseList = {
  id: string;
  label: string;
  /** The list's size at the bank (declared; bank scale). */
  members: number;
  /** Its customers with a contact in the period. */
  in_contact: number;
  volume: number;
  prev_volume: number;
  change_pct: number | null;
  open: number;
  waiting_on_customer: number;
  not_responded_48h: number | null;
  open_delta: number;
  not_responded_delta: number | null;
  /** RMs alerted this morning, of the list's customers due an alert. */
  rm: { alerted: number; of: number };
  not_responded_series: { end: string; count: number }[];
  volume_series: { end: string; count: number }[];
  by_channel: Record<string, ChannelFigures>;
};

export type SocialPost = {
  text: string;
  platform: string;
  date: string;
  sentiment: "positive" | "neutral" | "negative";
  engagement: Record<string, number>;
  score: number;
  responded: boolean;
  /** True when the reply is simulated (every source but the Play Store). */
  illustrative: boolean;
};

/** Social pulse (30 Sep review, K2): public voice only; what LiSN adds beyond the bank's own systems. */
export type SocialPulse = {
  mentions: number;
  mentions_series: { end: string; count: number }[];
  high_impact_series: { end: string; count: number }[];
  /** Share of mentions with a bank response, per earlier window of the period's length. */
  response_series: { end: string; pct: number | null }[];
  /** Source-weighted negative share of mentions, per earlier window of the period's length. */
  negative_share_series: { end: string; pct: number | null }[];
  /** Bank replies by source. Play Store is collected (live); the rest are simulated and marked illustrative. */
  by_source: {
    source: string;
    label: string;
    mentions: number;
    responded: number;
    pct: number | null;
    illustrative: boolean;
  }[];
  /** The real reply figure: Play Store reviews replied, median reply time, redirect-only vs substantive replies. */
  store_replies: {
    reviews: number;
    replied: number;
    pct: number | null;
    median_minutes: number | null;
    redirect_only: number;
    substantive: number;
  };
  responded: number;
  response_pct: number | null;
  high_impact: number;
  high_impact_responded: number;
  /** Against the comparison window; null when there is nothing to compare with. */
  high_impact_change_pct: number | null;
  /** The busiest day for high-impact posts in the period, with that day's posts (up to five, by engagement). */
  high_impact_peak: { date: string; count: number; posts: SocialPost[] } | null;
  high_impact_response_pct: number | null;
  posts: SocialPost[];
  /** Fix brief C2: the most engaged unanswered post, pinned first with an owner; cut before any accusation. */
  pinned?: (SocialPost & { owner: string; theme: string }) | null;
  good_response: {
    text: string;
    platform: string;
    date: string;
    engagement: Record<string, number>;
    reply: string;
    in_period: boolean;
  } | null;
  rule: string;
};

export type Business = {
  id: string;
  label: string;
  overall_volume: number;
  internal: InternalFigures;
  external: PublicFigures;
  top_issue: {
    id: string;
    label: string;
    count: number;
    source: "public" | "internal";
  } | null;
  anecdote: { summary: string; source_label: string; date: string } | null;
};

export type BriefItem = {
  /** A business id, or "bank" for the bank-wide Ombudsman watch item. */
  business: string;
  business_label: string;
  kind?: "ombudsman" | "store_replies";
  issue?: string;
  status?: "improving" | "stable" | "watch";
  text: string;
  /** A theme id: the item opens to its evidence on the signal page. */
  signal?: string;
};

export type CategoryFigures = {
  internal: Pick<
    InternalFigures,
    | "volume"
    | "resolved"
    | "open"
    | "waiting_on_customer"
    | "open_too_long"
    | "not_responded_48h"
    | "escalations"
    | "change_pct"
  >;
  external: Pick<
    PublicFigures,
    | "volume"
    | "positive"
    | "negative"
    | "negative_share"
    | "escalation"
    | "responded"
    | "high_impact"
    | "change_pct"
  >;
  trend: { end: string; internal: number; external: number }[];
};

export type Category = CategoryFigures & {
  id: string;
  label: string;
  owner: string;
  tat_related: boolean;
  subcategories: (CategoryFigures & { id: string; label: string })[];
};

export type Quote = { summary: string; source_label: string; date: string };
export type ThemeRow = {
  id: string;
  label: string;
  count: number;
  negative: number;
  negative_share: number | null;
  escalation: number;
  share_change_pct: number | null;
  weekly: { end: string; count: number; share: number | null }[];
};
export type TopTheme = { id: string; label: string; count: number };

/** The three MD drill-downs, rebuilt for Cards and the period (changes_30sep.md C4). */
export type CardsHappy = {
  by_source: {
    source: string;
    label: string;
    items: number;
    positive: number;
    neutral: number;
    negative: number;
    net: number | null;
    weight_pct: number;
  }[];
  weekly_net: { end: string; items: number; net: number | null }[];
  saying: (Quote & { id: string; label: string; count: number })[];
  repeat_by_category: {
    id: string;
    label: string;
    internal_repeat: number;
    public_repeat: number;
    contacts: number;
  }[];
  tiers: {
    id: string;
    label: string;
    volume: number;
    positive: number;
    neutral: number;
    negative: number;
    open: number;
  }[];
};
export type CardsMarket = {
  themes: ThemeRow[];
  rising: ThemeRow[];
  reach: {
    volume: number;
    positive: number;
    negative: number;
    by_source: Record<string, number>;
    escalation: number;
    top_themes: TopTheme[];
    responded: Replies;
  };
  safety: {
    public: number;
    public_negative: number;
    public_escalation: number;
    high_impact: number;
    internal: number;
    internal_open: number;
    internal_high_impact: number;
    top: TopTheme[];
  };
};
export type CardsService = {
  ladder: { rung: string; count: number }[];
  public_escalation: number;
  targets: { id: string; label: string; count: number }[];
  closure: {
    internal_requests: number;
    internal_open: number;
    public_intent: number;
    quote: Quote | null;
  };
  cure: { count: number; top: TopTheme[]; quote: Quote | null };
  transparency: { count: number; share: number | null; quote: Quote | null };
  disputes: { stage: string; count: number }[];
  missed_timelines: {
    total: number;
    rows: { id: string; label: string; count: number }[];
  };
  tat_related: { contacts: number; share: number | null; open: number };
  failures: {
    id: string;
    label: string;
    negative: number;
    count: number;
    escalation: number;
  }[];
};

/* ---------------------------------------------------------------- Ombudsman watch (ombudsman_watch_design.md) */

export type OmbudsmanCounts = {
  /** No reply yet, 10 days or fewer to the 30-day reply limit. */
  brink: number;
  /** Past day 30 with no reply, within the 90 days to file. */
  eligible: number;
  /** Replied, then reopened or contacted again on the issue; within 90 days of the reply. */
  unhappy: number;
  /** A partly or fully rejecting decision waiting for Internal Ombudsman review. */
  awaiting_io: number;
  /** On the brink, eligible or unhappy, each complaint once. A subset of open complaints. */
  at_risk: number;
  open: number;
};
export type CountdownBucket = "8-10" | "4-7" | "0-3";
export type OmbudsmanSnapshot = OmbudsmanCounts & {
  buckets: Record<CountdownBucket, number>;
  received: number;
};
export type OmbudsmanBlock = {
  /** Complaints received and still waiting for a reply. On the brink and already eligible are both inside it. */
  pending: number;
  /** Internal Ombudsman, from the one complaint register: sent for review, and reviewed. */
  io: { decided: number; reviewed: number };
  provenance: "internal";
  as_of: string;
  prev_as_of: string;
  now: OmbudsmanSnapshot;
  prev: OmbudsmanSnapshot;
  delta: OmbudsmanCounts;
  became_eligible: number;
  on_lists: {
    at_risk: number;
    by_list: Record<string, number>;
    labels: Record<string, string>;
  };
  by_business: ({
    id: string;
    label: string;
    received: number;
  } & OmbudsmanCounts)[];
  rules: string;
};
export type OmbudsmanRisk = Pick<
  OmbudsmanCounts,
  "at_risk" | "brink" | "eligible" | "unhappy" | "awaiting_io"
>;
export type SaveRow = {
  id: string;
  customer: string;
  category: string;
  issue: string;
  state: "brink" | "eligible";
  days_left: number | null;
  score: number;
  reason: string;
  owner: string;
  lists: string[];
};
export type CardsOmbudsman = OmbudsmanBlock & {
  categories: ({
    id: string;
    label: string;
    subcategories: ({ id: string; label: string } & OmbudsmanRisk)[];
  } & OmbudsmanRisk)[];
  save_list: SaveRow[];
  /** Fix brief C5: one illustrative customer joined across channels. */
  joined_case?: {
    customer: string;
    issue: string;
    limit: string;
    flagged_at: number;
    steps: { at: string; channel: string; text: string }[];
    note: string;
  };
};

export type CardsPeriod = {
  ombudsman: CardsOmbudsman;
  happy: CardsHappy;
  market_full: CardsMarket;
  service_full: CardsService;
  internal: InternalFigures;
  external: PublicFigures;
  categories: Category[];
  mood: {
    net: number | null;
    net_trend_current: number | null;
    net_trend_previous: number | null;
    items: number;
  };
  market: {
    id: string;
    label: string;
    count: number;
    negative: number;
    share_change_pct: number | null;
  }[];
  service: {
    resolved: number;
    volume: number;
    open_too_long: number | null;
    median_first_response_hours_written: number | null;
    public_service_negative: number;
  };
  friction: {
    id: string;
    label: string;
    repeat_contact_internal: number | null;
    escalation_internal: number;
    escalation_external: number;
    negative_share: number | null;
  }[];
  pillars: {
    id: string;
    label: string;
    count: number;
    net: number | null;
    top: { id: string; label: string; count: number }[];
  }[];
  journey: {
    stage: string;
    volume: number;
    negative_share: number | null;
    repeat_share: number | null;
  }[];
  stores: {
    store: string;
    label: string;
    reviews: number;
    avg_rating: number | null;
    share_positive: number | null;
    share_negative: number | null;
    complaints: { label: string; count: number }[];
    feature_requests: { label: string; count: number }[];
    praised: { label: string; count: number }[];
  }[];
  channels: {
    internal: Record<string, number>;
    external: Record<string, number>;
  };
  tiers: {
    id: string;
    label: string;
    volume: number;
    open: number;
    negative: number;
  }[];
};

export type Period = {
  /** B11 additions (scripts/hdfc_v3/v4_blocks.py). */
  v4: V4Period;
  id: PeriodId;
  label: string;
  short: boolean;
  start: string;
  end: string;
  public_start: string;
  public_end: string;
  /** One label for every period: "vs previous period". */
  compare: string;
  /** Exactly what is compared, for the tooltip. */
  compare_detail: string;
  customer_pulse: {
    lists: PulseList[];
    mentions: {
      provenance: "internal";
      total: number;
      responded: number;
      not_responded: number;
      series: { end: string; count: number }[];
      unanswered_series: { end: string; count: number }[];
      response_pct: number | null;
      by_list: Record<string, { total: number; responded: number }>;
      rule: string;
    };
    rm: { alerted: number; of: number; as_of: string };
  };
  social_pulse: SocialPulse;
  cx_pulse: {
    overall: {
      total: number;
      internal: number;
      external: number;
      internal_pct: number | null;
      external_pct: number | null;
    };
    internal: InternalFigures & { by_channel: Record<string, ChannelFigures> };
    external: PublicFigures;
  };
  businesses: Business[];
  brief: {
    needs_you: BriefItem[];
    building: BriefItem[];
    /** What the six business tiles do not place (fix brief B1). */
    other?: {
      public: number;
      cases: number;
      open: number;
      store_reviews: number;
      store_replied: number;
      bank: {
        public: number;
        cases: number;
        open: number;
        store_reviews: number;
        store_replied: number;
      };
      label: string;
    };
    improving: BriefItem[];
    rules: string;
  };
  ombudsman: OmbudsmanBlock;
  md_mail: {
    total: number;
    rows: { theme: string; label: string; mails: number; resolved: number }[];
  };
  cards: CardsPeriod;
};

export type PeriodsFile = {
  /** B11: limits, owner roles and the scripted Ask lists. */
  v4: V4File;
  /** Internal figures are bank-scale weighted sums of the kept sample rows (scripts/hdfc_v3/scale_v3.py). */
  scale: {
    sample_rows: number;
    sample_customers: number;
    list_sizes: Record<string, number>;
    note: string;
  };
  end: string;
  public_end: string;
  default: PeriodId;
  dominance_limit: number;
  source_weights: Record<string, number>;
  periods: Record<PeriodId, Period>;
};

export const CHANNEL_ORDER = [
  "emails",
  "calls",
  "chat",
  "whatsapp",
  "social",
  "branch",
] as const;
export const CHANNEL_LABEL: Record<string, string> = {
  emails: "Emails",
  calls: "Calls",
  chat: "Chat",
  whatsapp: "WhatsApp",
  social: "Social",
  branch: "Branch",
};
