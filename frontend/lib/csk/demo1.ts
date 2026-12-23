/** Shape of data/out/csk/demo.json, written by scripts/csk/build_demo1.py. */
export type Side = "supports" | "opposes";
export type Evidence = {
  evidence_id: string;
  side: Side;
  speaker_type: string;
  speaker_name: string | null;
  card_text: string | null;
  display_text: string;
  is_paraphrase: boolean;
  original_text: string | null;
  translation_checked: boolean | null;
  date_ist: string | null;
  date_basis: string | null;
  platform: string;
  url: string;
  original_checked: boolean;
  approved_by: string | null;
};
export type Fact = {
  event_id: string;
  event_date_ist: string | null;
  tag?: string;
  card?: string;
  statement: string;
  context_limit: string;
  official_check: boolean;
  url: string | null;
};
export type Step = {
  key: string;
  statement: string | null;
  evidence: string[];
  facts: Fact[];
  against: Fact[];
  counts: { comments: number; people: number; threads: number } | null;
};
export type Story = {
  id: string;
  headline: string;
  connection: string;
  card_line: string;
  recommendation: string;
  recommendation_detail: string;
  limit: string;
  changes_our_mind: string;
  label: "supported" | "early_signal" | "editorial_idea";
  show_screen: boolean;
  join_steps: string[];
  steps: Step[];
};
export type Demo = {
  reviewMode: boolean;
  opening: { title: string; leave: string };
  footer: string;
  meta: {
    collection_window: string;
    sources_covered: string[];
    languages_covered: string[];
    as_of_ist: string;
  };
  stories: Story[];
  hold: {
    headline: string;
    call: string;
    line: string;
    count_line: string;
    changes_our_mind: string;
    sides: { side: Side; heading: string }[];
    evidence: string[];
  };
  thursday: {
    title: string;
    table_title: string;
    date_ist: string;
    recheck: boolean;
    source_url: string;
    fixtures: {
      match: string;
      player: string;
      venue: string;
      start_ist: string;
    }[];
    rules: [string, string][];
  };
  close: { line: string; ask: string; under: string };
  evidence: Record<string, Evidence>;
};
