# Marg V4: fixes for 8 Dec, what was done

**v4 is its own role.** It appears as "Group Executive (v4)" on `/role-based/natwest_bank` and opens `/signal-brief-v4`. The code is in `frontend/components/natwest-v4`, `frontend/lib/natwest-v4` and `frontend/app/signal-brief-v4`. The data is in `data/out/natwest_v4/bundle.json`, written by the same `build_bundle.py` run as v3. The v3 role ("Group Executive", `/signal-brief`) stays as a fallback. It also carries these fixes, because restoring it to the 27 Nov state was not done.

7 Dec 2026. Branch `main`, `/signal-brief`. Data fixes are in `scripts/natwest_v3/revision3.py`, which runs after revision 2 in `build_bundle.py`. UI fixes are in `frontend/components/natwest-v3/*`. The CSS overrides are the block marked "8 Dec fixes" at the end of `styles.ts`.

## Part 1: content and data

| # | Fix | Status |
|---|---|---|
| 1 | LisN → LiSN | Changed in every visible string: bundle, copy, header, rail, tab title, Ask, drawers, footer. Identifiers and files are unchanged. Upper-case labels render as before. |
| 2.1 | Mon 16 Nov | Already correct in the build ("Mon 16 Nov"). Nothing to change. |
| 2.2 | Savings, 14 days | Already correct ("14 days after"). The flag date shows as 26 Oct, which is a Monday. |
| 2.3 | "30% line" | Now reads "up less than 30% on its usual level" in the scam row, status, action, both grid legends and "How this is measured". |
| 2.4 / 5.2 | Sample-of-40 date, 28 Oct | Both screens said 20 Oct. The reviewer read the monospace "20" as "28". As asked, it is now 28 Oct everywhere for that decision: Decisions strip, the Accepted chip on Cards and Retail, the p03 trail, and "since 28 Oct". |
| 2.5 | Card reissue figures | "“Card declined” contacts up 70% in two postcode areas; card spending down 6%." The figures are computed from the p04 series: usual about 10, peak 17. The line sits under the title on Exec Stable, Retail and Cards. The all-patterns table is unchanged. |
| 2.6 | Support-need figures | "Contact … down from 27% to 15%; second missed payments up from 24% to 30%." It sits on its own line under the title on Retail and Cards. No cause is given. |
| 2.7 | Layer tags | Every public tag reads "Public · real, to 13 Nov" and every internal tag reads "Internal · illustrative". |
| 3.2 | Owner's sentence | "Customers were asked to update from 8 November, and older versions stopped working on 12 November." |
| 4.1 | 4.83 | The screen already shows 4.03 (and 3.91 for the last 14 days). "4.83" was the dotted zero of the monospace font read as an 8. Nothing to change. |
| 4.2 | Channel table | It adds up in every column, and Calls resolved (902,300) is below Calls contacts (961,400). Nothing to change. |
| 5.1 | Case list on Cards | Hidden with `SHOW_CASE_LIST = false` in `Cards.tsx`. The complaints clock now takes the full width. |
| 5.3 | Rating label | "Average rating, app reviews (both stores)". |
| 6 | Ask bar | The test question returned "What needs me today?" because the keyword "me" matched inside "customers". Matching is now whole-word, and a prepared answer built from the real p01 reviews has been added (the count, 12 on Thu 12 Nov, one-star share 20% → 32%, two quotes). The bar is kept. |
| 8 | Move the promise grid | Skipped. It is not a one-line reorder (Breaking and Hot share one section), and it would change the order of Ranjith's demo path. |

## Part 2: layout, fonts, colours

| # | Fix | Status |
|---|---|---|
| A1 | Banner | 15px, weight 600, #1F2937 on #EFE9FB. |
| A2 | Layer chip | One chip, from `LayerChip` in `ui.tsx`: public is solid #0B6FA4 with white text; internal is white with a dashed #4B5563 border. 12px bold. |
| A3 | Breaking cards | Equal height, with footers and Open buttons aligned. The "next see this" line is 14px #374151. "this week" is removed from the headline. |
| A4 | Decision block | The "Recommended" pill is hidden while a decision is open; the RECOMMENDED label stays. Drill-down buttons are 16px, 40px tall. The caption is 14px #4B5563. |
| A5 | Exec grid | INTERNAL chip added at the top right. |
| A6 | Legend | 14px #374151, one line per state, showing only the states present in that grid. Settling and Fixed are now defined. P/I badges are 12px bold, the dot is 10px, and Building cells have a 1.5px #8B5CF6 border. |
| B1 | "○" markers | Replaced by a small INTERNAL chip after the line it marks. The card tag line is: PUBLIC chip, INTERNAL chip, "marks illustrative lines". |
| B2 | Since-when chart | About 110px taller. Axis labels are 13px. A dashed purple line is drawn at the 12 Nov flag and a grey line at the 8 Nov first mention, each label anchored to its line. |
| B3 | Who card | The chip drops above the title, and all bars share one track width. |
| B4 | Heading dots | All #9CA3AF, no glow. |
| B5 | Footer and links | Footer padding-right 32px. "Next pattern" is styled as a link. The SINCE column does not wrap. "1 pattern" is singular. |
| C1 | "decide today" | Not done: it needs Ranjith's confirmation. |
| C2 | Stray "←" | Kept. It is the "Back to roles" link in the rail and it works. |

## Open
- The Operations view on the drill-down still has a "For a colleague to review" table with case references. The fix file says not to change that page (3.3); it is off the demo path.
- The reviewer misread a monospace 0 as an 8 three times. If that matters on the projector, switch the number font to one with a plain zero.
