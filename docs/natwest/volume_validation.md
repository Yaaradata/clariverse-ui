# NatWest · Chief Customer Officer: provenance of every figure (NW-D103 onward)

Written by `scripts/natwest_pulse/cco.py`. ANCHOR = a published figure; DERIVED = computed from the register or an
anchor; ASSUMPTION = a seeded rate to confirm in discovery. None of these words appears on screen.

| Figure | Value | Tag | Basis |
|---|---|---|---|
| Vulnerability cues heard, not on the register (customers) | 3,802 (7 days) | ASSUMPTION | 4% of the Financially vulnerable cohort's customers in contact in the same window |
| Vulnerability cues: contacts, open, no reply 48h+, owners alerted | 4% of the cohort's figures | DERIVED | Financially vulnerable cohort figures (periods.json) x 4% |
| Vulnerability cues by FCA driver | Health 36% · Life events 22% · Resilience 28% · Capability 14% | ASSUMPTION | Split of the cue contacts across the four FCA drivers (FG21/1 order) |
| Bank response, App Store | 55% of the source's on-topic items | ASSUMPTION | SW-D17 target share; n = round(share x m), at least 1; m = on-topic items in the window (public, real) |
| Bank response, Google Play | 50% of the source's on-topic items | ASSUMPTION | SW-D17 target share; n = round(share x m), at least 1; m = on-topic items in the window (public, real) |
| Bank response, Trustpilot | 40% of the source's on-topic items | ASSUMPTION | SW-D17 target share; n = round(share x m), at least 1; m = on-topic items in the window (public, real) |
| Bank response, X | 25% of the source's on-topic items | ASSUMPTION | SW-D17 target share; n = round(share x m), at least 1; m = on-topic items in the window (public, real) |
| Bank response, Reddit | 22% of the source's on-topic items | ASSUMPTION | SW-D17 target share; n = round(share x m), at least 1; m = on-topic items in the window (public, real) |
| High-impact handled n of m | social inbox records | DERIVED | data/seed/natwest_pulse/social_inbox.json (NW-D100) |
| Complaints reaching the deadline in five working days | 333 (to Fri 20 Nov) | DERIVED | Complaint register at the freeze: no final response, not past the deadline, due within five working days |
| Not logged as complaints | 1,541 (7 days) | ASSUMPTION | 3.5% of open contacts in the window (contacts received in the window still open at its end) |
| With escalation language | 25 (7 days) | DERIVED | Not logged x the share of open contacts carrying escalation language (internal seed) |
| Older than 15 business days | 0 (7 days) | DERIVED | Not logged x the share of open contacts more than 15 business days old at the window end (weekdays; bank holidays not modelled) |
| Five contacts not logged as complaints | 5 rows | DERIVED | Internal seed: open at the window end, negative, not a complaint, no complaint on the product; ranked by negative, repeat, escalation, unresolved, status-chasing |
| Cost per contact, Calls | £6.50 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none): confirm in discovery |
| Cost per contact, Cora | £0.30 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none): confirm in discovery |
| Cost per contact, Secure message | £2.20 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none): confirm in discovery |
| Cost per contact, Email | £2.60 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none): confirm in discovery |
| Cost per contact, Branch | £9.00 | ASSUMPTION | Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none): confirm in discovery |
| Repeat contact | internal seed flag | DERIVED | Interactions marked repeat (the service question card's repeat rung) |
| Status-chasing | 3.2% of all contacts (full window) | DERIVED | Internal seed: a contact that arrives while the same customer's earlier contact on the same product is still open; counted before repeat contact |
| Could not get through | themes care_unreachable, cora_no_person | DERIVED | Internal seed themes |
| App or login failure | themes app login, speed and crashes, online banking, device block | DERIVED | Internal seed themes |
| Letter or statement query | themes statements and documents, loan closure documents | DERIVED | Internal seed themes |
| Card reissue | theme card dispatch | DERIVED | Internal seed theme |
| Avoidable contacts and cost | 118,533 · £525,364 (7 days) | DERIVED | Sum of the six reasons over Calls, Cora, Secure message, Email and Branch, at the channel costs above |
| Consumer Duty outcomes, all customers | worst state of the Group Executive product grid | DERIVED | data/out/natwest_v3/bundle.json grids.product; Fixed reads Settling |
| Consumer Duty outcomes, vulnerable customers | one step worse on Consumer support and Products and services | ASSUMPTION | Seed rule; capped at Under strain |
| Peers: Financial Ombudsman uphold rate | Starling 22%, Lloyds Bank 23%, Monzo 24%, Barclays 24%, HSBC UK 31%, NatWest 35% | ANCHOR | Financial Ombudsman Service, half-yearly business data, Apr–Sep 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers: Service quality rank | Monzo 79%, Starling 76%, Lloyds Bank 62%, Barclays 61%, HSBC UK 58%, NatWest 57% | ANCHOR | Ipsos service quality survey, personal current accounts, GB, Aug 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers: App rating | Starling 4.85, Monzo 4.84, Barclays 4.79, HSBC UK 4.79, Lloyds Bank 4.78, NatWest 4.75 | ANCHOR | App Store UK and Google Play UK, fetched 3 Dec 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
| Peers: Complaints per 1,000 accounts | Barclays 2.14, HSBC UK 2.26, Monzo 2.39, NatWest 2.74, Starling 3.09, Lloyds Bank 3.16 | ANCHOR | FCA firm-level complaints data, banking and credit cards, H1 2026; Monzo and Starling Oct 2025–Mar 2026 (data/raw/natwest/peers/2026-12-03/manifest.json) |
