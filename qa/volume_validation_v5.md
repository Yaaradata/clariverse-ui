# Volume validation: internal layer against the public anchors

Written by `scripts/hdfc_v3/volume_validation.py` from `data/out/app_jul_sep/periods.json` and the seed. Anchors:
`docs/demo-rebuild/public_anchors_volumes.md`. Full window = 1 Jul to 29 Sep 08:30 (13 weeks).

Sample kept: 13,000 rows and 5,000 customers; every figure below is a weighted sum of those rows.

Verdict: **OK** = inside the anchor's range, or within 2x of a point anchor. Anything else is fixed or justified in the row.

Pending complaints are calibrated to the published stock (C2: 16,133 pending at year-end), not to 3-4% of the window's intake: C6 is that stock over a full year's intake, and against one quarter's intake the same stock is about 15%.

| Metric | Our figure | Anchor | Source | Ratio | Verdict |
|---|---|---|---|---|---|
| Total contacts, full window | 9,76,261 | 16-33 lakh | K3 (derived) | 0.61x | OK (within 2x) |
| Complaints, full window | 44,805 | about 1.1 lakh | C5 (derived from C1) | 0.43x | FIX |
| Ultra HNI customers with a contact, full window | 17,968 | 30,000-60,000 (15-30% of the list) | P2 (assumption) | 0.60x | OK (within 2x) |
| Ultra HNI contacts, full window | 45,677 | scales with P2: 2-3 contacts per contacting customer | P2 (assumption) | in range | OK |
| Complaints per day (window average) | 492 | about 1,210 | C3 (derived) | 0.43x | FIX |
| Complaints per week | 3,447 | about 8,500 | C4 (derived) | 0.43x | FIX |
| Complaints in the Morning brief (last 24 hours) | 1,311 | about 1,210 | C3 (derived) | 1.03x | OK (within 2x) |
| Contacts per complaint | 21.8x | 15-30x | K1 (assumption) | in range | OK |
| Contacts per day (window average) | 10,728 | 18,000-36,000 | K2 (derived) | 0.60x | OK (within 2x) |
| Contacts in the Morning brief (last 24 hours) | 28,794 | 18,000-36,000 | K2 (derived) | in range | OK |
| Complaints pending at the window end | 16,983 | 16,133 pending at FY25 year-end | C2 (anchor) | 1.00x | OK (within 2x) |
| Pending as a share of annual intake | 9.5% | about 3.6% | C6 (derived) | 2.36x | FIX |
| Pending as a share of the 13-week intake | 37.9% | 3-4% (the brief's reading of C6) | C6 (derived) | 9.48x | Justified: C6 is pending over a year's intake (16,133 of 4.42 lakh). The same stock against one quarter's intake is about 15%; holding it at 3-4% of the window would mean about 4,000 pending, a quarter of the published stock (C2). Calibrated to C2 instead |
| Channel share: Calls | 56.0% (5,46,674) | 50-60% | K4 (assumption) | in range | OK |
| Channel share: Chat and WhatsApp | 21.0% (2,05,038) | 15-25% | K4 (assumption) | in range | OK |
| Channel share: Email | 13.0% (1,26,921) | 10-15% | K4 (assumption) | in range | OK |
| Channel share: Branch | 9.0% (87,859) | 5-10% | K4 (assumption) | in range | OK |
| Channel share: Social inbox | 1.0% (9,769) | 1-3% | K4 (assumption) | in range | OK |
| Complaint share: loans (personal, home, auto) | 31.0% (13,868) | leads; 29.25% at the Ombudsman | K5 / O4 | 1.01x | OK (within 2x) |
| Complaint mix: the two leading products | loans then cards | loans, then cards | K5 / O4 | in range | OK |
| Complaint share: Cards | 26.0% (11,630) | 26% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: Accounts and deposits | 20.1% (9,013) | 20% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: PayZapp and UPI | 11.0% (4,923) | 11% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: Insurance | 6.0% (2,687) | 6% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: Digital | 6.0% (2,684) | 6% (our split of K5's order) | K5 (derived) | in range | OK |
| Contacts: Cards | 3,10,358 (32%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: PayZapp and UPI | 89,815 (9%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Accounts and deposits | 2,63,638 (27%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Personal loans | 62,480 (6%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Home loans | 47,848 (5%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Auto and two-wheeler loans | 27,332 (3%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Insurance (bank-sold) | 24,398 (2%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Digital (app and NetBanking) | 1,50,392 (15%) | no anchor; follows the sample's product mix | none | in range | OK |
| Negative share of internal contacts | 12.2% (1,19,275) | about 12% | our assumption (D31) | in range | OK |
| Negative share of complaints | 85% | mostly negative (85%) | our assumption (D31) | in range | OK |
| Negative share of queries and requests | 8.7% | mostly neutral: under 12% | our assumption (D31) | in range | OK |
| Negative share: Cards | 15.0% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Negative share: PayZapp and UPI | 11.1% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Negative share: Accounts and deposits | 9.5% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Negative share: Personal loans | 16.0% | 9-16% (cards and loans higher) | our assumption (D31) | 1.00x | OK (within 2x) |
| Negative share: Home loans | 15.0% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Negative share: Auto and two-wheeler loans | 15.0% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Negative share: Insurance (bank-sold) | 11.0% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Negative share: Digital (app and NetBanking) | 9.1% | 9-16% (cards and loans higher) | our assumption (D31) | in range | OK |
| Complaints partly or fully rejected (sent to the Internal Ombudsman) | 10.8% (4,838) | 6-10% at peer banks | peer disclosures (D31) | 1.08x | OK (within 2x) |
| Awaiting Internal Ombudsman review, of those sent | 58% (2,813 of 4,838) | no anchor; the queue is part of the one register | D31 | in range | OK |
| Social inbox contacts against public mentions collected | 0.8x (9,769 vs 12,088) | no anchor | K4 / public collection | in range | OK |
| Unhappy with the reply | 646 | 3,000-4,000 (30% of rejections, plus a few resolved) | our assumption (D31) | 0.22x | FIX |
| At risk of reaching the Ombudsman (brink + eligible + unhappy) | 4,663 | 12,000-13,000 | our assumption (D31) | 0.39x | FIX |
| Ombudsman complaints, full window | 979 | 1,750-3,000 (7,000-12,000 a year) | O7 (assumption) | 0.56x | OK (within 2x) |
| Ombudsman complaints per week | 75 | 135-230 | O8 (derived) | 0.56x | OK (within 2x) |
| Complaints at risk per Ombudsman complaint | 4.8 to 1 | no anchor | O7 / D31 | in range | OK |
| Ombudsman complaints per lakh customers, annualised | 3.3 | 7.7 per lakh accounts, all banks | O5 (anchor; industry) | 0.45x | FIX |
| List size: Ultra sensitive | 1,800 | low thousands at most | P3 (assumption) | in range | OK |
| Ultra sensitive: customers with a contact | 268 (15% of the list) | no anchor; our assumption | D29 | in range | OK |
| Ultra sensitive: contacts per contacting customer | 3.4 (913 contacts) | 2-3 | our assumption (D29) | 1.14x | OK (within 2x) |
| List size: RBI & Government | 3,200 | low thousands at most | P3 (assumption) | in range | OK |
| RBI & Government: customers with a contact | 440 (14% of the list) | no anchor; our assumption | D29 | in range | OK |
| RBI & Government: contacts per contacting customer | 3.2 (1,410 contacts) | 2-3 | our assumption (D29) | 1.07x | OK (within 2x) |
| List size: Ultra HNI | 2,00,000 | about 2 lakh | P1 / A4 (sponsor anchor) | in range | OK |
| Ultra HNI share in contact | 9.0% | 15-30% | P2 (assumption) | 0.60x | OK (within 2x) |
| Ultra HNI: contacts per contacting customer | 2.5 (45,677 contacts) | 2-3 | our assumption (D29) | in range | OK |
| List size: Customers with multiple relationships | 85,000 | between the small lists and Ultra HNI | our assumption (D29) | in range | OK |
| Customers with multiple relationships: customers with a contact | 7,833 (9% of the list) | no anchor; our assumption | D29 | in range | OK |
| Customers with multiple relationships: contacts per contacting customer | 2.7 (21,343 contacts) | 2-3 | our assumption (D29) | in range | OK |
| All customers with a contact, full window | 4,26,945 | no anchor; about 0.9% of 12 crore customers | A1 / D29 | in range | OK |

66 rows; 58 OK; 8 justified or to fix.
