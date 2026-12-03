# NatWest · Chief Customer Officer: provenance of every figure (NW-D103 onward, brief v2)

Written by `scripts/natwest_pulse/cco.py`. ANCHOR = a published figure; DERIVED = computed from the register or an
anchor; ASSUMPTION = a seeded rate to confirm in discovery. None of these words appears on screen.

| Figure | Value | Tag | Basis |
|---|---|---|---|
| Cost of waiting, Maturity letter read as a rate cut | £1.2m/day · £8.3m by Fri 20 Nov | ASSUMPTION | Pattern's £ impact ÷ its days (cco.wait_cost): p01 extra contacts × £6.50 a call; p02 £ moved out ÷ days; p03 customers missing a second payment × £120; by Friday = £/day × days from 13 Nov to Fri 20 Nov, never more than the pattern's £ impact |
| Cost of waiting, App update on older phones | £23,000/day · £161k by Fri 20 Nov | ASSUMPTION | Pattern's £ impact ÷ its days (cco.wait_cost): p01 extra contacts × £6.50 a call; p02 £ moved out ÷ days; p03 customers missing a second payment × £120; by Friday = £/day × days from 13 Nov to Fri 20 Nov, never more than the pattern's £ impact |
| Cost of waiting, Support-need customers going quiet | £1,809/day · £12,700 by Fri 20 Nov | ASSUMPTION | Pattern's £ impact ÷ its days (cco.wait_cost): p01 extra contacts × £6.50 a call; p02 £ moved out ÷ days; p03 customers missing a second payment × £120; by Friday = £/day × days from 13 Nov to Fri 20 Nov, never more than the pattern's £ impact |
| Heatmap: All customers status | worst state of the Group Executive product grid | DERIVED | data/out/natwest_v3/bundle.json grids.product; Fixed reads Settling |
| Heatmap: driving figures | repeat contact · fees and value · letters and terms · no reply 48h+ · fraud and scams | DERIVED | Share of the group's contacts in the window (internal seed); themes listed in cco.DRIVER |
| Heatmap: group columns (Vulnerable, Recent complainants, Premier, 65 and over) | one step worse at 120% of all customers' figure, one step better at 80% | ASSUMPTION | Seed rule; Vulnerable also one step worse on Consumer support and Products and services; capped at Under strain |
| Customers aged 65 and over | 24% of customers | ASSUMPTION | Drawn from the masked id; the seed carries no age |
| Peers: Financial Ombudsman uphold rate | Starling 21.6%, Lloyds Bank 23.1%, Monzo 23.8%, Barclays 24.0%, HSBC UK 31.2%, NatWest 34.6% | ANCHOR | Financial Ombudsman Service, half-yearly complaints data, Apr–Sep 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers movement: Financial Ombudsman uphold rate | — unchanged since Jul 2025–Mar 2026 | ANCHOR | data/raw/natwest/peers/2026-12-03/peers_previous.json; rank among banks found in both periods |
| Peers: Service quality | Monzo 79%, Starling 76%, Lloyds Bank 62%, Barclays 61%, HSBC UK 58%, NatWest 57% | ANCHOR | CMA and Ipsos service quality survey, Aug 2026 (fieldwork Jul 2025–Jun 2026) (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers movement: Service quality | ▼ down 1 since Feb 2026 | ANCHOR | data/raw/natwest/peers/2026-12-03/peers_previous.json; rank among banks found in both periods |
| Peers: App rating | Starling 4.85, Monzo 4.84, Barclays 4.79, HSBC UK 4.79, Lloyds Bank 4.78, NatWest 4.75 | ANCHOR | App Store UK and Google Play UK, fetched 3 Dec 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers movement: App rating | First fetched 3 Dec 2026 | DERIVED | data/raw/natwest/peers/2026-12-03/peers_previous.json; rank among banks found in both periods |
| Peers: Complaints per 1,000 accounts | Barclays 2.14, HSBC UK 2.26, Monzo 2.39, NatWest 2.74, Starling 3.09, Lloyds Bank 3.16 | ANCHOR | FCA firm-level complaints data, Jan–Jun 2026; Monzo and Starling Oct 2025–Mar 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers movement: Complaints per 1,000 accounts | ▲ up 1 since Jul–Dec 2025 | ANCHOR | data/raw/natwest/peers/2026-12-03/peers_previous.json; rank among banks found in both periods |
| Gap: Resolved first time | all 76.6 · vulnerable 69.3 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Gap: No reply within 48h | all 0.1 · vulnerable 0.3 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Gap: Open over 10 days | all 24.4 · vulnerable 18.8 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Gap: Complaint rate per 1,000 | all 4.8 · vulnerable 7.6 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Gap: Referred to the Financial Ombudsman per 1,000 | all 35.0 · vulnerable 29.5 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Gap: Repeat contact rate | all 3.8 · vulnerable 10.4 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Gap: Could not get through | all 6.9 · vulnerable 8.7 (7 days) | DERIVED | Internal seed and complaint register; vulnerable = Financially vulnerable cohort |
| Cues heard, not on the register | 3,802 customers (7 days) | ASSUMPTION | 4% of the Financially vulnerable cohort's customers in contact; drivers Health 36% · Life events 22% · Resilience 28% · Capability 14% |
| Redress per complaint: Open, within 8 weeks | £0 | ASSUMPTION | Average redress per step; confirm with the bank |
| Redress per complaint: Within 10 days of the deadline | £120 | ASSUMPTION | Average redress per step; confirm with the bank |
| Redress per complaint: Past 8 weeks, no final response | £350 | ASSUMPTION | Average redress per step; confirm with the bank |
| Redress per complaint: Unhappy with the final response | £650 | ASSUMPTION | Average redress per step; confirm with the bank |
| Redress per complaint: Referred to the Financial Ombudsman | £900 + £650 case fee | ASSUMPTION | Average redress per step; confirm with the bank |
| Funnel counts | Open, within 8 weeks 3,281, Within 10 days of the deadline 408, Past 8 weeks, no final response 713, Unhappy with the final response 3,179, Referred to the Financial Ombudsman 1,210 | DERIVED | Complaint register at the freeze (the Head of CX Financial Ombudsman watch aggregate) |
| Complaints reaching the deadline in five working days | 333 (to Fri 20 Nov) | DERIVED | Complaint register at the freeze: no final response, not past the deadline, due within five working days |
| Leak: dissatisfaction not on the register | 980 contacts · 54.0% of expressed · 2.2% of open contacts (7 days) | ASSUMPTION | Expressed = open contacts with at least 2 of: negative, repeat, escalation, status-chasing, no reply 48h+; logged = a complaint on the register for the customer and product; the brief's seed rate is about 3.5% of open contacts |
| Five ranked contacts not logged | 5 rows | DERIVED | Internal seed: open at the window end, negative, not a complaint, no complaint on the product; ranked by save-list signals |
| Cost per contact, Calls | £6.50 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none) |
| Cost per contact, Cora | £0.30 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none) |
| Cost per contact, Secure message | £2.20 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none) |
| Cost per contact, Email | £2.60 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none) |
| Cost per contact, Branch | £9.00 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none) |
| Status-chasing | 3.2% of all contacts (full window) | DERIVED | Internal seed: a contact that arrives while the same customer's earlier contact on the same product is still open |
| Avoidable contacts and cost | 118,533 · £525,364 (7 days) | DERIVED | Six reasons over Calls, Cora, Secure message, Email and Branch at the channel costs above |
| Before and after: A colleague reviews 40 accounts | 788 → 785 | DERIVED | Pattern weekly series in the Group Executive bundle: 3 weeks before the decision vs the latest 3 full weeks after |
| Before and after: Old cards switched back on until the new card is first used | 608 → 479 | DERIVED | Pattern weekly series in the Group Executive bundle: 3 weeks before the decision vs the latest 3 full weeks after |
