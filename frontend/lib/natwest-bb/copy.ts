/** Fixed copy from brief 02 (7 Dec 2026), §3. Figures never live here: they come from the bundle. */

export const PATTERNS = {
  m: {
    title: "Outgrowing Mettle: move up, or move out?",
    short: "Outgrowing Mettle",
    line: "Mettle is built for sole traders and companies with up to two owners. What happens when a business grows past it?",
    door: "mettle",
    job: "Pay and move money",
    owner: "Business Banking product lead",
    question:
      "Offer a guided move to a NatWest business account at the moment a business reaches a limit, with its details carried across?",
    watch: "Share who move up; fewer going quiet after reaching a limit.",
    logged:
      "Guided move to a NatWest business account offered when a business reaches a Mettle limit.",
    twelve: [
      {
        title: "Mettle chat summaries",
        body: "Which limits businesses ask about.",
      },
      {
        title: "Mettle account activity, group-level",
        body: "Who is going quiet.",
      },
      {
        title: "NatWest business account openings by date",
        body: "Who moved up.",
      },
    ],
    twelveLine:
      "Measuring who moved up needs one match between Mettle and NatWest records. It is the only join this test asks for. Runs in your environment. Read-only.",
  },
  a: {
    title: "Mettle's own pages give applicants two different waits.",
    short: "Mettle applicants waiting",
    row: "A small one your team can fix this week: Mettle's two pages give different review times.",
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
  },
} as const;

export const STATE_LABEL: Record<string, string> = {
  strain: "Under strain",
  building: "Building",
  quiet: "Quiet",
  good: "Good",
  pattern: "Pattern",
};

export const STATE_NOTE: Record<string, string> = {
  strain:
    "Under strain: half or more of the items are negative, and more this week than the three weeks before.",
  building: "Building: three in ten or more of the items are negative.",
  quiet: "Quiet: fewer than five public items, or no clear lean.",
  good: "Good: half or more of the items are positive.",
  pattern: "Pattern: rests on published documents, not volume.",
};

/** Change 13: the last panel on the brief. Selecting a tile shows the three test extracts; nothing else happens. */
export const LOOK_FIRST = {
  lead: "Pick one. It tells us where to point LiSN in the test.",
  tiles: [
    {
      id: "growing",
      title: "Growing businesses",
      line: "Who is ready to move up from Mettle.",
    },
    {
      id: "applications",
      title: "Applications",
      line: "Who is waiting and where they go.",
    },
    {
      id: "reviews",
      title: "Business profile reviews",
      line: "Contact before the deadline, not after.",
    },
    {
      id: "payouts",
      title: "Card payouts",
      line: "When funds are held.",
    },
    {
      id: "tax",
      title: "Tax deadline, 7 February",
      line: "What businesses ask for.",
    },
    { id: "other", title: "Something else", line: "Type it." },
  ],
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
