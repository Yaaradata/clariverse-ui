"""The twelve checks of the data contract §7, run on data/out/natwest_v3/bundle.json. Exit 1 on any failure.

Run: python scripts/natwest_v3/check_v3.py            (the fixture for check 4 runs every time and must trip)
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys

import lint_v3
import public_layer
from common import OUT, MAX_WORDS

B = json.loads((OUT / "bundle.json").read_text(encoding="utf-8"))
FAILS: list[str] = []


def check(n, ok, msg):
    print(f"[{'ok' if ok else 'FAIL'}] {n}. {msg}")
    if not ok:
        FAILS.append(f"{n}. {msg}")


pats = B["patterns"]
by = {p["id"]: p for p in pats}

# 1. Strip counts and brief columns.
s = B["strip"]
with_owner = sum(1 for p in pats if p["status"] in ("needs_executive", "owner_reviewing", "colleague_review", "owner_informed"))
chan = next(w for w in B["retail"]["widgets"] if w["id"] == "channels")
ch_total = sum(r["contacts"] for r in chan["rows"])
ch_full = sum(r["contacts"] for r in chan["byPeriod"]["full"]["rows"])
open_same = all(a["open48"] == f["open48"] for a, f in zip(chan["rows"], chan["byPeriod"]["full"]["rows"]))
acting = len(B["columns"]["breaking"]) + len(B["columns"]["hot"])
check(1, s["moving"] == len(pats) == 11 and s["ownerActing"] == acting == 5 and s["needYou"] == len(B["columns"]["breaking"]) == 2
      and [len(B["columns"][k]) for k in ("breaking", "hot", "stable")] == [2, 3, 6] and s["contacts"] == ch_total
      and s["byPeriod"]["full"]["contacts"] == ch_full and ch_full > ch_total and open_same
      and all(w["byPeriod"]["full"].get("action") is None and "previous period" not in w["byPeriod"]["full"]["insight"]
              for w in B["retail"]["widgets"] if "byPeriod" in w),
      f"strip {s['contactsLabel']} (full window {s['byPeriod']['full']['contactsLabel']}) · {s['themes']} · {s['moving']} · {s['withOwner']} · {s['needYou']}; "
      "columns 2/3/6; first figure = channel total in both periods; open stock unchanged; no 'vs previous' in the full window")

# 2. Computed grids equal the page-spec tables.
S, Bd, Se, Q = "strain", "building", "settling", "quiet"
EXPECT_BRAND = {"clear": [S, S, Bd, Se, Q], "there": [S, S, Q, Q, Q], "works": [S, Q, Q, Q, Q], "safe": [Bd, Bd, Bd, Q, Q], "value": [Q] * 5}
EXPECT_PRODUCT = {"clear": [Q, S, Q, Q, Q], "there": [Q, Q, S, Q, Q], "works": [S, Q, "fixed", Q, Q], "safe": [Q, Q, Q, Q, Bd], "value": [Q] * 5}
got_b = {r["promiseId"]: [c["state"] for c in r["cells"]] for r in B["grids"]["brand"]}
got_p = {r["promiseId"]: [c["state"] for c in r["cells"]] for r in B["grids"]["product"]}
check(2, got_b == EXPECT_BRAND and got_p == EXPECT_PRODUCT, "promise grids equal P1-D and PB-A")

# 3. Derived days earlier.
check(3, (by["p01"].get("daysEarlier"), by["p02"].get("daysEarlier"), by["p04"].get("daysEarlier")) == (4, 14, 12), "daysEarlier p01 4 · p02 14 · p04 12")


# 4. Public figures recompute from the crawl; a fixture with one altered record must fail.
def recompute(mutate=None):
    rows = public_layer.load()
    if mutate:
        mutate(rows)
    items = [r for r in public_layer.on_topic(rows) if public_layer.OLDER_DEVICE.search(public_layer.text_of(r))]
    c = sum(1 for r in items if r["_day"] == dt.date(2026, 11, 12))
    app = [r for r in public_layer.on_topic(rows) if r["source"] == "appstore" and r.get("app_name") == "NatWest app"]
    window = [r for r in app if r.get("rating")]
    five = round(100 * sum(1 for r in window if r["rating"] == 5) / len(window))
    return c, five


def same(fig):
    return fig == (B["publicFacts"]["p01"]["countOnAbove"], int(re.search(r"(\d+)%", by["p07"]["rowText"]).group(1)))


def alter(rows):
    hit = next(r for r in rows if r["_day"] == dt.date(2026, 11, 12) and public_layer.OLDER_DEVICE.search(public_layer.text_of(r)))
    hit["_day"] = dt.date(2026, 11, 11)


check(4, same(recompute()) and not same(recompute(alter)), "public figures recompute from the crawl; the altered-record fixture trips")

# 5. No author, handle, URL or thread id in the payload.
raw = json.dumps(B, ensure_ascii=False)
bad_keys = re.findall(r'"(author[_a-z]*|handle|url|thread_id|parent_id)"\s*:', raw)
check(5, not bad_keys and "http" not in raw and "[handle]" not in raw, "no author, handle, URL or thread id in the bundle")

# 6. Public quotes: 20 words or fewer.
quotes = re.findall(r'\{"id": "q[0-9a-f]{8}"[^{}]*?"text": "((?:[^"\\]|\\.)*)"', raw)
long_q = [q for q in quotes if len(q.split()) > MAX_WORDS]
check(6, quotes and not long_q, f"{len(quotes)} public quotes, all {MAX_WORDS} words or fewer")

# 7. p02 series: within range before 22/10 for every brand; Ulster Bank within range until 04/11.
p02 = B["stories"]["p02"]["steps"][0]["picture"]["series"]
pre = [x for x in p02 if x["date"] < "2026-10-22" and not (34 <= x["value"] <= 42)]
ub = [x for x in p02 if x["brandId"] == "ulster" and x["date"] <= "2026-11-04" and not (34 <= x["value"] <= 42)]
check(7, not pre and not ub, "p02 within 34–42 before 22 Oct; Ulster Bank within range until 4 Nov")

# 8. No owner-entered date in known dates.
kd = B["stories"]["p02"]["steps"][0]["picture"]
check(8, all(k["date"] != o["date"] for k in kd["knownDates"] for o in kd["ownerDates"]), "owner-entered dates are not known dates")

# 9. Dates fall on the weekday the spec states.
WD = {"2026-11-13": 4, "2026-11-08": 6, "2026-11-12": 3, "2026-11-16": 0, "2026-10-22": 3, "2026-10-26": 0, "2026-10-27": 1,
      "2026-11-17": 1, "2026-11-03": 1, "2026-11-05": 3, "2026-11-09": 0, "2026-09-28": 0, "2026-09-30": 2, "2026-10-12": 0,
      "2026-11-20": 4, "2026-10-19": 0, "2026-10-20": 1}
check(9, all(dt.date.fromisoformat(k).weekday() == v for k, v in WD.items()), "every spec date falls on its stated weekday")

# 10. No internal figure equals a value NatWest has published (vocabulary §8 list).
PUBLISHED = ["255k", "239k", "255,000", "239,000", "NPS 25", "12th of 17"]
check(10, not any(p in raw for p in PUBLISHED), "no internal figure matches the published-values list")

# 11. UK-only lint.
lint = lint_v3.run()
check(11, not lint, f"lint_v3: {len(lint)} hit(s)")

# 12. Every Ask LisN intent answers from the bundle.
ok12 = len(B["ask"]) >= 12 and all(i["answer"] or i["show"].startswith("step:") or i["show"].startswith("grid_row") for i in B["ask"])
check(12, ok12, f"{len(B['ask'])} Ask LisN intents, each answering from the bundle")

print(f"\ncheck_v3: {12 - len(FAILS)} of 12 passed")
sys.exit(1 if FAILS else 0)
