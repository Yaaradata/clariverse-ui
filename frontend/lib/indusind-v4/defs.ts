/**
 * Definitions behind the ⓘ on the V4 tiles and on the glossary page. A plain module (no "use client") so the
 * glossary, a server component, can read the strings.
 */
export const DEFS = {
  total:
    "Total customer interactions: every contact on the bank's own channels plus every public post or review about it, in the period.",
  inside:
    "Inside the bank: contacts on the bank's own channels (calls, email, chat, WhatsApp, social inbox, branch). Internal · illustrative.",
  public:
    "Public: posts and reviews about the bank on app stores, X, Reddit and forums. Public · live.",
  complaint:
    "Complaint: the customer reports something went wrong and wants it put right (including disputes, refunds and reversals).",
  query: "Query: the customer asks for information; nothing needs fixing.",
  request:
    "Request: the customer asks the bank to do something (a service request, closure, upgrade, dispatch).",
  resolved: "Resolved: closed by the period end.",
  open: "Open: still with the bank at the period end (not waiting on the customer).",
  waiting:
    "Waiting on customer: the bank has sent a resolution and is waiting for the customer.",
  otl: "Open too long: open past its limit. 5 hours for Ultra-sensitive customers, 24 hours for Pioneer (Ultra HNI), the RBI timeline where one applies, else 48 hours (bank TAT to confirm in discovery).",
  responded:
    "Responded: the bank's handle or the store developer replied. Play Store replies are collected; on other sources replies are simulated.",
};
