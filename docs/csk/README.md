# CSK auction brief

Industry `csk` on `/role-based`, one role, opening `/csk-pulse`. Five screens: morning brief, follow a question,
player by player, CSK and the others, who does what.

## Demo 1 story screens

`/csk-pulse-demo1` is the meeting demo: opening, three stories, "one we would leave alone", Thursday, close. It is separate
from the five screens and holds no sample data. Keys: right, space or click for next, left for back, Esc to close, 1 2 3 for
stories, H, T, and D to hide the picked card on the opening.

    python scripts/csk/build_demo1.py                             review copy, unchecked items tagged in red
    python scripts/csk/build_demo1.py --ready <folder> --final    meeting copy, from the files in "2 Ready for Usha"
    python scripts/csk/test_demo1.py
    node scripts/csk/export_demo1.mjs <tools folder> <output folder>    one offline HTML file, and a PDF

- The final copy keeps only items with `original_checked` true, `approved_by` filled, a date, and no unread translation.
- Wording, added leads and the order of evidence are in `data/seed/csk/demo1/overlay.json`. Step sentences go in `statements`.
- `source_checks.json` in the same folder holds the result of checking each source page (22 Dec 2026; Reddit posts were checked against text a person copied, because Reddit blocks automated reading) and the corrected wording. It sets `original_checked` for items that match. It never approves.
- `approvals.json` holds who approved which checked items, and the approved wording. If the wording changes, the item needs approving again.
  Set `thursday.rechecked_on` after checking the fixtures. `show_screen: false` turns Story 3 into a card only.
- Ranjith BK's files are read as they are from a folder outside the repo (`D:/office/CSK-crawl/ready`). `ready` in `overlay.json`
  says how those steps and sides fit ours: "supports" in Story 2 reactions and the purse means the opposite of ours. Fans' own words are dropped.
- Counts need `question`, `discovery_id`, `step`, `comments`, `people`, `threads`, and the same three `_without_largest`.
  A label other than "Editorial idea" is refused until its counts and `stories.<id>.checks_done` support it.
- `/csk-pulse-demo1/data` is for the team only: every crawl record and where it went, and every point of the brief. It reads
  `data/out/csk/crawl_map.json`, which stays out of git (a copy is in Drive, "3 Analysis"). Without it the page is a 404.

## Sample data (not in use now that the crawl is loaded)

    python scripts/csk/build_csk.py --sample

This fills every fan slot with made-up posts (`scripts/csk/make_sample.py`) through the same importer the crawl uses. Every
screen shows a banner, and every panel with a sample figure is tagged. Auction, purse and match facts are always the
sourced public ones. Loading the crawl replaces all of the sample; the two cannot be mixed. Before showing the screens to
CSK, run `python scripts/csk/check_csk.py --live`: it fails while any sample data is loaded.

## Load the fan crawl

Keep the crawl folder outside the repo. It needs the CSV or JSONL files with the fields of the crawl brief, section 16.

The 22 Dec crawl came as raw JSONL with other field names. It is loaded now. To load it again, for example when more
comments arrive, put the new files in the raw folder and convert first:

    python scripts/csk/convert_crawl.py D:/office/CSK-crawl/raw D:/office/CSK-crawl/converted

The converter's notes say whose page counts as a CSK community, and that abuse is caught by a word list, not a model.
`partial` in `decisions.json` is the line on screen that says what was only part collected. While it is set, no question can
be rated "High". Clear it only when every post has been collected.

1. Build with the crawl, and write a list of quotes to read:

       python scripts/csk/build_csk.py --crawl D:/office/CSK-crawl/converted --cutoff 2026-12-22T21:39 --review D:/office/CSK-crawl/review.csv

2. Read the posts, then edit `data/seed/csk/decisions.json`:
   - `confirmed`: `{"missing-role": true}` or `false`. This sets the headline on the morning brief.
   - `leads`: the three signals on the morning brief: one explain, one make, one hold.
   - `answered`: `Answered`, `Partly answered`, `Still open` or `Not one to answer`, after reading CSK's own posts.
   - `quotes`: post ids from the review file, each with `signal`, `side` (`asks` or `opposite`) and `checkedBy`. A quote
     not in English also needs `lang` and `gloss`, its English meaning. Read every quote for names the importer cannot spot.
3. Run step 1 again, then `python scripts/csk/check_csk.py --live`. It fails if a day since 16 Dec has no posts, there is too
   little Tamil, or a lead signal has no decision, quote or opposite view.
4. Rebuild and restart the app: the pages read the bundle at build time.

With neither `--crawl` nor `--sample`, no fan count, quote or verdict is shown. A platform missing from the crawl is named
as "Not covered". A quote links to its original only when the address carries no handle.

### Scorecards

An optional `player_form.csv` in the crawl folder replaces a player's figures: `player`, `date`, `opponent`, `runs`, `balls`,
`not_out`, `wickets`, `runs_conceded`, `overs`, `status`, `scorecard_url`. Dates run from 16 Dec to the cutoff. Official
sites are tagged "scorecard", known cricket sites "reported"; other links are skipped with a message.

## Rules in the importer

- `toxicity_flag`: the column must be there. Empty, 0, false, no or none means clean. Any other value is treated as abusive, and listed in the output.
- `account_group` describes the account that wrote the post, not the page it was found on. Only empty, `fan`, `fan_club`,
  `fan_meme` and `search` count as fans. Agree this with whoever runs the crawl, or comments on press pages are lost.
- A quote is refused, not repaired, if it may still name an account, or holds its author's name.
- A day since 16 Dec with under a fifth of the usual posts counts as missing.
- The build stops if the newest post is more than six hours older than the cutoff.

- Counts are posts in CSK's own fan communities. Other teams' and neutral spaces are counted apart.
- Left out: duplicates, press, sponsors, official posts and anything flagged as abusive.
- No share or verdict below 30 posts, or if one thread carries the result.
- The tests (role share 20%, purse rise 1.25 times, beyond price 50%) are our starting points. Edit them in `signals.json`.
- Topics come from keywords in `signals.json`, so read the posts before confirming a signal.

## Facts

`data/seed/csk/facts.json` holds each public figure with its source. `python scripts/csk/test_csk.py <empty folder>` tests
the importer on made-up rows and never writes to the repo.

## Before committing

- `data/out/` can be ignored on your machine. Add the bundle with `git add -f data/out/csk/bundle.json`, or the deploy fails.
- A note on this machine says the repo is public. Check that before committing a bundle that holds fan counts or quotes.

## People counts (added 23 Dec)

- `wish` in `signals.json`: how many people named each player in CSK communities, 1 Dec to the start of the auction. Each
  person counts once per player. The patterns catch common spellings, so treat the figures as close, not exact. Before
  changing the list, look for other names fans use: a missing name makes the ranking wrong.
- `note` on a signal: how many people said something, under given posts (`in`) or since a date (`from`).
- Live chat is not counted. It mixes fans of every team, some people paste one message many times, and the largest streams stop at about 5,000 messages.

## CSK's own posts and fans' own sides (added 23 Dec)

- `own` in `signals.json`: CSK's main Instagram account only. `players` says how each player is named in CSK's posts; a post
  naming more than one of them belongs to no one. `choose` lists the posts that ask fans to name or choose a player. "Pick
  your 6" (15 Dec) is left out on purpose: it offered a prize. Quizzes and guess-who posts are not in the list, and they
  drew about the usual comments.
- A usual post is the median of the account's other posts since 1 Dec. Likes and comments are as they stood in the crawl.
- `lineups`: a side counts when one post names 9 to 14 of the CSK players listed. Only a person's latest side is kept.
- `moved`: people raising each topic out of everyone commenting in CSK communities, in each period since the auction.
- Cards and "Who does what" count posts since 16 Dec. Question pages also show the total since 1 Dec.
- The headline about fans' own sides shows only while the data supports it: the money share has more than halved and the
  share writing a side has grown.
