# Answers to the four developer questions (README "Open questions")

27 Nov 2026.

## 1. Does the NatWest build follow the IndusInd v2 pattern?

**Mostly yes, with different names. One assumption in the brief changes.**

| Brief assumes | What the repository has |
|---|---|
| `natwest_v2` version folder | There is no `natwest_v2`. The build is `natwest_pulse`: data in `data/out/natwest_pulse` and `data/seed/natwest_pulse`, pipeline in `scripts/natwest_pulse`, code in `frontend/{app,components,lib}/natwest-pulse`, served at `/natwest-pulse/v1` |
| One data bundle per bank | Yes, but as about 13 JSON files, not one bundle, read by `lib/natwest-pulse/load.ts` at build time |
| Loader, `copy.ts` | Yes: `lib/natwest-pulse/load.ts`, `lib/natwest-pulse/copy.ts` |
| Pipeline scripts | Yes: `scripts/natwest_pulse/run_all.sh` (normalise, classify, aggregate, seed internal, periods, ask) |
| `lint_terms.py`, `check_pii.py` | Yes, both at `scripts/`. There is also `scripts/lint_natwest.py` |

What v3 does: a new version folder `natwest_v3` (`data/seed/natwest_v3`, `data/out/natwest_v3`, `scripts/natwest_v3`,
`frontend/lib/natwest-v3`, `frontend/components/natwest-v3`), routes under `/signal-brief`. The v3 pipeline reads the
already-classified crawl (`data/out/natwest_pulse/work/classified.jsonl`) and writes **one** bundle file,
`data/out/natwest_v3/bundle.json`. Nothing under `natwest_pulse` is changed.

## 2. Can the crawl add Royal Bank of Scotland and Ulster Bank apps for the same window?

Not in this build. The crawl (`data/raw/natwest/manifest.json`, pulled 16 Nov) holds NatWest-branded apps only: NatWest
app 2,004 store reviews, Rooster Money 148, Mettle 29, International 16, ClearSpend 16, Bankline 12, Premier Black 6, Tap
to Pay 3. The App Store and Google Play collectors could take the Royal Bank and Ulster Bank app ids for the same window,
but that is a new pull and a new classification run (about half a day with checks). Until then, Royal Bank and Ulster
Bank cells carry "I" only, with the footnote "Public voice so far covers NatWest-branded apps."

## 3. Can the pipeline be re-run to a later date?

The pipeline can, the data cannot: the crawl ends 13 Nov 2026. A fresher "today" needs a new crawl first. The v3 bundle
reads `today` from `data/seed/natwest_v3/scenario.json`, so after a new crawl it is one value plus a rebuild. The
illustrative internal dates (p02–p04) are written relative to the spec and would need moving by hand.

## 4. Is "Ask LisN" in the existing build a live model call?

No. `lib/natwest-pulse/askAnswers.ts` answers from prepared answers built into `ask.json`; there is no `fetch` or model
client in the Ask components. v3 keeps that approach: twelve intents in the bundle, matched by keywords, no network.

## Keyword findings, checked against the pipeline (README "What the crawl really shows")

The v3 pipeline computes these from the classified crawl; where they differ from the brief, the pipeline's figure is
on screen. See `docs/public-layer-report.md` (written by the pipeline) for the full list.
