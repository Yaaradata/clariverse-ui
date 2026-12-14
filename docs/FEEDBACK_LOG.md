# Feedback log

Every reviewer comment becomes one testable rule here, so feedback is never given twice (`stakeholder-feedback-log`).

- Add a row per comment: next ID, date (`YYYY-MM-DD`), who said it, the rule, how to check it, status `Active`.
- If a new rule changes an older one, set the old row to `Superseded by FB-0xx`. Never delete a row.
- Every QA run checks all `Active` rules and reports `<n> rules checked, <n> failed`. A failed rule blocks the push.

| ID | Date | From | Rule | How to check | Status |
|---|---|---|---|---|---|
| FB-001 | 2026-09-25 | Ranjith (Manager) | Screenshots for QA are taken screen by screen, never one long full-page capture | Every screen has its own file in `qa/screens/` | Active |
| FB-002 | 2026-09-25 | Ranjith (Manager) | No empty gaps in layouts; spaces must be filled | `qa_gaps_v2.mjs` passes | Active |
| FB-003 | 2026-09-25 | Ranjith (Manager) | The same figure must match on every screen; banks reconcile this first | Reconcile check passes | Active |
| FB-004 | 2026-09-25 | Ranjith (Manager) | No plain black-and-white output; the colour theme must be applied | Visual check, both themes | Active |
| FB-005 | 2026-09-25 | Ranjith (Manager) | Build on a branch, review a PR, deploy from the preview; never pull a working copy and deploy | Git log and deploy source | Active |
| FB-006 | 2026-09-25 | Ranjith (Manager) | Check the story against the audience; don't embarrass the person in the room (e.g. the app they launched) | Audience check in `demo-content-rules` | Active |
| FB-007 | 2026-09-28 | Ranjith (Manager) | Long batches run in sub-batches of ~100, flushed to disk or DB after each; long and short tasks in separate threads | Code review against `eng-qa` §1 | Active |
| FB-008 | 2026-09-30 | Ranjith (Manager) | MD and Head of CX views: dials plus one table only; definitions behind ⓘ | Density check in `ui-qa` §3 | Active |
| FB-009 | 2026-09-30 | Ranjith (Manager) | Business-head views show their own business only, never bank-wide figures | Density check in `ui-qa` §3 | Active |
| FB-010 | 2026-10-07 | Karthik (Reviewer) | Ask LisN prominent: pinned at the top of every screen, white input | Visual check, 1440 and 390 | Active |
| FB-011 | 2026-10-07 | Karthik (Reviewer) | One provenance tag per block; never the same tag beside a title and again below it | Visual check, every screen | Active |
| FB-012 | 2026-10-07 | Karthik (Reviewer) | Too much text and data overall. Future iteration: show one panel at a time and hide the rest (progressive disclosure). Not before the demo. | Design review after the demo | Parked |
| FB-013 | 2026-10-13 | Vidya (Reviewer) | Every dial explainable in one sentence: one hierarchy, a denominator on every derived figure, bank words, ⓘ on each | `V4 hierarchy` reconcile checks; visual check | Active |
| FB-014 | 2026-10-13 | Vidya (Reviewer) | Every red item can be assigned and tracked to Closed in under three clicks | Action-flow check (assign, close, reload) | Active |
| FB-015 | 2026-11-17 | Independent review (HL-11), NatWest round 3 | One complaint register: "open" means no final response and not referred; tile shares are of all complaints received; every ladder reads the same register | `check_reconcile_v3.py` "One register" checks and fixtures | Active |
| FB-016 | 2026-11-17 | Independent review (HL-11), NatWest round 3 | No share from a thin slice (fewer than 30 sample contacts) and no "vs previous" for a window with no earlier data; open change is a backlog change | Reconcile checks (negative share ≤ 45%, open backlog ±15%, full window has no change) | Active |
| FB-017 | 2026-11-17 | Independent review (HL-11), NatWest round 3 | UK words only: "Financial Ombudsman", never "Ombudsman" alone; no Indian or US English; no collection history from another bank's build; no "0%" or empty sentence where data is not loaded | `lint_natwest.py` NW-P2 round-3 rules and screen rule, with fixtures | Active |
| FB-018 | 2026-11-27 | Usha (Developer) | v3 must not look pale or black-and-white: use the v1 Head of CX visual language (light by default with a Dark switch, coloured section borders, ring gauges, gradient area charts, left icon rail, pinned Ask LisN bar, Outfit and JetBrains Mono). Overrides the brief's "light only, one accent" styling; still no red for severity | Visual check of every v3 screen against `/natwest-pulse/v1/mds-office`, both themes | Active |
| FB-019 | 2026-11-27 | Usha (Developer) | The internal layer chip reads "Internal", not "Internal · illustrative" (overrides the brief's wording). Public panels keep "Public · real, to 13 Nov"; the banner still says internal figures are illustrative | No "Internal · illustrative" text on any built v3 page | Superseded by FB-020 |
| FB-020 | 2026-11-27 | Ranjith (Manager), file 10; confirmed by Usha | Layer labels read "PUBLIC · REAL, TO 13 NOV" or "INTERNAL · ILLUSTRATIVE" as small-caps text with a 3px coloured left border, never shortened to "Internal". At most one pill per row; promise names appear only in the two grids, "How this is measured" and Ask LisN | `check_consistency.py` label and promise rules; `verify_rev2.mjs` | Active |
| FB-021 | 2026-12-02 | Reviewer (2 Dec call) | Readable at 1920×1080 (100%) and on 2560×1600 at 150%: four customer-list cards on one row; use free space to make figures and gauges bigger (gauges ≥ 100px, labels ≥ 10.5px, captions ≥ 12.5px) | `lisn-ux-readability` agent, measured at 1920×1080, 1707×1067, 1536×864 | Active |
| FB-022 | 2026-12-02 | Reviewer (2 Dec call) | A share reads in one line, figure first: "910 of 2,525 open · 38%", never a second line "38% of 2,525 open" | Visual check of every "of … open" figure | Active |
| FB-023 | 2026-12-02 | Reviewer (2 Dec call) | A caption never repeats its tile title: High-impact mentions → "709 posts", second line "21 with escalation language" | Visual check, External channels | Active |
| FB-024 | 2026-12-02 | Reviewer (2 Dec call) | A figure and its own trend sit together (no reply 48h+ beside its trend); open and RMs alerted read as separate lines | Visual check, customer-list cards | Active |
| FB-025 | 2026-12-02 | Reviewer (2 Dec call) | No unexplained context numbers or abbreviations: "1,200 on the list", "RMs alerted · 6 of 25 customers due an alert" | Visual check, customer-list cards | Active |
| FB-026 | 2026-12-02 | Reviewer (2 Dec call) | Every screen gets a UX readability pass: say what each figure is, and name repeated elements to drop | `lisn-ux-readability` agent report per screen | Active |
| FB-027 | 2026-12-02 | Usha (Developer) | Four list cards stay on one row at any laptop or desktop zoom (1920 at 150% = 1,280px wide); two per row only below 1,100px, one on a phone | Measure at 1280, 1707, 1920: four equal tops | Active |
| FB-028 | 2026-12-09 | Reviewer (V5 fix brief) | Tiles show raw count ÷ base; source-weighting only on trend lines (Glossary says so once) | `check_fix_brief.py` D4 | Active |
| FB-029 | 2026-12-09 | Reviewer (V5 fix brief) | One "open past its limit" definition everywhere; the brief quotes the business view's figure | `check_fix_brief.py` D5 | Active |
| FB-030 | 2026-12-09 | Reviewer (V5 fix brief) | Nothing simulated under "Public · live": headline the real store-reply figure, mark other sources simulated | Visual check, External channels | Active |
| FB-031 | 2026-12-09 | Reviewer (V5 fix brief) | A business view shows only its own themes; the catch-all never names a top issue | `check_fix_brief.py` D9 | Active |
| FB-032 | 2026-12-09 | Reviewer (V5 fix brief) | Quotes: negative, on the tile's theme, 20–160 characters, a complete statement, no praise, no greetings; else "No quote for this period" | Visual check, business tiles | Active |
| FB-033 | 2026-12-09 | Reviewer (V5 fix brief) | Run the 12 reconciliation checks (`scripts/hdfc_v5/check_fix_brief.py`) before every demo; no count trend includes X; brand is LiSN | `check_fix_brief.py` 0 failures | Active |
| FB-034 | 2026-12-09 | Usha (Developer) | Morning-brief columns share one height; "Signals that are building" scrolls inside | Measure: three columns equal height | Active |
| FB-031 | 2026-12-14 | Ranjith M (Manager), change list 03 | Weight goes on the strongest real evidence: on the Business Banking brief the business profile review leads, and three reviews never "need" an MD (chip "Worth a look", heading "What 30 days of public voice shows") | `check_bb.py` bans "Needs you"; visual check that card B is first | Active |
| FB-032 | 2026-12-14 | Ranjith M (Manager), change list 03 | No SYNTHETIC tag or panel anywhere in the Business Banking demo; a thin panel is removed, not filled | `check_bb.py` bans "Synthetic example" and SYNTHETIC; register layers public, internal or both only | Active |
| FB-033 | 2026-12-14 | Ranjith M (Manager), change list 03 | A pattern we lead with never sits in a cell marked Quiet (state "Pattern: rests on published documents, not volume"), and every Building cell opens its items, negatives, top theme and up to two quotes | `check_bb.py` grid rules | Active |
| FB-034 | 2026-12-14 | Ranjith M (Manager), change list 03 | Hide the Ask bar unless it answers the brief's pre-loaded question with a count, three themes and two quotes; if in doubt, hide it (Business Banking; FB-010 still holds elsewhere) | `check_bb.py`: Ask shown only with a Making Tax Digital intent | Active |
| FB-035 | 2026-12-14 | Ranjith M (Manager), change list 03 | A count with fewer than ten items reads as a plain count and dates ("3 items, 11 Nov to 6 Dec"), never a sparkline or a per-week string | Visual check, Patterns register | Active |
| FB-036 | 2026-12-14 | Ranjith M (Manager), change list 03 | Quoted page figures are re-opened on the morning of the call and the "Captured" date updated; if the pages agree, the pattern goes | Pattern A capture line shows the latest check date | Active |
