# LisN · HDFC Customer Pulse: walkthrough script (bank-scale numbers)

Written by `scripts/hdfc_v3/walkthrough.py` from the Full-window figures, on every pipeline run. Edit the script, not
this file.

For an internal walkthrough with a manager. About 12 minutes.
**Do** = what to click. **Say** = what to say (in your own words).

Before you start:
- Open `http://localhost:3000/role-based/hdfc`, click **"MD's office & Head of CX · LisN"**, and full-screen the browser.
- Pick a theme with the **Light / Dark** button in the header. The choice sticks for the whole demo.
- In the top-right corner, click **Full window**. The screen opens on Last 7 days; every figure in this script is for **Full window, 1 Jul to 29 Sep 08:30** (public data ends 28 Sep), in the brief of **Tuesday 29 September 2026, 07:45**. Changes compare the second half of the window with the first half.

The left menu has four screens: **MD's office / Head of CX**, **Cards: business view**, **Action queue: escalation emails** and **My view: pinned answers**. The **Ask LisN** bar sits at the bottom of every screen.

**On the numbers.** Internal figures are at HDFC Bank's scale, calibrated to public anchors (`public_anchors_volumes.md`; checked in `qa/volume_validation.md`). They are still illustrative until discovery, and every internal tile says so.

---

## 0. Open (1 min)

**Do:** Land on the MD's office / Head of CX view. Don't scroll yet.

**Say:**
> "One view for the MD's office and the Head of CX, opening with the pulse. One period filter for everything. A Cards business view. And Ask LisN on every screen: the screens show the few things that matter, and everything else is one question away. The volumes are sized to the bank: about 9.8 lakh contacts and 0.4 lakh complaints a quarter, from HDFC's own published complaint numbers."

---

## 1. The header and the period (30 sec)

**Do:** Point at the top-right: **Morning brief · Last 7 days · Last 30 days · Full window**, then **Light / Dark**.

**Say:**
> "The period filter drives every section on every screen and stays with you as you move. I'll stay on the full window, from 1 July."

---

## 2. Customer pulse: internal channels (2 min)

**Do:** Point at the four list cards under **Internal channels**.

**Say:**
> "The bank's most important customers come first, on the bank's own channels only. Four lists, all the bank's own. Each card shows the list's contacts with the change on the previous period, gauges for what is open and what was not replied to in 48 hours, and the trend of that 48-hour figure.
> Ultra sensitive: 1,800 customers, 913 contacts; 117 open, 2 with no reply in 48 hours. RBI & Government: 3,200 customers, 1,410 contacts; 57 open, 2 with no reply in 48 hours. Ultra HNI: 2,00,000 customers, 45,677 contacts; 1,764 open, 289 with no reply in 48 hours. Multiple relationships, the listed customers holding four or more products: 85,000 customers, 21,343 contacts; 1,263 open, 229 with no reply in 48 hours."

**Do:** Hover the trend on one card. Point at **RMs alerted**.

**Say:**
> "Hover any trend for the figure behind each week. And RMs alerted: of the listed customers with an alert due, how many RMs have been told. Ultra sensitive 5 of 45. RBI & Government 9 of 51. Ultra HNI 343 of 1,605. Multiple relationships 228 of 1,054. That gap is the point."

---

## 3. Customer pulse: external channels (2 min)

**Do:** Scroll to the tinted **External channels** block below the dashed line. Hover the small (i).

**Say:**
> "Below the line, and never added to the cards above, is public voice: what LisN adds beyond the bank's own systems. These are the posts and reviews we collected, a sample, not a census. 12,088 public mentions, 26% positive and 37% negative. 292 are high impact; 103 of those got a response and 76 are negative."

**Do:** Click **Peak: 4 Dec · 20 posts** on the High-impact card. Show the list, then click **Show the whole period**.

**Say:**
> "The busiest day for high-impact posts was 4 Dec, with 20. One click opens that day's posts: anonymised, no names, no links."

**Do:** Point at **Bank response** and **High-priority mentions**.

**Say:**
> "The bank responded to 48% of public mentions. That is informational, not a target. Play Store, 97%, is collected data; App Store 39%, X 50%, Reddit 8% and forums 3% are illustrative until we collect those replies.
> High-priority mentions are posts where a customer on the bank's lists tagged the bank: 360, of which 224 were answered, 62%, and 136 were not. That chart is the unanswered ones, week by week."

---

## 4. CX pulse: all customer contact (1.5 min)

**Do:** Point at the **Internal channels** heading (the contact total) and its dials; open **Show by channel** for the channel table.

**Say:**
> "All customer contact: 9,76,261 on the bank's own channels since 1 July, and 12,088 collected in public.
> Inside the bank: 9,06,799 resolved, 43,288 open, 26,174 waiting on the customer, and 27,790 open too long, meaning with the bank for more than 48 hours. 12% of contacts are negative. Calls are the largest channel at 5.5 lakh; then chat 1.3 lakh, email 1.3 lakh, branch 0.9 lakh and WhatsApp 0.7 lakh; the social inbox is 9,769. The channels add up to the dials."

**Do:** Point at **External channels**: All public signals (positive against negative) and store reviews replied.

**Say:**
> "Outside: 3,208 positive against 4,497 negative, source-weighted. 292 posts with reach."

---

## 5. Ombudsman watch (1.5 min)

**Do:** Scroll to **Ombudsman watch**. Point at the four dials, then the bars by business.

**Say:**
> "This is the RBI rule, and only the RBI rule: 30 days to reply to a complaint, and after that the customer can go to the Ombudsman. Of 44,805 complaints in the window, 16,983 are still pending a reply.
> On the brink, 10 days or fewer left: 2,851. Already eligible, past day 30 with no reply: 1,166. Those two together are 24% of what is pending. Unhappy with the reply, so eligible at any point: 646. That is 4,663 at risk in all.
> About 11% of complaints are partly or fully rejected, 4,838 in the window; each goes to the Internal Ombudsman first, and 2,813 are waiting for that review now.
> By business, Cards and Accounts and deposits carry the most. LisN shows eligibility and risk; it never predicts that a customer will file."

---

## 6. Today's morning brief (1.5 min)

**Do:** Scroll to **Today's morning brief**. Read across the three columns.

**Say:**
> "The brief, in three columns of three.
> What needs you: the Ombudsman watch leads, with 716 complaints at 3 days or fewer and 1,166 already eligible. Then Cards, Card eligibility, upgrade and lifetime-free requests: 153 posts with escalation language; 9,127 internal cases open over 48 hours. Then Accounts and deposits: 348 posts with escalation language; 6,865 internal cases open over 48 hours.
> Signals that are building: Account and card closure requests on Accounts and deposits; then Complaints closed without resolution and Bank charges and hidden fees.
> What's improving or stable: Home loans: Negative share down from 69% to 44% vs previous period. PayZapp and UPI: Negative share down from 48% to 37% vs previous period. Personal loans: Negative share down from 60% to 49% vs previous period."

**Do:** Point at the **business cards** and the **Deep dive** button.

**Say:**
> "One card per business. Cards: 3,14,294 contacts; 15,496 open and 7,941 waiting on the customer; 15% of its internal contacts are negative. Accounts and deposits: 2,66,673. Digital: 1,52,201. PayZapp and UPI: 92,097. Cards has a Deep dive; the others say 'Coming soon'."

---

## 7. Cards: business view (2 min)

**Do:** Click **Deep dive** on the Cards card. Point at the **"Cards · Business view"** label in the header, then **Issue pulse: Cards**.

**Say:**
> "The head of Cards' view; the label stays in the header while you scroll. Same period, same numbers as the Cards card: 3,10,358 internal contacts; 2,86,921 resolved, 15,496 open, 7,941 waiting on the customer, 1,761 not responded to in 48 hours. 46,598 negative and 6,490 escalated. In public: 3,936 posts and reviews, 846 positive against 1,271 negative."

**Do:** Scroll past the Cards **Ombudsman watch** and **Save list** to **Issues by category**. Click **Upgrades, variants and eligibility**.

**Say:**
> "The same Ombudsman watch, scoped to Cards: 1,304 on the brink, 0 already eligible. And a save list: the ten complaints to call today, each with why and who owns it. Those ten are sample rows; the counts are bank scale.
> Then issues by category, internal and external side by side. Upgrades, variants and eligibility leads: 1,00,299 contacts, 4,031 open, 2,956 waiting on the customer, 667 not responded to in 48 hours, 1,161 escalated; and 1,301 public items. The categories add up to the pulse."

**Do:** Scroll to the **three question cards**. Click **Are we keeping our timelines?**, then go back.

**Say:**
> "Three questions, each with its answer on the card and a full page behind it. Are my customers happy: net sentiment -40, down 3 points. What is the market saying: netbanking is rising fastest; 93 posts with reach. Are we keeping our timelines: 369 public posts describe a missed timeline, 141 ask where something is, and 1,68,490 contacts, 54%, carry a delivery timeline."

---

## 8. Ask LisN (1.5 min)

**Do:** Click the **Ask LisN about your business** bar. Click a suggested question, then **Pin to my view**.

**Say:**
> "Ask LisN suggests about ten questions for the view you are on and answers from the same figures as the page: a short answer and a small table. The answers are precomputed for the demo, and say so."

**Do:** On the Cards view, click **How are Home loans customers doing this week?** Then open **My view**.

**Say:**
> "Role-based access: the head of Cards asks about another business and is told they're not authorised. And pinned answers become panels on My view, for the session."

---

## 9. Action queue (30 sec)

**Do:** Click **Action queue: escalation emails** in the left menu. Point at the **Sample rows** label.

**Say:**
> "The 'act' part: twenty sample escalation emails, sorted into buckets, each with a draft a person approves. This page, like the customer and drill-down pages, shows sample rows, and says so."

---

## 10. Where the data comes from (1 min)

**Say:**
> "Every tile says which kind of data it shows.
> **Public · live** is real: 12,088 posts and reviews about HDFC Bank that we collected, 1 July to 28 September.
> **Internal · illustrative** is simulated until discovery, but sized to the bank from public figures: HDFC's own complaint disclosure gives about 1.1 lakh complaints a quarter; we assume 15 to 30 contacts per complaint, which gives 24 lakh; about 12% of contacts are negative; about 10% of complaints are rejected, as at peer banks; the Ultra HNI list is 2 lakh, as Vidya told us. We keep about 13,000 sample rows and weight them; nothing is stored at millions of rows. Every assumption is logged, and a validation table checks each figure against its anchor on every build.
> No names, handles or links to original posts appear on screen, and totals reconcile across screens and periods."

---

## 11. Close (30 sec)

**Say:**
> "To sum up: the pulse first, internal and external kept apart; one period filter; the Ombudsman watch; a Cards view; and Ask LisN for everything else, all at the bank's scale.
> Decisions for us:
> 1. Are the scale assumptions right: 24 lakh contacts, the channel mix, 12% negative, the 10% reject rate, the list sizes? HDFC's own RBI-format complaint disclosure should replace our anchor before the Anjani meeting.
> 2. Are the simulated response rates believable enough to show?
> 3. Is the Cards layout the template for the other businesses?
> The branch is pushed; it is not merged."

---

## Likely questions (keep handy)

| Question | Answer |
|---|---|
| Is the inside data real? | No. It's simulated and labelled on every tile. The scale is taken from public figures; it becomes real in discovery. |
| Where does 1.1 lakh complaints come from? | HDFC's FY25 disclosure: 4.42 lakh complaints a year, about 1,210 a day, times 13 weeks. |
| Where does 24 lakh contacts come from? | An assumption: 15 to 30 service contacts per complaint. No Indian bank publishes contact volumes. |
| Why is pending about 17,000? | It follows the published stock (16,133 pending at year-end), not a share of one quarter's intake. |
| How many complaints are rejected? | About 11%, in line with peer bank disclosures (6-10%). Every one goes to the Internal Ombudsman before the reply. |
| How many reach the RBI Ombudsman? | About 2,400 a quarter in the data (our planning range from peer banks). Each of them was first unhappy with the reply or past day 30 without one. |
| Why is "RMs alerted" smaller than the list? | It counts listed customers with an alert due in the period, never more than the open contacts beside it. |
| Why is the social inbox bigger than the public count? | The inbox is every message to the bank's handles, including direct messages. The public figure is what we collected: a sample. |
| What are "Sample rows"? | Drill-down and customer pages list the rows kept for drill-down; their counts are of those rows, not bank totals. |
| Are the response rates real? | Play Store is collected (97%). App Store, X, Reddit and forums are simulated and marked Illustrative. |
| What is "waiting on customer"? | The bank has sent a resolution or proposed one. Not counted as open or as not responded to. |
| Is Ask LisN a live model? | Not in the demo. Suggested questions are answered from the page's own figures and tagged as precomputed. |
| What are full-window changes compared with? | The second half of the window against the first half. |
| Can I click through to the original post? | No, by design. Posts are labelled by platform and date, and names are removed. |
