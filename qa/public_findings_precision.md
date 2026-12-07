# IND-B8 step 1: hand-check precision (public findings)

From the human marks in the hand-check workbook, imported into `qa/samples/*.md`. Counts only. Window 1 Nov – 4 Dec 2026, frozen 4 Dec 2026 23:59:59 IST. Samples were drawn by the B8 scripts; every finding under 50 items was checked in full, and rows read while the rules were tuned were kept in and marked.

**Rule:** a finding stands only with at least 15 items carrying the right tag and tag precision of 85% or more. A finding's fields are shown only if their own accuracy is 85% or more; otherwise the findings say "not reliable from public text". Field accuracy counts only rows whose tag is correct and whose fields were marked Y or N.

| Sheet | Items tagged | Rows marked | Tag correct | Precision | Stands? | Fields correct | Field accuracy | Fields shown? | Without tuning rows |
|---|--:|--:|--:|--:|---|--:|--:|---|---|
| F1 · Passed between businesses | 18 | 18 | 17 of 18 | 94% | yes | 12 of 17 | 71% | no | 11 of 11 (100%) |
| F2 · One standard or not | 35 | 35 | 33 of 35 | 94% | yes | 20 of 33 | 61% | no | 25 of 26 (96%) |
| F3 · Leaving or staying | 37 | 37 | 30 of 37 | 81% | no | 23 of 30 | 77% | no | 18 of 24 (75%) |
| F5 · New customers | 36 | 36 | 24 of 36 | 67% | no | 17 of 24 | 71% | no | 21 of 30 (70%) |
| F6 · Where it holds | 1,764 | 50 | 50 of 50 | 100% | yes | 50 of 50 | 100% | yes | 50 of 50 (100%) |
| direction · Direction (holds, breaks, neutral) | 5,098 | 50 | 44 of 50 | 88% | – | – | – | – | 44 of 50 (88%) |
| business · Business | 5,098 | 50 | 47 of 50 | 94% | – | – | – | – | 47 of 50 (94%) |
| journey · Journey step | 5,098 | 50 | 49 of 50 | 98% | – | – | – | – | 49 of 50 (98%) |

Not hand-checked: F4 (11 items), F7 (11) and F8 (14), each below the minimum of 15, so none can be reported as a finding.

**Map 1:** a cell is Breaking only from F1, F3 or F7 items, and only for those findings that stand on these marks. F1 stands; F3 does not; F7 is below the minimum. So Breaking comes from F1 alone (breaking_min_flagged = 1).

**Direction, business, journey:** not findings in themselves; they place items on the map. Their precision is shown for reading the map, with no stand rule.
