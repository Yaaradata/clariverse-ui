/** Fixed copy from brief 02 (7 Dec 2026), §3. Figures never live here: they come from the bundle. */

export const PATTERNS = {
  a: {
    title:
      "Mettle applicants are waiting, and saying where they will go instead.",
    short: "Mettle applicants waiting",
    door: "mettle",
    job: "Open an account",
    owner: "Onboarding lead",
    question:
      "Send applicants a status message at day 5 and day 10, and test offering the NatWest Start-up account to those still waiting?",
    watch:
      "“Where is my application” contacts back to usual; fewer applicants naming another provider.",
    logged:
      "Status message at day 5 and day 10; NatWest Start-up account offered to applicants still waiting, as a test.",
  },
  b: {
    title: "A business profile review ends with an account restricted.",
    short: "Profile review, then restricted",
    door: "natwest",
    job: "Stay compliant (tax and reviews)",
    owner: "Customer due diligence lead",
    question:
      "Reword the two questions that generate most contact, and call businesses in the week before their deadline, not after?",
    watch: "Fewer restrictions for incomplete forms; fewer repeat contacts.",
    fixed: "The review itself is a legal requirement and is not in question.",
    logged:
      "Two review-form questions to be reworded; calls in the week before each deadline.",
  },
  c: {
    title: "Tyl payouts held: merchants take it to NatWest.",
    short: "Tyl payouts held",
    door: "tyl",
    job: "Get paid",
    owner: "Tyl operations lead",
    question:
      "Give the merchant a named contact and a date at the moment funds are held?",
    watch:
      "Fewer merchants posting about held funds on NatWest's pages; a named contact given at every hold.",
    logged:
      "A named contact and a release date given to the merchant when funds are held, as a test.",
  },
  d: {
    title: "Tax deadline 7 February: what to watch.",
    owner: "Service lead",
    status: "Watching",
    watchList: [
      "Bank-feed questions.",
      "First-time filers asking for help.",
      "Customers who lost free accounting software.",
    ],
    highlightNote: "inside a January to March test",
    tooFew: "Too few public items in this window to show.",
  },
} as const;

export const STATE_LABEL: Record<string, string> = {
  strain: "Under strain",
  building: "Building",
  quiet: "Quiet",
  good: "Good",
};

export const STATE_NOTE: Record<string, string> = {
  strain:
    "Under strain: half or more of the items are negative, and more this week than the three weeks before.",
  building: "Building: three in ten or more of the items are negative.",
  quiet: "Quiet: fewer than five public items, or mostly questions.",
  good: "Good: half or more of the items are positive.",
};

export const TWELVE_WEEKS = {
  tiles: [
    {
      title: "Contact-reason summaries",
      body: "Makes “where is my application” contacts a measured rate.",
    },
    {
      title: "The complaints log",
      body: "Shows which waits and restrictions become complaints.",
    },
    {
      title: "The application file, by date",
      body: "Turns the illustrative ratios into measured ones.",
    },
  ],
  line: "Runs in your environment. Read-only. Group-level.",
};
