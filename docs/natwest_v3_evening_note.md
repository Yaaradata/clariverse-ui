# v3 — note for Ranjith, Fri 27 Nov

Branch `natwest-v3` (local, not committed or pushed yet). Open at `/signal-brief`, or from the NatWest roles page
("Group Executive"). The existing build at `/natwest-pulse/v1` is untouched.

## Built today

- **Data:** `scripts/natwest_v3/` builds one bundle (`data/out/natwest_v3/bundle.json`): public layer from the classified crawl, internal layer seeded to the data contract. `npm run check:v3` (in `frontend`) rebuilds it and runs the 12 contract checks: **12 of 12 pass**, and the altered-record fixture for check 4 trips as it should.
- **UK-only lint:** `scripts/natwest_v3/lint_v3.py` scans v3 source, file names, seed, bundle and built pages. 0 hits; `--self-test` shows a planted "UPI" fails it. It is separate from `lint_terms.py`, which is HDFC-specific and bans "promise".
- **Pages:** Group Executive brief (P1-A to P1-F; the whole one-minute brief fits at 1440×900), Retail Banking, Cards (all 16 catalogue widgets), pattern pages p01–p04 in story mode with Full page, Operations view on p01/p02, both drawers, Ask LisN (12 intents, keyword-matched, no network), Actions page, demo keys 1–8 and R.
- **Docs:** `docs/routes.md`, `docs/answers.md`, `docs/public-layer-report.md` (written by the pipeline), `docs/spec/07_added_by_usha.md`.

## Where the crawl differs from the brief (pipeline figures are on screen)

| Fact | Brief | Pipeline |
|---|---|---|
| Reviews on Thu 12 Nov | 12 | 12 |
| By 07:45 Fri 13 Nov | 3 | 4 |
| Highest day before November | 3 | 1 (so the "90-day maximum" line sits at 1) |
| Channel split since 5 Nov | App Store 17 · Google Play 4 · Trustpilot 1 · X 1 | App Store 17 · Trustpilot 1 |
| App Store one-star share | 21% → 33% | 20% → 32% |
| One-star App Store reviews mentioning it | 16 of 40 | 17 of 38 |
| App Store average | 3.96 → 3.52 | 3.99 → 3.54 |
| Google Play replies | 696 of 1,034 | 696 of 1,025 (9 reviews fall after the 07:45 freeze) |

My rule counts only the NatWest app on the App Store. If your keyword pass included Rooster Money, Mettle and the other apps, that explains the one-point difference. On-screen facts that change: "20% → 32%" and "17 of 38".

## Decisions I made by the rules in the note

- **Answer that breaks a brief assumption:** there is no `natwest_v2`; the base is `natwest_pulse` / `/natwest-pulse/v1`. v3 is a new `natwest_v3` folder alongside it (see `docs/answers.md`).
- **Neutral URL:** `/signal-brief`, page title "LisN · Customer Signal Brief".
- **Look (changed after review, FB-018):** the first pass followed "light only, one accent" and read as pale, close to black and white. v3 now uses the visual language of the v1 Head of CX screen:
  - light by default, as the brief asks, with a Dark switch;
  - coloured section borders, ring gauges and gradient area charts;
  - a left icon rail with "Back to roles", and the Ask LisN bar pinned under the header.

  Purple still marks "Flagged by LisN" and Breaking, and green marks "Fixed". There is still no red. The Dark switch departs from the brief's "light only" line; the session opens in Light.
- **Internal chip reads "Internal" (FB-019):** shortened from "Internal · illustrative". The banner on every page still says internal figures are illustrative.
- **Fonts:** Outfit and JetBrains Mono, bundled in the repository with `next/font/local` (OFL licence), so the page loads no outside font. The app's root layout still uses `next/font/google` (Inter) at build time, for every demo.
- **Earlier decisions kept** (from the v2 build): accent #bc6cd3, not NatWest purple; "Back to roles" (as an arrow in the header, since v3 has no sidebar); never "(n=…)": small samples read "{n} items · too few to show a share".
- **Cards tile "High impact"** is labelled "Strongly worded", because the vocabulary bans "HIGH IMPACT". I added the "Rising theme" tile, so the row has six tiles.
- **Not linked in v3** (step 4): priority, customer trail, my view, signal pages, Cora module, market. The code is not deleted.

## The open items

1. **Done — period toggle** is wired. "Full window (1 Aug – 12 Nov)" changes the strip's first figure (17.1m), "Who is getting in touch?", "What is the public saying?", the channel table and the Cards contact pulse. Each full-window insight makes a comparison that needs no earlier period: there is no "vs previous" and no recommended action, because the window has no earlier data (FB-016). Open counts, the complaints clock, patterns and grids describe 13 Nov 07:45 and are the same in both periods. The choice lasts for the browser session. Check 1 now covers both periods.
2. **Done — Issues by category has a public column.** The crawl's themes map to the 11 categories through one written table (`CARD_CATEGORY_THEMES` in `scripts/natwest_v3/public_layer.py`); the counts are in `docs/public-layer-report.md`. The column sits under its own "Public · real" chip. Card delivery has 0 public items.
3. **Final QA, done:**
   - **Biome:** clean on every v3 file. `ConditionalSidebar.tsx` still fails, but its unchanged version on `main` fails the same way.
   - **Typecheck:** 0 errors. **Build:** passes; all ten v3 pages are prerendered as static pages.
   - **Checks:** `check_v3` 12 of 12; `lint_v3` 0 hits, including the built pages; `check_pii` 0 hits; the personal-data test fixtures pass.
   - **Offline run (T21):** `scripts/natwest_v3/qa_v3.mjs` on the production server: every v3 route answers 200 with `X-Robots-Tag: noindex`, and **0 requests leave localhost**.
   - **Screenshots:** screen-by-screen at 1440×900 in `docs/shots/`, plus phone width.
4. **Quotes, done by a second reader (not a person):** an independent read of all 13 public quotes found 2 to fix. A Reddit moderator notice had been picked as a p06 quote; the tightened p06 rule now takes on-topic customer posts only. A p07 cut showed only a typo; trimmed cuts now need 8 words or more. **A person still needs to read the quotes on the four pattern pages before recording (VOCAB 4c rule 6).**
5. **p06 and p08 row text, checked against the posts:** p06 now counts 39 on-topic customer posts (it had included moderator notices and posts about other banks). 15 ask a question, and 11 of those ask whether they're eligible after an earlier switch or account, so the row says that. p08: 148 Rooster Money reviews, 80% four or five stars, "easy to use" the most common praise. Please give both a final read.
6. **Done — illustrative tables:** the basis of each one is in `docs/natwest_v3_illustrative_basis.md`. Confirmed by Ranjith on 27 Nov.
7. **Vercel preview — needs you:** the `noindex` header for `/signal-brief` is added. The Vercel CLI isn't installed here, and the repo is linked to the shared project `clariverse-ui-frontend`, not a neutral one. The usual route (FB-005): commit, push `natwest-v3`, and Vercel builds a preview of the branch. A new neutral project with Deployment Protection has to be set up in the Vercel dashboard by someone signed in.
