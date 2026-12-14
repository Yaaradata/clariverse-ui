"""NatWest LiSN Business Banking demo (brief 02, 7 Dec 2026): crawl file -> data/out/natwest_bb/bundle.json.

Every public figure on the screens is computed here from the crawl file; nothing public is typed by hand (brief §2).
Internal figures are the brief's §6 values, verbatim, and nothing else (brief §6).

Base: items tagged business_customer == "yes" (the crawl's own tally base, 94 of 102). Scenario tallies count negative
and neutral items only, as the crawl tally does (NW-D118). Weeks run back from the last crawl day: 1-7 Dec is "this
week" (NW-D119).

Run from the repo root:  python scripts/natwest_bb/build_bb.py
"""

from __future__ import annotations

import collections
import csv
import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "natwest" / "business_banking"
CRAWL = RAW / "combined-data" / "natwest_v2_lisn_items_2026-11-07_2026-12-07.jsonl"
TALLY = RAW / "data-crawl-build-reports" / "tally.json"
# Brief 01 s.4 fixed documents, delivered 11 Dec 2026 (Demos / V5 - Business Banking / Data / fixed-documents).
FIXED = RAW / "fixed-documents" / "fixed_documents.json"
FOS = RAW / "fixed-documents" / "ombudsman_decisions.csv"
OUT = ROOT / "data" / "out" / "natwest_bb" / "bundle.json"

START = dt.date(2026, 11, 7)
END = dt.date(2026, 12, 7)

DOORS = [
    ("natwest", "NatWest business account and app", "NatWest business account and app"),
    ("mettle", "Mettle", "Mettle"),
    ("tyl", "Tyl", "Tyl"),
    ("freeagent", "FreeAgent", "FreeAgent"),
    ("service", "Service", "Service (phone, chat, branch, relationship manager)"),
]
JOBS = [
    ("open", "Open an account"),
    ("paid", "Get paid"),
    ("pay", "Pay and move money"),
    ("compliant", "Stay compliant (tax and reviews)"),
    ("help", "Get help"),
]
SOURCE_LABEL = {
    "trustpilot": "Trustpilot",
    "appstore": "App Store",
    "playstore": "Google Play",
    "reddit": "Reddit",
    "x": "X",
    "mse": "MoneySavingExpert forum",
}
OWNERS = [
    "Onboarding lead",
    "Customer due diligence lead",
    "Tyl operations lead",
    "Digital lead",
    "Service lead",
    "Business Banking product lead",
]

# Brief §6, verbatim. Do not add other internal figures.
INTERNAL = {
    "a_contacts": {"label": "“Where is my application” contacts", "value": "1.6 times usual", "ratio": 1.6},
    "a_switch": {
        "label": "Applicants waiting over 10 days who then open another NatWest Group business account",
        "value": "between 1 in 20 and 1 in 10",
        "lo": 0.05,
        "hi": 0.10,
    },
    "b_weeks": [
        {"label": "4 weeks before", "value": "1.1x", "ratio": 1.1},
        {"label": "3 weeks before", "value": "1.3x", "ratio": 1.3},
        {"label": "2 weeks before", "value": "1.9x", "ratio": 1.9},
        {"label": "Deadline week", "value": "2.4x", "ratio": 2.4},
    ],
    "b_share": "about half",
    "decisions": [
        {
            "decision": "Two review-form questions reworded.",
            "owner": "Customer due diligence lead",
            "result": "Reports at the next deadline week.",
            "pattern": "b",
        },
    ],
}

PRAISE_LABEL = {
    "easy to use": "easy to use",
    "general praise": "general praise",
    "helpful support": "helpful support",
}

REMOVED = re.compile(r"Ulster|Royal Bank|Coutts|Rooster|\bRBS\b", re.I)


def day(s: str) -> dt.date:
    return dt.date.fromisoformat(s)


def dlabel(d: dt.date, weekday: bool = False) -> str:
    s = f"{d.day} {d.strftime('%b %Y')}"
    return f"{d.strftime('%a')} {s}" if weekday else s


def short(d: dt.date) -> str:
    return f"{d.day} {d.strftime('%b')}"


def weeks() -> list[dict]:
    """Weeks back from the last crawl day; the first is the part week left at the start of the window."""
    out = []
    end = END
    while end >= START:
        start = max(START, end - dt.timedelta(days=6))
        out.append({"start": start, "end": end})
        end = start - dt.timedelta(days=1)
    out.reverse()
    for i, w in enumerate(out):
        days = (w["end"] - w["start"]).days + 1
        w["full"] = days == 7
        w["label"] = f"{short(w['start'])} to {short(w['end'])}"
        w["id"] = f"w{i + 1}"
    return out


WEEKS = weeks()


def week_of(d: dt.date) -> str:
    for w in WEEKS:
        if w["start"] <= d <= w["end"]:
            return w["id"]
    raise ValueError(d)


def sentences(t: str) -> int:
    return len([s for s in re.split(r"(?<=[.!?])\s+", t.strip()) if s])


def load() -> list[dict]:
    rows = [json.loads(x) for x in CRAWL.read_text(encoding="utf-8").splitlines() if x.strip()]
    for r in rows:
        d = day(r["posted_date"])
        assert START <= d <= END, r["id"]
        r["_d"] = d
        r["_w"] = week_of(d)
    return rows


def quote(r: dict, job: bool = False) -> dict:
    q = r["quote"].strip()
    assert sentences(q) <= 2, (r["id"], q)
    assert not REMOVED.search(q), r["id"]
    out = {
        "text": q,
        "source": SOURCE_LABEL[r["source"]],
        "date": r["posted_date"],
        "dateLabel": dlabel(r["_d"]),
        "url": r["url"],
    }
    if job:
        out["job"] = r["job"]
    return out


def weekly(items: list[dict]) -> list[dict]:
    c = collections.Counter(r["_w"] for r in items)
    return [{"id": w["id"], "label": w["label"], "full": w["full"], "count": c.get(w["id"], 0)} for w in WEEKS]


def rising(items: list[dict]) -> dict:
    """Brief §2: this week against the average of the previous three weeks."""
    wk = weekly(items)
    this = wk[-1]["count"]
    prev = [w["count"] for w in wk[-4:-1]]
    avg = sum(prev) / 3
    return {"this": this, "prevAvg": round(avg, 1), "rising": this > avg}


def in_period(rows: list[dict], period: str) -> list[dict]:
    if period == "7d":
        return [r for r in rows if r["_w"] == WEEKS[-1]["id"]]
    return rows


def tally_items(rows: list[dict], sc: str) -> list[dict]:
    """The crawl tally's rule: negative and neutral items only (X carries no tone, so it is out)."""
    return [r for r in rows if r["scenario"] == sc and r["tone"] in ("negative", "neutral")]


def top(counter: collections.Counter) -> tuple[str, int]:
    best = sorted(counter.items(), key=lambda kv: (-kv[1], kv[0]))
    return best[0] if best else ("", 0)


def cell_state(items: list[dict]) -> str:
    """Grid rule (NW-D121): fewer than five public items stay Quiet; otherwise by the negative share among toned items."""
    if len(items) < 5:
        return "quiet"
    toned = [r for r in items if r["tone"]]
    neg = [r for r in toned if r["tone"] == "negative"]
    pos = [r for r in toned if r["tone"] == "positive"]
    share = len(neg) / max(1, len(toned))
    if share >= 0.5 and rising(neg)["rising"]:
        return "strain"
    if share >= 0.3:
        return "building"
    if len(pos) / max(1, len(toned)) >= 0.5:
        return "good"
    return "quiet"


PATTERN_CELL = {
    ("paid", "mettle"): "m",
    ("pay", "mettle"): "m",
    ("compliant", "natwest"): "b",
    ("compliant", "freeagent"): "d",
}
INTERNAL_CELL = {("open", "mettle"), ("compliant", "natwest")}


def screen1(rows: list[dict], period: str) -> dict:
    rs = in_period(rows, period)
    grid = []
    for jid, jlabel in JOBS:
        cells = []
        for did, dname, _ in DOORS:
            items = [r for r in rs if r["job"] == jlabel and r["door"] == dname]
            neg = [r for r in items if r["tone"] == "negative"]
            th = collections.Counter(r["theme"] for r in items if r["theme"])
            t, tn = top(th)
            cells.append(
                {
                    "door": did,
                    "items": len(items),
                    "negative": len(neg),
                    "state": "pattern" if PATTERN_CELL.get((jid, did)) in ("m", "b") else cell_state(items),
                    "public": len(items) > 0,
                    "internal": (jid, did) in INTERNAL_CELL,
                    "topTheme": t,
                    "topThemeCount": tn,
                    "pattern": PATTERN_CELL.get((jid, did)),
                    # change 8: the side panel's quotes, negative first, newest first, at most two sentences
                    "quotes": [
                        quote(r)
                        for r in sorted(items, key=lambda r: (r["tone"] != "negative", -r["_d"].toordinal()))
                        if sentences(r["quote"]) <= 2 and 25 <= len(r["quote"]) <= 200 and not REMOVED.search(r["quote"])
                    ][:2],
                }
            )
        grid.append({"job": jid, "label": jlabel, "cells": cells})

    voice = []
    for did, dname, _ in DOORS:
        items = [r for r in rs if r["door"] == dname]
        toned = [r for r in items if r["tone"]]
        neg = [r for r in toned if r["tone"] == "negative"]
        neg_rep = [r for r in neg if r["company_replied"] in ("yes", "no")]
        replied = [r for r in neg_rep if r["company_replied"] == "yes"]
        t, tn = top(collections.Counter(r["theme"] for r in items if r["theme"]))
        voice.append(
            {
                "door": did,
                "items": len(items),
                "toned": len(toned),
                "negative": len(neg),
                "negReplyBase": len(neg_rep),
                "negReplied": len(replied),
                "topTheme": t,
                "topThemeCount": tn,
            }
        )
    wk = weekly(rs)
    full_weeks = [w for w in wk if w["full"]]
    busiest = sorted(full_weeks, key=lambda w: (-w["count"], w["id"]))[0] if period == "full" else None

    pos = [r for r in rs if r["tone"] == "positive"]
    pt, pn = top(collections.Counter(r["theme"] for r in pos if r["theme"]))
    pdoor, pdn = top(collections.Counter(r["door"] for r in pos if r["theme"] == pt))

    a = tally_items(rs, "A")
    b = tally_items(rs, "B")
    d = tally_items(rs, "D")
    m = [r for r in rs if r["door"] == "Mettle" and LIMIT_RE.search(r["text"])]
    return {
        "items": len(rs),
        "grid": grid,
        "voice": voice,
        "busiest": (
            {"label": busiest["label"], "count": busiest["count"], "of": sum(w["count"] for w in full_weeks)}
            if busiest
            else None
        ),
        "stable": {"theme": pt, "count": pn, "positive": len(pos), "door": pdoor, "doorCount": pdn},
        "cards": {"a": len(a), "b": len(b), "d": len(d), "m": len(m)},
    }


def fixed() -> dict[str, dict]:
    """The fixed-documents capture, keyed by item number ("1" Mettle wait ... "7" Tyl)."""
    d = json.loads(FIXED.read_text(encoding="utf-8"))
    return {str(it["item"]): it for it in d["items"]}


def mettle_stated(fx: dict[str, dict]) -> dict:
    """2.2 What changed: Mettle's own published review time, verbatim, with page and capture dates (NW-D129)."""
    it = fx["1"]
    kv = it["key_values"]
    faq = next(
        v for u, v in kv["faq_articles"].items() if "how-long-does-it-take" in u
    )
    caps = sorted({c["captured_uk"][:10] for c in it["sub_captures"]} | {"2026-12-07"})
    return {
        "days": int(kv["onboarding_stated_days"]),
        "sentence": kv["onboarding_sentence_verbatim"],
        "notice": kv["onboarding_delay_notice_verbatim"],
        "page": "Mettle, “Onboarding times” page",
        "url": it["source_url"],
        "faqSentence": faq["wait_sentence_verbatim"].split(" Your review")[0],
        "faqHours": int(re.search(r"(\d+) hours", faq["wait_sentence_verbatim"]).group(1)),
        "faqUrl": next(u for u in kv["faq_articles"] if "how-long-does-it-take" in u),
        "faqPage": "Mettle help centre, “How long does it take until applications are reviewed?”",
        "captured": [dlabel(day(c)) for c in caps],
        "rechecked": dlabel(day(METTLE_LIVE_RECHECK)),
    }


def fos_decisions() -> dict:
    """3.3 Published decisions (NW-D129): decisions on NatWest or Mettle business accounts where a review led to a block
    or restriction, decided in the last 24 months; upheld and not upheld alike, newest first, at most ten."""
    with FOS.open(encoding="utf-8-sig", newline="") as f:
        allrows = list(csv.DictReader(f))
    picked = []
    for r in allrows:
        if r["in_window_since_2024_12"] != "yes":
            continue
        if not re.search(r"\breview\b", r["summary"], re.I):
            continue
        line = r["summary"].split(";")[0].split(", leading to")[0].strip().rstrip(".") + "."
        picked.append(
            {
                "ref": r["reference"],
                "date": dt.datetime.strptime(r["decision_date"], "%d %b %Y").date().isoformat(),
                "dateLabel": r["decision_date"],
                "upheld": r["outcome"] == "Upheld",
                "outcome": r["outcome"],
                "summary": line.replace("GBP ", "£"),
                "url": r["link"],
                "mettle": "mettle" in r["topics_matched"],
            }
        )
    picked.sort(key=lambda x: x["date"], reverse=True)
    picked = picked[:10]
    assert 6 <= len(picked) <= 10, len(picked)
    assert any(x["upheld"] for x in picked) and any(not x["upheld"] for x in picked)
    return {
        "rows": picked,
        "shown": len(picked),
        "upheld": sum(x["upheld"] for x in picked),
        "found": len(allrows),
        "foundUpheld": sum(r["outcome"] == "Upheld" for r in allrows),
        "inWindow": sum(r["in_window_since_2024_12"] == "yes" for r in allrows),
        "inWindowUpheld": sum(r["in_window_since_2024_12"] == "yes" and r["outcome"] == "Upheld" for r in allrows),
    }


# Change list 03 (14 Dec 2026): no SYNTHETIC panel anywhere. Card D's example, the feature row and the synthetic Ask
# answers are gone; the Ask bar is hidden (it cannot answer brief 02's pre-loaded question).

# Pattern M, "Outgrowing Mettle: move up, or move out?" (doc 04, Ranjith M, 14 Dec 2026). Replaces change 3 (the
# Mettle waits row); the waits become one line inside M2. Every M2 tile is copied word for word from a page, with its
# capture date; a limit not found on the pages is left out (doc 04 §5). Checked live on 14 Dec 2026: "one account per
# person" is contradicted ("Up to five accounts can be opened per person"), and "NatWest products not available" has
# no verbatim sentence, so both tiles are out.
METTLE_LIMITS = [
    {
        "title": "Sole traders and limited companies with up to two owners; one owner has access",
        "text": "Mettle is for sole traders and limited companies with up to two owners. Only one owner can access the account.",
        "page": "NatWest, Mettle mobile account",
        "url": "https://www.natwest.com/business/bank-accounts/mettle-mobile-account.html",
        "fixed": "2",  # the 11 Dec capture holds the same sentence (who_it_is_for_verbatim)
        "captured": "2026-12-14",
    },
    {
        "title": "No outbound international payments",
        "text": "We don’t currently offer outbound international payments",
        "page": "Mettle help centre, “Can I send an international payment?”",
        "url": "https://faqs.mettle.co.uk/en/articles/16296621-can-i-send-an-international-payment",
        "captured": "2026-12-14",
    },
]
# Doc 04 §5 M3: items where the theme is a Mettle limit (paying abroad, a second account, changing to a limited
# company, adding an owner). Matched on the item text, Mettle door, business customers only.
LIMIT_RE = re.compile(
    r"international payment|paying abroad|pay(?:ing)? a supplier abroad|foreign currenc|\b(?:USD|EUR)\b|"
    r"second (?:business )?account|incorporated as a Ltd|from sole trader to (?:a )?limited|add(?:ing)? an? (?:owner|director)",
    re.I,
)
# Doc 04 §6: the only synthetic values allowed, shares only, word for word.
M_SYNTH_CAPTION = (
    "Synthetic example to show the shape of this view. Not Mettle or NatWest data. Replaced by measured figures in the test."
)
M_SIGNS = [
    {"label": "Asks about paying a supplier abroad", "value": "about 1 in 20", "share": 1 / 20},
    {"label": "Starts taking card payments", "value": "about 1 in 25", "share": 1 / 25},
    {"label": "Asks for a second account", "value": "about 1 in 30", "share": 1 / 30},
    {"label": "Changes from sole trader to limited company", "value": "about 1 in 40", "share": 1 / 40},
    {"label": "Adds a third owner", "value": "about 1 in 100", "share": 1 / 100},
]
M_NEXT90 = [
    {"label": "Move up to a NatWest business account", "value": "about 1 in 10", "share": 0.1},
    {"label": "Stay, with activity falling away", "value": "about 4 in 10", "share": 0.4},
    {"label": "Stay, unchanged", "value": "about 5 in 10", "share": 0.5},
]

# Mettle's two pages, opened again live on the day of the change list (change 12): both still read as captured.
METTLE_LIVE_RECHECK = "2026-12-14"

# "More views we can build" (change 15): example layouts, illustrative ratios and shares only, no counts, no pounds,
# no case references. Shown behind a banner on a screen reached from the rail only.
MORE_VIEWS = {
    "banner": "Example layouts. Illustrative. Built from your data in the test.",
    "channels": {
        "title": "How are businesses reaching us, by channel",
        "rows": [
            {"label": "Phone", "share": 38, "vsUsual": "1.1x usual"},
            {"label": "Cora chat", "share": 21, "vsUsual": "1.3x usual"},
            {"label": "Mettle in-app chat", "share": 14, "vsUsual": "1.6x usual"},
            {"label": "Secure message", "share": 12, "vsUsual": "about usual"},
            {"label": "Relationship manager", "share": 9, "vsUsual": "about usual"},
            {"label": "Branch and business centre", "share": 6, "vsUsual": "0.9x usual"},
        ],
        "note": "Share of business contacts by channel this week, against the average of the three weeks before.",
    },
    "repeat": {
        "title": "Which issues bring businesses back",
        "rows": [
            {"label": "Business profile review", "share": 34},
            {"label": "Application status", "share": 29},
            {"label": "Payments held or returned", "share": 22},
            {"label": "Online banking access", "share": 15},
        ],
        "note": "Share of contacts on each issue that are a repeat within 7 days.",
    },
    "ages": {
        "title": "Complaints by age",
        "rows": [
            {"label": "Under 2 weeks", "share": 46},
            {"label": "2 to 4 weeks", "share": 31},
            {"label": "4 to 8 weeks", "share": 17},
            {"label": "Over 8 weeks", "share": 6},
        ],
        "note": "Share of open business complaints by age.",
    },
    "call": {
        "title": "Businesses to call today",
        "rows": [
            {"group": "Review deadline in 7 days, form not started", "share": "about 1 in 3 of those due", "owner": "Customer due diligence lead"},
            {"group": "Applied over 10 days ago, no decision", "share": "about 1 in 8 of applicants", "owner": "Onboarding lead"},
            {"group": "Card payout held over 2 days", "share": "about 1 in 50 of merchants", "owner": "Tyl operations lead"},
        ],
        "note": "Groups, not names: the test produces the list inside your environment.",
    },
}


def ask_intents(rows: list[dict], a: list[dict], fos: dict, fx: dict, stated: dict) -> dict:
    """Ask LiSN (NW-D130): prepared questions, keyword-matched in the browser, no model call. Real answers are computed
    from the crawl and the fixed documents; where neither can answer, the answer is a labelled synthetic example. The
    Making Tax Digital question is not offered: the crawl cannot answer it."""
    toned = collections.defaultdict(lambda: [0, 0])
    for r in rows:
        if r["tone"]:
            toned[r["door"]][0] += 1
            toned[r["door"]][1] += r["tone"] == "negative"
    worst = sorted(((n / t, d, n, t) for d, (t, n) in toned.items() if t >= 5), reverse=True)[0]
    pos = [r for r in rows if r["tone"] == "positive"]
    praise = collections.Counter(r["theme"] for r in pos if r["theme"]).most_common(3)
    pt, pn = praise[0]
    pdoor, pdn = top(collections.Counter(r["door"] for r in pos if r["theme"] == pt))
    good_q = [
        quote(r)
        for r in sorted(pos, key=lambda r: r["_d"])
        if r["theme"] == pt and r["door"] == pdoor and 40 <= len(r["quote"]) <= 160 and sentences(r["quote"]) <= 2
    ][-2:]
    tyl = [r for r in rows if r["door"] == "Tyl"]
    tyl_pos = sum(r["tone"] == "positive" for r in tyl)
    tyl_c = len(tally_items(rows, "C"))
    settle = fx["7"]["key_values"]["settlement_promise_home_verbatim"]
    neg = collections.Counter(r["theme"] for r in rows if r["tone"] == "negative" and r["theme"]).most_common(3)
    intents = [
        {
            "id": "mettle",
            "question": "Why are Mettle applicants unhappy?",
            "keywords": ["mettle", "applicants", "application", "wait", "waiting", "unhappy", "apply"],
            "layer": "public",
            "answer": (
                f"Mettle's onboarding page says {stated['days']} days on average; its help centre says around "
                f"{stated['faqHours']} hours. {len(a)} public items describe a slow, stalled or refused application."
            ),
            "points": [],
            "quotes": [quote(r) for r in sorted(a, key=lambda r: r["_d"])][:2],
            "builtFrom": "posts and reviews, 7 Nov to 7 Dec 2026; Mettle onboarding page",
            "link": "/signal-brief-bb/pattern/a",
        },
        {
            "id": "fos",
            "question": "What do Financial Ombudsman Service decisions say about business profile reviews?",
            "keywords": ["ombudsman", "decisions", "fos", "review", "reviews", "profile", "restricted", "upheld"],
            "layer": "public",
            "answer": (
                f"{fos['shown']} of {fos['found']} published decisions on NatWest and Mettle business accounts involve a "
                f"review, then a block or restriction: {fos['upheld']} upheld, {fos['shown'] - fos['upheld']} not upheld."
            ),
            "points": [f"{x['ref']} · {x['dateLabel']} · {x['outcome']}" for x in fos["rows"][:3]],
            "quotes": [],
            "builtFrom": "Financial Ombudsman Service published decisions",
            "link": "/signal-brief-bb/pattern/b",
        },
        {
            "id": "praise",
            "question": "What do business customers praise most?",
            "keywords": ["praise", "love", "positive", "praised"],
            "layer": "public",
            "answer": f"“{pt}”, in {pn} of {len(pos)} positive items; {pdn} of them are about {pdoor}.",
            "points": [f"{t}: {n}" for t, n in praise],
            "quotes": good_q,
            "builtFrom": "posts and reviews, 7 Nov to 7 Dec 2026",
            "link": None,
        },
        {
            "id": "door",
            "question": "Which door has the highest share of negative items?",
            "keywords": ["door", "negative", "worst", "complaints"],
            "layer": "public",
            "answer": f"{worst[1]}: {worst[2]} of {worst[3]} items with a tone are negative.",
            "points": ["Across all doors, the most common complaint themes: " + ", ".join(f"{t} ({n})" for t, n in neg)],
            "quotes": [],
            "builtFrom": "posts and reviews, 7 Nov to 7 Dec 2026 (doors with five or more items)",
            "link": None,
        },
        {
            "id": "tyl",
            "question": "Are Tyl merchants complaining about held payouts?",
            "keywords": ["tyl", "payout", "payouts", "held", "settlement", "merchants", "card machine", "complaining"],
            "layer": "public",
            "answer": (
                f"Not in this window: {tyl_c} public items about held payouts. "
                f"{tyl_pos} of the {len(tyl)} Tyl items are positive. Tyl's site promises “{settle}”."
            ),
            "points": [],
            "quotes": [],
            "builtFrom": "posts and reviews, 7 Nov to 7 Dec 2026; Tyl by NatWest home page",
            "link": None,
        },
    ]
    assert not any("tax" in i["question"].lower() for i in intents)
    return {
        "shown": False,  # change 10: hidden; it cannot answer brief 02's pre-loaded question
        "intents": intents,
        "pages": {
            "brief": ["mettle", "fos", "praise", "door"],
            "a": ["mettle", "fos", "tyl"],
            "b": ["fos", "mettle", "tyl"],
            "register": ["door", "praise", "tyl"],
        },
    }


def build() -> dict:
    rows_all = load()
    rows = [r for r in rows_all if r["business_customer"] == "yes"]
    tally = json.loads(TALLY.read_text(encoding="utf-8"))
    fx = fixed()
    fos = fos_decisions()

    # ---- Pattern A: Mettle applicants waiting ----
    a_all = [r for r in rows if r["scenario"] == "A"]
    a = tally_items(rows, "A")
    a_pos = [r for r in a_all if r not in a]
    a_named = [r for r in a if r["competitor_named"]]
    a_left = [r for r in a if r["says_will_leave"] == "yes"]
    named = collections.Counter(n.strip() for r in a_named for n in r["competitor_named"].split(","))
    a_quotes = [quote(r) for r in sorted(a, key=lambda r: r["_d"])][:3]
    a_weekly = weekly(a)

    # ---- Pattern M: outgrowing Mettle (doc 04) ----
    m_all = [r for r in rows if r["door"] == "Mettle"]
    m_items = sorted((r for r in m_all if LIMIT_RE.search(r["text"])), key=lambda r: r["_d"])

    def limit_quote(r: dict) -> dict:
        """The sentence of the item that names the limit, as written (doc 04 M3: two sentences at most)."""
        sent = next(x for x in re.split(r"(?<=[.!?])\s+", r["text"].strip()) if LIMIT_RE.search(x))
        q = quote(r)
        q["text"] = re.sub(r"\s+", " ", sent).strip()
        assert sentences(q["text"]) <= 2 and not REMOVED.search(q["text"]), r["id"]
        return q

    m_named = collections.Counter(
        n.strip() for r in m_all if r["competitor_named"] for n in r["competitor_named"].split(",")
    )

    # ---- Pattern B: business profile review, then restricted ----
    b = tally_items(rows, "B")
    assert len(b) == 1, "B is one review in this crawl; the journey strip below is written for that"
    b0 = b[0]
    bq = quote(b0, job=True)
    newest = fos["rows"][0]
    stop = next(r for r in fos["rows"] if r["ref"] == "DRN-6512451")
    journey = [
        {
            "step": "Letter or prompt sent",
            "evidence": "An email asking for a details review, which the customer says never arrived (one review).",
            "layer": "public",
        },
        {
            "step": "Deadline",
            "evidence": f"{stop['ref']}: account stopped when the review was not completed.",
            "layer": "public",
        },
        {
            "step": "Account restricted",
            "evidence": "The app said the account was restricted because the review was not done.",
            "layer": "public",
        },
        {
            "step": "Customer contacts the bank",
            "evidence": f"Deadline-week contacts {INTERNAL['b_weeks'][-1]['value']} usual.",
            "layer": "internal",
        },
        {
            "step": "Complaint",
            "evidence": f"Each of the {fos['shown']} decisions below began as a complaint to the bank.",
            "layer": "public",
        },
        {
            "step": "Ombudsman",
            "evidence": (
                f"{newest['ref']} ({newest['outcome'].lower()}, {newest['dateLabel']}) and {fos['shown'] - 1} more: "
                f"{fos['upheld']} upheld, {fos['shown'] - fos['upheld']} not upheld."
            ),
            "layer": "public",
        },
    ]

    # ---- D: tax deadline watch ----
    d_items = [r for r in rows if r["theme"] in ("tax how-to question", "bank feed or integration broken")]
    d_by_door = collections.Counter(r["door"] for r in d_items)

    # ---- register ----
    pos = [r for r in rows if r["tone"] == "positive"]
    pt, _ = top(collections.Counter(r["theme"] for r in pos if r["theme"]))
    pdoor, _ = top(collections.Counter(r["door"] for r in pos if r["theme"] == pt))
    good = [r for r in pos if r["theme"] == pt and r["door"] == pdoor]
    feat = collections.Counter(r["theme"] for r in rows if r["theme"].startswith("feature request"))
    ft, fn = top(feat)

    def first(items: list[dict]) -> str:
        return dlabel(min(r["_d"] for r in items)) if items else ""

    def last(items: list[dict]) -> str:
        return dlabel(max(r["_d"] for r in items)) if items else ""

    register = [
        {
            "id": "m",
            "title": "Outgrowing Mettle: move up, or move out?",
            "job": "pay",
            "door": "mettle",
            "weekly": [w["count"] for w in weekly(m_items)],
            "since": first(m_items),
            "until": last(m_items),
            "status": "Worth a look",
            "owner": "Business Banking product lead",
            "layer": "public+synthetic",
            "items": len(m_items),
            "href": "/signal-brief-bb/pattern/m",
        },
        {
            "id": "b",
            "title": "A business profile review ends with an account restricted",
            "job": "compliant",
            "door": "natwest",
            "weekly": [w["count"] for w in weekly(b)],
            "since": first(b),
            "until": last(b),
            "status": "Worth a look",
            "owner": "Customer due diligence lead",
            "layer": "both",
            "items": len(b),
            "href": "/signal-brief-bb/pattern/b",
        },
        {
            "id": "d",
            "title": "Tax deadline 7 February: what to watch",
            "job": "compliant",
            "door": "freeagent",
            "weekly": [w["count"] for w in weekly(d_items)],
            "since": first(d_items),
            "until": last(d_items),
            "status": "Watching",
            "owner": "Service lead",
            "layer": "public",
            "items": len(d_items),
            "href": "/signal-brief-bb#tax",
        },
        {
            "id": "good",
            "title": f"{pdoor} customers say it is {pt}" if pt == "easy to use" else f"{pdoor}: {pt}",
            "job": None,
            "door": {name: did for did, name, _ in DOORS}[pdoor],
            "weekly": [w["count"] for w in weekly(good)],
            "since": first(good),
            "until": last(good),
            "status": "Good news",
            "owner": "Business Banking product lead",
            "layer": "public",
            "items": len(good),
            "href": None,
            "recommendation": f"Tell the {pdoor} product team which features the praise names, so they stay in the next release?",
            "watch": f"“{pt}” stays the most common praise each week.",
        },
    ]
    ask = ask_intents(rows, a, fos, fx, mettle_stated(fx))

    sources_a = sorted({SOURCE_LABEL[r["source"]] for r in a_all})
    by_source = collections.Counter(SOURCE_LABEL[r["source"]] for r in rows)

    bundle = {
        "meta": {
            "product": "LiSN",
            "headerLeft": "LiSN: Customer Signal Brief",
            "maker": "by YaaraLabs",
            "headerCentre": "NatWest Business Banking",
            "dateLabel": f"{dlabel(END, weekday=True)}, 07:45 GMT",
            "windowStart": START.isoformat(),
            "windowEnd": END.isoformat(),
            "banner": (
                f"Public voice is real, collected {START.day} {START.strftime('%B')} to {END.day} {END.strftime('%B')} 2026. "
                "Panels marked SYNTHETIC EXAMPLE show the shape of a view, not data. Not NatWest internal data."
            ),
            "footer": "LiSN recommends. People decide. It does not contact customers, execute or authorise.",
            "periods": [
                {"id": "7d", "label": "Last 7 days"},
                {"id": "full", "label": f"Full window ({short(START)} to {short(END)})"},
            ],
            "defaultPeriod": "full",
            "items": len(rows),
            "itemsAll": len(rows_all),
            "bySource": dict(sorted(by_source.items(), key=lambda kv: -kv[1])),
            "ownersNote": "(replace with yours)",
            "thisWeek": WEEKS[-1]["label"],
            "prevWeeks": f"{short(WEEKS[-4]['start'])} to {short(WEEKS[-2]['end'])}",
        },
        "doors": [{"id": i, "label": label, "long": long} for i, label, long in DOORS],
        "jobs": [{"id": i, "label": label} for i, label in JOBS],
        "owners": OWNERS,
        "weeks": [{"id": w["id"], "label": w["label"], "full": w["full"]} for w in WEEKS],
        "periods": {"full": screen1(rows, "full"), "7d": screen1(rows, "7d")},
        "a": {
            "items": len(a),
            "itemsPositive": len(a_pos),
            "positiveQuote": quote(a_pos[0]) if a_pos else None,
            "builtFrom": sources_a,
            "weekly": a_weekly,
            "rising": rising(a),
            "quotes": a_quotes,
            "named": [{"name": k, "count": v} for k, v in sorted(named.items(), key=lambda kv: (-kv[1], kv[0]))],
            "namedItems": len(a_named),
            "left": len(a_left),
            "stated": mettle_stated(fx),
        },
        "m": {
            "items": len(m_items),
            "builtFrom": sorted({SOURCE_LABEL[r["source"]] for r in m_items}),
            "limits": [
                {
                    k: v
                    for k, v in {**t, "capturedLabel": dlabel(day(t["captured"]))}.items()
                    if k != "fixed"
                }
                for t in METTLE_LIMITS
            ],
            "waits": {"days": mettle_stated(fx)["days"], "faqHours": mettle_stated(fx)["faqHours"]},
            "quotes": [limit_quote(r) for r in m_items][:3],
            "named": [{"name": k, "count": v} for k, v in sorted(m_named.items(), key=lambda kv: (-kv[1], kv[0]))],
            "signs": M_SIGNS,
            "next90": M_NEXT90,
            "caption": M_SYNTH_CAPTION,
        },
        "b": {
            "items": len(b),
            "builtFrom": sorted({SOURCE_LABEL[r["source"]] for r in b}),
            "quote": bq,
            "journey": journey,
            "decisions": fos,
        },
        "d": {
            "deadlines": [
                {"date": "2026-08-07", "label": "7 Aug 2026"},
                {"date": "2026-11-07", "label": "7 Nov 2026"},
                {"date": "2027-02-07", "label": "7 Feb 2027", "highlight": True},
                {"date": "2027-05-07", "label": "7 May 2027"},
            ],
            "items": len(d_items),
            "byDoor": dict(d_by_door),
            "quote": quote(sorted(d_items, key=lambda r: r["_d"])[0]) if d_items else None,
            "enough": len(d_items) >= 10,
            "source": f"Dates from gov.uk, Making Tax Digital for Income Tax, captured {dlabel(day(fx['6']['captured_uk'][:10]))}",
        },
        "c": {"items": len(tally_items(rows, "C")), "shown": False},  # NW-D132: out of the run below ten items
        "featureTop": {"theme": ft, "items": fn, "shown": False},  # change 5: under brief 02's five items
        "more": MORE_VIEWS,
        "register": register,
        "internal": INTERNAL,
        "ask": ask,
    }

    # ---- the deadline strip matches the gov.uk capture ----
    gov = fx["6"]["key_values"]["quarterly_deadlines_2026_27"]
    assert [x["label"] for x in bundle["d"]["deadlines"]] == [
        dlabel(dt.datetime.strptime(gov[q].replace("By ", ""), "%d %B %Y").date()) for q in ("Q1", "Q2", "Q3", "Q4")
    ], gov

    # ---- reconcile with the crawl's own tally ----
    assert len(rows) == tally["items_counted"], (len(rows), tally["items_counted"])
    door_counts = collections.Counter(r["door"] for r in rows)
    assert dict(door_counts) == tally["by_door"], (door_counts, tally["by_door"])
    for sc in "ABCD":
        assert len(tally_items(rows, sc)) == tally["scenarios"][sc]["items"], sc
    assert fn == tally["top_feature_requests"][0][1]
    return bundle


def main() -> int:
    b = build()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(b, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    p = b["periods"]["full"]
    print(f"wrote {OUT.relative_to(ROOT)}: {b['meta']['items']} items; A {b['a']['items']}, B {b['b']['items']}, "
          f"C {b['c']['items']}, D {b['d']['items']}; stable '{p['stable']['theme']}' {p['stable']['count']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
