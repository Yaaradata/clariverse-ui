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
> "One view for the MD's office and the Head of CX, opening with the pulse. One period filter for everything. A Cards business view. And Ask LisN on every screen: the screens show the few things that matter, and everything else is one question away. The volumes are sized to the bank: about 24.0 lakh contacts and 1.1 lakh complaints a quarter, from HDFC's own published complaint numbers."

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
> Ultra sensitive: 1,800 customers, 2,325 contacts; 48 open, 12 with no reply in 48 hours. RBI & Government: 3,200 customers, 3,592 contacts; 99 open, 20 with no reply in 48 hours. Ultra HNI: 2,00,000 customers, 1,13,290 contacts; 1,875 open, 388 with no reply in 48 hours. Multiple relationships, the listed customers holding four or more products: 85,000 customers, 50,398 contacts; 894 open, 133 with no reply in 48 hours."

**Do:** Hover the trend on one card. Point at **RMs alerted**.

**Say:**
> "Hover any trend for the figure behind each week. And RMs alerted: of the listed customers with an alert due, how many RMs have been told. Ultra sensitive 8 of 48. RBI & Government 15 of 81. Ultra HNI 327 of 1,797. Multiple relationships 182 of 894. That gap is the point."

---

## 3. Customer pulse: external channels (2 min)

**Do:** Scroll to the tinted **External channels** block below the dashed line. Hover the small (i).

**Say:**
> "Below the line, and never added to the cards above, is public voice: what LisN adds beyond the bank's own systems. These are the posts and reviews we collected, a sample, not a census. 17,193 public mentions, 37% positive and 44% negative. 272 are high impact; 138 of those got a response and 157 are negative."

**Do:** Click **Peak: 18 Aug · 25 posts** on the High-impact card. Show the list, then click **Show the whole period**.

**Say:**
> "The busiest day for high-impact posts was 18 Aug, with 25. One click opens that day's posts: anonymised, no names, no links."

**Do:** Point at **Bank response** and **High-priority mentions**.

**Say:**
> "The bank responded to 69% of public mentions. That is informational, not a target. Play Store, 96%, is collected data; App Store 37%, X 62%, Reddit 9% and forums 5% are illustrative until we collect those replies.
> High-priority mentions are posts where a customer on the bank's lists tagged the bank: 1,010, of which 634 were answered, 63%, and 376 were not. That chart is the unanswered ones, week by week."

---

## 4. CX pulse: all customer contact (1.5 min)

**Do:** Point at the **Internal channels** heading (the contact total) and its dials; open **Show by channel** for the channel table.

**Say:**
> "All customer contact: 24,01,310 on the bank's own channels since 1 July, and 17,193 collected in public.
> Inside the bank: 23,22,019 resolved, 47,278 open, 32,013 waiting on the customer, and 30,287 open too long, meaning with the bank for more than 48 hours. 12% of contacts are negative. Calls are the largest channel at 13.4 lakh; then chat 3.2 lakh, email 3.1 lakh, branch 2.2 lakh and WhatsApp 1.8 lakh; the social inbox is 24,046. The channels add up to the dials."

**Do:** Point at **External channels**: All public signals (positive against negative) and store reviews replied.

**Say:**
> "Outside: 6,332 positive against 7,510 negative, source-weighted. 272 posts with reach."

---

## 5. Ombudsman watch (1.5 min)

**Do:** Scroll to **Ombudsman watch**. Point at the four dials, then the bars by business.

**Say:**
> "This is the RBI rule, and only the RBI rule: 30 days to reply to a complaint, and after that the customer can go to the Ombudsman. Of 1,10,209 complaints in the window, 19,882 are still pending a reply.
> On the brink, 10 days or fewer left: 2,974. Already eligible, past day 30 with no reply: 7,124. Those two together are 51% of what is pending. Unhappy with the reply, so eligible at any point: 2,921. That is 13,019 at risk in all.
> About 9% of complaints are partly or fully rejected, 10,370 in the window; each goes to the Internal Ombudsman first, and 2,454 are waiting for that review now.
> By business, Accounts and deposits and Cards carry the most. LisN shows eligibility and risk; it never predicts that a customer will file."

---

## 6. Today's morning brief (1.5 min)

**Do:** Scroll to **Today's morning brief**. Read across the three columns.

**Say:**
> "The brief, in three columns of three.
> What needs you: the Ombudsman watch leads, with 1,060 complaints at 3 days or fewer and 7,124 already eligible. Then Cards, Rewards value, devaluation and caps: 130 posts with escalation language; 11,024 internal cases open over 48 hours. Then Accounts and deposits: 222 posts with escalation language; 6,989 internal cases open over 48 hours.
> Signals that are building: Card variant migration and forced upgrade on Cards; then Product questions and advice-seeking and KYC, re-KYC and profile updates.
> What's improving or stable: Accounts and deposits: Negative share down from 60% to 50% vs previous period. PayZapp and UPI: Negative share down from 53% to 45% vs previous period. Cards: Negative share steady at 68% (66% before)."

**Do:** Point at the **business cards** and the **Deep dive** button.

**Say:**
> "One card per business. Cards: 7,67,015 contacts; 15,629 open and 10,623 waiting on the customer; 15% of its internal contacts are negative. Accounts and deposits: 6,50,176. Digital: 3,74,980. PayZapp and UPI: 2,26,157. Cards has a Deep dive; the others say 'Coming soon'."

---

## 7. Cards: business view (2 min)

**Do:** Click **Deep dive** on the Cards card. Point at the **"Cards · Business view"** label in the header, then **Issue pulse: Cards**.

**Say:**
> "The head of Cards' view; the label stays in the header while you scroll. Same period, same numbers as the Cards card: 7,63,389 internal contacts; 7,37,137 resolved, 15,629 open, 10,623 waiting on the customer, 6,223 not responded to in 48 hours. 1,14,626 negative and 13,852 escalated. In public: 3,626 posts and reviews, 259 positive against 1,312 negative."

**Do:** Scroll past the Cards **Ombudsman watch** and **Save list** to **Issues by category**. Click **Upgrades, variants and eligibility**.

**Say:**
> "The same Ombudsman watch, scoped to Cards: 1,129 on the brink, 1,659 already eligible. And a save list: the ten complaints to call today, each with why and who owns it. Those ten are sample rows; the counts are bank scale.
> Then issues by category, internal and external side by side. Upgrades, variants and eligibility leads: 2,05,365 contacts, 3,272 open, 2,182 waiting on the customer, 1,978 not responded to in 48 hours, 1,734 escalated; and 818 public items. The categories add up to the pulse."

**Do:** Scroll to the **three question cards**. Click **Are we keeping our timelines?**, then go back.

**Say:**
> "Three questions, each with its answer on the card and a full page behind it. Are my customers happy: net sentiment -56, down 5 points. What is the market saying: card dispatch and delivery is rising fastest; 69 posts with reach. Are we keeping our timelines: 124 public posts describe a missed timeline, 611 ask where something is, and 4,04,370 contacts, 53%, carry a delivery timeline."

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
> **Public · live** is real: 17,193 posts and reviews about HDFC Bank that we collected, 1 July to 28 September.
> **Internal · illustrative** is simulated until discovery, but sized to the bank from public figures: HDFC's own complaint disclosure gives about 1.1 lakh complaints a quarter; we assume 15 to 30 contacts per complaint, which gives 24 lakh; about 12% of contacts are negative; about 10% of complaints are rejected, as at peer banks; the Ultra HNI list is 2 lakh, as Vidya told us. We keep about 32,000 sample rows and weight them; nothing is stored at millions of rows. Every assumption is logged, and a validation table checks each figure against its anchor on every build.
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
| Why is pending about 20,000? | It follows the published stock (16,133 pending at year-end), not a share of one quarter's intake. |
| How many complaints are rejected? | About 9%, in line with peer bank disclosures (6-10%). Every one goes to the Internal Ombudsman before the reply. |
| How many reach the RBI Ombudsman? | About 2,400 a quarter in the data (our planning range from peer banks). Each of them was first unhappy with the reply or past day 30 without one. |
| Why is "RMs alerted" smaller than the list? | It counts listed customers with an alert due in the period, never more than the open contacts beside it. |
| Why is the social inbox bigger than the public count? | The inbox is every message to the bank's handles, including direct messages. The public figure is what we collected: a sample. |
| What are "Sample rows"? | Drill-down and customer pages list the rows kept for drill-down; their counts are of those rows, not bank totals. |
| Are the response rates real? | Play Store is collected (96%). App Store, X, Reddit and forums are simulated and marked Illustrative. |
| What is "waiting on customer"? | The bank has sent a resolution or proposed one. Not counted as open or as not responded to. |
| Is Ask LisN a live model? | Not in the demo. Suggested questions are answered from the page's own figures and tagged as precomputed. |
| What are full-window changes compared with? | The second half of the window against the first half. |
| Can I click through to the original post? | No, by design. Posts are labelled by platform and date, and names are removed. |
