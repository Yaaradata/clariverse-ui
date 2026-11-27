# Public layer report (v3)

Written by `scripts/natwest_v3/build_bundle.py`. The pipeline's figure is the one on screen.

| Fact | Brief expected | Pipeline | Same? |
|---|---|---|---|
| p01 onset date | 2026-11-08 | 2026-11-08 | yes |
| p01 above-range and flagged date | 2026-11-12 | 2026-11-12 | yes |
| p01 count on Thu 12 Nov | 12 | 12 | yes |
| p01 count by 07:45 Fri 13 Nov | 3 | 4 | differs |
| p01 highest daily count before November | 3 or fewer | 1 | differs |
| p01 channel split since 5 Nov | App Store 17 · Google Play 4 · Trustpilot 1 · X 1 | App Store 17 · Trustpilot 1 | differs |
| App Store one-star share, 1 Oct – 7 Nov → 8–13 Nov | 21% → 33% | 20% → 32% | differs |
| One-star App Store reviews since 8 Nov that mention it | 16 of 40 | 17 of 38 | differs |
| App Store average rating, same two periods | 3.96 → 3.52 | 3.99 → 3.54 | differs |
| p07 five-star share of App Store reviews in the window | 69% | 69% of 1079 | differs |
| p08 Rooster Money reviews in the window (needs human review) | — | 148; top praise 'easy to use' | — |
| p06 switch-offer posts on Reddit and X (needs human review) | — | 39; top question 'whether they are eligible after an earlier switch or account' | — |
| p09 'mortgage' posts on X, peak day | 21 on 24 Sep | 21 on 2026-09-24 (21 about tokenised deposits) | differs |
| Google Play reviews with a bank reply | 696 of 1,034 | 696 of 1025 | differs |
| Public card items by category (theme mapping in public_layer.CARD_CATEGORY_THEMES) | — | Disputes, refunds and reversals 15 · Fees and charges 4 · Rewards 13 · Limits 6 · Applications and verification 12 · Card delivery 0 · Service and complaint handling 40 · Closure 11 · Eligibility and card changes 13 · App and online card servicing 60 · Other 100 | — |
| On-topic public items in the crawl (after the filter) | — | App Store 1200 · Google Play 1024 · X 777 · Reddit 384 · Trustpilot 228 | — |

Crawl rows read: 4946. Rows marked 'needs human review' are p06 and p08 row text.
