# Illustrative internal tables in v3: what each is based on

Every table here carries the chip "Internal · illustrative". None is NatWest data. Values live in
`scripts/natwest_v3/internal_layer.py`; the pipeline turns them into the bundle, and `check_v3.py` check 10 makes sure
none equals a value on the published list.

**Scale rule (07 §1):** about 20 million customers; about 25 million calls and 12.9 million Cora conversations a year.
For 14 days that is about 960,000 calls and 500,000 Cora conversations.

| Table | Where | Basis |
|---|---|---|
| Channel table | Retail Banking | Calls 961,400 and Cora chat 498,200 for 14 days follow the scale rule. Secure message, email, branch and social inbox are sized so that the total is about 2.4m, as the brief expects. Open over 48 hours for calls is up 14%, which triggers action A7, as the catalogue's example does. The full window is 104/14 of the 14-day figures, times a seasonal factor of 0.93–1.02 per channel |
| "Who is getting in touch?" tiles | Retail Banking | List sizes: support need recorded 412,600 (about 2% of customers); recent complainants 96,300; Premier 823,900; four or more products 2,948,000. Contacts are 3–12% of each list in 14 days. "In a moving pattern" uses the brief's group sizes (9,800; 610; 540; 95) |
| Complaints clock | Retail Banking | 1,178 complaints within 10 days of the deadline across six product lines. Payment services is a separate row on the 15-business-day clock. These are stocks as at 13 Nov |
| Card contacts | Cards | 118,640 in 14 days, about 5% of Retail Banking contacts. Repeat contact 17% against 13% usual, so action A7 is recommended |
| Issues by category | Cards | The catalogue's 11 categories. Disputes are the largest, as is usual for cards. Only "App and online card servicing" is moving (since 9 Nov), which ties it to the app-update story. The public column is real: the crawl's themes mapped to the categories (`CARD_CATEGORY_THEMES`) |
| Complaints clock: cards | Cards | Five categories. Disputes and unauthorised transactions run on the 15-business-day clock. 14 complaints are past the deadline |
| Review list | Cards | Five masked references (CC-••••-nnnn). Each reason is a deadline, a repeat contact or a missed second payment |
| Journey stages | Cards | The catalogue's six stages. Disputes and fraud has the highest repeat share (24% against 18% usual) |
| Customer lists | Cards | Shares of card contacts against shares of card customers. The support-need list is over-represented (9% against 5%), which is why it links to p03 |
| Repeat contact by category | Cards | Repeats within 30 days for the five largest categories |
| Closed or switched away | Cards | 0.41% of card accounts in 14 days against 0.40% usual: level, so no action |

**Confirmed by Ranjith, 27 Nov 2026.** These figures are illustrative and plausible at the scale rule, not drawn from any
NatWest source. If a number later has to match the deck, change it in `internal_layer.py` and re-run `npm run check:v3`.
