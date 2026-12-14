# Morning decisions: V3 build (B7)

Judgement calls made while building V3. Each has a default that shipped and options for Ranjith to confirm or change.
Internal only.

## D1 · "How will LisN know who is RBI?" (manager ask vs B7 §E2)

The manager's note asks the customer view to call out celebrities, ultra-HNIs and RBI officials, and asks how the system
would know who is who. B7 says never to label a cohort by occupation or name a real person. B7 wins where they conflict.

**Shipped:** the answer is that LisN never works out who a customer is. It reads lists the bank already keeps:
1. **Relationship tier** from core banking (ultra-HNI, HNI).
2. **The bank's own priority lists** (Vidya's "red book"). The bank puts anyone on them for any reason, whether an
   official, a public figure or a long-standing client. LisN reads the list but does not store why a customer is on it.
   These show on screen as Priority list A and B until the bank's own name is confirmed.
3. **Complaint-level high impact**, marked on the message and never on the person: a regulator or ombudsman named,
   legal language, a public post with reach, a third contact, or **a message sent from an official or regulator email
   domain**. This last one covers Vidya's case of the RBI CGM whose mail went unanswered, without labelling anyone.
4. **LisN can suggest** adding a customer to a list after a high-impact complaint. The bank confirms or declines. E2
   shows "added this week (n suggested by LisN)".

**Options:** (a) keep as shipped; (b) show a bank-defined reason code on the list (e.g. "regulatory relationship"). This
would be the bank's own label, and legal should review it; (c) drop the official-domain signal if the bank prefers.

**Talking line for Anjani:** "You already know who your sensitive customers are. It's in the red book. What you
can't see is where they are right now. LisN reads your list and listens everywhere."

## D2 · Public "responded" and "open too long" dials

**Updated 29 Sep (review fixes): retired, superseded by D13.** The original entry said the store exports carry no
developer-reply field and the dials showed "Needs reply data". That is no longer true: the Jul–Sep Play Store export
carries the bank's replies (`replyText`, `replyDate`), and "Needs reply data" is no longer on screen.
- **Now shipped:** responded 10,240 of 10,617 Play Store reviews (96.4%); 377 with no reply after 48 hours; the 48-hour
  definition is on screen. See D13 for "responded is not resolved".
- **Still true:** App Store exports carry no reply field, and bank-authored X posts were not collected, so replies are
  Play Store only, and the screen says so.

## D3 · MD view leads with complaints closed without resolution (B7 §4.2)

"Complaints closed without resolution" is now first in "What needs you" and first in Actions on both views. The app
item is second, labelled **"New mobile app release: fix list"**. The 2.4★ vs 4.4★ line is removed from the exec pages.

## D4 · "Improving" (B7 §4.3)

**Updated 29 Sep (review fixes).** The original list described the first-demo data (V1). On the Jul–Sep data none of
its items holds, so the list changed.
- **Rule now:** at least 15 items in each half; share of voice down at least 20%, source-weighted (see D6 and D15); and
  the raw count down at least 20% too. The last condition is new. Without it, a theme whose count was flat (for example
  unauthorised transactions, 16 then 15 items) showed as "down 61%", because X's collected volume grew in September.
- **Shown now:** device security blocks and false alerts (48 then 26 items; share down 25%). Login and MPIN also
  qualifies (308 then 177; down 21%), but the exec page shows one theme.
- **Dropped:** loan processing, now rising (15 then 49 items), and PayZapp on the App Store, where positive reviews fell
  from 35% to 31%. The "Play Store export starts on 31 August" note was V1; no V2 export starts then.
- **"Where customers praise us"** (renamed from "App praise") is still on the exec page. Its status is decided with
  finding #11 in qa/review_v3_response.md.

## D5 · "Re-promise" action chip

Because of "promise → deliverables", the chip now reads **"Set a new date"**. The underlying data value is unchanged.
"Brand promise gap" on the market view is now **"What we say vs what customers hear"**.

## D6 · Mood (B7 §4.4)

**Updated 29 Sep (review fixes): the headline is now +3 pts, not −22.** The −22.6 was mostly collection, not mood:
- **X:** collected in weekly capped runs. The 20–27 Sep run hit its 1,000-item cap, so X is 66% of the last 7 days
  against 20% of the window, and X is the most negative source.
- **Reddit:** changed collector on 1 Sep.

The method is now source-weighted (scripts/hdfc_pipeline/method.py): net sentiment is computed per source, then
weighted by each source's share of the window, and Reddit is left out.
- **Shipped:** the last 7 days are at −10.5 against a window average of −13.6, a change of **+3.1 pts**. Unweighted on the
  same basis it would read −37.5 pts. The E1 card shows the source-weighted figure with a one-line note giving the
  unweighted one.
- **Satisfaction page:** the source-weighted weekly net sentiment, plus a table by source.
- **Unchanged:** "public voice skews negative" still holds (window average −14), and no raw index is shown as the
  headline.
- **Why this matters for Anjani:** the old −22 would have told the MD mood is falling; per source, it is flat.

## D7 · Product rows and the loan split

**Updated 29 Sep (review fixes): the method is unchanged; the figures are the Jul–Sep ones.** The original figures
(4,966 items, 471 outside the table, "no bank-sold insurance items") were from the first-demo data.
- **Now:** product rows count each public item once and reconcile to the **17,193** on-topic items: 16,329 in the eight
  rows plus 864 outside the table (733 wealth, 105 SME and merchant, 26 corporate).
- **Loans:** split into personal (387), home (291) and auto (12) by the loan apps and by keyword; the screen says the
  split is approximate.
- **Insurance:** now has 48 bank-sold public items. That is too few for a trend, so its business view still leans on the
  internal layer and says so.
- **Trends:** now source-weighted (D6, D15).

## D8 · Synthetic sample scale

**Updated 29 Sep (review fixes): the sample is 5,000 customers and 32,000 interactions over 13 weeks** (1 July to
29 September 07:45), not 20,000 over 8 weeks. It was widened to match the Jul–Sep public window.
- **On screen:** it is labelled "demo sample" with its window, and it is not scaled up.
- **One dataset:** since step 4 of the review fixes, every internal figure on every screen comes from this one sample.
  The first-demo sample (18,42,000 interactions) no longer appears in V2.
- **Cohorts** are over-sampled so the demo has enough to show: 45 customers on list A, 124 on list B, 151 ultra-HNI,
  640 HNI.
- **The FY2022-23 complaints figure** (5,60,376) remains unverified, and the "86,000 in any 8 weeks" comparison no
  longer matches the window. It is withdrawn: **T5 verifies the figure before any screen or slide uses it**, and no
  comparison to the sample is made until then.
- **Open for you:** B7 §2 still says 20,000 over 8 weeks. Either update B7, or ask for the sample to be cut back to
  8 weeks.

## D9 · Deliverable TATs

TATs marked RBI in the ledger:
- failed-transaction reversal: T+1 / T+5, ₹100 a day
- credit card closure: 7 working days, ₹500 a day
- unauthorised-transaction shadow credit: 10 working days
- credit-information correction: 30 days, ₹100 a day
- property documents after loan closure: 30 days, ₹5,000 a day
- complaint resolution before ombudsman eligibility: 30 days

Everything else reads "Bank TAT: confirm in discovery". D-11 is not in the repo: **check these against D-11.**

## D10 · A1 time-saved figures

14 → 5 minutes per email and 6.5 → 3 days to resolve are illustrative assumptions, and the screen labels them as such.
Replace them with Pradeep's email-team numbers when we have them.

## D11 · Priority target on the customer trail

E3 states "first response in 5 hours, closure in 24" for priority customers (Vidya's words on the call), not a bank TAT.
Confirm with Vidya that she is comfortable with it on screen.

---

# Update 29 Sep: V2 moved to the Jul–Sep dataset

## D12 · V2 now reads the three-month public dataset
- **Raw data:** `data/raw/hdfc_jul_sep/`, from the "2ndDemoData" folder.
- **Sources:** Play Store 11,601 reviews, App Store 826, Reddit 10,826, X 3,682, consumer forums 1,570.
- **Window:** 1 July to 28 September. The brief date is Tuesday 29 September, 07:45.
- **V1 is unchanged:** it keeps its original data (`data/out/app`).
- **Pipeline:** `scripts/hdfc_pipeline/`. `run_all.sh` rebuilds everything and runs the checks.

## D13 · Public "responded" dials use the bank's Play Store replies
- **The numbers:** the bank replied to 96% of Play Store reviews, with a median reply time of about 12 minutes.
- **The catch:** 88% of its replies to negative reviews only redirect the customer to email, phone, chat or a branch, rather than answering.
- **On screen:** shown as "Responded is not resolved".
- **Coverage:** App Store exports carry no reply field, and bank-authored X posts were not collected, so X and App Store replies are out of scope. The screen says so.
- **Options:**
  - (a) keep as shipped;
  - (b) lead with the redirect figure rather than the 96%;
  - (c) collect `@HDFCBank_Cares` replies on X through a permitted route (S2) to add X.

## D14 · How social posts were classified
- **Store reviews (12,427):** classified by rules. Sentiment comes from the star rating, and the app themes are reliable.
- **X, Reddit and forums:** these needed reading. On the new data, rules alone reached only about 40–55% precision on the headline themes (e.g. "fraud" matched people calling the bank a fraud). So every social post in the window was labelled by a model, in parallel in-session batches, against the same taxonomy (`work/llm_batches/INSTRUCTIONS.md`).
- **Quality gate** (`llm_gate.py`):
  - Batches produced by a script rather than by reading are rejected chunk by chunk. The signs are copied summaries or the same summary reused across different posts.
  - Several batches were rejected and re-labelled.
  - Any post without an accepted label falls back to the rules.
- **Relevance:** posts that only mention HDFC in passing (stock chatter, lists of banks) are marked `mention_only` or `off_topic`. They are kept in the data but left out of bank-wide counts.

## D15 · Trend basis
- **Basis:** trends compare 1 Jul–14 Aug with 15 Aug–28 Sep, as a share of trend-basis items.
- **Excluded stream:** the Play Store HDFC Bank app export holds the latest 5,000 reviews (from 25 July), so it counts in totals but not in trends.
- **No baseline claims:** no export has history before July.

---

# Follow-up fixes (fix/review-v3)

## D16 · No links to original posts
- **Shipped:** quotes carry a plain place label and date; V2 never links to the post. URLs stay in `evidence.json` on the server for audit.
- **Judgement call:** the source-link rule scans the built V2 pages, so `check_pii` fails on a stale build made before this change. Run `next build` before the checks, or accept the failure until the next build. V1 is excluded (kept as first shown).
- **Judgement call:** Reddit community names (e.g. r/CreditCardsIndia) and forum names (e.g. TechnoFino) are shown. They are public community names, not people, and the brief's example label uses them.

## D17 · One store per comparison
- **Shipped:** every store rating or share is per store; counts may add across stores.
- **Judgement call:** the "new app" comparison (version 11 vs earlier versions) now uses the Play Store only (1,781 v11 and 2,732 earlier-version reviews), not both stores. The App Store figures stay in the data (`by_store.appstore`) and on the app module's per-store tables. The negative-review count for version 11 is still the two stores added together, and is labelled "across both stores".

## D18 · TATs without D-11
- **Shipped:** bank-set TATs read "Bank TAT: confirm in discovery", with no number (this replaces the working assumptions shown earlier). See `qa/tat_check.md`.
- **Judgement call:** the six RBI rows keep their numbers. They are RBI timelines, not bank TATs, so "Bank TAT: confirm in discovery" would be wrong for them. None is verified against D-11, though, and five have no in-repo source beyond the code. **Options:** (a) keep, and check against D-11 before the sponsor review; (b) show "RBI TAT: to verify" on all six until checked.
- **Judgement call:** met / outside / open-too-long on bank rows still come from the illustrative sample, measured against a placeholder that is not shown. The footnote says so. The alternative would be to blank those cells until discovery.
- **Judgement call:** L2-09 stays in "Call today". The reason is now the customer's blocked rent and EMI, not a bank TAT ending tomorrow.

## D19 · Internal-names lint
- **Shipped:** `scripts/lint_terms_candidates.txt` (committed) and `scripts/lint_terms_local.txt` (gitignored) are both read by `lint_terms.py`. The lint covers V2 UI strings, the generated payloads and the built V2 pages.
- **Judgement call:** added source-track IDs S1–S8 and the B1 KNOW-only items (IndusInd, Vishal Jha), beyond the IDs named in the instruction. They are internal labels of the same kind.
- **Judgement call:** terms match whole tokens, case-sensitively, so route paths (`/hdfc-pulse/v2`), app versions (`v2.61`) and "Priority list A" do not trip them. "Internal" on its own is not a candidate, because the provenance tag "Internal · illustrative until discovery" is meant to be on screen.
- **Judgement call:** customer quotes and their summaries are skipped in payloads, as the existing lint does: they are the customer's words.
- **Result:** no on-screen hits. Every candidate token in the V2 code is in a comment.

## D20 · Light and dark theme (V2)
- **Shipped:** a Light / Dark toggle in the V2 header. Dark stays the default and is unchanged; the choice is remembered per browser. V1 is not affected. QA: `qa/theme_qa_v2.md`.
- **Judgement call:** in light, amber, green, cyan and violet use darker shades (e.g. amber #b45309, not #f59e0b), so that numbers and labels stay readable on white. The meaning of each colour is unchanged.
- **Open:** one existing dark-mode legend label ("Wealth" on the satisfaction chart) is 2.7:1. It was left as is because dark was to stay unchanged.

## D21 · Layout pass at the Windows laptop size
- **Shipped:** screenshots now match a 1920×1080 display at 125% scaling, with real fonts and the sidebar closed, one screen at a time. Tiles that stretched to a taller neighbour have been rebalanced (`qa/layout_qa_v2.md`).
- **Judgement call:** the executive pulse columns now end with their content, rather than all stretching to the longest list.
- **Judgement call:** tiles that repeated the same numbers were merged, e.g. the relationship-tier table and bars on the satisfaction page.
- **Judgement call:** "Top service failures" shows 5 themes, not 6, to match the funnel beside it.
- **Found in review and fixed:** a staff member's name in a Play Store review shown on the market page, now redacted by the pipeline.

---

# Update 30 Sep: the review with Ranjith (changes_30sep.md)

## D16 · B7 overridden by the 30 Sep spec

The 30 Sep spec wins over B7. Each override is below; the table in `changes_30sep.md` has the transcript timestamps.
- **One view instead of two.** MD's office and Head of CX are one page. The toggle is gone and `/head-cx` shows the same
  page. Actions stay the MD's three.
- **List names.** "Ultra sensitive" (was list A), "RBI & Government" (was list B), "Ultra HNI", and a new bank-supplied
  list, "Customers with multiple relationships", which replaces HNI on screen.
  - **Risk for Ranjith and Vidya:** "RBI & Government" is an occupation-type label, the thing B7 §E2 and D1 ruled out.
    Membership still comes only from the bank's own list, never from public data, and the purpose line stays.
  - Confirm the bank's own term before Anjani sees it.
- **Thresholds.** "Over 5 hours / over 24 hours" is gone. The Customer pulse shows volume, open, and contacts that waited
  more than 48 hours for a first reply. Internal "open too long" is also a 48-hour rule now, not the deliverable TAT.
  48 hours is a working threshold until the bank gives its TATs (Ranjith, 25:51: "just choosing 48 hours as an
  example").
- **External channels.** Open and open too long are dropped, because they can't be measured in public. The page shows
  total and high-impact signals, each with positive / negative and responded. "Responded is not resolved" is removed.
- **Removed from the MD view:**
  - the one-line summary;
  - "where to focus", now "Signals that are building";
  - the deliverables ledger and the deliverables columns (route kept, unlinked);
  - customer memory, mood, market and the retention watch.
  Mood and market move to the Cards view.
- **The morning brief is by business,** derived from six business cards, not by theme.
- **Business-head view: Cards only,** with its own layout. The other products say "coming soon".
- **IVR bot calls** are not counted on either view.

## D17 · Periods and the 48-hour figures

- **Periods.** Every period ends at 29 Sep 08:30, the last moment in the data, not the real clock. The Morning brief is
  28 Sep 08:30 to 29 Sep 08:30. Public data ends 28 Sep 23:59, and the screen says so.
- **Default.** 7 days, the period Ranjith used for the strip.
- **"Waited over 48 hours" and "open too long"** are counted within the period's own contacts, as of 29 Sep 08:30, which
  matches Ranjith's "in that last one week's volume…". A 24-hour window can't hold anything 48 hours old, so the
  Morning brief shows "—" and says why.
- **The synthetic data had almost no slow replies** (63 of 31,976). Written contacts (email, WhatsApp, social) now get a
  realistic tail: 8% wait 48–144 hours, from a third fixed-seed stream, so nothing else changes.
- **Short periods are source-weighted.** The capped late-September X run is a third of the last 7 days, and Reddit is
  two-thirds of the Morning brief. check_reconcile fails if a dominant source (over 60%) leaves any short-period public
  share unweighted.
- **High-priority mentions** (listed customers tagging the bank) are synthetic and tagged "Internal · illustrative". The
  linking rule is on screen: only through the bank's verified handles or contact records.

# Round 2, 30 Sep: the review with Karthik (changes_30sep.md, "Round 2")

## D22 · Round 1 overridden by round 2

| Round 1 | Round 2 | Resolution |
|---|---|---|
| A2.4: "High-priority mentions" (posts by listed customers) inside the Customer pulse | Customer pulse is internal only | Block removed from the section. Public voice now sits in its own Social pulse. |
| One "RMs have been alerted about X of Y" line for the whole Customer pulse | "RMs alerted: X of Y" on every list card | Per-list line on each card; the section-level line is gone. |
| Customer pulse: a sparkline under "No reply in 48 h" | Every figure compared with the previous period | Sparkline replaced by the change against the previous period. |
| C3: Cards table column "Open 48 h+" (still open after 48 hours) | "Not responded to in 48h+" | Renamed, and the figure is now first-reply wait over 48 hours, so label and number agree. The Cards issue pulse dial follows. |
| C3: one "Escalations" column showing "public · internal" | Split under Internal and External | Two columns, one in each group. |
| Status: resolved + open = volume | New status "Waiting on customer" | resolved + open + waiting on customer = volume, everywhere. Open, open too long and not responded all exclude waiting threads. |
| C4: three question cards on the Cards view, then Volume by channel and Actions | At most five panels | Third question card, Volume by channel and Actions moved out; reachable through Ask LisN. |
| Ask LisN as a floating button, bottom right (request of 30 Sep, after round 1) | A pinned question bar on every screen | Button and chat window replaced by the bar. |
| B: business card is one large link | A "Deep dive" button | Button on every card; the card is no longer a link. |

## D23 · Decisions made while building round 2

- **Transcript missing.** `review_karthik_30sep.md` was not in the repo. The build follows the change spec and its
  timestamps; "Missed by spec" is open until the transcript is added.
- **Waiting on customer is synthetic.** The internal data is illustrative, so the status is too: 40% of open contacts
  that already had a first reply carry `resolution_sent_at` (set from the record id, so nothing else in the seed
  changes). Scripted persona trails stay open. check_reconcile recomputes the status from the seed for every period.
- **Comparisons are like for like.** Open and "no reply in 48 h" are compared with the previous window as it stood at
  its own end. For the full window the comparison is second half against first half, as before.
- **Social pulse response rate.** Reply data exists for Play Store reviews only. The headline is the share of Play Store
  reviews with a bank reply, labelled informational; posts on X, Reddit and forums show "Replies not collected", never
  "Not responded". High-impact counts use the existing reach rule, so the Social pulse equals the CX pulse external
  figures (checked in reconcile).
- **Trending posts** are ranked by likes + replies + reposts (upvotes and helpful votes on Reddit and the stores). Text
  is the anonymised summary; posts that name a person or make an allegation are never shown.
- **Good response** is a Play Store review whose reply gives a reference and routes to an official channel. In the
  bank's reply the customer's name becomes "[customer]", the link becomes "[official help centre link]", and an
  exclamation mark becomes a full stop (screen copy carries none). For the Morning brief, where there is none in the
  window, the most recent earlier example is shown and dated.
- **Ask LisN answers are precomputed.** No live model call is wired. Each suggested question is answered from the
  page's own period figures (`frontend/lib/hdfc-v3/askAnswers.ts`), so answers change with the period and always match
  the screen. Every answer is tagged "Precomputed from this view's data; no live model call." Typed questions go to the
  closest suggested question, then to the older full-window prompts.
- **Role-based access** is shown with one Cards question about Home loans, which is refused.
- **My view** holds pinned answers in memory for the session only; a reload clears it.
- **Other screens.** "Waiting on customer" applies to the two 30 Sep views (periods.json). The unlinked older pages keep
  their own open counts.

## D24 · Bank replies on sources where none were collected (follow-up 2)

Replies are collected for Play Store reviews only. For the other sources a reply is simulated per post, from the post id
(sha1, no random stream, so a rebuild gives the same figures). Assumptions, based on how Indian bank care handles
typically behave:

| Source | Negative posts answered | Other posts answered | Reasoning |
|---|---|---|---|
| X | 68% | 40% | The care handle is most active here and answers most complaints that tag or name the bank. |
| App Store | 45% | 30% | Developer replies exist but are sparser than on the Play Store. |
| Reddit | 14% | 6% | Banks rarely reply in threads; a few are picked up through official accounts. |
| Forums | 8% | 3% | Consumer forums are seldom answered directly. |

- Resulting full-window rates: X 62%, App Store 37%, Reddit 9%, forums 5%; Play Store 96% (collected). Combined 69%.
- Every simulated figure is tagged "Illustrative" on screen (per source and per trending post).
- The CX pulse and Cards "Responded" figures stay on the collected Play Store replies; reconcile checks that the Play
  Store row of the breakdown equals them and that the sources sum to the combined figure.
- High-priority mentions moved from the Customer pulse cards to the External channels block (round 2 had removed them
  from the view). They remain synthetic and are tagged illustrative.

## D25 · Waiting on customer everywhere (follow-up 5)

- The status is now written by the seed (`status: "waiting_on_customer"`, with `resolution_sent_at`), not derived in the
  period pipeline, so every screen that counts open items from the seed excludes it without its own rule.
- RM alerts follow the open status, so lists now show fewer customers due an alert (for example Ultra sensitive 3 of 14,
  was 4 of 18).
- Reconcile: every contact is open, waiting on customer or closed; open + waiting + closed = total; the full-window
  period figures equal the older screens' dials once the IVR bot (left out of the 30 Sep views) is set aside.
- The Karthik transcript was still missing for this pass, so "Missed by spec" (follow-up 6) is open.

## D26 · Ombudsman watch: the complaint register and its assumptions
Design and definitions: `ombudsman_watch_design.md`. Only the RBI rules listed there are used; no HDFC TAT and no acknowledgement rule.

- **Which complaints:** the formal complaints already in the sample, i.e. every contact measured against the 30-day complaint-resolution rule, less IVR bot calls. That is 2,517 complaints from 5,000 sample customers in 13 weeks. No new population is invented.
  - **Scale:** we don't scale to HDFC's real size. Figures are "Internal · illustrative" and relative, as with the rest of the sample.
- **Taken from the sample, unchanged:** received date, channel, product, and final reply (the thread closed, or a resolution sent).
- **The issue:**
  - **How it's set:** the customer's most recent earlier contact on the same product. Without one, a draw from that product's own issue mix. All Cards complaints were tagged "complaint handling", so without this the category view would show a single row.
- **Assumed:**
  - **Outcome of a reply:**
    - resolved 70%, partly rejected 18%, rejected 12%;
    - resolved 62%, partly rejected 22%, rejected 16% where the contact was negative.
    - A reply within two days is always a resolution, because a rejection first goes through Internal Ombudsman review.
  - **Rejections:** the decision falls 55–80% of the way to the reply, and the Internal Ombudsman review before the reply.
  - **Open complaints:** 24% already carry a decision to reject (30% where negative), with the Internal Ombudsman review pending.
  - **Reopening after the reply:** 2% of resolved, 12% of partly rejected and 18% of rejected complaints.
- **"Unhappy with the reply":**
  - **Signals:** a reopening; a later *negative* contact on the same issue; or escalation language on any later contact.
  - **Tuning:** counting any later contact made the figure 28% of replies, which reads as noise. Requiring the contact to be negative, and using the lower reopening rates above, brings it to about 17%.
- **Exposure:** we don't show one. The ₹30 lakh + ₹3 lakh caps are per complaint and are stated as a rule. A summed "maximum exposure" would read as a forecast.
- **What needs you:** a material Ombudsman risk takes the first slot, and the business items keep the other two. **Material:** any complaint with 3 days or fewer to go, or more already eligible than at the previous period end.
- **The bank's lists:** Ultra sensitive, RBI & Government and Ultra HNI. The derived "multiple relationships" cohort is not a list the bank keeps, so it isn't counted.
- **Confirm with the bank:** the Internal Ombudsman timeline, and HDFC's product TATs. Neither is used in any figure.

# 1 Oct: fixes on the Customer pulse

## D27 · High-priority mentions: a realistic response rate

- Before, "responded" on a high-priority mention was the first response on the internal case, which is almost always
  present, so the card read 142 of 144 (99%) and made the problem look solved.
- Now a mention carries its own fact in the seed, `mention_replied`: whether the bank replied to the customer's public
  post. It is set from the record id (sha1, no random stream) at 62%, so a rebuild gives the same figures and no other
  internal figure moves (open, waiting on customer, no reply in 48h+ and RM alerts are unchanged).
- Result: full window 100 of 144 (69%); last 30 days 36 of 53 (68%); last 7 days 9 of 13 (69%). Short periods with a
  handful of mentions can sit outside the band.
- Reconcile recomputes the count and the replies from the seed for every period, and fails if the full-window rate
  leaves 55-70%.

## D28 · Colour, charts and labels on the Customer pulse

- **Colour rule.** Red, amber and green only where a direction is good or bad: no reply in 48h+ (including unanswered
  high-priority mentions), open, and negative share. Green when it fell, red when it rose, amber within 10% or with no
  earlier period. Volumes (contacts, mentions), the informational response rate and the footers are neutral. The rule
  is stated once in the section legend.
- **One chart per card.** Internal list cards: the large volume chart is gone; the one chart is the no-reply-in-48h+
  trend. External cards: Total mentions shows the negative-share trend (new series, source-weighted); High-impact shows
  its count (neutral); Bank response shows its rate (neutral); High-priority mentions shows unanswered mentions.
- **Hover.** Every custom trend chart (the area charts here and the sparkline in the Cards category table) shows the
  window and the figure with a highlighted dot: on mouse hover, on keyboard focus with the arrow keys, and on touch. The
  keyboard and touch go through an invisible range input over the chart. The Recharts charts on the older screens
  already had tooltips.
- **Comparison label.** One label for every period, "vs previous period". For the full window there is no earlier
  period of the same length, so the comparison is still second half against first half; the legend says so in
  brackets for that period only, and the exact comparison is in each figure's tooltip (`compare_detail`).
- **Ask LisN bar.** Pages have more bottom padding, and the content column has a solid strip behind the bar, so content
  fades out above the bar instead of showing behind it. At the end of every page the last line sits 62 px above the
  bar, at 1440 and 390 wide.
- **Work was done on a branch off main** (`feat/customer-pulse-fixes`), not on main itself.

# 1 Oct: internal volumes at bank scale (public_anchors_volumes.md, option 1)

## D29 · Internal volumes at bank scale

**How.** The seed still keeps about 32,000 contact rows and 5,000 customers. Each row now carries a weight `w` (how many
bank-scale contacts it stands for) and each customer a weight `cw` (how many contacting customers it stands for), set
in `scripts/hdfc_v3/scale_v3.py`. Every figure on the MD view, the Cards view and the Ombudsman watch is a weighted sum
of the kept rows for the selected period. Weights are whole numbers, so totals, channels, businesses, categories and
periods still add up exactly, and reconcile recomputes them from the rows. Nothing is stored at millions of rows.

**Weights.** Fitted by iterative proportional fitting to four margins at once (customer list, channel, complaint by
product, escalation rung), then rounded up or down by a hash of the row id. Deterministic: no random stream.

**Sample pages.** The older drill-down and customer pages (priority, customer, module, deliverables, satisfaction,
market, signal, action queue) list the kept rows themselves. Their counts stay sample counts and each page carries a
"Sample rows" label. The Cards save list says the same. Reconcile checks that those pages count the same rows, by the
same status, that the bank-scale views weight.

**Assumptions (each to confirm in discovery).** Anchors are in the anchors file; these are ours.

| # | Assumption | Value | Why |
|---|---|---|---|
| 1 | Total contacts, full window | 24 lakh | Middle of K3 (16-33 lakh). IVR bot calls sit outside it, as on the views. |
| 2 | Channel mix | Calls 56%, chat 13%, WhatsApp 7%, email 13%, branch 9%, social inbox 2% | Inside every K4 range. |
| 3 | Complaint | A contact measured against the 30-day complaint rule, as in the Ombudsman watch register | 1.1 lakh in the window (C5). |
| 4 | Product mix of complaints | Loans 31% (personal 14, home 11, auto 6), cards 26%, accounts 20%, PayZapp and UPI 11%, digital 6%, insurance 6% | K5's order; loans near O4's 29.25%. |
| 5 | Ombudsman complaints | 2,400 in the window (185 a week) | Middle of O7/O8. Internal Ombudsman 3,900 and MD's office 7,000 are ours, with no anchor. |
| 6 | Ultra HNI | 2,00,000 on the list (P1); 22.5% in contact (P2) | Middle of P2. |
| 7 | Ultra sensitive; RBI & Government | 1,800 and 3,200 on the lists; 40% and 35% in contact | P3 says low thousands; the shares are ours. |
| 8 | Contacts per contacting customer on a list | 2.5 | Ours. |
| 9 | Customers with a contact, whole bank | 10.5 lakh | Ours: 24 lakh contacts at about 2.3 each. |
| 10 | Customers with multiple relationships | 85,900 | See below. |

**"Customers with multiple relationships" was redefined.** It was every listed or HNI customer with two or more
products, which takes in almost all of the Ultra HNI list and the HNI tier, so it could not sit between the small lists
and Ultra HNI. It is now the bank's deepest listed relationships: customers on one of the three lists holding four or
more products. Its size is worked out from its own members (each contacting member stands for 1 / share-in-contact
customers), which gives 85,900. This changes who is on the list in the sample, so its figures moved on every screen.

**Pending complaints follow C2, not a literal 3-4% of the window.** C6 is pending at year-end over a year's intake
(16,133 of 4.42 lakh). Against one quarter's intake the same stock is about 15%. Holding pending at 3-4% of the 13-week
intake would mean about 4,000 pending, a quarter of the published stock. Ours is 21,094 pending (1.31x C2), which is
4.8% of annualised intake. The validation table carries both rows.

**Weights are level across time.** They do not depend on status or date, so each period is the same slice of a steady
flow: about 26,000 contacts and 1,200 complaints a day.

**Small-period caveat.** Rows on the small lists carry weights of 2 to 4 and Ultra HNI rows about 160, so a short
period's list figures move in steps, and a rate over a handful of rows (for example high-priority mentions in 7 days)
can sit well away from the full-window rate.

**Validation.** `qa/volume_validation.md` is rewritten by `scripts/hdfc_v3/volume_validation.py` on every run: 49 rows,
each against its anchor. It fails the run if a row is more than 2x off without a stated reason.

## D30 · Granularity, the Ombudsman share of pending, and RMs alerted (1 Oct, follow-up to D29)

**What was wrong.** With one weight per kind of row, small figures moved in steps: an Ultra HNI row stood for about 160
contacts, so "no reply in 48h+" read 3, 3, then 318 across periods, and "RMs alerted" was always a multiple of 16.

**Fix: more kept rows where the figures are small.**
- The seed now draws listed customers more often for the kept sample (Ultra sensitive 4.2x, RBI & Government 2.6x,
  Ultra HNI 9x). The sample is still 32,000 rows; the two small lists now hold about as many rows as they have
  contacts, so their rows carry a weight of about 1, and an Ultra HNI row about 29 instead of 160.
- Every row starts between 0.6 and 1.4 times the average before the fitting, and every customer between 0.5 and 1.5
  times its stratum's average, so rows of one kind no longer share one weight.
- The calibration was re-run: the totals still hit the anchors (24,00,418 contacts, 1,10,192 complaints, the channel
  and product mixes, 2 lakh Ultra HNI with 22% in contact). `qa/volume_validation.md`: 48 of 49 rows OK.
- New reconcile check: of the internal figures under 500 on the MD and Cards views, across all four periods, no more
  than 30% may share a common factor above 5. Today the worst is 21% (divisible by 7), across 191 figures.
- This redraws the sample, so every internal figure moved a little from D29 (pending 20,254, was 21,094; multiple
  relationships 85,000, was 85,900).

**Ombudsman watch against pending.** "On the brink" (2,707) and "already eligible" (6,621) are both complaints still
waiting for a reply, so together (9,328) they are a subset of pending (20,254): 46%. That is plausible for a 30-day
rule: about a third of pending is past day 30, and an eighth is within 10 days of it. Reconcile now checks the subset
for the bank and for Cards in every period, and that the bank share stays between 15% and 75%. "Unhappy with the reply"
is outside pending by definition: those complaints were answered.

**RMs alerted, at bank scale.** Y is the listed customers with an alert due in the selected period: a contact from the
period still open with the bank that is negative, high impact or more than 5 hours old (the same RM rule as before),
for customers who have an RM. A sample customer stands for its customer weight, but never for more customers than the
due contacts it carries, so Y never exceeds the open contacts beside it (reconcile checks this). X is those whose RM has
been alerted. Full window: Ultra sensitive 7 of 49, RBI & Government 16 of 79, Ultra HNI 381 of 1,880, multiple
relationships 242 of 1,055. "Customers in contact" uses the same cap.

**High-priority mentions.** The public reply is now spread evenly through time at bank scale (about 62% answered), so
the rate is steady across periods: 63% full window, 64% for 30 days, 72% for 7 days.

## D31 · Reject rate, Internal Ombudsman, negative share, social inbox and "unhappy with the reply" (1 Oct)

All rates below are ours unless an anchor is named. They live in `scripts/hdfc_v3/complaint_rules.py` and
`scripts/hdfc_v3/scale_v3.py`; figures are for the full window.

**1. Reject rate and the Internal Ombudsman: one register.**
- A complaint ends partly or fully rejected with probability 10.5% (12.3% when the contact is negative), 60% of those
  partly. A reply inside two days is always a resolution, since a rejection has to pass the Internal Ombudsman first.
  Result: 9.4% of complaints, 10,370, in line with peer bank disclosures (6-10%).
- Of complaints still open after two days, the same share already carry a decision to reject and are waiting for IO
  review: 2,454 awaiting; 7,916 reviewed; 10,370 sent in all.
- The outcome rules are in one module used by both the seed and the register. A contact sits at the ladder's IO rung
  exactly when it is a complaint with a decision to reject; the old independent IO rung (3,900, our earlier guess) is
  gone. Reconcile checks the ladder rung, the queue and "awaiting IO review" against the register.
- The RBI Ombudsman rung now also comes from the register: only a complaint that is at risk can reach it (40% of those
  unhappy with the reply, 12% of those past day 30 without a reply; more for loans, which are few in the sample). The
  total is still held at 2,400 (O7/O8), split by the complaint mix so loans lead (31%), then cards (26%).

**2. Negative share.** 12.2% of internal contacts are negative (was 41%, inherited from the sample). Complaints are 85%
negative; queries and requests about 9%. By product: personal loans 16%, cards 15%, home and auto loans 15%, PayZapp
and insurance 11%, accounts 9.5%, digital 9%. The product mix of contacts is held at the sample's own mix. The business
cards and the Cards issue pulse show these shares. The sample pages still count the kept rows, where the share is higher.

**3. Social inbox.** 1% of contacts (24,000), the low end of K4's 1-3%. Chat 13.5% and WhatsApp 7.5% take up the
difference; calls 56%, email 13%, branch 9% are unchanged. The inbox is still larger than the public mentions collected
(17,193): it counts every message to the bank's handles, including direct messages, and the public figure is a sample.
The External channels block carries one (i): "Public figures are the collected sample."

**4. Unhappy with the reply.** Derived from the reply's outcome, not from later contacts: 30% of partly or fully
rejected complaints come back (40% reopen, the rest contact again on the issue), and 2.2% of resolved ones do. Result:
2,921. Total at risk (on the brink 2,974 + already eligible 7,124 + unhappy 2,921) is 13,019, against about 2,400
Ombudsman complaints: 5.4 at risk for each one filed. Brink plus eligible is 51% of pending (19,882) and stays a
subset of it.

**Walkthrough.** `scripts/hdfc_v3/walkthrough.py` now writes the walkthrough from the Full-window figures on every
pipeline run, so its numbers cannot go stale.

**Not changed.** The unlinked sample pages keep their own ladder and sample counts.


# IndusInd V1

Judgement calls on the IndusInd build (`feat/indusind-v1`). Briefs: `docs/indusind/` (IND-B2, IND-B3, IND-B4); plan and
conflicts: `docs/indusind/build_plan.md`. Precedence: IND-B4 on screens, IND-B3 on data, IND-D1 on numbers, IND-B2 on
wording.

- **IV-01 · Base branch.** `release/vidya-demo` does not exist; `main` holds the latest HDFC build (bank-scale volumes
  merged). `feat/indusind-v1` is cut from `main`, with the one `chore/qa-setup` commit cherry-picked so the repo's QA
  commands (`qa_routes_v2.mjs`, `qa_overflow.mjs`, the AGENTS.md QA section) exist on the branch.
- **IV-02 · IND-D1 missing.** It was not in the zips and is not in the repo. The register keeps every ID, label, period
  and basis from IND-B3 §2 with the figure stripped; `value` is `null`, `d1` is `"missing"`, and screens show "pending
  verification". Ten held items from IND-B3 §2 are entries H01–H10 with `status: held`. Nothing is filled from IND-B3's
  tables, the research or memory. Dates of regulations and penalties are register values too, so they are pending as
  well; countdowns read "pending verification".
- **IV-03 · Owners reference.** IND-D1 §8 holds the names; it is absent, so the file lists roles only. Names are never
  rendered (DEC-9).
- **IV-04 · Data freeze.** DEC-8 sets no preview date. The freeze is provisionally 2 Oct 2026, 18:00 IST in
  `config/indusind.yaml` (`data_freeze_provisional: true`), and "This week" is the seven days to it. It is shown on
  screen as the freeze. Re-set it when Ranjith fixes the preview date.
- **IV-05 · Complaint counts withheld until N31.** The user rule is that no count may imply an annual complaint rate
  more than 2x off IndusInd's FY25 disclosure (N31). N31 is pending, so the check cannot run. The seed keeps absolute
  counts at an internal working scale, but page payloads and screens carry only shares (open, waiting, over 30 days,
  rejected, referred to the IO, as a share of received) and volumes as an index (Q1 weekly average = 100). When N31
  lands, the pipeline scales counts to it and the screens show counts.
- **IV-06 · Seed shape.** `scripts/seed_indusind.py` (path from IND-B3 §6), fixed seed 20261002, 27 weeks ending on
  the freeze (back to early April, so Q1 gives the index baseline). Complaints are generated case by case with no
  customer identifier and aggregated to `complaints_weekly`; the Ombudsman watch reads the case rows. Deposits and Cards
  are aggregate only.
- **IV-07 · Two datasets added to IND-B3's core four.** `contacts_weekly` (week × product × channel: contacts, negative,
  complaints) so the negative share of contacts can be shown and checked (about 12%, user rule); complaints are a subset
  of negative contacts. `complaints_weekly` gains `waiting_on_customer` and `escalated_grievance`, so resolved + open +
  waiting = received and the pulse can show "escalated to a grievance desk" (IND-B4 §2.2).
- **IV-08 · Rates (illustrative, ours).** Reject rate 8% of replied complaints (peer disclosures 6-10%); every rejection
  passes the Internal Ombudsman first, so IO referrals, the IO queue and "awaiting IO review" come from the one case
  register. Unhappy with the reply: 30% of rejected, 2% of resolved. Reply time lognormal, median 8.5 days. Escalated to
  a grievance desk 8.5%; escalation language 6%. Contacts per complaint 21 (inside the 15-30x planning range).
  Complaint mix by product leads with loans and cards. Result at the freeze: reject 8.1%; pending 18% of 13 weeks'
  intake; on the brink + eligible 18% of pending; negative share of contacts 12.1%.
- **IV-09 · Ombudsman states.** Pending = no final reply yet, or replied and the customer came back unhappy within 90
  days. On the brink: no reply, 20-30 days old. Eligible: no reply, more than 30 days old. Every at-risk state is a
  subset of pending. The 30-day and 90-day timelines are RB-IOS rules that are not register entries: the screens say
  "RB-IOS timelines: confirm with the bank".
- **IV-10 · No causal story.** Deposit flows for every slab, region and branch type share one rhythm (month-end lift,
  a gentle wave) with their own noise; no cell is made to lead. Balances are null: they come only from the register's
  period-end figures (N03-N06, D03-D04), which are pending.
- **IV-11 · Lint.** The 26 rules of IND-B3 §8 live in `scripts/lint_indusind.py` and run inside `scripts/lint_terms.py`,
  over the IndusInd UI copy, register, seed, payloads (including the Ask LisN answer bank) and built pages. Rows and
  columns do not exist in plain text, so "in a peer column", "on an IndusInd row" and "in the home or Micro loans rows"
  are read as "in the same string" (stricter than the brief). Rule 18 checks that every payload display holding a digit
  sits in an object with an id, and that no component types a figure. Rule 21 reads both `scripts/lint_local_terms.txt`
  (IND-B3's name) and the repo's existing `scripts/lint_terms_local.txt`, both untracked. Register build notes (for
  example 'Never "quarterly root-cause"') are kept in a `build_note` field that is never rendered or linted.
- **IV-12 · Reconcile and privacy.** `scripts/check_indusind.py` checks every L1 figure against the register, business
  row = module and = the home pulse for that business, resolved + open + waiting = 100%, Ombudsman at-risk within
  pending, balances bound to the right register entries, the sanity ratios and the payload privacy grep. Each check
  has a fixture that must fail it (`scripts/test_checks.py`). `check_pii.py` now also scans the IndusInd files.
- **IV-13 · Selection in the URL, sliced on the server.** View, window and business live in `?v=&w=&b=`. Each page
  reads its own payload on the server and sends the browser one window, one business and one view: CEO's office does
  not receive the channel table or the owners table it does not render.
- **IV-14 · Arithmetic in words.** Sensitivity formulas reach the screen as `formula_text`, with each register ID
  replaced by its label and period. Instructions in sensitivity notes ("Add the derivation to IND-D1 v1.1") moved to
  `build_note`; the on-screen basis note keeps only the basis.
- **IV-15 · Biome scope.** `npm run lint` (repo-wide `biome check`) already fails on main with 2,586 errors in files
  outside this work. The IndusInd gate is `biome check` on `components/`, `app/` and `lib/indusind-v1` plus the shared
  files changed here; it must be clean. `next.config.mjs` keeps its existing style (two pre-existing warnings).
- **IV-16 · Rule 18 and CSS.** A layout value in a style prop (`translateX(-50%)`, `calc(100% + 6px)`) is geometry, not
  a figure. The rule now skips strings whose every word is CSS; fixtures check both that CSS passes and that a figure
  inside CSS-looking text still fails.
- **IV-17 · Internal labels in payloads.** Register periods read "date per IND-D1" and reached the screen. They now read
  "date pending verification". `check_indusind.py` gained an internal-label check (brief, decision, track, screen and
  register IDs, "V1") over every payload string except id and build-note fields, with a fixture. It also caught the
  approvals list carrying a raw `{N36}` title template, now built from the card's title parts.
- **IV-18 · Seed account counts.** Weekly savings opens and closures rounded to zero per cell, so the closures and
  new-money indices were blank. Counts now use their own account base per cell (100,000 × the cell weight).
- **IV-19 · Definitions behind the (i).** Definitions carry numbers ("over 30 days", "Q1 weekly average = 100"), so they
  live in `config/indusind.yaml` (`copy.defs`) and reach the page through `common.json`; no figure is typed in a component.
- **IV-20 · Home layout.** Improving, peer moves and horizon sit three across; the checked-and-within-range item is one
  thin line under them (a tile of its own was mostly empty). Ombudsman "eligible" is red (the reply rule is already
  breached); the other states amber; volumes neutral.
- **IV-21 · Weekly complaint register as stock and flow.** The first build measured each week's own intake at that
  week's end, so "over 30 days" was always 0% and about 82% read as "pending". The register now reads as a bank MIS does:
  received and closed in the week as indices on the Q1 weekly intake, the pending stock in weeks of intake, the share of
  pending over 30 days, and rejected, reopened and IO referrals as shares of the week's final replies. It shows the
  last 13 weeks in every window.
- **IV-22 · Business filter scope.** On the home page the business filter changes the customer pulse and the Ombudsman
  watch. The pulse-by-business table, the four cards and the strips stay bank-wide (the table already has a row per
  business; the selected one is highlighted). Deposits and Cards have their own screens; other businesses show
  "Module next".
- **IV-23 · Views.** CEO's office and Head of CX change the home page only (summary vs channel table, gauges, evidence
  open, owners table). The other screens are the same in both views; screenshots are still taken in both.
- **IV-24 · Rates side by side.** With the manual read not logged, the peer rates P10–P17 are listed (pending) with one
  line saying IndusInd's own rate for the same band appears once the read is logged. No comparison is drawn.
- **IV-25 · Routes and screenshots.** IndusInd routes live in `scripts/routes_indusind.json` (HDFC's `routes.json` is
  unchanged). Full-page screenshots hide the floating Ask bar (a fixed bar lands mid-page in a full-page capture); a
  second end-of-page shot per screen shows the bar clear of the footer, and the script asserts it.

## IndusInd V1 · public voice (L2)

- **IV-26 · Licence buckets.** Core (on screen): INDIE on Google Play and the App Store, consumercomplaints.in. Pending
  (counted, never shown): X (2,235; an Apify tweet-scraper actor, not a named paid X API tier), Reddit (1,497; Apify
  archive-scraper actors, not the official API), MouthShut (3; not in the IND-B3 sources table). Out (dropped, never
  stored): TechnoFino (419), Trustpilot (10). The collection-method line in the request was left blank; the method was
  read from the scrape's own actor ids.
- **IV-27 · Apps.** IND-B3 names INDIE only, so INDIE for Business, BHIM IndusPay, IndusDIRECT Corporate, Video Branch
  and the small bank apps are excluded (892 Play rows). The IndusInd Insurance and INLIC apps belong to group insurance
  companies, not the bank (372 rows): excluded.
- **IV-28 · Raw outside the repo; no free text committed.** The scrape stays in `../indusind_inputs/social_raw/`.
  The committed store (`data/processed/indusind_l2/items.jsonl`) holds labels, hashes and glosses only. Redacted text
  and post URLs go to the gitignored `_audit/` folder: reviews name staff and family members in ways no pattern
  fully catches. Redaction still runs before storage (phones, 12–19-digit numbers, emails, PAN, URLs, @handles,
  self-introduced names and the repo's name detector). Hashes are base32 so they never read as phone numbers.
- **IV-29 · Tagging.** Deterministic keyword rules (English, Hindi and Hinglish) for product, topic and theme, with the
  method on every item. A store review with no product word is `app_digital` (it is about the app). Recovery-agent
  allegations need both a who (recovery or collection staff) and a what (harassment, threats, abuse): "threat
  detected" is the app's security error. "Scam" as an insult is not customers-targeted fraud. Sentiment on store
  reviews comes from the star rating. 29 Devanagari items glossed by hand; three are Marathi (language `mr`).
- **IV-30 · Themes.** Hand-written labels and paraphrases (`config/indusind.yaml`, `l2.themes`) after reading the items.
  A theme counts only non-positive items (its paraphrase describes a complaint) and needs 15 items. The account-opening
  rule was narrowed after reading its 15 items (half were "don't open an account here" warnings).
- **IV-31 · Thresholds and states.** A claim needs 15 items in the window, else "Not enough public items this window".
  A source above 60% of a scope's items is footnoted with its share (Google Play is 95–100% everywhere). Play reviews
  start 10 Aug (the collector hit its 5,000 cap), so the weekly series is a share and windows before 10 Aug carry a
  coverage footnote. Negative share is left out of every payload until a person sets `sentiment_check_passed`.
- **IV-32 · Cards sub-line.** Cards leads the product businesses on public items but Digital (the app) has far more,
  and the home table shows both, so the sub-line stays "Business view: Cards".
- **IV-33 · What stays not loaded.** Peer rate cards, ads and press are captures, not voice; none are in the zip, so
  those slots still say "Public data not yet loaded". The pull holds no peer-bank items.
- **IV-34 · INDIE rating.** The Play run returned dated listing metadata: 4.5 from 8,17,954 ratings, scraped 1 Oct
  2026. Shown once, one store, dated. The App Store run returned no listing metadata.
- **IV-35 · Peer apps.** IND-B3 wants the core peers' retail apps on Play and the App Store. The pull holds none: every
  app's developer is IndusInd Bank Ltd. or a group insurer. The ingest now has a `peer` bucket (Federal, Yes, IDFC
  First retail apps, tagged by bank, deposit topics and peer voice only, never in IndusInd totals) for when they are
  pulled. Counts: peer 0; IndusInd apps outside the B3 list 892 and group insurers 372, both still excluded.
- **IV-36 · Sharper themes.** "Cards in the app" and "Deposits in the app" were replaced by concrete sub-themes read from
  the items: Cards (card missing from the app; card-only sign-up; bill payment) and Deposits (debit card set-up; fixed
  deposits; frozen accounts; account opening; savings account missing; charges). The largest with 15 non-positive
  items wins; otherwise "Not enough public items this window". Card missing from the app fits about 28 of its 35
  items; the debit-card paraphrase was widened after reading (renewal and charges as well as PIN and limits).
- **IV-37 · 10 Aug cut.** Every public figure for a window reaching back before the first Google Play review counts
  from 10 Aug; App Store items before that are shown apart ("not added in"). The weekly series starts at a marker.
  "Responded" is "Play Store · bank replied" with n, Play only. The listing rating is "all-time, as of" its scrape
  date and sits apart from the window's figures.
- **IV-38 · Card G trigger.** IND-B4 gives none. Used: in a week, at least 15 security-block reviews, at least 10% of
  the week's app reviews, and a share on the newest releases at least 5× the previous stable release's. It fired in
  the four weeks to 28 Aug, 4, 11 and 18 Sep (release 2.5.0) and is not firing in the week to the freeze. Written to
  `docs/indusind/card_g_candidate.md`; not swapped in (Ranjith's call).
- **IV-39 · App Store drop.** 210 INDIE reviews in August, 16 in September. Not a slice boundary (both runs agree);
  Play rose over the same weeks. Read as a collection gap and footnoted wherever App Store items count.
- **IV-40 · Seed artefacts.** Cards categories each follow a seeded trend (slope signs alternate) and show their change
  as share points, which removes the month-end swing every category shares; a check fails if more than 80% move one
  way. Pending IO reviews are now timed like replied ones, so they no longer bunch into the last week; IO referrals run
  6.3–10.2% of a week's replies, the one 10.2% week being within weekly noise (about 0.8 points on some 1,100
  replies). Card A shows "Savings balances and term deposits, Mar to Jun 2026" until N04 and D08 are verified.
- **IV-41 · Role-based home.** The screens moved from `/indusind-v1` to `/role-based/indusind_bank/customer-pulse` and
  appear as two roles on the Indus Ind Bank page (CEO's office; Head of CX, opening the Head of CX view), beside the
  existing Head of Cards role. The shell copies the role-based layout (icon rail with "Y" back to roles, title bar,
  as-of pill). `/indusind-v1/*` redirects; noindex moves with the routes.
- **IV-42 · Carry-forward file.** `docs/indusind/carry_forward_from_hdfc.md` was not found in the working tree, any
  local or remote branch, or under `D:\office`. The HL rules quoted in the requests (HL-03 and the rules listed in the
  first IndusInd request) are applied; the rest wait for the file.
- **IV-43 · Carry-forward rules applied (`docs/indusind/carry_forward_from_hdfc.md`).** Rules found already met and how
  they are checked are listed in `docs/indusind/feedback_log.md`. Gaps closed on this round:
  - HL-01: a check now fails if any public item id reaches a page payload (with a fixture).
  - HL-02: public items that allege something against a named person are dropped at ingest, not redacted (2 dropped).
  - HL-06: the internal-names lint is seeded from the briefs (Owner and Who columns, less any word the config uses),
    with internal ids (IND-, DEC-, S-, CF-, IV-, HL-, V1, T1–T6); fixtures for both.
  - HL-09: IndusInd writers write LF; the repo's `.gitattributes` already sets `eol=lf`; scripts run without
    `PYTHONIOENCODING`.
  - HL-18: `qa/indusind_anchors.md` (ANCHOR, DERIVED, ASSUMPTION; stock versus flow for N32).
  - HL-19: negative share of contacts now varies by product inside 9–16% (it was a flat 12%); the social inbox is 1% of
    contacts (it was 2%) and 1% of complaints (it was 4%); checks with fixtures.
  - HL-20: a lumpiness check over the small integers shown (fixture).
  - HL-22: tile subtitles ≤6 words and theme paraphrases ≤12 words are linted (fixtures); source notes now sit behind an
    (i); the Deposits "Is it real" line is cut to one short sentence.
  - HL-23: every Cards section title carries "Cards".
  - HL-28: a lint for "16 Jan 2026" (fixture).
  - HL-33: screenshots add 1536×730 at 1.25, with local fonts, mouse parked and smooth scroll off
    (`scripts/qa_screens_indusind.mjs`).
  Still open: HL-11 (independent review, IND-B4 §10.8) and HL-18 anchors that wait on IND-D1 (N31, N32) or on a source
  for Ombudsman filings. No HL rule conflicted with an IndusInd brief.
- **IV-44 · Head of Cards.** The role opened the earlier cards demo (hard-coded figures, not built to IND-B4 §7). It now
  opens S-CARDS (`/role-based/indusind_bank/customer-pulse/cards`). The earlier demo keeps its route
  (`/role-based/indusind_bank/head_cards`) but is unlisted on the role page.
- **IV-45 · Check scope.** lint_terms, check_pii, the rendered-page grep, the watermark check and noindex now cover every
  route reachable from `/role-based/indusind_bank` (crawled by `scripts/qa_indusind_routes.mjs`: the role page, the
  customer-pulse screens and every view, window and business link). noindex covers `/role-based/indusind_bank/*`,
  which includes the unlisted earlier demo; its content is not crawled because nothing on the role page links to it.
  The IndusInd role page shows the watermark.

## IndusInd V1 · independent review fixes (`qa/review_indusind_v1_response.md`)

- **IV-46 · Earlier cards demo redirected (review finding 1).** `/role-based/indusind_bank/head_cards` now redirects on
  the server (`next.config.mjs`) to the Cards business view. So do the three role ids, and any other single segment under
  the IndusInd role page goes back to the role page. No IndusInd URL renders the shared `[roleId]` page or carries its
  bundle (the earlier demo's ₹9,760 Cr, co-brand partner names and "mis-selling claims"). The component code
  (`CardsPortfolioV2Dashboard`, `IndusIndCardsCustomerPortfolioDrill`) and the registry entry are kept; nothing is
  deleted. Open question for the decision owner: is the earlier demo still needed anywhere else?
- **IV-47 · Check scope is every route under `/role-based/indusind_bank/` (review finding 1, IV-45 replaced).**
  `scripts/indusind_route_checks.mjs` enumerates the routes from the route files, linked or not: every `page.tsx` under
  `app/role-based/indusind_bank/`, every IndusInd role id the shared `[roleId]` route would resolve (constants and
  registry entries, unlisted ones included), every redirect source under the root in `next.config.mjs`, a probe for
  the catch-all, and the view, window and business variants. `qa_indusind_routes.mjs` checks each (status after
  redirects, final URL still under the root, noindex, watermark, footer, rendered grep including the earlier demo's
  strings) and follows links as before; its `pages.json` feeds `lint_terms.py` and `check_pii.py`, so lint and PII
  cover the same set. Fixtures in `scripts/test_qa_indusind_routes.mjs` (run by `run_all.sh`), including "an unlinked
  route without a watermark fails".
- **IV-50 · Register filled from IND-D1.** `scripts/fill_register_indusind.py` copies every value from IND-D1 (2 Oct 2026)
  and recomputes D01–D11 and S01–S07 from the verified inputs, failing if any differs from the v1.1 addendum. Result: 59
  verified, 11 derived, 10 held (H01–H10: peer sizes, VF slippage, distribution fees, total assets, IndusInd and IDFC
  First rate tables, the IRDAI penalty, 30 Sep and 31 Dec balances, the ECL date, peer conduct penalties, AU VF).
  - **Differences from IND-B3: none.** Every IND-B3 §2 figure already carried IND-D1's verified value (checked by
    script, 70 rows). IND-D1's corrections were against the research files: ₹31,417 crore is Rural Banking, not
    microfinance; cost of funds 5.05% (5.68% was the Q1 FY26 cost of savings); Federal cost of deposits 5.21% (not
    5.25%); RBL CASA 25.2% is an average; credit cards ₹9,418 crore and personal loans ₹9,930 crore; the SFIO letter is
    dated 23 Dec 2025; DPDP phases are November 2026 and May 2027 (month only); the IO duty is quarterly pattern analysis,
    not root-cause; peer rate cards moved (Federal card 29 Sep 2026, Federal savings 16 Jul 2026, Yes FD peak 7.25% from
    2 Jun 2026, Yes savings 7 Apr 2026, RBL 1-year FD 6.90%); the INDIE Play rating is 4.5 from 8.19 lakh reviews.
  - **entity_basis:** IND-D1 does not say standalone or consolidated, so every entry stays `as_presented`.
  - **Held:** FY26 complaint counts are not in the register (IND-D1: NOT FOUND); IndusInd and IDFC First rate tables and
    the IRDAI penalty (UNVERIFIABLE) stay held.
  - **Precedence (IND-B2 wins on whether a figure is shown):** N15 keeps `display_default: false` (DEC-3) and is not in
    any payload; no personal names (DEC-9), linted; N17 is in the register only, never in copy; Federal CASA reads "up
    188 bp YoY" only; Yes savings shows the 2.50% and 3.50% bands only; peer rate rows are not sent until IndusInd's own
    rates are read (`manual_read_logged`).
  - **LIVE-01:** "4.5 from 8.19 lakh reviews, India listing, as of 2 Oct 2026" (IND-D1's read), all-time and apart from
    the window's figures. The bank's 4.6 is never shown as a store rating.
  - **Computed views:** days to go (from the freeze), Card C's "4% below a year ago" (the March-quarter change stays in
    the drawer) and the Improving pair "6.44% → 5.95%" are recomputed from the register by `check_indusind.py` (fixture).
- **IV-48 · DEC-7 on IndusInd pages (review findings 3, 4, 29).**
  - The role page has its own route (`app/role-based/indusind_bank/page.tsx`). It has no "Back to industries" link and
    does not load the shared registry or the industries list. It carries the watermark and the footer, and every link
    stays under the IndusInd root.
  - The root layout's sidebar (with other clients' logos and names) is now loaded only where it is rendered, so
    IndusInd pages no longer ship it.
  - The bank's name is "IndusInd Bank" everywhere (`INDUSIND_BANK_NAME`). The role copy has one source,
    `INDUSIND_ROLE_COPY`, used by the registry and the role page.
  - Lint rule IND-DEC7: no name from `scripts/indusind_other_clients.json` in IndusInd UI copy, payloads, built pages
    or crawled text (with a fixture).
  - The route checks also fail on such a name in the JS a page loads, and on any link that leaves the IndusInd pages.
- **IV-51 · IND-D1 "Do not show" list against the lint.** Items 1–9, 11–13 and 15 (part) were IND-B3 §8 rules 1, 3–10,
  13–16. New rules, each with a failing fixture: DN10 (the IRDAI penalty with a date or grounds), DN14 (4.6 or 4.7 as a
  store rating), DN15 (every person named in IND-D1 §8, DEC-9), DN16 (Federal CASA up QoQ), DN17 (numeric FY27 guidance
  beyond "in line with market" and "exit RoA of 1%"), DN06 (the annual report's 69,204 and 14,904; the register uses BRSR
  N31 and N32). N15 and N17 are marked `not_in_copy`: kept in the register, skipped by the lint there, and linted
  wherever they could appear on a page.
- **IV-52 · Public period labels.** Public data starts 10 Aug (the Play collector's cap) and is not re-pulled. Every public
  block now states its period; in the "Last 13 weeks" window that is "since 10 Aug", never "13 weeks". Charts keep the
  start marker; July is never drawn as zero (the series starts at 10 Aug and the earlier App Store items sit apart).
- **IV-53 · Ads.** No ad captures exist and none are invented. The Ads section on Peer and market moves is removed (no
  placeholder), and ad references are dropped from the Deposits "why" note and the home peer-moves tile. Card B carried
  no ad text (its public lines are rate offers only).

## IndusInd V1 · visual review of 3 Oct

- **IV-54 · Closure risk is an index.** "Accounts at risk of closure" is an index (Q1 weekly average = 100), not a count,
  so no scaling to the card base is needed; it is labelled "(index)" and "Illustrative" wherever shown.
- **IV-55 · IO pattern analysis date.** The Directions of 14 Jan 2026 (N37) set a quarterly analysis; the due date shown is
  the next quarter-end after the data freeze (31 Dec 2026), recomputed by the check. Month-only dates (DPDP) count days to
  the start of the month.
- **IV-56 · Peer card dates.** P10–P15 are verified pages read 2 Oct 2026. They are shown as card dates, one line per
  bank, tagged "Public · verified · page read 2 Oct 2026"; never as rate changes and never beside IndusInd rates (manual
  read not logged). "This week" = within 7 days of the freeze (Federal 29 Sep, RBL page dated 1 Oct); the Deposits "why"
  uses the 13-week window. Yes (w.e.f. 2 Jun) shows only on the Peers page.
- **IV-57 · Press list.** Each peer's Q1 FY27 release date is the earliest source date among its verified results figures
  in the register (Federal 17 Jul, RBL 17 Jul, Yes 18 Jul, IDFC First 25 Jul), plus CRISIL 19 Aug; Ratings and Press merge
  into one dated tile. Peer rows with nothing verified (AU, Bandhan, and the Kotak benchmark) are hidden behind
  one footnote, "Other peers: pending verification".
- **IV-58 · Business filter on home.** Outside = that business's public items (Cards equals the Cards page, checked).
  "What customers are doing" shows savings only under All and Deposits; Cards shows card balances (N18) and the Cards
  closure index; Vehicle, Micro and Digital show their own book or app lines.
- **IV-59 · Quiet item.** The public check (Google Play reviews this week within the range of the previous full weeks
  since 10 Aug) does not pass: 338 this week against 403–931. The internal check stays, tagged Internal · illustrative.
- **IV-60 · Readiness checklist.** Every status reads "To confirm with the bank": the bank's progress is not known.
- **IV-61 · Tile chips carry figures only (reviewer, 5 Oct).** On the four home cards a chip shows only when it has a
  value: Peer (named banks), Voice (a line with enough items), Rupee line, Owner. "Pending verification", "Not enough
  public items", "Exposure: not quantified" and "Status: awaiting approval" leave the tile; they stay in the drawer
  (peers, voice, exposure, owner and action sections) and on Approvals. This relaxes the IND-B4 depth test's "greyed
  chip" for a held peer.
- **IV-63 · No start date on screen (reviewer, 5 Oct).** Public periods read as the window ("last 13 weeks"); the
  10 Aug start (the Play collector's cap) and the App Store items before it sit only in the source note behind (i).
  Totals still start at the first Play review. Supersedes the on-screen part of IV-52.
- **IV-62 · Columns end level.** Pulse columns stack and stretch. The Head of CX Ombudsman watch (gauges and by-business
  bars) runs full width under the pulse row. Under a business filter, Improving moves into the third column and
  Horizon runs full width.
- **IV-64 · Modelled public items (reviewer, 5 Oct).** Rows that read "Not enough public items" are filled with modelled
  items (`scripts/seed_indusind_l2_illustrative.py`, fixed seed, from 10 Aug like the real items, same schema, no text):
  Vehicle finance, Micro loans and Personal loans (no real items), and top-ups for Deposits and Cards. Service themes
  only; no modelled allegation, escalation, mis-selling, recovery-conduct, insurance-sales, trust or peer-naming item,
  so those stay real-only. Labelling, as agreed with the reviewer: a block that counts modelled items is tagged "Public"
  (never "Public · live"), its first note reads "x% of these items are modelled", its source split shows "Modelled", and
  the banner reads "public and modelled data". Checked (`L2 illustrative`, with a fixture). Supersedes the "no synthetic
  public data" rule for these rows only. Thin lines are left out (no "Not enough public items" sentence on screen).
- **IV-65 · Modelled note and banner removed (5 Oct).** The "x% of these items are modelled" footnote and the
  "Demonstration · public and modelled data … not IndusInd Bank MIS" banner are off every screen. Modelled blocks keep
  the "Public" tag (never "Public · live") and the "Modelled" row in the source split; the footer still reads "internal
  figures illustrative until discovery". `L2 illustrative` now checks the count and the tag (fixture: tag set back to
  live); `L2 source` no longer asks for a footnote when the leading source is modelled. The route and screenshot
  checks no longer look for the banner. Supersedes the note and banner parts of IV-64.
- **IV-65 · Back to industries (reviewer, 5 Oct).** The IndusInd role page gets "Back to industries" (`/role-based`), at
  the reviewer's request after being told it reverses part of IV-48: the industries list names other clients (DEC-7).
  It is the one link allowed out of the IndusInd pages; the route check still fails any other link out (fixture), and
  other clients' names still must not appear on any IndusInd page.
- **IV-66 · Earlier Head of Cards demo restored; customer-pulse roles tagged V1 (user request, 6 Oct).** The IndusInd
  role page lists the three customer-pulse roles (CEO's office, Head of CX, Head of Cards) with a "V1" tag, and the
  earlier Head of Cards demo (`/role-based/indusind_bank/head_cards`, `CardsPortfolioV2Dashboard`) as a fourth role
  with its original description. Its server redirect (IV-46) is removed and the catch-all redirect skips it. The route
  checks exempt that one route (`EXEMPT` in `scripts/indusind_route_checks.mjs`, with fixtures): it is the earlier demo
  as it was, with its own figures, no IndusInd footer or watermark, and the shared role-page bundle. Review finding 1
  is therefore reopened by decision: that demo's figures (₹9,760 Cr receivables against the disclosed ₹9,418 crore
  cards book) and its co-brand names show again. The "V1" tag on screen overrides HL-06 for the role page, by request.
- **IV-67 · HDFC pulse V2 cloned into IndusInd (user request, 6 Oct).** `/hdfc-pulse/v2/*` is copied, unchanged in
  behaviour, to `/role-based/indusind_bank/pulse-v2/*` (entry: `pulse-v2/mds-office`).
  - Code: `components/indusind-v2`, `lib/indusind-v2`, `app/role-based/indusind_bank/pulse-v2`. Imports and in-app
    links point to the clone; the HDFC files are untouched.
  - Data: its own copies in `data/out/indusind_v2/` and `data/seed/indusind_v2/aggregates.json`, so it can be rebound
    without touching HDFC.
  - The tab title says IndusInd Bank and the pages are noindex. The catch-all redirect skips `pulse-v2`.
  - On screen it is still HDFC content (header "HDFC Bank", HDFC data). The IndusInd lint (R02, DEC-7) and the route
    checks fail on it until the data and copy are replaced.
- **IV-68 · Pulse V2 on the IndusInd role page (user request, 6 Oct).** The role page lists "MD's office / Head of CX"
  with a "V2" tag, opening `/role-based/indusind_bank/pulse-v2/mds-office` (IV-67). The role id
  `indusind_mds_office_v2` is in the registry and redirects there (`next.config.mjs`). The lint allows "V1" and "V2"
  on the role page only.
- **IV-69 · Pulse V2 rebound to IndusInd data (user request, 6 Oct).** The cloned screens keep the HDFC V2 layout;
  every figure, theme, quote, brief item and the Cards deep dive now come from IndusInd data, built by
  `scripts/indusind_v2/run_all.sh` (copies of the HDFC V2 pipelines; the HDFC scripts are untouched).
  - Public: the IndusInd raw pull outside the repo: Play Store, App Store, X, Reddit and forums. All sources are used,
    by request; the X and Reddit licence question stays open. Rules classification; no modelled public items.
  - Internal: synthetic, sized to the register's FY25 complaints (N31 80,062: about 20,000 in 13 weeks, 21 contacts
    each). Products as IndusInd's: vehicle finance leads loans; PayZapp becomes "UPI and BHIM IndusPay" (id `upi`).
    Segments are Classic, Exclusive, Pioneer and Pioneer Private; the cohort list is "Pioneer (Ultra HNI)" (60,000,
    our assumption). Fixed seed 20261004. Reconcile: 0 failures. Volume validation
    (`qa/indusind_v2_volume_validation.md`): 0 to fix, 2 justified (pending against N32).
  - Timeline kept from the HDFC V2: window 1 Jul–28 Sep, morning brief Tuesday 29 Sep 07:45.
  - Quality rules added for IndusInd:
    - "Threat detected" is the INDIE security block, not recovery conduct.
    - Market and news chatter is not customer voice.
    - Catch-all themes never lead a brief item.
    - A rise needs at least three earlier items.
    - Profane posts are never quoted.
    - Other banks' names in quotes become "[another bank]".
    - No links in quotes.
  - Privacy: no post URLs in the payload; the working folder with every redacted post
    (`data/out/indusind_v2/work/`) is gitignored.

## D32 · HDFC demo V4 (B11, Vidya's 13 Oct review)

- **Bank words.** Internal interactions are typed from their deliverable: complaint (complaint resolution, dispute,
  failed or unauthorised reversal, refund), query (query response), request (everything else). Waiting on customer is
  shown beside resolved and open so the three sum to received; open too long sits inside open.
- **Open too long limits (no D-11).** 5 hours for Ultra-sensitive customers and 24 hours for Ultra-HNI (the spec's
  "priority customers 5 h / 24 h", mapped this way and to confirm), then the published RBI timeline where the item has
  one, else 48 hours ("bank TAT to confirm in discovery"). Limits live in `v4_blocks.LIMITS`; D-11 TATs drop in there.
  The earlier 48-hour "open too long" figure stays where it already was; the new dial says its rule behind ⓘ.
- **Public counts, not weighted shares,** in the hierarchy (275 of 668 negative), so each figure has a denominator.
  The source-weighted shares stay on the views that already showed them.
- **Responded** follows D24: Play Store replies are collected; replies on other sources are simulated and said so.
  Response time uses Play Store replies only (the one source with reply times).
- **High-impact complaints** are complaints carrying regulator or legal language, a third contact or public reach; a
  property of the complaint, never of the person. Negative mentions for a slice are social-inbox contacts with negative
  sentiment (linked by the bank's own records; LisN never matches people from public data).
- **Lists** are sample rows with synthetic case references (CASE-…, POST-…); no customer id or text reaches a page.
  Top-complaint evidence is case timelines only.
- **Action layer** is phase 1: assign (roles only), notify (in-app notice and an email preview; nothing sent), CSV
  export and the status trail, kept in the browser. Phase 2 (CRM and social write-back) is noted on screen.
- **Cards view:** the priority slice leads; the hierarchy replaces the earlier dials, which move to the new
  service-delivery view (nothing removed). The MD view gains the bank and per-business open-too-long tile.
- **Presenter mode** switches off motion and scroll anchoring; the data is the build's fixed snapshot. The sidebar now
  opens over the page instead of pushing it (the screen jump on hover). Fonts are bundled at build time for offline use.
- **Provenance:** the "Internal · illustrative until discovery" tag, hidden since 1 Oct, is shown again (B11 item 10);
  tiles whose block heads carry the tags do not repeat them in the footer (FB-011).

## D33 · HDFC demo V4, P1 items (B11)

- **Service metrics teaser** (MD view for the bank and each business; Cards and service-delivery views): SDR = of the
  period's interactions, closed on the calendar day they came in; FTR = of the resolved, closed with no repeat contact;
  FTNR = of the resolved, those that needed a further contact first (FTR + FTNR = resolved). Built on the seed's
  `repeat` flag; tagged "Illustrative: definitions confirmed in discovery". Reconciled with the hierarchy (check plus
  fixture).
- **Team structure upload** (service-delivery view): a CSV with a `role` column (optional `team`, `reports_to`); Assign
  then offers those roles everywhere. Kept in the browser. A row with an email or a phone number is refused; a bare
  person's name cannot be detected and is left to the uploader (the screen says roles only).
- **Ombudsman watch per business**: the existing bank tile gains the full per-business table and a CSV export; the
  Cards tile the same per category. Same figures as the tile, so it reconciles by construction.

# NatWest Pulse v1

Brief `docs/natwest/brief.md`; plan and resume point `docs/natwest/build_plan.md`. Work on `main`.

- **NW-D01 · Research pack missing.** Register values null / "pending verification", except the five figures the brief
  quotes, each with basis "quoted in brief; source pending research pack".
- **NW-D02 · Not pushed.** Protection beyond noindex is only the Vercel setting; commits stay on local main until
  Deployment Protection is confirmed ON.
- **NW-D03 · "v1" in the URL only.** HL-06 bans version labels on screen; the route name follows the brief.
- **NW-D04 · Public layer empty.** No `data/raw/natwest/`; tiles read "Public data not yet loaded" (HL-15).
- **NW-D05 · Freeze.** 12 Nov 2026 23:59 GMT; window 1 Aug to the freeze.
- **NW-D06 · Deliverables ledger kept** for S-AGENTS (brief over carry-forward §G).
- **NW-D07 · Removed screens** (cards drill, customer trail, pinned view) keep their folders and redirect home.
- **NW-D08 · Shared HDFC data.** oct13 reads `data/out/app_jul_sep` and `data/seed/internal_v3`; copied, not moved.
- **NW-D09 · Starling** appears only in the register's peer list (upper benchmark); banned elsewhere.
- **NW-D10 · Internal layer rebuilt, screens re-bound.** The oct13 pipeline is built on HDFC's priority lists, RM alerts,
  card categories and public-post themes; none has NatWest data. `scripts/natwest_pulse/seed_natwest.py` writes the
  NatWest blocks (segments, channels, Cora leakage, Ombudsman states, Consumer Duty outcomes, brands, agents, ledger,
  brief) for every window × brand into `data/out/natwest_pulse/natwest.json`. Each copied component keeps its role and
  primitives and is re-bound to these blocks. `load.ts` changed only in its two data-folder names.
- **NW-D11 · Upheld vs HL-19.** HL-19 expects 6–10% rejected; the brief's anchor is about 55% upheld. Brief wins.
- **NW-D12 · Unused copied modules removed** from `scripts/natwest_pulse/` (HDFC seed, personas, classifier, periods,
  walkthrough, batch tools) with the copied Indian seed files. Kept: normalise (UK sources, brand field), taxonomy (UK
  themes), method (source weighting, for when the pull lands), seed_natwest, build_public, reconcile, volume validation.
  An L2 aggregation step is still to build once the pull lands (build_public.py says so).
- **NW-D13 · Windows.** This week 6–12 Nov; Last 4 weeks 16 Oct–12 Nov; Last 13 weeks 14 Aug–12 Nov. Deltas only for the
  first two (the 13 weeks before 14 Aug fall outside the 1 Aug window).
- **NW-D14 · Ombudsman states** are a stock as at the freeze; at-risk = awaiting a final response with 7 days or fewer
  left (3 business days for payment services).
- **NW-D15 · Industry card added on request.** The brief kept `natwest_bank` off `/role-based` unless Usha asked; Usha
  asked on 13 Nov. Industry `natwest_bank` ("NatWest Group") with one role, Head of Customer Experience, opening
  `/natwest-pulse/v1/mds-office`. Wired like HDFC and IndusInd (href lookup in the two shared role pages, two lines
  each); `/role-based/natwest_bank` gets the same noindex header. No version tag on the card (HL-06).
- **NW-D16 · Server components.** Three re-bound screens called client helpers from the server (500s); `vsPrev` moved
  to `lib/natwest-pulse/nw.ts` and the Ombudsman tint inlined.
- **NW-D17 · Change of direction (Usha, 13 Nov).** The eight re-bound "gap" screens (1e45611) are withdrawn: the
  NatWest screens are the `oct13` layout exactly, relabelled, on the Yaaralabs dark theme. Components, lib, routes,
  pipeline and data are reset to the Step 2 `oct13` copy; NatWest content comes through the `oct13` data shape. The
  NatWest industry card on `/role-based` (NW-D15) stays. NW-D10, D13, D14 and D16 (built for the gap screens) are void.
- **NW-D18 · Teal reverted.** "No brand purple" means NatWest's colour; the Yaaralabs accent #bc6cd3 stays.
- **NW-D19 · Period toggle.** Step 3.6 asks for This week · Last 4 weeks · Last 13 weeks; Step 5.1 and the layout rule
  keep the `oct13` toggle (Morning brief · Last 7 days · Last 30 days · Full window). The layout rule wins; every
  period is anchored to the freeze and the full window starts 1 Aug.
- **NW-D20 · Theme hex values.** The brief names the Yaaralabs theme as #1c1c1c / #2a2a2a / #bc6cd3 / #dcfc84, but the
  `oct13` screens use their own palette (background #0d0d0d, accent #5332FF; light theme as copied). The layout rule
  says "same as `oct13`, nothing restyled", so the copied `oct13` theme is kept exactly. Confirm with Usha which is meant.
- **NW-D21 · Ids kept, labels swapped.** Product ids renamed only where the URL would show an Indian or wrong name
  (payzapp→payments_fraud, accounts→current_accounts, home_loans→mortgages, insurance→savings, auto_loans→overdrafts);
  cards, personal_loans and digital keep their ids (shared with owner keys); the digital module is cora_digital. List
  ids (priority_a, priority_b, uhni, multi), channel ids (whatsapp carries Cora, chat carries app chat) and period ids
  are the oct13 ids. Eight product rows as in oct13: the brief's six cards, Overdrafts (the oct13 eighth row,
  relabelled) and Cora (module and channel, never a card).
- **NW-D22 · Dates.** Synthetic dates shifted 44 days (brief morning 12 Nov 07:45 GMT, public end 11 Nov); window
  starts 1 Aug; times in GMT; business days skip weekends.
- **NW-D23 · Hand-set theme mix.** With no public pull, every product's internal theme mix is hand-set (disclosed in the
  seed's QA block, as oct13 did for its thin products).
- **NW-D24 · No simulated public replies.** oct13 simulated bank replies on X, App Store, Reddit and forums (an HDFC
  exception, D24). Not carried over (HL-15): a reply counts only where the source carries it.
- **NW-D25 · Ombudsman tiles.** Brink = within 10 days of the final-response deadline (8 weeks; 15 business days for
  payment services); eligible = past it with no final response; unhappy = within 6 months of the final response;
  referred = referred to the Financial Ombudsman Service (the oct13 "awaiting IO review" tile, same field). Reconcile and
  its independent recomputation re-based on these rules; the "not upheld" band is 35-55% (anchor about 55% upheld).
- **NW-D26 · Fixtures.** The HDFC reconcile fixtures run on the NatWest data with the NatWest checker (42 trip; 4 need
  public data and are skipped until it lands). The brief's "brand rows sum to group" applies to the public layer, which
  is empty; the brand field is written by normalise.py and the check is still to add when the pull lands.
- **NW-D27 · No brand filter on screen.** The brief asks for a brand filter as a first-class dimension, but the oct13
  layout has none and the layout rule bars adding sections. Brand is written on every public record (normalise.py); the
  market view names the three brands. A filter control is a layout change for Usha to approve.
- **NW-D28 · External blocks with no public data.** When no source is loaded (periods.json `public_loaded: false`), the
  two external blocks show "Public data not yet loaded" in place of zeros (HL-15); the block, its title and its Public ·
  live tag stay where oct13 has them. Signal pages exist only for public themes, so there are none until the pull lands.
- **NW-D29 · Signal pages for every theme.** oct13 links theme items to `signal/<theme>`, and builds those pages only for
  themes with public items, so with no public data every such link 404'd. The signal route now builds a page for every
  taxonomy theme; one with no public items shows its name and "Public data not yet loaded" (same page frame).

### Pass 2: NatWest fit review (13 Nov)

- **NW-D30 · Frame and global copy (Pass 2 §1).** Both landing pages are titled "Head of Customer Experience" with
  "The pulse first, then today's morning brief, product by product."; rail "Credit cards: business view" reads
  "Credit cards: product view"; "Action queue: complaint escalations"; footer time in GMT. "Business" becomes
  "product" in on-screen copy only; the `business/` route and ids stay.
- **NW-D31 · Cohorts (Pass 2 §2).** Financially vulnerable 2.6 million (13% of 20m, ASSUMPTION); Recent complainants
  43,000 kept; "Premier and Private" is "Premier", 1.1 million (Coutts sits outside retail, so no "Private" tier);
  "Multi-product customers"; subtitle "Customers on the bank's own channels, then public voice."
- **NW-D32 · Channels (Pass 2 §3).** "App chat" is "Secure message"; rows Calls · Cora · Secure message · Email ·
  Social · Branch; open too long reads "over 48 hours (bank SLA, illustrative)".
- **NW-D33 · Six products (Pass 2 §4–5).** Overdrafts and Cora are no longer product rows. Overdraft and app themes sit
  under Current accounts and app; the Cora theme rides on every product's mix (the product the query was about).
  Order everywhere: Current accounts and app · Payments and fraud · Credit cards · Savings · Mortgages · Personal
  loans. Cora keeps its module (`module/cora_digital`). Supersedes the "eight rows" part of NW-D21. "Bank-wide" reads
  "Group retail". Bare "Cards" as a product name reads "Credit cards".
- **NW-D34 · Financial Ombudsman watch (Pass 2 §4).** Referral rate set to about 4.5% of complaints (2,201 of 49,247;
  research pack figure in the brief: 5,935 FOS cases on about 130k complaints in 9 months). CONFLICT, not resolved:
  the brief also caps tile 4 (referred) at tile 2 (past 8 weeks, 433). A 4.5% rate gives about 2,200, five times the
  cap, because most referrals come from customers unhappy with a final response, not from the past-deadline route.
  The rate is kept; the cap is raised with Ranjith.
- **NW-D35 · Sizing (Pass 2 §14, applied here because the cohort sizes need it).** Retail customers 19 million;
  contacts in the window 8.5 million; Cora share 30% (unchanged); complaints 49,200 (unchanged).
- **NW-D36 · Account tiers (Pass 2 §6).** Tiers read Select · Reward · Premier Select · Premier Reward, Premier rows
  together (sample weights 55 / 27 / 10 / 8%, ASSUMPTION). The retention watchlist covers Reward and both Premier tiers;
  owner "Premier banking managers" (owner key `rm`).
- **NW-D37 · Consumer Duty outcomes (Pass 2 §6).** The four oct13 trust pillars are replaced by the four Consumer Duty
  outcomes: Products and services · Price and value · Consumer understanding · Consumer support. Each theme is mapped
  to one outcome in `taxonomy.py` (default Consumer support); the `pillar` field name stays.
- **NW-D38 · Switching intent and journey stages (Pass 2 §6).** "Closure intent" reads "Switching intent" on screen
  (keys stay `closure_intent`); stages Open · Activate · Everyday banking · Service requests · Disputes and fraud ·
  Switch or close.
- **NW-D39 · Market service lines (Pass 2 §7).** The promise list is NatWest's: Cora is available 24/7 · Report fraud in
  the app in minutes · Switch to us in 7 days · Same-day Faster Payments · Mortgage decision in principle online, each
  read against its themes; owners are the theme's product owners. Peers and brand gap stay as an accepted gap (to raise
  with Ranjith).
- **NW-D40 · Credit card view (Pass 2 §8).** "Credit cards: product view", for the credit cards product owner;
  "Card delivery lead"; "Eligibility and card changes"; tile and Ask question "Are we meeting our service standards?";
  ladder rung "Head of CX" reads "Complaints team" (data key `md_office` stays).
- **NW-D41 · Priority customers (Pass 2 §9).** "Priority relationships" reads "Priority customers". The second "Premier"
  cohort (`hni`) is folded into `uhni` (Premier), so one Premier cohort shows. The 12 personas are re-mixed: 4
  financially vulnerable, 3 recent complainants, 3 Premier, 2 multi-product (each now holds four or more products).
  "FCA or Financial Ombudsman named"; "How a customer gets on a list" lists the Consumer Duty vulnerability flag,
  Premier relationship, linked contacts and recent complaint.
- **NW-D42 · Action queue (Pass 2 §10).** "20 illustrative complaint escalations"; buckets "Reply with case status",
  "Call today (service standard at risk)", "Escalate (no progress, standard missed)". Each of the five draft replies
  ends with final-response wording and the customer's right to refer to the Financial Ombudsman Service within 6
  months (as a final response where the case is settled; "we will send our final response once ..." where it is not).
  "Backend status" reads "Case status" (field key `backend_status` stays).
- **NW-D43 · Service standards (Pass 2 §11).** "Deliverables ledger" reads "Service standards ledger"; "Compensation"
  reads "Redress", filled only on the final-response row ("Financial Ombudsman Service can award up to £445,000
  (2025/26)"), "—" elsewhere, including the PSR reimbursement row as the brief asks; "Why disputes miss the standard";
  by-product table shows the six products. The `/deliverables` route stays (ids are not on screen); the slice view id
  and anchors that carried the word are renamed.
- **NW-D44 · Ban list in the lint (Pass 2 §15).** `lint_natwest.py` rule NW-P2 bans business head, MD's office,
  relationship tier, deliverable, timeline, compensation, closure intent, backend, revert, listed customer, data
  intimacy, household, "Private" and bare "Cards" (not after "Credit"/"Debit") on screen, in the UI source strings and
  in the data payloads; lakh, crore, RBI, Internal Ombudsman, IO and TAT were already under NW-INDIA.

### Pass 3: NatWest Retail only (Ranjith, 14 Nov)

Numbered from NW-D45: NW-D40 to NW-D44 were already used by Pass 2 (§8–11 and the ban list).

- **NW-D45 · Subject is NatWest (Pass 3 §1–3).** Header "NatWest · Customer Pulse", page title "LisN · NatWest",
  role-based card "NatWest" ("United Kingdom retail bank · NatWest Retail"); every "NatWest Group" as the dashboard's
  subject reads "NatWest"; watermark "not NatWest MIS". The register keeps the legal entity, National Westminster Bank plc.
- **NW-D46 · Footer scope note (§2).** "Retail figures: NatWest (England and Wales), on-topic items in the window. Royal
  Bank of Scotland, Ulster Bank and group companies are excluded." (`meta.json` scope_note).
- **NW-D47 · One brand in the pipeline (§4).** `brand` stays on every public row; only `brand == natwest` rows are retail
  (`entity` natwest_group). Royal Bank of Scotland and Ulster Bank rows, if loaded, stay in the data as `other_group`,
  like group companies, and count in no screen figure. Reconcile now checks that retail brands sum to one brand
  (NatWest) and that the scope note names NatWest alone. With no public pull loaded, the brand check passes on zero rows.
- **NW-D48 · App pulse (§5).** NatWest app only. The "Show group-company apps" toggle stays where oct13 has it; ticked, it
  lists "Excluded brands, not loaded: Royal Bank of Scotland · Ulster Bank · Coutts · Mettle", greyed. The improving
  item built on the Royal Bank of Scotland app is removed (that app is never loaded).
- **NW-D49 · Sizing (§6).** Re-based from 19m group retail to the NatWest brand, about 13 million customers (13/19):
  contacts in the window 5.8 million, financially vulnerable 1.78 million, Premier 750,000; recent complainants 43,000
  and complaints 49,200 unchanged (the H1 return is National Westminster Bank plc only). Supersedes NW-D35 sizes.
  Volume validation re-run: 22 rows, 0 to fix.
- **NW-D50 · Lint (§7).** Rule NW-P3 bans "NatWest Group", "Royal Bank of Scotland", "RBS" and "Ulster" in NatWest UI
  strings, payloads, built pages and crawled routes. Exempt: the footer's excluded-brands sentence and the App pulse
  excluded-brands line. The register (data/public) is not checked by this rule. Fixtures added for NW-P2 and NW-P3.
- **NW-D51 · Ask LisN (§8).** The brand-gap question is replaced by "Which journey is leaking most customers this week?":
  switching-intent contacts in the last 7 days, placed at the journey stage of the customer's last negative contact.

### Pass 2, closing sections (16 Nov)

- **NW-D52 · Cora module (Pass 2 §12).** The module reads the Cora themes inside the bank: Cora unresolved, had to call ·
  Cora gave wrong answer · Cora hand-off lost context · Could not reach a person (three new themes beside the first).
  Each rides on the product the query was about (split of the Cora weight in every product's mix). Columns: "Inside:
  interactions" and "Open / open too long" at bank scale for the full window; "Public: negative reviews" reads "not yet
  loaded". Cora failures count as service requests (the customer still needs the request done), with the heavier tail
  used for status-breaking themes, so open and open-too-long are not near zero (ASSUMPTION). The inside dials use the
  same themes; the outside half reads "Public data not yet loaded". Same seven sections as oct13.
- **NW-D53 · Ask LisN (Pass 2 §13).** "How are our financially vulnerable customers being served?"; "Are customers
  saying they will switch or close their card?"; the five persona questions lead the suggestion list on every view,
  then the view's own questions. "Business" and bare "Cards" were already swept (NW-D30, NW-D33).

### Independent review, round 1 (16 Nov): fixes as decided by Usha

- **NW-D54 · Item 2, HDFC wording.** "Grievance" rung reads "Complaint"; "escalated to the complaints team or beyond";
  "the vulnerable-customer list" for list A; owner ids (RELM-nnn) replaced by roles (Premier banking manager, Complaints
  lead), no id; the card-variant story is removed (theme, classifier rule, rows, action, persona item); five India-only
  action-queue cases rewritten as UK ones (mortgage offer expiry, savings interest statement for Self Assessment, Faster
  Payment to a builder, packaged-account insurance without consent, mortgage redemption statement); "travel spending";
  business days skip weekends and England and Wales bank holidays (31 Aug, 25 and 28 Dec 2026); theme ids renamed to UK
  slugs (faster_payments_failures, identity_checks, international_payments, app_login_biometrics, premier_service).
- **NW-D55 · Item 4, banned words.** "the credit cards product owner reviews"; Ask LisN table column "Product" (was
  "Business"); "the credit cards card on the Head of Customer Experience view".
- **NW-D56 · Item 5, figures a UK banker would question (18 fixed, 2 overruled by Usha).**
  - Data freeze 07:45 GMT everywhere (period end and "as of"); the full window's Ombudsman baseline is 1 Aug, 07:45.
  - Ombudsman watch reads the complaint register as a steady state (`complaint_rules.steady_register`): equal weights
    within a product, eleven copies of each complaint spread over ±20 days, and two earlier copies of the window
    standing for complaints received before 1 August (those still open at the freeze get a final response in their
    earlier copy). Weekly change on every tile is now within ±10%. A referral stays on the "referred" tile for 8 weeks;
    referrals run at about 140 a week (35% of those unhappy with the final response, 17% of those past the deadline),
    against the brief's 5,935 in 9 months (about 150 a week). Risk by product now follows open complaints by product.
    The reconcile reads the same steady register and recomputes the states with its own code.
  - Overrules NW-D34: referred is a subset of past 8 weeks plus unhappy with the final response, not of past 8 weeks
    alone; referred (1,131) is within tile 2 + tile 3.
  - Redress: "Up to the Financial Ombudsman award limit in force (confirm with the bank)", no figure (Usha: the
    2026/27 limit is not in the research pack).
  - Unauthorised transaction refund: end of the next business day (PSRs 2017), no "temporary credit". Card closure:
    bank standard, confirm with the bank. "Mortgage redemption statement · 10 business days (bank standard, confirm)".
    Credit file correction: 28 days, industry practice. The standards column shows labels and sources, never codes;
    "Failed payment returned · Same day (Faster Payments)", a scheme rule.
  - Ledger labelled "sample of 32,000 contacts"; the escalation ladder is shown at bank scale (complaints about 1% of
    contacts). Owners alerted in Ask = the sum of the four list tiles, with "a customer can be on more than one list";
    "Multi-product customers (four or more products)"; Cora contacts close faster (open too long 23% of Cora open, below
    Calls); the tier table is at bank scale in the bank's tier mix (57 / 29 / 7 / 7%); switching intent about 0.3% of
    contacts (closure-request share cut); credit-card service requests 16% negative (credit limits and reward redemption
    count as service requests; complaint handling as everyday banking); week count computed from the window.
- **NW-D57 · Item 6, 390px.** Shorter labels in the at-risk bar lists only ("Current accounts", "Applications",
  "Disputes and refunds"); the full names stay everywhere else. With no high-impact posts, both high-impact dials read
  "—" and the label says "No high-impact posts" (the long text no longer sits in the figure slot). No restyling.
- **NW-D58 · Item 7, brief coverage (8 fixed, 1 accepted).** Satisfaction and market summary sentences fall back to
  "not yet loaded" when public voice is empty (no "undefined"); the repeat-contact chart and the priority product column
  use the six products; Ask LisN links read "Open priority customers" and the Ombudsman-risk answer links to the
  product it names; the Reward tier's switching-intent owner is the current account product owner (Premier tiers stay
  with Premier banking managers); escalation ids (L2-nn) are off screen, and proxy mail reads "from someone acting for
  the customer". Accepted: `app/natwest-pulse/page.tsx` redirects to the Head of Customer Experience view rather than
  listing versions (one version exists).
- **NW-D59 · Lint after review round 1.** NW-P2 adds grievance, list A/B, relationship-manager and escalation ids,
  "spends", "skip Sundays", temporary credit, stage payment, title deeds, visa application, car finance and dealer,
  variant and "credit card card" (UI strings, payloads, built pages, crawl). Screen-only rules (built pages and crawl,
  where ids and routes are not visible): "business" except business days, "MD's", "undefined", and a bare "fca"/"psr"
  cell. Escalation targets now read in UK terms (Complaints team, Small claims court or Citizens Advice, MP or minister
  tagged, Chief executive named). Fixtures for every new rule.

### Review round 2 (17 Nov): fixes as decided by Usha

- **NW-D60 · Item 2, ids.** Register ids are off screen (the standards notes and the Ombudsman rules read "FCA DISP" and
  the rule itself); the customer page no longer shows the linked contact's id ("Someone acting for the customer").
  Accepted: complaint ids (CMP-nnnnn) and masked customer ids (XXXXnnnn) stay on the save list, the customer pages and
  the Ask answer: a save list needs a case reference, oct13 shows them, and a banker expects one.
- **NW-D61 · Cora open too long.** A Cora conversation is closed or handed to a person within 40 hours (`resolution_hours`
  caps the Cora channel; the random draw is kept so the seed's sequence does not change). Open too long on Cora is now
  14-21% of Cora open and below Calls in every period. The reconcile holds it (at most 25% of Cora open, below Calls) and
  a fixture tampers it back to 49% to prove the check trips.
- **NW-D62 · One referral series.** The escalation ladder's Financial Ombudsman Service rung counts the referrals made in
  the window from the same steady register the Ombudsman watch reads (written by `seed_complaints_v3.py`). Referral rate
  52% of those unhappy with the final response, 25% of those past the deadline: the "Referred" tile runs at about 147 a
  week and the ladder at about 134 a week (target about 150). The reconcile keeps the two within 15%.
- **NW-D63 · Owners for recent complainants.** Every recent complainant has an owner (the complaints lead, unless a
  Premier banking manager holds the relationship), so the Recent complainants card shows owners alerted (30 of 244 in
  the last 7 days; owners hear about roughly one in five due alerts by design, the gap LisN closes).
- **NW-D64 · Sample labels.** The /priority headline and the retention watchlist say "Sample of 32,000 contacts
  (illustrative)".
- **NW-D65 · Item 6.** "Rewards" in the at-risk bar list. Accepted: the inherited "Repeat contact by category" scroll box
  on the credit-card happy page, which cuts a row mid-line at the box edge (oct13 layout; the box scrolls).

### Review round 3 (17 Nov): fixes A and B as decided by Usha

- **NW-D66 · One complaint register (fix A).** Every complaint figure reads the steady register (NW-D56) with one state
  per complaint: open within 8 weeks → open past 8 weeks → final response issued → unhappy with the final response →
  referred to the Financial Ombudsman Service → closed. "Open complaints" are the first two states only (unhappy and
  referred are no longer counted open). The four tile rings show a share of all complaints received in the window, not
  of open complaints. Both escalation ladders (bank-wide on the service standards view, credit cards on the product
  view) take their complaint rungs from the same register as flows in the period: complaints received; passed to the
  complaints team (not settled by the close of the third business day, summary resolution); final responses issued after
  summary resolution; referrals made. Voice / Contacts and Repeat still count contacts. The full-window contact volume
  is one figure: the ladder's first rung and the account-tier table now read the contacts the full-window period reads
  (six channel groups, IVR bot excluded, 1 August to the freeze), 5,801,535. Reconcile: open = unsettled and unreferred,
  tile base = complaints received, both ladders = register flows (own recomputation), one volume; a failing fixture each.
  Known edge: the steady register thins in the last 20 days of the window (copies past the freeze are dropped), so the
  last week's received count is lower than mid-window; the referral pace stays about 145 a week.
- **NW-D67 · Data fixes (fix B).**
  - Recent complainants: a complaint received in the last 90 days puts its customer on the list by definition, so
    recent-complainant at-risk complaints are at least the on-the-brink tile. The fourth list (multi-product) is carried
    on complaints too.
  - Premier in proportion: Premier complaints carry 750,000 / 13 million (5.8%) of each product's complaints in the
    steady register (the sample holds two thirds Premier); the save list holds Premier rows in proportion to Premier's
    share of at-risk complaints (at least one).
  - Referral rates re-set to 62% of those unhappy with the final response and 30% of those past the deadline
    (ASSUMPTION; supersedes the NW-D62 rates), which keeps the Referred tile at about 145 a week against the brief's
    5,935 in 9 months.
  - /priority headline reads the four cohort tiles (was the first two only).
  - Owners alerted varies by period: today's alerts from rm_notifications.json, plus, in a period longer than the
    morning, alerts sent on earlier days for 10% of due customers (ASSUMPTION, drawn from the masked id).
  - Open change: the change in the average open backlog (one snapshot a day) against the previous period, in per cent;
    the full window shows "no earlier period" (no data before 1 August). The seed only marks waiting-on-customer for
    threads still waiting at the freeze, so closed threads now waited from their first response by the same 40% rule
    at earlier period ends. Weekly bank change −0.1%. The Premier cohort's backlog has grown 15-23% a week through
    October and November in the seed; that trend is shown, not smoothed away.
  - Product-card negative share: with fewer than 30 sample contacts in the period (the morning brief), the card shows
    the last 7 days and says so; reconcile holds every card at 45% or less.
  - Personas: owner by cohort (Premier banking manager for Premier, Complaints lead otherwise), "Customer for N years"
    for non-Premier customers, and places in England and Wales only (York, Newcastle, Nottingham, Norwich replace
    Edinburgh, Glasgow, Belfast, Aberdeen).
  - "Public post with reach" is never set (no public data, HL-15); the random draw is kept.
  - The redemption-statement standard applies to mortgages only; a personal-loan redemption request is a service request.
  - Ask "Which journey is leaking most customers this week?" reads the /satisfaction journey-stages table (sample since
    1 August) and says one week is too thin to rank; question text kept as Pass 3 wrote it.
- **NW-D68 · Cora back within 7 days (brief Step 5.11).** The Cora module and the Cora Ask answer show the Cora
  conversations resolved in the window with 7 days of follow-up, and how many came back as a call or a complaint within 7
  days (about 10%, internal, illustrative).

### Review round 3 (17 Nov): fixes C and D

- **NW-D69 · Wording (fix C).** "Ombudsman" alone reads "Financial Ombudsman" everywhere on screen: the Ask questions and
  link, the fourth tile ("Referred to the Financial Ombudsman"), the ladder's climb-risk title, the save-list reason
  and the credit-card notes. "Under process" reads "being processed"; "attorney" reads "solicitor". The HDFC collection
  history is deleted (the Reddit collector change, the capped X run, "Google Play replies are collected", "App Store
  exports carry no reply field", "the exports hold no history before August"). Bare "cards" reads "credit cards"; the
  card-eligibility theme and issue read "eligibility and card changes" and the module's lead line falls back to the
  bank's own interactions when there is no public item. The multi-product block on /priority has its own footnote.
  Lint NW-P2 adds each phrase (everywhere), and a screen-only rule bans "Ombudsman" not preceded by "Financial";
  "power of attorney" stays allowed. Fixtures for every new rule and for the clean copy.
- **NW-D70 · Coverage (fix D).** Ask links land on their section (#ombudsman-watch, #cx-pulse). Empty sentences get
  fallback text when public voice is empty (switching posts, mood by source, missed standards heard, credit-card net
  sentiment). Gauges with no data read "—" and "not yet loaded", never 0% (store ratings, positive share, asking
  status). The Ask "on our lists" answer covers all four lists. The /priority Products column keeps room for a comma
  list at 390px. Footer: the research pack is still not in the repo and the register has no dates, so the footer no
  longer says "as dated in the research pack"; it reads "Regulatory rules as published by the FCA, the PSR and the
  Financial Ombudsman Service". Restore the research-pack sentence once the pack is committed and the register dated.
- **Authorship note (round 3).** Fixes A to D (NW-D66 to NW-D70; commits abf335f and c2c64eb) were authored in the
  review-of-record session, not the building session. Before work continued here, the full fixture suite was run once on
  the C and D code: 0 failures (NatWest 53 reconcile and 106 lint fixtures; 5 skipped as before).

### Round 3, remaining steps (17 Nov)

- **NW-D80 · Research pack (step 0).** `docs/natwest/research_pack.md` (the full pack of 12 Nov 2026; it arrived as
  NatWest_LisN_full_research_pack.md and was moved to the path the brief names) is in the repo. Register entries bound
  to it: H1 2026 complaints 86,498, 2.74 per 1,000 accounts, about 55% upheld, 48% within 3 days (National Westminster
  Bank plc, NatWest page and FCA firm-level table, 22 Oct 2026); Royal Bank of Scotland app vs overall 66% vs 48% (CMA,
  August 2026; kept in the register, out of scope on screen); new entry REG-FOS-NEWCASES, 5,935 Financial Ombudsman
  Service new cases in 9 months (the pace NW-D56 and NW-D62 use). The published rules the pack does not cover (DISP 8
  weeks, 15 business days, 6 months, PSR 5 business days, Consumer Duty outcomes, Faster Payments) now say so instead of
  "pending". Peers: Lloyds and Barclays complaints figures, Monzo 85% and Starling 83% online (CMA); HSBC UK and
  Santander UK "not retrieved". The footer cites the research pack again (NW-D70 had removed it while it was absent).
- **NW-D81 · Re-freeze (step 1e).** The dashboard is frozen at Friday 13 November 2026, 07:45 GMT. Window 1 Aug to
  13 Nov (104 days); complaints anchor 49,700 (86,498 x 104/181). Every window is recomputed; the hand-written cases
  move one day with the freeze, so "today" in a draft reply is still today.
- **NW-D82 · Public pull loaded (step 1).** data/raw/natwest/<source>/2026-11-16/ (gitignored; manifest.json beside it):
  App Store 1,200 · Google Play 1,034 · X 1,881 · Reddit 807 · Trustpilot 233, all NatWest, 1 Aug to 13 Nov.
  - X: 175 non-English posts dropped; 131 posts about profits, shares, bailout, windfall tax or branch-closure politics
    tagged investor_corporate and kept off the home and product screens.
  - Reddit: subreddit parsed from the URL into source_sub; r/beermoneyuk tagged switching_offers (kept, never a
    complaint theme); r/HousingUK and r/LegalAdviceUK count as finance subreddits.
  - The "forums" file is Trustpilot only and is labelled Trustpilot.
  - Source start dates: App Store 12 Aug, Trustpilot 1 Sep. A source counts in a trend only when it was collecting
    before the comparison window began (HL-13).
  - Store apps: only NatWest Mobile Banking is the retail app; Rooster Money, International, Bankline, ClearSpend, Tap to
    Pay and Premier Black are kept and excluded like group companies.
  - Brand: a NatWest-pulled item that names NatWest stays NatWest even when it mentions another bank.
  - Items after the freeze (34) are kept out of every window.
  - Replies: Google Play carries the bank's replies (67% of reviews); App Store, X, Reddit and Trustpilot show "no reply
    data", never 0%.
  - Fixed on the way: a Pass 3 edit had commented out the author hash in normalise.py; authors are hashed again.
- **NW-D83 · Internal layer unchanged by the pull.** The synthetic internal contacts keep the hand-set theme mix and read
  the taxonomy only, so loading public voice does not move an internal figure.
- **NW-D84 · Public data safety and gates.**
  - Redaction (HL-02): links inside post text become "[link]" (a markdown link keeps its words); evidence.json no
    longer carries the source URL (it stays in the gitignored work files); the loader strips links as before (HL-03).
  - "NatWest" is also a cricket name: 205 cricket posts on X are off topic.
  - A quote that names another brand of the group or India is counted, never shown as an example. Lint treats a public
    item's summary and title as the customer's own words.
  - Public negative share is hidden ("—") until data/public/natwest_config.json records the sentiment-accuracy check as
    passed (public_gate.py; 423 figures hidden today). qa/natwest_l2_sample_check.md holds 100 random items with the
    proposed theme and sentiment for the hand check (likely names masked).
  - Referral rate re-tuned after the re-freeze (47% / 23%): the "Referred" tile runs at about 151 a week, the ladder
    at about 141. Steady-register weights vary per copy (0.5 to 1.5 of the mean, totals exact) so small counts do not
    step in one weight. check_pii skips a public record id ("trustpilot:<hex>"), which is not a hashed handle.
  - The public escalation target "grievance" is renamed complaints_team; a theme definition no longer says "title
    deeds".
- **NW-D90 · Public sentiment and theme rules (after the model sentiment check failed 76/100).** X and Reddit carry a
  positive or negative label only when the author speaks about their own experience with NatWest: first person with a
  banking word, a post addressed to the bank's handles (read before redaction), or praise or a complaint aimed at the
  bank; news, ads, advice to others, politics and chatter are neutral. Reviews keep the rating rule. Neutral share:
  X 60% → 73%, Reddit 52% → 68%. Themes: an unhappy post naming an app issue goes to that app theme; an unhappy store
  review with nothing specific goes to App features and usability; praise naming staff, branch or phone service is
  service praise; General dissatisfaction and Product questions are last resorts, Other is preferred. Re-check on a new
  stratified sample (seed 20261117, qa/natwest_l2_sample_check_v2.md), labelled blind by a model: sentiment 84/100 (FAIL
  by one against the 85 gate), themes 43/100 (not a gate). Negative share stays hidden.
- **NW-D91 · Sentiment check closed at source level (Usha).** Reviews (App Store, Google Play, Trustpilot) 49/51 = 96%:
  data/public/natwest_config.json records sentiment_accuracy_check as passed for review sources (model stand-in, pending
  human review; seeds 20261116 and 20261117 and both result files cited). Social (X, Reddit) 35/49 = 71%: indicative
  only. Every positive and negative share, net sentiment and the mood dial are computed from review sources; X and Reddit
  still count in volumes, themes, high impact, replies and quotes. The mood reads all three review sources, each over its
  own collected days (App Store 49%, Google Play 41%, Trustpilot 10%); trends keep the full-window rule (HL-13). Mood
  figures say "from app-store and Trustpilot reviews"; X and Reddit rows shown on their own say "indicative". The
  reconcile fails if a social source enters the mood (fixture: X added to the mood). Negative share unhidden.
- **NW-D92 · On topic, quotes, product routing (Usha).** On X and Reddit an item counts only when NatWest is its subject
  (named in the title or first sentence, addressed to the bank's handles, or a comment in a NatWest thread); another
  bank as subject (or a thread about one) is mentions_peer, otherwise a passing mention; reviews are always on topic.
  Removed: X 1,314 → 777 on topic (261 another bank as subject, the rest passing mentions); Reddit 772 → 379 (111 and
  the rest). Product-card quotes are on topic, first person and name the card's product. Products are routed by theme
  then by the words of the post: public items by product before → after: Current accounts 3,578 → 2,749 · Payments and
  fraud 15 → 328 · Credit cards 411 → 149 · Savings 18 → 75 · Mortgages 143 → 58 · Personal loans 52 → 18. App
  features and usability takes only posts that name the app. A product with no public items in the period reads "no
  public items", not "▼ −100%". Rings show one decimal below 1% (9,195 of 2.3m reads 0.4%, not 0%).
- **NW-D93 · Quote order (Usha).** A card's quote is the top-issue theme first, then the product's most-engaged eligible
  on-topic item.
- **NW-D94 · Morning brief for public items (Usha).** The calendar day before the freeze (12 Nov) against 11 Nov; store
  reviews are date-only. Internal figures keep the 24 hours to 07:45. Fixed on the way: the public end date was still
  11 Nov 23:59 from the old freeze; it is now the freeze.
- **NW-D95 · A figure in every window, nesting, card order (Usha).** Negative public share is always shown: from reviews
  when the product has 20 or more in the period; below that from all its on-topic public items, labelled
  "indicative (n=…)"; below 5 public items "—" with "n=…". Windows nest: Morning brief ≤ 7 days ≤ 30 days ≤ full window
  for contacts, open, public items and replies, for the bank and every product; the reconcile checks it and a fixture
  (a brief larger than the last 7 days) proves it trips. Credit cards lead (the worked deep dive): Credit cards, Current
  accounts and app, Payments and fraud, Savings, Mortgages, Personal loans, on the cards, the at-risk list, the morning
  brief and the Ask tables. Reverses the Pass 2 §5 order.
- **NW-D96 · Header (Usha, 17 Nov).** The watermark bar is removed (overrides brief Step 1.2; the footer still says the
  internal figures are illustrative, and the crawl checks that instead). The header is no longer a block: the brand line,
  period buttons and theme toggle sit on a transparent background, and only the Ask LisN bar stays fixed at the top with
  transparent space either side. Logged as NW-D96 because the request numbered NW-D95 above arrived with it.
- **NW-D97 · No counts in labels; seed order fixed (17 Nov).** "(n=…)" is removed everywhere (Usha): below 20 reviews the
  negative-public figure reads "indicative"; below 5 public items it reads "—". The FULL run found the open backlog's
  weekly change at 32% (check ±15%): putting credit cards first (NW-D95) had changed the order the internal generator
  draws products in, so every synthetic contact was redrawn. The generator now draws in its own fixed order (SEED_ORDER),
  independent of the display order; the internal data is again identical to the reviewed data.
- **NW-D98 · Personal loans (Usha's "NW-D97", 17 Nov).** (1) Loan routing widened and checked before cards: personal
  loan, APR (moved from cards), a declined loan, credit or overdraft application, credit score near borrowing, repayment,
  settle early, early settlement, overdraft decision or limit; the loose words (loan, borrow, lending, affordability)
  route only for reviews, Trustpilot and Reddit, since on X they were football loans, bank-sector news and corporate lending.
  Public count: 18 before, of which about 7 were X noise; 35 with the loose words on X too; 18 after, of which 17 are
  from customer sources (App Store 3, Google Play 4, Reddit 7, Trustpilot 3, X 1). (2) The floor is 3 public items: from
  3 the figure shows with "indicative"; below 3 it reads "—". The label carries no count, which keeps NW-D97 ("remove (n=..)
  everywhere"); the request asked for "indicative (n=…)" and the two conflict, so the later wording is not applied
  without a decision. (3) Top issue is chosen in selection, not by redrawing the seed: app themes (outages, login,
  biometrics, device block, features, online banking, Cora) lead only Current accounts and app; Personal loans takes
  its top issue from loan themes only (applications and decisions, servicing and repayment, closure documents, arrears).
  Internal figures unchanged.
- **NW-D99 · Header fixed (Usha, 17 Nov).** The header line (NatWest · Customer Pulse · freeze time, the period buttons
  and the theme toggle) stays fixed at the top with the Ask LisN bar under it. It takes the page colour, so it is still
  not a block and content does not scroll visibly behind it; the space either side of the Ask bar stays transparent
  (NW-D96). On a phone (≤ 640px) both scroll away as before (review finding #44).
- **NW-D100 · Social-inbox handling layer seeded (Usha's "NW-D99", 17 Nov).** The internal seed now holds a social-inbox
  record (`data/seed/natwest_pulse/social_inbox.json`, `seed_social_inbox.py`) for every on-topic X and Reddit post with
  reach (62 in the window) and every high-priority mention: acknowledged · replied in thread · moved to secure message ·
  no action, with handling time. About 65% are handled within 24 hours, balanced over each rolling week so any period
  reads 63-68%; a mention the bank replied to in public is always "replied in thread", so the existing reply figure and
  the handling agree. The reconcile checks the 60-70% band (windows with 20+ records), statuses summing to the total,
  replied in thread = responded, mentions within the Social channel row, and handled within 24h ≤ Social contacts
  answered within 24h; a fixture (handled too fast) proves the band trips. On screen: High-impact mentions and
  High-priority mentions show "Handled n of m" with an "Internal" tag; Google Play and Trustpilot keep their real reply
  figures under "Public · live"; Ask LisN "Did the bank respond to public posts?" gives both, each with its tag.
  Note: internal figures elsewhere carry no visible tag (the internal tag renders nothing), so a short "Internal" tag was
  added for internal figures inside the public block. The demonstration watermark was removed in NW-D96; provenance is
  carried by the footer ("internal figures illustrative").
- **NW-D101 · CX pulse High-impact signals (Usha, 17 Nov).** The tile was empty in short windows: high-impact posts are
  59 X, 3 Reddit and 4 Google Play, replies exist only on Google Play (none of those 4 in the last 30 days), and shares
  come from review sources only (NW-D91). "Responded" there becomes "Handled n of m" from the social inbox with the
  Internal tag (NW-D100); the positive / negative share reads the share of all high-impact posts, marked "indicative"
  (sentiment on X and Reddit is not checked). Total signals keep the review-based shares and the public Responded figure.
- **NW-D102 · Back to roles (Usha, 17 Nov).** The sidebar's foot button is now "Back to roles" (to the NatWest role
  list, as on IndusInd) instead of "Ask LisN"; Ask LisN stays as the fixed bar on top (NW-D99).
- **NW-D103..NW-D115 · Chief Customer Officer role (CCO build brief v2, 3 Dec; replaces brief v1).** The brief numbers
  its decisions NW-D101..NW-D112. NW-D101 and NW-D102 were already taken, so they are logged here as NW-D103..NW-D114,
  in the brief's order. The mapping is: brief D101 → NW-D103, D102 → D104, D103 → D105, D104 → D106, D105 → D107,
  D106 → D108, D107 → D109, D108 → D110, D109 → D111, D110 → D112, D111 → D113, D112 → D114. NW-D115 is the lint, import
  lint and crawl scope this build added. Brief v2 replaces v1 ("same skin, different instruments"): the v1 build reused
  the Head of CX cards through a variant context; that context is gone, `Pulse.tsx`, `Ombudsman.tsx` and `Brief.tsx` are
  back to their state before the CCO build, and `/mds-office` is unchanged. Data: `scripts/natwest_pulse/cco.py` →
  `data/out/natwest_pulse/cco.json`. Provenance (ANCHOR / DERIVED / ASSUMPTION): `docs/natwest/volume_validation.md`.
  Page: `/natwest-pulse/v1/cco`, `components/natwest-pulse/CcoView.tsx`, instruments in `components/natwest-pulse/cco/`.
- **NW-D103 · Same skin, different instruments (brief D101).** Chrome reused as is: `Shell` (header, four windows, Ask
  bar, rail, footer), `Tile`, `Table`, `ProvenanceTag` and the `C`/`MONO`/`tint` tokens. Eight new instruments in
  `components/natwest-pulse/cco/`: DecisionBoard (DecisionRunway until NW-D116), OutcomeHeatmap, LeagueLadder, GapTable (GapDumbbell until NW-D117), ExposureFunnel,
  LeakageSlope, CostWaterfall, BeforeAfterPair. They draw only with existing tokens, named as roles in `cco/kit.tsx`
  (fill purple/blue/red/orange/green/track, label caps, numeral, card, primary/secondary/text buttons, native-title
  tooltip with the Info mark). None of the banned cards (gauge ring, cohort card, product card, channel table, at-risk
  bars, morning-brief list card, promise matrix, pattern card) is imported; NW-D115 enforces it. Dev-only fixture page
  `/natwest-pulse/v1/cco/_kit` (folder `%5Fkit`) renders all eight with the Last 7 days props in dark and light; it
  answers 404 in production. No dropdowns, tabs or collapsibles.
- **NW-D104 · Route, role card, header, footer (brief D102).** Route `/natwest-pulse/v1/cco`. H1 "Chief Customer
  Officer"; subtitle "What to decide, where we stand, what it is costing." Role card line as the brief gives it
  (`natwestBankIndustry.ts`). Footer exactly as the brief gives it, ending "Data frozen Friday 13 November 2026, 07:45
  GMT." Evidence badges only "Public · real, to 13 Nov" and "Internal" (`ProvenanceTag` takes an optional label); P / I
  letters only in the 4.2 heatmap. Comparisons as SW-D18: Morning brief vs 12 Nov; 7 and 30 days vs the previous 7 and
  30; Full window vs its first half.
- **NW-D105 · What I must decide this week (brief D103, §4.1).** Built first as a DecisionRunway over the five working
  days from today plus three decision cards; replaced by the DecisionBoard (NW-D116). What stays from this entry: three
  decisions from the Group Executive bundle (p01 app update, due today; p02 maturity letter, due Tue 17 Nov with the next
  batch; p03 support need, due Fri 20 Nov with the colleague review). Cost of waiting per day (ASSUMPTION,
  `volume_validation.md`): p01 extra contacts × £6.50 ÷ 7; p02 £26m moved out ÷ days since onset; p03 customers missing
  a second payment × £120 ÷ days. Accept / Assign to someone else / Not now append a row to 4.8 (13 Nov · Chief
  Customer Officer · Open). The Morning brief shows only the decision due today.
- **NW-D106 · Customer outcomes — Consumer Duty (brief D104, §4.2).** OutcomeHeatmap: five outcomes × All customers,
  Vulnerable, Recent complainants, Premier, 65 and over. The cell figure is the driver: repeat contact (products and
  services), fees and value themes (price and value), letters and terms themes (understanding), no reply in 48h+
  (support), fraud and scams themes (foreseeable harm). The All column takes its state from the routed patterns; a group
  moves one step worse at ≥ 120% of All's figure and one step better at ≤ 80% (ASSUMPTION); Vulnerable is also one step
  worse on support and products. n-rule (SW-D18): n < 3 reads "—" with the count; 3–19 marked indicative. There is no
  age field: 65 and over is a 24% draw by masked-id hash (ASSUMPTION). Three KPIs: outcomes under strain (3 of 5; the
  brief expected 2, the data gives 3), groups worse than All (4), evidence coverage (1 of 5 outcomes with both public and
  internal evidence). Where All is already Under strain, Vulnerable equals All (the scale caps).
- **NW-D107 · Where we stand (brief D105, §4.3).** Four LeagueLadders with real peers (Lloyds Bank, Barclays, HSBC UK,
  Monzo, Starling) from `data/raw/natwest/peers/2026-12-03/` (gitignored; manifest with URLs): Financial Ombudsman
  uphold Apr–Sep 2026 (NatWest 6th, +13.0 pts to Starling); CMA / Ipsos service quality Aug 2026 (6th, −22 pts to
  Monzo); app rating fetched 3 Dec 2026 (6th); FCA complaints per 1,000 Jan–Jun 2026 (4th). Movement lines from
  `peers_previous.json`: FOS Jul 2025–Mar 2026 "unchanged" (note: a 9-month period with a different threshold, not like
  for like); CMA Feb 2026 "down 1"; FCA Jul–Dec 2025 "up 1"; app rating has no earlier fetch and reads "First fetched 3
  Dec 2026". Starling is allowed on this route only (NW-D10). No synthetic public figure.
- **NW-D108 · The vulnerable-customer gap (brief D106, §4.4).** GapDumbbell over seven measures (resolved first time,
  no reply in 48h, open over 10 days, complaint rate per 1,000, referred per 1,000, repeat contact, could not get
  through); red where Vulnerable is worse, green where better. One axis per unit (0–100 for percentages, a shared scale
  for per-1,000), so small gaps read small. Side panel: widest gap, vulnerable customers with an open issue (owners
  alerted), and cues heard but not on the register (4% of the Financially vulnerable cohort in contact, ASSUMPTION; four FCA
  drivers).
- **NW-D109 · Ombudsman exposure (brief D107, §4.5).** The section reads "Financial Ombudsman exposure", not the
  brief's "Ombudsman exposure": bare "Ombudsman" is banned on screen (review round 3, NW-P2); the same applies to the
  uphold-rate ladder, the gap row and the funnel's last step. ExposureFunnel from the one register (`ombudsman_v3.block`):
  open within 8 weeks · within 10 days of the deadline · past 8 weeks with no final response · unhappy with the final
  response · referred. Counts equal `periods.json` ombudsman for every non-all window (asserted); referred ≤ unhappy +
  eligible (asserted). £ exposure = count × average redress for the step (£0 / £120 / £350 / £650 / £900, plus the £650
  case fee on referred; ASSUMPTION): £4.2m. Tiles: 333 complaints reach the 8-week deadline by Fri 20 Nov (the brief
  says Thu 20 Nov; 20 Nov 2026 is a Friday), and root causes of the referred, ordered by count.
- **NW-D110 · Complaints we have not logged (brief D108, §4.6).** LeakageSlope per product from dissatisfaction
  expressed (open contacts with ≥ 2 signals) to complaints logged (a complaint on the register for the same customer
  and product). The leak is computed from the signals (Last 7 days: 980 contacts, 54% of expressed, 2.2% of open
  contacts), not seeded at the brief's 3.5%. Five ranked rows, masked refs, Log as complaint / Not a complaint (session
  only); "A ranking, not a probability."
- **NW-D111 · What failure demand is costing (brief D109, §4.7).** CostWaterfall: all contacts → avoidable (28% in 7
  days) → six reasons (repeat contact, status-chasing, could not get through, app or login failure, letter or statement
  query, card reissue) → cost this window, with the change against the comparison window. Table reasons × five channels
  with a bold Total row and no trend column. Channel unit costs (calls £6.50, Cora £0.30, secure message £2.20, email
  £2.60, branch £9.00) are ASSUMPTION: no channel-cost benchmark is in the repo.
- **NW-D112 · Decisions, and what they did (brief D110, §4.8).** The decision log with BeforeAfterPair: weekly mean of
  the target metric before and after each decision, with dates; status closed / open / watching. Rows: 20 Oct "A
  colleague reviews 40 accounts" (open); 2 Oct "Old cards switched back on until the new card is first used" (closed).
  This session's choices from 4.1 are added on top. Labels reworded for NW-P2 as in v1 ("Debit cards declined…",
  "Card Operations lead").
- **NW-D113 · What I would tell the board today (brief D111, §4.9).** Three cards (needs a decision, building, holding),
  each ≤ 45 words with its number, owner and outcome (asserted in `cco.py`).
- **NW-D114 · Ask LisN (brief D112, §4.10).** Five new questions per window from `cco.json` (decide this week;
  vulnerable gap; Ombudsman exposure and the deadline; failure-demand cost; standing against Monzo and Lloyds), each
  answer ≤ 60 words (asserted). No dropdowns.
- **NW-D115 · CCO lint, import lint and crawl (task rule).** `lint_natwest.py` rule NW-CCO bans illustrative,
  synthetic, seed, mock, dummy, sample, placeholder, assumption/assumed, estimate/estimated, TODO, lorem, "no earlier
  period", "no reply data", "no data", "not available", "n/a", "unavailable", "not fetched", "no replies found", "0 of 0"
  and "not in this demo" (brief v2 has no By business section, so the v1 exemption is removed). Scope: CcoView,
  `cco/*.tsx`, the cco route pages, `cco.json`, the built page and the crawl. New rule NW-CCO-IMPORT: a CCO source may
  import from `components/natwest-pulse` only the chrome (C, MONO, cols, tint, Tile, Table, ProvenanceTag, usePeriod,
  Shell) plus its own instruments; the banned cards are named in the hit. Must-fail fixtures for every string and every
  banned card, plus clean-chrome and real-source passes, in `test_checks.py`. The crawl (`routes_natwest.json`) covers
  `/cco` × 4 windows and `/role-based/natwest_bank`, allows `/role-based/natwest_bank` and `/signal-brief` links, and
  fails on undefined, NaN, null or "0 of 0". `qa_cco_parity.mjs` is now a chrome diff against `/mds-office`: chrome,
  tile/table/heading styles, fonts and colours must match; sizes, radii and paddings new to the instruments are reported
  as instrument novelty. Sources the brief names but the repo lacks: `docs/natwest/malted_comparison.md`, SW-D19 (category
  order; `periods_v3.py` says SW-D18 supersedes it, so `PRODUCT_ORDER` is used) and a channel-cost benchmark. SW-D18's
  comparison and n-rule content is in `docs/swedbank/SW-D18_REPORT.md`.
- **NW-D116 · DecisionBoard replaces §4.1 (CCO brief NW-D113, 3 Dec).** The brief numbers this NW-D113; that number
  maps to NW-D115 under the +2 shift and NW-D115 is the lint scope, so it is logged as NW-D116. DecisionRunway and the
  separate decision rows are removed (`cco/DecisionRunway.tsx` deleted); one component `cco/DecisionBoard.tsx` takes
  their place, with no calendar strip. A one-sentence summary ("3 decisions · £8.4m at risk if all three wait until Fri
  20 Nov · 2 due within 2 working days."), then one row per decision sorted by £ at risk, three columns 22 / 48 / 30 with
  hairlines: when (due chip, red at ≤ 2 working days, orange ≤ 5, grey otherwise; Owner; Flagged), what and why (title
  on one line, size line, "If this waits until Friday" bar relative to the largest row in the window with £ and £/day,
  an "If nothing is done: …" sentence), decide (evidence chip, the question in the quote style clamped to two lines,
  Accept / Assign to someone else / Not now, See the pattern ›). A choice turns the chip green ("Decided · Accept",
  "Decided · Assign", "Decided · Not now") and appends a row to 4.8. Calendar: the brief's "Fri 14 Nov" is a Saturday in
  2026; the freeze day, 13 Nov, is itself a Friday, so "until Friday" is the coming Friday, Fri 20 Nov (7 days). £ by
  Friday = £/day × 7, never more than the pattern's £ impact (ASSUMPTION, derived from the pattern's £ impact): p02
  £8.3m, p01 £161k, p03 £12,700. Two decisions are due within 2 working days (p01 today, p02 Tue 17 Nov), not one as the
  brief's sentence says. "If nothing is done" comes from the pattern's own facts: p02 the batch date, its three brands
  (one letter, three brands, in the bundle) and the next Monday complaints report after the batch (Mon 23 Nov); p01 the
  11% vs 3% contact rates and the weekly complaints report on Mon 16 Nov; p03 the review date and the second-payment
  rates (30% vs 24%). The "Due after Fri 20 Nov" line lists routed patterns past the third row with a due date after
  Friday; in every window there are none, so the line is not shown. Window behaviour unchanged.
- **NW-D117 · GapTable replaces the GapDumbbell in §4.4 (CCO brief NW-D114, 3 Dec).** Logged as NW-D117 for the same
  reason as NW-D116. `cco/GapDumbbell.tsx` is deleted; `cco/GapTable.tsx` sits in the left 62% column on the card
  surface, in the Table style (same header and row styles, with column widths 30 / 14 / 14 / 18 / 24). Seven rows: Measure
  (bold name, grey unit line), All customers, Vulnerable (purple), Gap chip, paired bars (grey all, purple vulnerable,
  scaled per row to its larger value, no axis, hover with both figures and n). The chip is always a word and a number:
  "Worse by 7.3 pts" (red), "Better by 5.5" (green), "Same" (grey). Fixed direction in `cco.GAP_ROWS`: higher is worse for
  no reply within 48h, open over 10 days, complaint rate, referred to the Financial Ombudsman, repeat contact and could
  not get through; higher is better for resolved first time. Order: worse rows by the size of the gap in their own unit,
  then Same, then better rows (largest improvement last); units differ, so the order across units is by number, not by
  a common scale. Unit lines follow what the pipeline measures, not the brief's examples: complaint rate is per 1,000
  contacts (not customers) and the Ombudsman rate per 1,000 complaints received; open over 10 days is % of open issues;
  the rest are % of contacts. The note under the table is the brief's line ("n = contacts in the window from each
  group"); the hover names the right base per row (contacts, open issues or complaints). The right sub-panel's first
  block reads "Widest gap · Resolved first time · vulnerable 69.3% vs all 76.6% · worse by 7.3 pts" (Last 7 days; the
  top row of the table, whatever its unit). The labels lose "per 1,000" (it moved to the unit line).
- **NW-D118 · NatWest Business Banking demo: route, role card, pipeline (brief 02, Ranjith M, 7 Dec 2026).** New route
  `/signal-brief-bb` (Business Banking brief, `/pattern/a`, `/pattern/b`, `/register`) and a fourth role card "Business
  Banking" (`natwest_business_banking`) on `/role-based/natwest_bank`. Code in `components/natwest-bb`, `lib/natwest-bb`;
  pipeline `scripts/natwest_bb/build_bb.py` reads the crawl file
  `data/raw/natwest/business_banking/combined-data/natwest_v2_lisn_items_2026-11-07_2026-12-07.jsonl` and writes
  `data/out/natwest_bb/bundle.json`; `scripts/natwest_bb/check_bb.py` runs the brief §7 checks (with `--selftest`). The
  V4 stylesheet and the YaaraLabs mark are imported from `components/natwest-v4`; no V4, v1, CCO, HDFC, IndusInd or
  Swedbank file is changed. **The crawl is thin:** 102 items, 94 tagged as business customers. Story tallies: A 3, B 1,
  C 0, D 2 (the crawl's own tally says "not shown as a public pattern" for all four). On 11 Dec the user chose to build
  to the brief's rules with this crawl; every drop below follows from that.
- **NW-D119 · Counting rules for Business Banking.** Base: items tagged `business_customer = yes` (94; equals the crawl
  tally's `items_counted`). Story counts follow the crawl tally: negative and neutral items only (X carries no tone), so
  A is 3 (a fourth, positive item, "approved in about 4 to 5 days", is shown as a side line). The pipeline asserts the
  base, the door counts and the A–D tallies against `tally.json`. Weeks run back from the last crawl day (1–7 Dec, 24–30
  Nov, 17–23 Nov, 10–16 Nov, and a part week 7–9 Nov); the rising rule is 1–7 Dec against the average of 10–30 Nov. The
  window is labelled "7 Nov to 7 Dec" (31 days counted inclusively; the brief says 30).
- **NW-D120 · Header, period and theme.** Header "LiSN: Customer Signal Brief" · "by YaaraLabs" · "NatWest Business
  Banking · Mon 7 Dec 2026, 07:45 GMT"; the banner is the brief's wording with the crawl dates. The default period is
  the full window, because the last 7 days hold 20 items. V4 is light only; this build adds a Light/Dark switch (light by
  default) so both themes can be checked, with dark values for V4's fixed light colours (banner, tags, captions).
- **NW-D121 · Five-doors grid states (brief 1.5 names the states, not the rule).** Fewer than five public items: Quiet.
  Otherwise, among items with a tone: Under strain when half or more are negative and negatives this week are above the
  previous three-week average; Building when three in ten or more are negative; Good when half or more are positive; else
  Quiet. P marks a cell with any public item; I marks the two cells with §6 internal values (Open an account × Mettle,
  Stay compliant × NatWest business account). Full window: Building in Get paid × Mettle, Pay and move money × NatWest
  and × Mettle; Good in Get paid × Tyl, Stay compliant × FreeAgent, Get help × Mettle and × FreeAgent. All four expected
  live cells (A, B, C, D) stay Quiet, which the brief accepts. The A, B and D cells still open their pattern (dashed
  outline); other cells open a small panel with the count, negatives and top theme.
- **NW-D122 · Pattern A (Screen 2) on 3 items.** Card and page keep the brief's title. 2.2 "What changed" is removed:
  the crawl holds no published statement of the application review time, and figures are not looked up on the web.
  2.3 and 2.5 are sentences, not charts (3 items; the brief's thin rule starts at 10). 2.5: 1 of the 3 names another
  provider (HSBC) and says they have gone elsewhere. The first quote is a refusal the crawl tags as an application wait;
  quotes stay verbatim (one ends in "!", the customer's own words). Operations view and Walk me through are hidden. 2.6
  and 2.8 as the brief; Accept adds a row to 1.7 for the session.
- **NW-D123 · Pattern B (Screen 3) on 1 review.** (3.3 restored by NW-D129.) The crawl has no ombudsman decisions, so 3.3 "Published decisions" is
  removed and the scenario step "open one decision link" cannot be shown; "Built from" names only what returned items.
  The journey lights step 1 (review email the customer says never arrived) and step 3 (restricted) from the one
  Trustpilot review (1 Dec 2026); the other four steps are grey. 3.5 reads the §6 values as rising towards the deadline:
  4 weeks before 1.1x, 3 weeks 1.3x, 2 weeks 1.9x, deadline week 2.4x; "about half" spans the row.
- **NW-D124 · Pattern C removed (brief Screen 4 decision rule).** 0 items about held Tyl payouts; all 7 Tyl items are
  praise. No Screen 4, no side panel, no row on Screen 1. To be reported to Ranjith M.
- **NW-D125 · Card D on Screen 1.** Shown as the one "Building" item, with owner and status. "What was said around 7
  November" counts tax how-to and bank-feed items: 2, so it reads "Too few public items in this window to show." The
  deadline strip (7 Feb 2027 highlighted, "inside a January to March test") and the three watch bullets stay.
- **NW-D126 · Patterns register (Screen 5).** Four rows: A, B, D and one good-news row. The feature-request row is
  dropped (the top request has 1 item). Good news: "FreeAgent customers say it is easy to use" (14 items), owner
  Business Banking product lead; its recommendation and what-to-watch line are written for this build, because the brief
  requires both on every pattern and gives none for this row.
- **NW-D127 · Ask LiSN hidden on every Business Banking screen.** The brief's decision rule: the crawl cannot answer the
  pre-loaded Making Tax Digital question with a count, three themes and two quotes (about 2 items). This overrides the
  carry-over rule "Ask LisN pinned at the top" for this demo only.
- **NW-D128 · Quotes and removed brands.** Five Tyl praise reviews name Ulster Bank staff; none is quoted, and the check
  fails any removed brand on screen. Customer refs and names do not appear; quotes are two sentences or fewer, each with
  source and date.
- **NW-D129 · Fixed documents added (11 Dec 2026).** Ranjith BK delivered brief 01 s.4 into Demos / V5 - Business
  Banking / Data / fixed-documents. The posts and reviews file is unchanged (102 items, 94 business): Smart Money People
  had 0 in the window, AccountingWeb and UK Business Forums blocked the crawler, so A 3, B 1, C 0, D 2 stand and
  NW-D124, NW-D125 and NW-D127 stay. Added: 2.2 "What changed" on Pattern A, Mettle's onboarding page verbatim ("5 days
  on average", high-volume notice; captured 7 and 11 Dec, unchanged) with its help centre's "around 72 hours"; 3.3
  "Published decisions" on Pattern B, 8 of the 24 decisions delivered (3 upheld, 5 not upheld): those since Dec 2024
  whose summary names a review, newest first; step 6 of the journey now cites them; card B's headline is that count;
  card D's dates are checked against the gov.uk capture. Summaries are cut at the first ";" (redress is in the outcome
  column). Ipsos survey, service incidents and Tyl terms have no panel in brief 02 and are not shown.
- **NW-D130 · Ask LiSN back, synthetic where the data is thin (user request, 14 Dec 2026).** Overrides NW-D127 and
  the brief's Ask decision rule. The bar is under the header on every Business Banking screen, keyword-matched, no
  model call. The Making Tax Digital question is not offered (the crawl cannot answer it; typed, it gets "no prepared
  answer"). Five real answers are computed in `build_bb.py` from the crawl and the fixed documents: Mettle applicants,
  Financial Ombudsman Service decisions, top praise, the door with the highest negative share, Tyl payouts. Three
  questions the data cannot answer get synthetic answers that open with "Synthetic example" and carry a dotted amber
  SYNTHETIC EXAMPLE tag; they use only the brief §6 ratios and ranges, no counts, no quotes. Smaller fixes: journey step
  6 names DRN-6655466 plus the count; step 2 cites DRN-6512451; step 4 shows the §6 deadline-week ratio (internal
  illustrative); step 5 is a synthetic example; each step carries its own tag. "What changed" shows "from 2 Mettle
  pages"; the decisions caption explains why decision dates fall before the posts window. Pattern A "Since when" now
  shows the weekly bars with real counts. Card D keeps the real "too few" line with its count and adds a synthetic
  example of the panel's shape (shares only). Pattern C and the feature-request row stay out under the brief's rules.
  `check_bb.py` fails any tax question in Ask and any synthetic answer not marked as such.
- **NW-D131 · Pattern C and the feature-request row as synthetic examples (user request, 14 Dec 2026).** Overrides
  NW-D124 and the feature-row part of NW-D126. The real counts stay on screen: 0 items about held Tyl payouts (all 7
  Tyl items positive) and 1 item for the top request ("auto VAT pot", NatWest business account). Screen 1 "Building"
  gets row C (SYNTHETIC EXAMPLE, real count shown, Open). New Screen 4 `/signal-brief-bb/pattern/c`: a synthetic banner
  with the real counts; "What Tyl promises" (public, verbatim from the Tyl help pages, captured 7 Dec 2026); "Since
  when", "What they say" and "Where the complaint lands" as synthetic examples (striped amber, statements marked "not a
  real post", no source or date); recommendation from brief 4.4, owner Tyl operations lead, with a what-to-watch line
  written for this build. Register: six rows (A, B, C, D, feature, good news); the two synthetic rows show their real
  count and a synthetic weekly line; Layer filter gains "Synthetic". `check_bb.py` fails if either real count reaches
  its brief threshold (C 10, feature 5) while the synthetic version is still shown.
- **NW-D132 · Card A reworded, Pattern C out of the run (user request, 14 Dec 2026).** Overrides the Pattern C part of
  NW-D131. Card A now reads "Mettle applicants are waiting longer than Mettle's own pages say." (the old "saying where
  they will go instead" rested on 1 item). Pattern C (Tyl payouts held, 0 real items) goes: Screen 4, its rail link, the
  Building row and the register row; brief 02's rule (below 10, remove C) applies again. The real Tyl answer stays in Ask
  LiSN. `check_bb.py` fails if C is on screen below ten real items. Steelman and run order for the viewer, by role only:
  `docs/natwest/BB_STEELMAN_AND_RUN.md`.
- **NW-D133 · QA and UI/UX pass for the MD Business Banking call (14 Dec 2026).** Card A: "Mettle's own pages give
  applicants two different waits." with "5 days vs 72 hours" as the figure (none of the 3 items shows a wait longer than
  the pages, so the claim is the pages' disagreement). Pattern A leads with both pages side by side, both linked, captured
  7 Dec only; the "rising" sentence (1 vs 0.7) is replaced by "too few to call a trend". Pattern B: the fixed legal line
  under the title, 21 decisions in the 24-month window (3 upheld) stated above the 8 shown, column "Published", journey
  step 5 now public (each decision began as a complaint). Card B shows "3 upheld, 5 not upheld". Brief: source counts,
  pattern-cell tooltips match the drill-downs, accepted examples leave the log, "Building" heading is "Coming up".
  Register: Synthetic filter no longer shows B, empty filters say so, rows stack on phones, raw weekly counts under ten
  items, feature row "Since" is the real date. Ask LiSN: synthetic answers sort last and need a closer match, a door name
  outweighs generic words. Decisions can be changed after a click. Kept by user decision: Card D's synthetic example and
  the synthetic feature row (NW-D130/131); no tax question in Ask (NW-D130).
- **NW-D135 · Doc 04 from Ranjith M (14 Dec 2026): Pattern M, "Outgrowing Mettle: move up, or move out?".** Replaces
  change 3: the Mettle waits row and Pattern A are gone (pattern/a returns 404); the waits are one line in M2. Brief card
  beside the profile review card (public count only); grid Get paid x Mettle and Pay and move money x Mettle open it;
  register row M; first "Where should LiSN look first?" tile. SYNTHETIC EXAMPLE tag only on M, its card and its row;
  doc 04 section 6 values word for word. M2 tiles checked live 14 Dec: "one account per person" is contradicted (up to
  five per person) and "NatWest products not available" has no verbatim sentence, so both are out; the payments tile
  quotes "We don't currently offer outbound international payments" (inbound international is accepted). 1 public
  item mentions a Mettle limit in the window. Banner reworded for SYNTHETIC EXAMPLE panels.
- **NW-D134 · Change list 03 from Ranjith M (14 Dec 2026), P1 to P3.** Overrides NW-D130 and NW-D131 (Ask LiSN back,
  synthetic Card D, synthetic feature row) and parts of NW-D133. Brief: heading "What 30 days of public voice shows",
  chip "Worth a look"; the business profile review card leads with "Contacts rise to 2.4x usual in deadline week
  (illustrative)", the decisions line second; Mettle is one row under it ("A small one your team can fix this week…",
  5 days vs 72 hours, owner, Open). Card D keeps the strip and "What LiSN would watch" only. Grid: new state "Pattern"
  for Open an account x Mettle and Stay compliant x NatWest; every other cell opens its count, negatives, top theme and
  up to two quotes. Ask LiSN hidden (cannot answer brief 02's pre-loaded question). Register: four rows, no Synthetic
  filter, counts under ten read "3 items, 11 Nov to 6 Dec". Pattern B order: journey, deadline weeks, recommendation,
  "Who sees what" (new, internal, existing ratios only), decisions (with "The bank was found to have acted fairly in 5
  of these 8. In all 8 the business lost full use of its account."), quote. New last panel on the brief "Where should
  LiSN look first?". New screen `/signal-brief-bb/more` "More views we can build", rail only, banner, shares and
  ratios only. No new crawl in Drive, so dates stay at 7 Dec (change 11). Mettle pages opened again 14 Dec: still 5 days
  and around 72 hours, so the Mettle row stays (change 12). Figure checks: (A) door tags are right: "application wait"
  is 4 Mettle items (3 in the pattern plus the positive reply) and 2 NatWest business account items, one an X post about
  a two-month wait to switch to NatWest; (B) "4/5 days" is a different post, a reply in the same Reddit thread, positive,
  so the pattern stays at 3 and the line says so; (C) closed by change 4; (D) the 23rd "easy to use" item is the
  NatWest business account (14 FreeAgent, 8 Mettle, 1 NatWest). Rules FB-031 to FB-036.
- **IV-70 · IndusInd pulse V3: the HDFC V4 changes applied (user request, 2 Dec).** Source: the "LisN HDFC Bank demo
  review" session.
  - Karthik's 7 Oct review: Ask LisN pinned in the header with a white input; one "Public · live" tag per block.
  - The B11 V4 spec (Vidya's 13 Oct review, 12 Nov build):
    - Cards view: priority slice, interaction hierarchy with denominators, open too long by segment, today's 15 to
      close, top 15 complaints and social oversight. The "how to read" strip and the long category note are removed.
    - MD view: open too long for the bank and each business.
    - Action layer: assign, notify preview, CSV export and status trail.
    - Role switcher (MD's office, Head of CX, Business head (Cards), Service-delivery head), with service-delivery and
      glossary pages.
    - Presenter mode; fonts bundled for offline use; the sidebar opens over the page.
    - P1: service metrics, team CSV upload, Ombudsman watch per business.
  - Built as a new version, so every version stays (as HDFC did): V2 at `/role-based/indusind_bank/pulse-v2` is
    unchanged; V3 at `pulse-v3` is a copy of V2 with the HDFC diff (3023db0..main) three-way merged in. The IndusInd
    wording and data are kept. The LisN card on the role page carries version tabs V3 · V2, as the HDFC card does.
  - Data: no existing figure changes. `periods_v3.py` adds a `v4` block computed from the same IndusInd records
    (`scripts/indusind_v2/v4_blocks.py`). The rest of `periods.json` is identical to the committed file. Reconcile,
    with the V4 checks: 0 failures.
  - IndusInd wording:
    - The cohort is "Pioneer (Ultra HNI)".
    - The Internal Ombudsman is removed from the Assign owner list (IND-B2 §4.5: informed, never an owner).
    - Back to roles stays at the foot of the sidebar instead of Ask LisN.
    - No HDFC, PayZapp or reviewer names on screen.
- **IV-71 · IndusInd pulse V3: Oct–Nov public data added (user request, 2 Dec).** V3 now reads its own data
  (`data/out/indusind_v3`, `data/seed/indusind_v3`), built by `scripts/indusind_v3/run_all.sh`. That pipeline is a copy
  of `scripts/indusind_v2`. V2 and its data are unchanged (1 Jul to 28 Sep).
  - Public data:
    - Two raw pulls are read: Jul–Sep and Oct–Nov, both outside the repo under `../indusind_inputs/social_raw/`.
    - The Oct–Nov pull uses the same record schema as Jul–Sep.
    - Where an id is in both pulls, the first copy is kept (45 ids).
    - The window is now 1 Jul to 30 Nov, and the brief is Tuesday 1 Dec, 07:45.
    - Halves for trends: 1 Jul to 14 Sep, then 15 Sep to 30 Nov.
  - Internal (synthetic) layer:
    - Same daily rate over the longer window: targets × 153/91, 54,000 sample rows.
    - Personas and escalation emails move nine weeks on (29 Sep → 1 Dec, same weekday).
  - Checks: `check_reconcile_v3` 0 failures; volume validation 0 to fix; `check_pii` and `lint_terms` 0 hits.
- **IV-72 · IndusInd pulse V4: the 2 Dec readability pass (user request, 2 Dec).** V4 is a copy of V3 with the reviewer's
  and the `lisn-ux-readability` agent's fixes (FB-021 to FB-026). V3 is left as committed.
  - Folders: `components/indusind-v4`, `lib/indusind-v4`, `app/role-based/indusind_bank/pulse-v4`, `scripts/indusind_v4`.
  - Data:
    - V4 reads all of V3's data.
    - It has one file of its own: `data/out/indusind_v4/periods.json`, the same figures with the new wording, built by
      `scripts/indusind_v4/run_all.sh`.
  - The LisN card on the role page shows the tabs V4 · V3 · V2 and opens V4.
- **IV-73 · IndusInd pulse V4: UX review of every screen (user request, 2–3 Dec).** The `lisn-ux-readability` agent
  reviewed all V4 screens at 1920, 1707 and 1280 (1920 at 150% zoom).
  - Applied: its fix lists (figure-first shares, plain words, bigger rings and text) and the morning-brief card rebuild.
  - Dropped, with the user's approval:
    - always-full rings;
    - tiles and tables that repeat a figure on the same screen;
    - small clutter;
    - Ask LisN trims: the empty Issue column, and 5 suggestions instead of 17.
  - Action lists show "Case N"; the real ID stays in the CSV and the tooltip.
  - Fixed a glossary bug: `DEFS` now lives in `lib/indusind-v4/defs.ts`.
  - V3 unchanged.
- **IV-74 · IND-B8 step 1: the public pull of 1 Nov – 4 Dec 2026 (Ranjith BK, delivered 6 Dec).**
  - **Window and freeze:** 1 Nov 2026 00:00 IST to 4 Dec 2026 23:59:59 IST (34 days). The freeze is Ranjith BK's recorded
    cut-off. Accepted by Sir. Every finding states this window, never "30 days".
  - **Sources in:** Play Store, App Store, X, Reddit (`reddit_filtered.jsonl` only), YouTube (official Data API v3) and a
    Google Maps branch sample.
  - **X and Reddit through Apify (Ranjith BK, 5 Dec 2026).** This overrides IND-B8a §1 ("permitted routes only").
    - X: `scrape.badger/twitter-tweets-scraper` (31 queries × 5 weekly windows; 140 of 155 searches saved results, 15
      empty) plus a `xquik/x-tweet-scraper` top-up (2 runs, 4 tweets found only there). The 2 partial xquik runs left
      on Apify are not added; the freeze stands.
    - Reddit: `automation-lab/reddit-scraper` and `maximedupre/reddit-historical-archive-scraper`.
  - **Google Maps branch reviews (Ranjith BK, 5 Dec 2026; Sir, 6 Dec).** This overrides IND-B8a §1.
    - The sample: 49 reviews from 26 of 49 sampled metro branches in 7 cities.
    - Only the 24 reviews with text are tagged and used in findings. The 25 rating-only reviews count only in the star
      mix and the branch-cell counts.
    - Every branch cell shows its small n. Chennai (1) and Kolkata (3) never get a city-level state.
    - All 49 carry a bank reply drawn from 5 stock templates, with no reply time. Report "replied: 49 of 49, stock
      wording" only: no time-to-reply, and a stock reply never counts as the promise kept.
    - Staff and customer names are redacted.
    - **Delete all Maps text on this machine (raw and redacted) by 4 Jan 2027**, the same date as Ranjith BK's copy.
      After that, only counts and our own paraphrases remain. Deleted on: _pending_.
      - The raw file: `data/raw/indusind/google_maps_2026-11-01_to_2026-12-04/gmaps.jsonl`.
      - Its second copy in Ranjith BK's re-delivery of 7 Dec:
        `data/raw/indusind/v2data/google_maps_2026-11-01_to_2026-12-04/gmaps.jsonl`.
      - The delivery zip, kept in Downloads: `Indusind-V2-data-nov1st-dec4th-2026-20261207T061243Z-1-001.zip`. It holds
        the same Maps file.
      - Derived files that carry redacted Maps text:
        - `data/raw/indusind/public_ingested.jsonl` and `public_tagged.jsonl`: drop the `gmaps:` rows, or rebuild
          both without them.
        - Any `qa/samples/*.md` rows from Maps.
  - **This run uses only the six `*_2026-11-01_to_2026-12-04/` subfolders** in `data/raw/indusind/`. No V1–V3 file is
    read; `b8_ingest.py` names each file by path.
  - **Out on their terms (checked by Ranjith BK, 5 Dec 2026):**
    - consumercomplaints.in: its terms allow personal use only.
    - MouthShut: its terms sit behind a bot check and could not be confirmed; robots.txt says ai-train=no.
  - **Bank replies:**
    - X `is_bank_reply` (2,709) and `is_bank_post` (10) are kept apart from customer voice, and used only for F2 (bank
      replied, time to reply).
    - Play's reply and its time sit on the review itself.
  - **Language:**
    - App Store, Reddit and YouTube give none, so it is detected at ingest: Unicode script range, then a Hinglish word
      list (2 or more hits = hi-Latn), else en. The method is recorded per item.
    - Play, X and Maps give their own.
  - **App Store** is shown as totals and shares only, never as a monthly trend. Only 3 apps had reviews in the window:
    INDIE 83, INDIE For Business 7, IndusDIRECT Corporate 3.
  - **Exclusions from findings:** bank replies and posts, items not about the bank, homonyms, duplicate text, insurer-only
    items, investor chatter and trust and governance items. All of them stay in the data.
  - Insurer-only means GROUP_RE with no bank product named, so IndusInd-sold insurance stays in.
  - Code: `scripts/indusind_v4/b8_ingest.py`. Check: `qa/indusind_public_pull_check.md`.
- **IV-75 · IND-B8 step 1, tagging (B8 §2).** `scripts/indusind_v4/b8_tag.py` puts every item through `classify.py`'s
  `classify()` unchanged, then adds the B8 tags.
  - **Mapped from classify's flags:** missed timeline and the bank's reply → F2; closure intent and switching → F3;
    feature request → F4; escalation intent → F7.
  - **Repeat contact → F1, narrowed.** classify's `repeat_contact` also fires on "every time I log in" and
    "no response". F1 needs being passed between parts of the bank, or saying they had to raise or explain it again.
  - **About the bank:**
    - On X, Reddit and YouTube, F1–F8 need the item itself to name IndusInd or one of its products (`normalise.BANK_RE`).
    - A Reddit comment in an IndusInd thread that names only other banks is not about the bank.
  - **F7** needs escalation or complaint language as well as the body named. Tagging @RBI in a list of handles is not
    escalation.
  - **Join (F5)** needs onboarding words. Re-registering on the app as an existing customer is Use, not Join.
  - **Noise excluded at ingest, with the reason recorded:**
    - deal and coupon posts;
    - market commentary that V2's STOCK_RE misses;
    - Reddit bot messages;
    - posts with fewer than 4 words once handles and links are removed;
    - IndusInd's general-insurance arm: motor, health and crop claims (a separate insurer).
  - **Labelled batches:**
    - Items the rules could not place were labelled in 12 sub-batches of up to 100, by in-session agents. The labels
      were business, journey step, off-topic and an own-words summary.
    - Every batch passed `llm_gate.good_prefix`: 1,015 labels, none rejected. The gate is run against all ingested
      items by id.
    - 932 labels applied. The rest are off topic, or name the bank only in general.
    - Method recorded per item: `rules` or `rules+batch`.
  - **Result:** 3,898 public items for findings.
    - 128 name IndusInd in general but no business; 10 name no journey step. Those items sit outside the map.
- **IV-76 · IND-B8 step 1, samples and customer voice.**
  - **Customer voice:** X, Reddit and YouTube items must be someone's own voice about the bank. Also excluded at ingest,
    with the reason recorded:
    - creator, card-news and bank-news posts: listicles that open with an emoji, "IndusInd is adding / has introduced",
      milestone and update threads, "confirmed working" lists, sponsors, event announcements. Kept when the post tells
      the writer's own case ("my card / account / loan / complaint");
    - homonyms: indie apps and games, BFIL as a stock ticker, crypto posts. "indie" or "BFIL" alone with no banking
      word is not the bank;
    - posts not in English or an Indian language;
    - lists of stock returns.
  - **Samples:** `scripts/indusind_v4/b8_samples.py`.
    - 11 samples of 50, seed 20261207. A tag with fewer than 50 items is sampled in full.
    - English gloss written by hand for the non-English rows; Play marks Hinglish as English, so every row's text is
      checked.
    - The samples go to `qa/samples/` (local only while the repo is public).
    - A separate agent in a fresh context fills the pre-score column; it never sees the rules.
- **IV-77 · IND-B8 step 1, checks before the report (7 Dec).**
  - **No post text in git.**
    - `b8_gloss.json`, `b8_examples.json`, `b8_tuning_fragments.json`, the tagged files and the labelled batches all sit
      in `data/raw/indusind/` (gitignored). `git ls-files` shows none of them, nor `out/`, `qa/samples/` or the briefs.
    - The committed scripts carry no URLs or customer handles; the only "@" is `@RBI`, the regulator.
    - A few phrases copied from specific posts were in the ingest rules ("important updates", "confirmed working",
      "complete roster", two product and company names). They were replaced with general rules.
  - **Tuning leakage.** `b8_tuning_seen.py` matches every fragment read while tuning back to its item: 181 items, 0
    fragments unmatched. The hand-check samples leave them out:
    - left out: F1 10, F2 18, F3 16, F5 11, F6 15, F7 12, F8 23; business 102, journey 111, direction 111;
    - F4 is sampled in full (17 items, 10 of them read while tuning, marked "tuning").
  - **Backspace guard.** Every B8 script fails the run if any script holds a `\x08` character; tested with a planted
    file. The tagged files and the pull check were rebuilt from clean scripts, and the check's totals (8,264 rows,
    4,009 used) match the rebuild.
  - **Labels joined by id.** All 1,015 batch labels joined their post by item id, with none unmatched; 932 changed a
    business or journey step.
  - **Authors.** Every finding shows its count of different authors, and flags one author above 15% of its posts.
- **IV-78 · IND-B8 step 1, the seven fixes and the reply check (7 Dec).**
  - **Method.** The fixes were made from the pre-scorer's general reasons, without reading sample rows.
    - Rows read by hand for another reason (glossed, or used as examples) are added to the tuning list: 220 rows in all.
    - Fresh samples use seed 20261208, and leave out those rows.
  - **The fixes:**
    - F1: going back to the bank (a contact verb with "many times", "already raised", "again"), not retrying the app.
    - F2: a promise word with a missed timeline, or no reply after contacting the bank, or person against bot; how long
      an outage lasted is not enough.
    - F3: the writer's own closure or switch, not advice to others; the reason is taken from the post's words (charges,
      unwanted calls, recovery, foreclosure, app, card value, service, frozen account), never a catch-all.
    - F4: the need is named from the words after the pattern, and a bug or glitch is not a missing feature.
    - F7: the writer's own escalation, not advice or a campaign call. The consumer helpline or the insurance regulator
      alone is not F7.
    - F8: IndusInd named within 120 characters of the signal, and card posts are product family Cards. A card
      "portfolio" is no longer Wealth.
    - Direction: a bare "ok", "fine" or "average" is neutral; failure words (frozen, blocked, stuck, not received,
      harassment) make a breaks without a rating.
  - **Staff names in reviews.** A name next to sir, mam or ji, or after a staff word, in any case, is replaced with
    [staff member].
  - **Result:** F1 13 and F4 9, both under the minimum, so "too few"; F2 21, F3 27, F5 43, F6 1,717, F7 15, F8 38.
  - **Replies:**
    - Of the bank's 2,709 X replies, 234 (9%) answer a customer post in the pull, 589 continue the bank's own threads,
      and about 1,886 answer posts the search did not collect. So no X reply rate is stated.
    - Every Play reply opens with one of 13 stock openings (the top three cover 2,413), median 5 minutes after the
      review: an acknowledgement, not a resolution.
    - Lead 2 (One standard by channel) is therefore not supported from public data.
  - **Cross-business (lead 1):** the rule needs two different parts of the bank named in one post. The count is low
    because few posts name any team, not because of the rule, which was not widened.
- **IV-79 · X parent tweets missing from the pull (7 Dec).**
  - The bank's 2,709 X replies point at 2,656 distinct tweets; 1,841 of those are not in `x.jsonl`.
  - 1,837 of the missing tweets fall inside 1 Nov – 4 Dec, dated from the time X encodes in the tweet id; 4 are earlier.
  - Their ids alone are in `data/raw/indusind/x_missing_parent_ids.txt` (gitignored).
  - Tweets fetched from that list cannot be used for the bank's reply rate: every one of them already has a reply.
- **IV-80 · IND-B8 step 1, the second fixes and the X backfill (7 Dec).**
  - **Method.** The fixes were made from the pre-scorer's reasons, without reading more rows.
  - **The fixes:**
    - Third-party disputes: when an airline or merchant is the counterpart and IndusInd appears only as the card used,
      the post is not about the bank's service, unless the bank itself acts (its team, a chargeback, a refusal). This
      is why one flight-refund post sat in F1, F2 and F8: the chasing, the missing reply and the travel plan were all
      about the airline.
    - F2 "handled by": a person only when one was reached ("spoke to an agent", "the executive said"); bot or IVR
      when that is all the customer got; "nobody" when they say there was no reply.
    - F5: IndusInd must be named within 100 characters of the joining words. Existing customers, complaints about an
      unasked credit check, and posts mainly about other banks are not new customers. "Never declined" is not stalled.
    - F7: a first-person escalation verb aimed at the body in one clause, the body named in the text; advice to
      others, a relayed account (a friend or relative) or a campaign call is not F7.
    - F8: an upgrade or limit ask is a stated need; a plan only when the post is not a complaint; a comparison only
      with IndusInd inside it. A card-portfolio post counts only when the title or the question names an IndusInd
      product.
    - Business: a debit card or an ATM is Deposits and branch, not Cards.
  - **Result:** F1 11, F2 19, F3 27, F4 9, F5 28, F7 8, F8 14. F1, F4, F7 and F8 are under the minimum.
  - **X backfill.** BK fetches the 1,837 missing parents by id; read from `data/raw/indusind/x_backfill*/`.
    - The freeze stands: every one was posted before 4 Dec.
    - The fetch date comes from its manifest; likes and replies on those rows are as of that date.
    - Parents that are the bank's own posts are dropped.
    - Rows are marked `fetched_by_id` and are never counted in a reply rate.
  - **Samples.** `b8_samples.py` never overwrites a sample file that has hand marks, and `--only` redraws just the named
    samples, so business, F6 and journey stay as they are while they are marked.
- **IV-81 · Ranjith BK's re-delivery of 7 Dec (`data/raw/indusind/v2data/`), checked before use.**
  - **Five sources unchanged.** Play, App Store, Reddit (filtered), YouTube and Maps are byte-identical to the files in
    use. The Maps copy is added to the deletion list in IV-74.
  - **X grows from 3,991 to 5,656 rows.** The original 3,991 rows are present and unchanged.
    - 1,665 rows are added: the parents of the bank's replies, fetched by tweet id.
      `scrape.badger/twitter-tweets-scraper` in "Get a Few Tweets" mode, 48 runs, on 7 Dec (per the README;
      `calls.json` has no run dates).
    - 172 of the 1,837 ids came back empty after 3 tries (deleted, private or suspended).
    - Returned and empty together are exactly the 1,837 looked up, with none extra.
    - All 1,665 fall inside 1 Nov – 4 Dec, by the date in the id and by `created_at` (they agree within a minute).
    - None duplicates an existing row; the fields are the same as `x.jsonl`.
  - **Not swapped in.**
    - The original `x.jsonl` stays as delivered on 6 Dec.
    - The 1,665 new rows are extracted into `data/raw/indusind/x_backfill_20261207/x_backfill.jsonl`, with a manifest
      ("fetched: 2026-12-07").
    - The ingest marks them `fetched_by_id`, never counts them in a reply rate (IV-79), and notes that likes and
      replies are as of 7 Dec.
    - 91 of them are the bank's own replies, earlier tweets in its threads, and are dropped.

- **IV-82 · IND-B8 step 1, last fix round before the hand marks (7 Dec).**
    - Fixed from the pre-scorer's reasons only, no new rows read: F5 existing customers (replacement, second or add-on
      card, long-time customer) are not new; F2 "handled by" and "no reply" must match the text; F3 a swap to another
      IndusInd card is not leaving; F4 a need must name a specific feature (vague words like refund or pending rejected);
      F8 a complaint is not a need.
    - Sample marks split into "tag correct (Y/N)" and "fields correct (Y/N)". A finding stands on the tag: at least 15
      correct items and 85% or more. A finding's fields are shown only if their own accuracy is 85% or more; otherwise
      the draft says "not reliable from public text".
    - Map 1 keeps the row-median baseline (B8 §5B.3), no fixed threshold. A cell exactly on its baseline (Cards · Use)
      is marked "on the line".
    - Staff-name redaction now also covers a name after "support", "care", "representative", "advisor".
    - Redrawn with seed 20261210: every finding under 50 in full, tuning rows marked; direction 50. Pre-scored one row
      at a time by independent reviewers. business, F6 and journey files are left as they are for the human marks.

- **IV-83 · IND-B8 step 1, direction fix and the Breaking rule (7 Dec).**
    - Direction, two patterns fixed (5,098 items):
        - Short praise with no complaint (8 words or fewer: "good", "great 👍", "nice app") → holds when there is no
          rating or 3+ stars: 44 posts move from neutral to holds (42 on 3 stars, 2 with no rating).
        - Correction: short praise against a 1 or 2-star rating is a mixed signal → neutral, not holds: 34 posts
          (they were breaks before this round).
        - Stated failures (can't log in, frozen, blocked, not received, no reply) → breaks with no rating or a middle
          rating: 19 posts move to breaks (18 from neutral, 1 from holds).
    - Totals: breaks 2,051 → 2,036, holds 1,750 → 1,793, neutral 1,297 → 1,269. F6 1,721 → 1,764. F1–F5, F7, F8
      unchanged.
    - The 50 direction rows drawn with seed 20261210 were pre-scored by an independent reviewer (39 of 50), not marked
      by the human checker. Their reasons drove this fix, so they are left out of the new draw (seed 20261211); a copy
      is kept as `qa/samples/direction_seed20261210.md`. The new direction sample did not change with the correction,
      so it was not redrawn. One of its rows (a Hinglish YouTube comment) was glossed after the draw.
    - Map 1: a cell is Breaking only from F1, F3 or F7 items, and only for those findings that stand on the human marks
      (at least 15 correct, 85% or more). Otherwise it shows Under strain. breaking_min_flagged is 1. Baselines are
      rounded to one decimal. Before the marks: 7 holding, 6 under strain, 0 breaking, 27 no signal.

- **IV-84 · IND-B8 step 1 closed: redaction, hand marks, precision (7 Dec).**
    - Redaction (B8 only, in `b8_ingest.redact`; the shared `normalise.py` is unchanged): staff names in any case after
      "especially (the)", "named"/"name is", a staff word, or before "banker"; after "with" only a capitalised name. A word counts as a
      name only if it is rare in the pull (fewer than 5 uses in any case) and not CamelCase. Card digits ("ending (with) 1234",
      "last 4 …", "xx1234", "card no 1234") become [card digits]. The new rules write [named person], so no tag moved: the rebuild
      changed 93 texts and 0 tags.
    - Hand marks imported from the workbook (lowercase accepted; a blank fields mark is "–" only on direction, business, journey).
      F1 17/18 and F2 33/35 stand; F3 30/37 and F5 24/36 do not; F6 50/50 stands, the only finding whose fields are shown.
      Precision in `qa/public_findings_precision.md` (counts only, not committed).
    - Map 1: 7 holding, 2 under strain, 4 breaking, 27 no signal. Breaking comes from F1 alone: 2 to 6 F1 posts per cell.

## D34 · HDFC V4: the IndusInd 2 Dec readability pass, ported (user request, 8 Dec)

- The IndusInd V4 pass (IV-72, IV-73; FB-021 to FB-027) was a copy of IndusInd V3, which forks the HDFC pulse code.
  Its V3 → V4 changes were taken as patches (names normalised: indusind-v3/v4 → hdfc-v3, routes → /hdfc-pulse/v2) and
  applied to `components/hdfc-v3`, `lib/hdfc-v3` (askAnswers, selectors, a new `defs.ts`) and the HDFC builder
  (`periods_v3.py`, `v4_blocks.py`). Applied in place on HDFC V4, as asked; the 13 Oct copy and V1 are unchanged.
- Hand-merged where HDFC's own wording differs: the app-pulse caption (HDFC Bank app and PayZapp), the Digital module's
  "Where" and "How high" lines, the priority-view cohort names (Ultra sensitive, RBI & Government, Ultra-HNI, Several
  products), the definitions (Ultra-HNI, not IndusInd's "Pioneer").
- Data side: the quote cleaner (whole sentences, no thread numbers, ticket numbers or emoji), the thin-slice rule for
  business negative shares, plain wording ("below the alert level", "48 hours (default)", "lifetime-free" for LTF).
  `customer_post` is HDFC's own (names HDFC or PayZapp near the start, first person, no news, promotion or advice).
  HDFC keeps writing `data/out/app_jul_sep/periods.json` (IndusInd's own V4 output folder is not used).
- Same figures: every reconcile check passes unchanged.

## D35 · HDFC pulse V5: the 1 Nov – 7 Dec 2026 pull (user request, 8–9 Dec)

- **Data:** the final pull on Drive ("HDFC v3 data (2026-11-01 to 2026-12-07)"): Play Store 4,454 · App Store 238 ·
  Reddit 6,049 (1,658 posts, 4,391 comments) · X 2,670 · forums 30 = 13,441 records, 37 days. Checked before loading
  (counts per day, duplicates, empty fields, relevance, personal data). The raw pull holds names and handles, so it stays
  outside the repo (`../hdfc_inputs/hdfc_nov_dec`, `HDFC_V5_RAW`); only redacted outputs are committed.
- **Known limits, from the data team:** X is collected more deeply from 1 Dec (scraper plan limits), so X is shown as
  shares only, never month-on-month volumes; forums are thin because TechnoFino (92% of Jul–Sep forum posts) now blocks
  scraping; Reddit comments are capped at 5 per post, and bot and moderator replies are filtered (off-topic); dates are
  UTC in the raw files and IST on screen.
- **Build:** V5 is a copy of V4 (`scripts/hdfc_v5`, `components/hdfc-v5`, `lib/hdfc-v5`, `app/hdfc-pulse/v5`), the
  newest tab on the LisN card; V4 (Jul–Sep), 13 Oct and V1 are unchanged. Labels are the keyword rules for now (model
  labelling can follow, as Jul–Sep had).
- **Internal (synthetic) layer re-dated:** every fixed date moved +70 days (29 Sep 07:45 → 8 Dec 07:45, the same
  weekday); the 13-week bank-scale targets scaled by 37/91 (contacts, complaints, escalations, contacting customers,
  list contact shares); 13,000 sample rows (the same density). Ombudsman figures read low in the volume check because
  few complaints can pass day 30 in a 37-day window; expected.
- **Brands:** the pull covers HDFC Bank (with PayZapp, SmartWealth, SmartHub Vyapar, Home Loans, Corp Mobile Banking,
  Loan Assist), HDFC Life and HDFC Securities (InvestRight). Per Ranjith, a brand shown without pull data is marked
  "Illustrative"; none of HDFC ERGO, Mutual Fund/AMC, Credila, HDB Financial or Sky appears on any V5 screen today.
- **Trending posts** show the whole redacted post (no cut summary), without links or leading handles, in a list that
  scrolls at the height of the Good response panel.

## D36 · HDFC V5: the 9 Dec fix brief (Ranjith), sections A–D

- **One time.** Every "as of" is 07:30 (`common.PERIOD_END`); the seed and the checks cut at the same time.
- **Ombudsman baseline (A2).** The register carries complaints received before 1 Nov: four earlier layers (38, 76,
  114 and 152 days back), each a copy of the window book, split into four lighter copies spread over 0–2 days (the
  window sample has complaints that stand for 600+). Open copies stay open at a constant 0.965 daily survival
  (`HDFC_V5_Q` in `seed_complaints_v3.py`); review queues run 25–75 days. Changes now sit mostly within
  5–30% of the totals, some down; none equals its total (checked).
- **Raw shares on tiles (A3).** Count ÷ base; source-weighting stays on trend lines only.
- **Store replies (A5, C3).** Headline is the real Play Store figure with the redirect-only vs substantive split;
  every other source is marked simulated.
- **Cards mix (B11).** Regenerated as a card service desk (disputes, fees, statements, blocks and fraud, rewards);
  upgrades under 10%. Complaints closed without resolution is 12% of Cards contacts so the register has a steady Cards
  book (B9).
- **Own themes (A6).** `periods_v3.OWN_THEMES` lists each business's themes; top issue and quote come only from them.
- **Quotes (A8).** Negative, on theme, 20–160 characters, ends a sentence, carries a complaint word, no praise word,
  no greeting; a non-card business never quotes a post about a card.
- **Trends (B5).** No count trend includes X.
- **Today's 15 (B7).** Ultra-sensitive, then Ultra-HNI, then the most times past the limit.
- **No reply after 48 hours (B10).** Adds the register's complaints still unanswered after 48 hours, so it is never
  below on-the-brink.
- **New (C2–C7).** Pinned top post (cut before an accusation) with owner and Assign; theme by business and channel on
  the signal page; one illustrative customer joined across four channels on the Save list; Home Loans app replies on
  "What needs you"; closure rows read "RBI: 7 working days".
- **Checks (D).** `scripts/hdfc_v5/check_fix_brief.py` runs the twelve checks plus B10; run it with
  `check_reconcile_v3.py` before every demo.
