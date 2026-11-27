# Revision 2 and 2b — what to send back (09 section E, 10 section 6)

27 Nov 2026. Branch `natwest-v3`. Done as S01–S09.

## 1. Real figures for A2

| | Count | Where it shows |
|---|---|---|
| Items collected, 1 Aug to 07:45 on 13 Nov | **4,946** | "How this is measured" |
| About NatWest customers' experience (on topic), whole window | **3,613** | Brief strip on Full window; Retail "How satisfied are customers, by source?" (1,200 + 1,024 + 228 + 384 + 777) |
| On topic, last 14 days | **669** | Brief strip on Last 14 days; Retail "What is the public saying?" |

"How this is measured" now says: "4,946 items collected; 3,613 are about NatWest customers' experience and are counted here."

A3: Google Play replies now count on the same base: "696 of 1,024". The 1,025th review was not on topic.

## 2. The CHECK items: what was on screen

- **A6:** real. "Waiting over 48 hours" by category summed to 1,520 against 1,440, and open summed to 9,450 against 9,870. The "798" is 790 (App and online card servicing) read wrongly from the image. Now: contacts 118,640 · open 9,870 · waiting over 48 hours 1,440, and the check fails if they drift.
- **A7:** real. The parts summed to 119,480. Resolved is now 105,660, so resolved + open + waiting = 118,640. Escalated is labelled "of which" (it sits inside open and resolved).
- **A10:** a reading error. The six channel rows sum to 2,390,100 for contacts, and to their totals for resolved, open, waiting and open over 48 hours. Now checked.
- **B8:** real. On p03 the "Missed a second payment" chart appeared under "Since when" as well. It now shows once, under "Who, and what they did next".
- **B10:** confirmed. The Coutts row is on Actions, and every no-action row, "Switch offer" included, has no buttons.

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
[ok] 9. 11 tables sum to their headline
[ok] 10. no promise name on a card, row, page header, Actions or the note
[ok] 11. layer shown as text: 'Public · real, to 13 Nov' / 'Internal · illustrative'

check_consistency: 11 of 11 passed
```

Rule 9 (S05) covers the Retail channels, the Cards categories (contacts, open, waiting), the Cards journey stages, the Cards funnel, the public items by source, the brief and full-window public counts, the Google Play base and the quiet-day strip. Rules 10 and 11 are the two from file 10.

`verify_rev2.mjs` checks 09 and 10 item by item on the running build (65 checks); `verify_rev1.mjs` still passes for 08 (73 checks).

## Two notes

- **A4, quiet day:** everything now derives: 0 need you · 4 with an owner acting · 10 patterns moving · 286 themes tracked · 276 within range · By business "0 breaking · 4 hot". The app cell reads **Fixed**, not Quiet. With the app update removed, the card-reissue pattern (It just works × NatWest, fixed) is what remains in that cell. I kept the derived value.
- **C, logo:** done from the PNG you sent (no SVG yet). Header: "LisN · Customer Signal Brief | [logo] by YaaraLabs" at 20px. Footer on every page and the morning note: [logo] at 16px, "LisN is a YaaraLabs product · Confidential · Demonstration". Browser tab: favicon from the logo. Stored in the repo, used as supplied, shown in both display modes. If you send the SVG, I will swap it in.

## Captures

Full-page PNGs (09 S08 and 10 §6) are in the Drive folder "Revision 2 screenshots (27 Nov)", and in `docs/shots/full/`.
