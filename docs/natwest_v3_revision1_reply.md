# Revision 1 — what to send back (08 section H)

27 Nov 2026. Branch `natwest-v3`.

## 1. Final pipeline values (A4, A5)

Stored once, in `facts.p01` in the bundle. Every place on screen reads them from there.

| Figure | Docs 02 and 04 | Pipeline, now on screen |
|---|---|---|
| App Store one-star share, 1 Oct – 7 Nov → since 8 Nov | 21% → 33% | **20% → 32%** |
| One-star App Store reviews since 8 Nov that mention it | 16 of 40 | **17 of 38** |
| Reviews on Thu 12 Nov | 12 | **12** |
| Highest day in the previous 90 days (A5) | 3 | **1** |

A5: the "Why LisN flagged this" drawer already built its rule sentence from the computed value. It reads "The highest on any day in the previous 90 days was 1", the same as the chart.

The one-star figures count the NatWest app on the App Store only. A keyword pass over every NatWest-branded app (Rooster Money, Mettle and the rest) would explain the one-point difference. Please update the script and deck to 20% → 32% and 17 of 38.

## 2. The CHECK items: what was on screen

- **A13, "(string)" in the savings card chip:** not on screen. The chip reads "Ulster Bank (starting)". The "(string)" came from the PDF text extraction.
- **A14, app-version table:** the values never changed; they are computed once by the pipeline. The order was by first-seen date, which put 7.56.0 after 7.70.0. Reviews from older phones still carry 7.56.0, the last version those phones can run, so 7.56.0 looks late. Changes made: rows sorted by version number, column renamed "First seen since 1 Oct", and the table moved into the "Why LisN flagged this" drawer. Values: 7.56.0 first seen 6 Oct, 22 reviews, 95% one-star · 7.70.0 1 Oct, 59, 24% · 7.71.0 7 Oct, 328, 19% · 7.72.0 4 Nov, 142, 20%.
- **A15, period label:** the same label, "Full window (1 Aug – 12 Nov)", was already on every page. The extraction dropped the "1". "How this is measured" now says: "Internal figures run to Thursday 12 November. Public reviews include those posted before 07:45 on Friday 13 November."

## 3. Output of `check_consistency.py`

```
[ok] 1. Breaking 2 + Hot 3 + Stable 6 = 11 patterns
[ok] 2. 286 − 11 = 275 quiet themes; quoted as [275]
[ok] 3. strip steps derived: needYou 2 · ownerActing 5 · moving 11 · contacts 2390100
[ok] 4. daysEarlier = report date − flagged date
[ok] 5. every pattern on Actions, in the table and in Ask LisN
[ok] 6. no figure, % or month typed into a component or copy.ts
[ok] 7. every widget has a layer chip
[ok] B3. each repeated figure reads the same everywhere

check_consistency: 8 of 8 passed
```

It runs in `npm run check:v3`, after the bundle build and the 12 contract checks. Its first run caught real problems: typed dates and "30%" in `copy.ts`, the Retail and Cards captions, and month-name lists in two components. All now read from the bundle. Check "B3" covers your table B3: each repeated figure is matched against `facts` wherever it appears in the bundle. Changing one number in one place fails the check.

## 4. Captures (R13)

PNG at 1440 × 900 in `docs/shots/`: the brief, quiet day, morning note, p01–p04 default view, p01 Operations view, Actions, Retail Banking, Cards, Ask LisN.

## Decisions I made, and two differences from 08

- **A2 public count:** "4,946 public reviews and posts (real)", not 5,155. 5,155 is everything the crawl collected; 175 non-English X posts were dropped at collection and 34 items fall after 07:45 on 13 Nov.
- **C1 stable line:** "1 settling · 1 request" in place of "2 settling". The Mettle export is a request, not settling; the counts come from pattern types.
- **A1 legend:** reads "● Public · real ○ Internal". Usha shortened the internal chip to "Internal" (FB-019).
- **A12 Dark toggle:** removed, as 08 asks.
