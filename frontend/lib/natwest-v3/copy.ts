/**
 * On-screen wording from docs/spec/05_page-specs.md and 07_widget-catalogue.md, exactly. No figures here: every number
 * comes from the bundle. Brand names come from the bank config through `brandLabel()`.
 */
export const BASE = "/signal-brief";

export const COPY = {
  frame: {
    askPlaceholder: "Ask LisN about your customers",
    builtFromSuffix: "Read-only. Group-level.",
    why: "Why LisN flagged this",
    how: "How this is measured",
    backToRoles: "Back to roles",
    actions: "Actions",
  },
  brief: {
    title: "Group Executive brief",
    sub: "From everything customers say and do, to the one or two things that need you.",
    stripLabels: [
      "contacts and posts, last 14 days",
      "themes tracked",
      "patterns moving",
      "with an owner",
      "need you",
    ],
    stripFirstFull: "contacts and posts, 1 Aug – 12 Nov",
    stripLine:
      "Across NatWest, Royal Bank of Scotland, Ulster Bank, Coutts and Mettle.",
    briefHeading: "Your one-minute brief",
    colBreaking: "Breaking — needs you",
    colHot: "Hot — moving, owners have it",
    colStable: "Stable",
    open: "Open",
    quietClose: (n: number) =>
      `The other ${n} themes are within their normal range.`,
    gridHeading: "Where is the promise holding, and where is it under strain?",
    gridChip: "Example promises. Replaced with yours in the test.",
    gridFootnote: "Public voice so far covers NatWest-branded apps.",
    gridLegend:
      "Under strain: a pattern is rising against this promise and those customers then do something that costs them or the bank. Building: rising, below the 30% line. Quiet: within the normal range.",
    byBusiness: "By business",
    notInDemo: "Not in this demo",
    allPatterns: (n: number) => `All ${n} patterns`,
  },
  retail: {
    crumb: "Retail Banking",
    title: "Retail Banking",
    sub: "The same promises, by product line.",
    brands: "NatWest · Royal Bank of Scotland · Ulster Bank",
    gridHeading: "Where is the promise under strain, by product line?",
    briefHeading: "Retail Banking brief",
    needs: "What needs you",
    building: "Signals that are building",
    improving: "What's improving or stable",
    productLines: "Product lines",
    patternsHeading: "Patterns in Retail Banking",
    foot: "The same view can be built for any business, product or team. Or ask.",
    more: "More views",
  },
  cards: {
    title: "Cards",
    sub: "For the cards owner: what is moving, who it is hitting, what they do next.",
  },
  pattern: {
    steps: [
      "Since when",
      "Who",
      "What they say",
      "What they do next",
      "What changed",
      "How much earlier",
      "What next",
    ],
    stepKeys: ["since", "who", "say", "do", "changed", "earlier", "next"],
    story: "Story",
    full: "Full page",
    customerView: "Customer view",
    opsView: "Operations view",
    opsLine: "Same finding, for the teams who fix it.",
    whereElse: "Where else is this promise under strain?",
    next: "Next pattern",
    businessView: "Business view",
    illustrationCaption:
      "Shown for illustration. LisN records the decision; it does not act on it.",
  },
  insight: {
    tells: "What this tells you",
    recommended: "Recommended",
    nothing: "Nothing to do.",
    buttons: ["Accept", "Assign to someone else", "Not now"],
    tooFew: "too few to show a share",
  },
  ask: {
    small: "Answering from the demo dataset.",
    noMatch: "I can't answer that from this demo dataset. Try one of these:",
    suggested: "Suggested for this page",
  },
} as const;

export const STATE_WORD: Record<string, string> = {
  strain: "Under strain",
  building: "Building",
  fixed: "Fixed",
  settling: "Settling",
  quiet: "Quiet",
};

export const STATE_LABEL: Record<string, string> = {
  recommended: "Recommended",
  accepted: "Accepted",
  not_taken: "Not taken",
  reassigned: "Assigned to someone else",
};

/** "How this is measured" (P3), one line each, then the phase table. */
export const MEASURED = {
  lines: [
    [
      "Promise",
      "A plain statement of what the customer is told they can expect. These five are examples, each tagged with its Consumer Duty outcome.",
    ],
    [
      "Under strain",
      "A pattern is rising against the promise, above the 30% line, and those customers then do something that costs them or the bank.",
    ],
    [
      "Pattern",
      "A theme that has moved outside its normal range, with a start date, a customer group and an owner.",
    ],
    [
      "Rising and building",
      "Rising: more than 30% above the normal range. Building: above the range, below the 30% line.",
    ],
    [
      "The two layers",
      "Public voice is real reviews and posts. Internal figures are illustrative until discovery. They are never added together.",
    ],
    [
      "Customer group",
      "A list the bank already keeps: tier, product, maturity date, the support-need register. LisN does not infer a group.",
    ],
    [
      "What they do next",
      "What the group did afterwards, against a comparison group, by customer group. Association, not proof of cause.",
    ],
    [
      "Days earlier",
      "The first weekly complaints report that shows the theme, minus the day LisN flagged it.",
    ],
    ["Owner", "A role, never a person's name. The owner names the change."],
    [
      "Statuses",
      "Flagged, owner reviewing, confirmed by the owner, needs a decision, fixed.",
    ],
  ],
  phase: [
    [
      "Public reviews and posts; contact summaries; complaints log; survey comments",
      "More channels",
    ],
    [
      "What customer groups do next: log-ins, calls, branch visits, balances, missed payments, closures, switching",
      "The same, linked customer by customer, inside the bank, after a data protection impact assessment",
    ],
    [
      "A few known dates: incidents, rate changes, campaigns, app versions",
      "Change and release calendars",
    ],
    [
      "The owner names the change",
      "LisN suggests a likely change for the owner to confirm",
    ],
  ],
  closing: "Read-only. Runs in the bank's environment. Replaces nothing.",
  notUsed:
    "No individual transactions. No customer-level link between contacts and accounts. No author names.",
  check: "A person can check every step on this page.",
};

/** Service standards (from the v1 service-standards ledger) behind each example promise: shown in the grid popover. */
export const PROMISE_EVIDENCE: Record<string, string[]> = {
  clear: [
    "Loan documents sent on time",
    "Credit report corrections",
    "Clear letters and statements",
  ],
  there: [
    "Complaints resolved within the final-response deadline",
    "Queries answered within the service standard",
  ],
  works: [
    "Cards dispatched on time",
    "Accounts unblocked within the service standard",
    "Service requests completed",
  ],
  safe: [
    "Refunds and reversals on time",
    "Disputes resolved within 15 business days",
    "Unauthorised transactions refunded",
  ],
  value: ["Card closures completed without charge"],
};
