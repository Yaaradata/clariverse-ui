# IndusInd public pull: delivery check (1 Nov – 4 Dec 2026)

Delivered by Ranjith BK, 6 Dec 2026 (Drive folder "Indusind-V2-data-nov1st-dec4th-2026"). Window 1 Nov 2026 00:00 IST to 4 Dec 2026 23:59:59 IST (34 days). Data freeze: 2026-12-04 23:59:59 IST, Ranjith BK's recorded cut-off. Counts and dates only; no text.
Built by `scripts/indusind_v4/b8_ingest.py`. Raw files stay in `data/raw/indusind/` (gitignored).

## 1. Rows per source and month (IST)

| Source | Month | Rows | Customer | Bank replies or posts | Earliest | Latest |
|---|---|--:|--:|--:|---|---|
| Play Store | 2026-11 | 2062 | 2062 | 0 | 2026-11-01 00:44 | 2026-11-30 23:44 |
| Play Store | 2026-12 | 629 | 629 | 0 | 2026-12-01 00:07 | 2026-12-04 16:32 |
| App Store | 2026-11 | 64 | 64 | 0 | 2026-11-01 10:18 | 2026-11-30 20:45 |
| App Store | 2026-12 | 29 | 29 | 0 | 2026-12-01 10:03 | 2026-12-04 10:12 |
| X | 2026-11 | 4648 | 2320 | 2328 | 2026-11-01 00:04 | 2026-11-30 23:58 |
| X | 2026-12 | 917 | 526 | 391 | 2026-12-01 00:01 | 2026-12-04 23:59 |
| YouTube | 2026-11 | 407 | 406 | 1 | 2026-11-01 10:08 | 2026-11-30 23:50 |
| YouTube | 2026-12 | 335 | 335 | 0 | 2026-12-01 00:45 | 2026-12-04 22:10 |
| Reddit | 2026-11 | 526 | 526 | 0 | 2026-11-01 02:52 | 2026-11-30 23:53 |
| Reddit | 2026-12 | 172 | 172 | 0 | 2026-12-01 00:36 | 2026-12-04 23:19 |
| Google Maps (branches) | 2026-11 | 44 | 44 | 0 | 2026-11-02 13:14 | 2026-11-30 17:20 |
| Google Maps (branches) | 2026-12 | 5 | 5 | 0 | 2026-12-01 00:04 | 2026-12-04 17:15 |

Rows delivered per file: Play Store 2,691, App Store 93, X 3,991, YouTube 742, Reddit 698, Google Maps (branches) 49.
X backfill (parents of the bank's replies, fetched by id; IV-79): 1,665 rows delivered, 1,574 kept, fetched ['2026-12-07']; all posted before the freeze, so it stands. Likes and replies on these rows are as of the fetch date. Parents that are the bank's own posts are dropped. Never counted in a reply rate: each already has a reply.
- Looked up: 1,837 parent ids (all dated inside the window by the id). Returned: 1,665. Unavailable: 172 (deleted, private or a suspended account; empty on 3 tries; ids in `v2data/x_*/x_unavailable_ids.txt`). Of the returned, 91 were the bank's own replies and are dropped.

## 2. Gaps, jumps and coverage

- **Play Store**: 34 of 34 days have rows; median 69 a day; days above 3× the median: 2026-12-02, 2026-12-03.
- **App Store**: 30 of 34 days have rows; median 3 a day; days with none: 4; days above 3× the median: 2026-12-02.
- **X**: 34 of 34 days have rows; median 186 a day; no sudden jump.
- **YouTube**: 34 of 34 days have rows; median 14 a day; days above 3× the median: 2026-11-21, 2026-12-04.
- **Reddit**: 34 of 34 days have rows; median 18 a day; days above 3× the median: 2026-12-02.
- **Google Maps (branches)**: 24 of 34 days have rows; median 1 a day; days with none: 10; no sudden jump.
- **December is 4 days** (1–4 Dec), so its monthly count is not comparable with November's 30 days.
  - Play Store 2026-12-02: 216 reviews, 86 rated 1–2★; versions 2.8.0 169, none 18, 2.7.0 13. A burst of reviews, not a collector change (same actor and settings across the window).
  - Play Store 2026-12-03: 208 reviews, 58 rated 1–2★; versions 2.8.0 167, none 15, 2.7.0 11. A burst of reviews, not a collector change (same actor and settings across the window).
  - App Store 2026-12-02: 13 reviews, 11 rated 1–2★; versions 2.8.0 12, 1.0.6 1. A burst of reviews, not a collector change (same actor and settings across the window).
- **Play Store reaches the start of the window**: earliest review 2026-11-01 00:44 IST, collected by date with no count cap (`automation-lab/google-play-scraper`, stop by date). Not a capped run.
- **App Store**: only 3 apps had reviews in the window: INDIE by IndusInd Bank 83, INDIE For Business 7, IndusDIRECT Corporate 3. Shown as shares and totals, never as a monthly trend (the newest-first order does not guarantee a complete month). 3 of 93 carry a developer reply.
- **X**: main actor `scrape.badger/twitter-tweets-scraper`, 31 queries × 5 weekly windows; 140 of 155 searches saved results, **15 returned nothing or did not save**. Top-up `xquik/x-tweet-scraper`, 2 runs, 4 tweets found only there. The 2 partial xquik runs left on Apify are not added: the freeze stands.
- **Reddit**: `reddit_filtered.jsonl` only (698 rows, threads that mention IndusInd or Bharat Financial). `reddit_full` and `reddit_not_filtered` are not used.
- **Google Maps**: 49 reviews from 26 of the 49 sampled branches, 7 cities (Bengaluru 14, Mumbai 11, Hyderabad 8, Delhi 7, Pune 5, Kolkata 3, Chennai 1); 24 with text, 25 rating only. Chennai and Kolkata are too small for any city-level statement. Four city searches hit the actor's 40-place limit (Chennai, Hyderabad, Kolkata, Pune): the sample is a sample.
- **YouTube**: official Data API v3; comments on the bank's three channels and on videos found by the queries; comments disabled on 140 videos (skipped).

## 3. Duplicates

- By item id: 0 duplicate ids across 9,838 rows.
- By text (normalised text of 20+ characters, customer items): 180 repeats of an earlier item (YouTube 87, X 58, Reddit 34, Play Store 1); across sources or stores: 0. Repeats are kept in the data and left out of findings.

## 4. Fields present per source (share of rows with a value)

| Field (step 2 needs) | Play Store | App Store | X | YouTube | Reddit | Google Maps (branches) |
|---|--:|--:|--:|--:|--:|--:|
| text | 100% | 100% | 100% | 100% | 91% | 49% |
| date | 100% | 100% | 100% | 100% | 100% | 100% |
| app version | 90% | 100% | 0% | 0% | 0% | 0% |
| rating | 100% | 100% | 0% | 0% | 0% | 100% |
| bank reply | 99% | 3% | 49% | 0% | 0% | 100% |
| reply date | 99% | 3% | 49% | 0% | 0% | 0% |
| post or thread id | 100% | 100% | 100% | 100% | 100% | 100% |
| author (hashed) | 100% | 100% | 100% | 100% | 100% | 0% |
| likes / replies / reach | 100% | 100% | 100% | 100% | 100% | 100% |
| language | 100% | 100% | 100% | 100% | 100% | 100% |

- **Bank reply**: Play carries `reply_text` and `reply_at` on the review (2,677 of 2,691). X carries the bank's replies as their own tweets (`is_bank_reply`, 2,709), joined to the customer tweet by `replied_to_id` / `conversation_id`. App Store has 3 replies. Maps: every review has a stock reply and no reply time. Reddit and YouTube: none from the bank on Reddit; YouTube marks the channel's own replies.
- **Language**: given by Play, X and Maps; detected at ingest for App Store, Reddit and YouTube (method: detected: Unicode script range, then a Hinglish word list (2+ hits = hi-Latn), else en).
- Languages (customer items with text): en 6414, hi-Latn 342, hi 105, in 28, und 27, qme 23, tl 18, ro 11.
- **Reach**: only what the platform returns (X views, likes, reposts, replies; Reddit score; Play thumbs-up; YouTube likes). Followers are never reach.
- **Author handles**: hashed at ingest (first 16 hex of SHA-256); Maps has none by design.

## 5. Out of window, insurers, homonyms and other exclusions

| Source | Rows | Used for findings | Why the rest are out |
|---|--:|--:|---|
| Play Store | 2,691 | 2,685 | non-bank homonym 5; duplicate text 1 |
| App Store | 93 | 92 | non-bank homonym 1 |
| X | 5,565 | 2,097 | bank reply or post (F2 only) 2719; non-bank homonym 217; creator, card-news or bank-news post 112; too little text (mostly handles or links) 101; not English or an Indian language 80; not about the bank 58; investor chatter (kept, excluded) 56; trust and governance (kept, excluded) 40; duplicate text 32; group-company insurer 31; deal or coupon post 22 |
| YouTube | 742 | 199 | not about the bank 531; too little text (mostly handles or links) 3; non-bank homonym 3; duplicate text 2; creator, card-news or bank-news post 2; bank reply or post (F2 only) 1; no text 1 |
| Reddit | 698 | 309 | not about the bank 258; no text 60; duplicate text 22; bot message 20; creator, card-news or bank-news post 8; deal or coupon post 8; group-company insurer 8; investor chatter (kept, excluded) 4; too little text (mostly handles or links) 1 |
| Google Maps (branches) | 49 | 24 | rating only (star mix and branch counts only) 25 |
| **All** | **9,838** | **5,406** | |

- Out of window: 0 rows. Group-company insurer: 40 rows (insurer apps were excluded at collection; these are mentions in posts). Non-bank homonym: 236. Investor chatter: 135. Trust and governance: 68 (both stay in the data, excluded from findings).

## 6. Verdict

No blocking gap: every source reaches the start of the window, Play is collected by date with no count cap, all six files are present, and the bank's reply is present for Play (with time) and X (as reply tweets, with time). Known limits, carried into every finding: App Store is small (93) and shown as totals and shares only; Maps is a 49-review sample with stock replies and no reply time; 15 of 155 X searches came back empty.
