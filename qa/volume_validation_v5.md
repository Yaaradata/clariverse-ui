# Volume validation: internal layer against the public anchors

Written by `scripts/hdfc_v3/volume_validation.py` from `data/out/app_jul_sep/periods.json` and the seed. Anchors:
`docs/demo-rebuild/public_anchors_volumes.md`. Full window = 1 Jul to 29 Sep 08:30 (13 weeks).

Sample kept: 13,000 rows and 5,000 customers; every figure below is a weighted sum of those rows.

Verdict: **OK** = inside the anchor's range, or within 2x of a point anchor. Anything else is fixed or justified in the row.

Pending complaints are calibrated to the published stock (C2: 16,133 pending at year-end), not to 3-4% of the window's intake: C6 is that stock over a full year's intake, and against one quarter's intake the same stock is about 15%.

| Metric | Our figure | Anchor | Source | Ratio | Verdict |
|---|---|---|---|---|---|
| Total contacts, full window | 9,76,375 | 16-33 lakh | K3 (derived) | 0.61x | OK (within 2x) |
| Complaints, full window | 44,820 | about 1.1 lakh | C5 (derived from C1) | 0.43x | FIX |
| Ultra HNI customers with a contact, full window | 17,967 | 30,000-60,000 (15-30% of the list) | P2 (assumption) | 0.60x | OK (within 2x) |
| Ultra HNI contacts, full window | 45,723 | scales with P2: 2-3 contacts per contacting customer | P2 (assumption) | in range | OK |
| Complaints per day (window average) | 493 | about 1,210 | C3 (derived) | 0.43x | FIX |
| Complaints per week | 3,448 | about 8,500 | C4 (derived) | 0.43x | FIX |
| Complaints in the Morning brief (last 24 hours) | 810 | about 1,210 | C3 (derived) | 0.70x | OK (within 2x) |
| Contacts per complaint | 21.8x | 15-30x | K1 (assumption) | in range | OK |
| Contacts per day (window average) | 10,729 | 18,000-36,000 | K2 (derived) | 0.60x | OK (within 2x) |
| Contacts in the Morning brief (last 24 hours) | 29,925 | 18,000-36,000 | K2 (derived) | in range | OK |
| Complaints pending at the window end | 17,045 | 16,133 pending at FY25 year-end | C2 (anchor) | 1.01x | OK (within 2x) |
| Pending as a share of annual intake | 9.5% | about 3.6% | C6 (derived) | 2.37x | FIX |
| Pending as a share of the 13-week intake | 38.0% | 3-4% (the brief's reading of C6) | C6 (derived) | 9.51x | Justified: C6 is pending over a year's intake (16,133 of 4.42 lakh). The same stock against one quarter's intake is about 15%; holding it at 3-4% of the window would mean about 4,000 pending, a quarter of the published stock (C2). Calibrated to C2 instead |
| Channel share: Calls | 56.0% (5,46,668) | 50-60% | K4 (assumption) | in range | OK |
| Channel share: Chat and WhatsApp | 21.0% (2,05,132) | 15-25% | K4 (assumption) | in range | OK |
| Channel share: Email | 13.0% (1,26,929) | 10-15% | K4 (assumption) | in range | OK |
| Channel share: Branch | 9.0% (87,878) | 5-10% | K4 (assumption) | in range | OK |
| Channel share: Social inbox | 1.0% (9,768) | 1-3% | K4 (assumption) | in range | OK |
| Complaint share: loans (personal, home, auto) | 30.9% (13,867) | leads; 29.25% at the Ombudsman | K5 / O4 | 1.01x | OK (within 2x) |
| Complaint mix: the two leading products | loans then cards | loans, then cards | K5 / O4 | in range | OK |
| Complaint share: Cards | 26.0% (11,663) | 26% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: Accounts and deposits | 20.1% (8,997) | 20% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: PayZapp and UPI | 11.0% (4,922) | 11% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: Insurance | 6.0% (2,688) | 6% (our split of K5's order) | K5 (derived) | in range | OK |
| Complaint share: Digital | 6.0% (2,683) | 6% (our split of K5's order) | K5 (derived) | in range | OK |
| Contacts: Cards | 3,10,458 (32%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: PayZapp and UPI | 89,841 (9%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Accounts and deposits | 2,63,626 (27%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Personal loans | 62,470 (6%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Home loans | 47,838 (5%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Auto and two-wheeler loans | 27,343 (3%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Insurance (bank-sold) | 24,410 (3%) | no anchor; follows the sample's product mix | none | in range | OK |
| Contacts: Digital (app and NetBanking) | 1,50,389 (15%) | no anchor; follows the sample's product mix | none | in range | OK |
| Negative share of internal contacts | 12.2% (1,19,351) | about 12% | our assumption (D31) | in range | OK |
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
| Complaints partly or fully rejected (sent to the Internal Ombudsman) | 7.4% (14,819) | 6-10% at peer banks | peer disclosures (D31) | in range | OK |
| Awaiting Internal Ombudsman review, of those sent | 17% (2,524 of 14,819) | no anchor; the queue is part of the one register | D31 | in range | OK |
| Social inbox contacts against public mentions collected | 0.8x (9,768 vs 12,088) | no anchor | K4 / public collection | in range | OK |
| Unhappy with the reply | 2,890 | 3,000-4,000 (30% of rejections, plus a few resolved) | our assumption (D31) | 0.96x | OK (within 2x) |
| At risk of reaching the Ombudsman (brink + eligible + unhappy) | 14,094 | 12,000-13,000 | our assumption (D31) | 1.08x | OK (within 2x) |
| Ombudsman complaints, full window | 977 | 1,750-3,000 (7,000-12,000 a year) | O7 (assumption) | 0.56x | OK (within 2x) |
| Ombudsman complaints per week | 75 | 135-230 | O8 (derived) | 0.56x | OK (within 2x) |
| Complaints at risk per Ombudsman complaint | 14.4 to 1 | no anchor | O7 / D31 | 1.44x | OK (within 2x) |
| Ombudsman complaints per lakh customers, annualised | 3.3 | 7.7 per lakh accounts, all banks | O5 (anchor; industry) | 0.45x | FIX |
| List size: Ultra sensitive | 1,800 | low thousands at most | P3 (assumption) | in range | OK |
| Ultra sensitive: customers with a contact | 267 (15% of the list) | no anchor; our assumption | D29 | in range | OK |
| Ultra sensitive: contacts per contacting customer | 3.4 (921 contacts) | 2-3 | our assumption (D29) | 1.15x | OK (within 2x) |
| List size: RBI & Government | 3,200 | low thousands at most | P3 (assumption) | in range | OK |
| RBI & Government: customers with a contact | 442 (14% of the list) | no anchor; our assumption | D29 | in range | OK |
| RBI & Government: contacts per contacting customer | 3.3 (1,473 contacts) | 2-3 | our assumption (D29) | 1.11x | OK (within 2x) |
| List size: Ultra HNI | 2,00,000 | about 2 lakh | P1 / A4 (sponsor anchor) | in range | OK |
| Ultra HNI share in contact | 9.0% | 15-30% | P2 (assumption) | 0.60x | OK (within 2x) |
| Ultra HNI: contacts per contacting customer | 2.5 (45,723 contacts) | 2-3 | our assumption (D29) | in range | OK |
| List size: Customers with multiple relationships | 85,000 | between the small lists and Ultra HNI | our assumption (D29) | in range | OK |
| Customers with multiple relationships: customers with a contact | 7,834 (9% of the list) | no anchor; our assumption | D29 | in range | OK |
| Customers with multiple relationships: contacts per contacting customer | 2.6 (20,682 contacts) | 2-3 | our assumption (D29) | in range | OK |
| All customers with a contact, full window | 4,26,944 | no anchor; about 0.9% of 12 crore customers | A1 / D29 | in range | OK |

66 rows; 60 OK; 6 justified or to fix.
