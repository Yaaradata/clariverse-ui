"""Revision 3: the fixes for the 8 December session ("Marg V4 demo — fixes for 8 Dec", Part 1 content and data, and the
copy items in Part 2). Text and data only; every figure added here is read from the bundle, not typed.
Section numbers in the comments are the fix file's.
"""
from __future__ import annotations

from statistics import mean

from common import d, wshort

LEVEL = "up less than 30% on its usual level"


def _replace_all(o, old: str, new: str):
    """Every string in the bundle, recursively. Keys are left alone."""
    if isinstance(o, dict):
        return {k: _replace_all(v, old, new) for k, v in o.items()}
    if isinstance(o, list):
        return [_replace_all(v, old, new) for v in o]
    if isinstance(o, str):
        return o.replace(old, new)
    return o


def apply(b: dict, pub: dict) -> dict:
    pats = {p["id"]: p for p in b["patterns"]}
    p01, p03, p04, p05 = pats["p01"], pats["p03"], pats["p04"], pats["p05"]
    f3 = b["facts"]["p03"]

    # ------------------------------------------------------------------ Part 2 A3: no orphan "3%." on the app card
    p01["sizeLine"] = p01["sizeLine"].replace(" a branch this week, against", " a branch, against")

    # ------------------------------------------------------------------ 2.3: "the 30% line" said plainly
    p05["phrase"] = p05["phrase"].replace("below the 30% line", LEVEL)
    p05["rowText"] = p05["rowText"].replace("below the 30% line", LEVEL)
    p05["statusLine"] = p05["statusLine"].replace("Below the 30% line", LEVEL[0].upper() + LEVEL[1:])
    for a in b["actions"]:
        a["text"] = a["text"].replace("below the 30% line", LEVEL)
    # Part 2 A6: one entry per state, so each grid shows only the states it has (Settling and Fixed now defined).
    b["copy"]["gridLegendStates"] = {
        "strain": "Under strain: a pattern is rising against this promise and those customers then do something that "
                  "costs them or the bank.",
        "building": f"Building: rising, but {LEVEL}.",
        "settling": "Settling: was rising, now falling back towards its usual level.",
        "fixed": "Fixed: the owner acted and it is back within its usual range.",
        "quiet": "Quiet: within the normal range.",
    }
    b["copy"]["gridLegend"] = " ".join(b["copy"]["gridLegendStates"][s] for s in ("strain", "building", "settling", "quiet"))

    # ------------------------------------------------------------------ 2.4 and 5.2: the sample-of-40 review, 28 Oct
    old_day, new_day = "2026-10-20", "2026-10-28"
    for r in b["decisionsStrip"]:
        if r["patternId"] == "p03" and r["date"] == old_day:
            r["date"], r["dateLabel"] = new_day, "28 Oct"
    for a in b["actions"]:
        if a["patternId"] == "p03" and a.get("stateDate") == old_day:
            a["stateDate"] = new_day
    ch3 = next(s for s in b["stories"]["p03"]["steps"] if s["key"] == "changed")["picture"]
    for t in ch3["trail"]:
        if t["date"] == old_day:
            t["date"] = new_day
    ch3["ownerCard"]["text"] = ch3["ownerCard"]["text"].replace("since 20 Oct", "since 28 Oct")

    # ------------------------------------------------------------------ 2.5 and 2.6: the agreed figures, from the bundle
    since4 = next(s for s in b["stories"]["p04"]["steps"] if s["key"] == "since")["picture"]
    first_above = b["facts"]["p04"]["firstAboveRange"]
    usual = mean(x["value"] for x in since4["series"] if x["date"] < first_above)
    peak = max(x["value"] for x in since4["series"])
    rise = round(100 * (peak - usual) / usual)
    assert rise == 70, f"p04 rise is {rise}%, not the 70% agreed in the deck"
    p04["keyFigures"] = (f"“Card declined” contacts up {rise}% in two postcode areas; "
                         f"card spending down {b['facts']['p04']['spendDrop']}%.")
    p03["keyFigures"] = (f"Contact from these customers down from {f3['contactBefore']}% to {f3['contactNow']}%; "
                         f"second missed payments up from {f3['secondBefore']}% to {f3['secondNow']}%.")

    # ------------------------------------------------------------------ 3.2: the owner's sentence fits the timeline
    ch1 = next(s for s in b["stories"]["p01"]["steps"] if s["key"] == "changed")["picture"]
    onset = d(pub["p01"]["onsetDate"])
    asked = f"Customers were asked to update from {onset.day} {onset:%B}, and older versions stopped working on 12 November."
    for holder in [ch1["ownerCard"], *ch1["trail"]]:
        for k in ("text", "note"):
            if k in holder and "Older versions stopped working on 12 November." in holder[k]:
                holder[k] = holder[k].replace("Older versions stopped working on 12 November.", asked)

    # ------------------------------------------------------------------ 6: Ask answers the older-phones question from real reviews
    p1 = pub["p01"]
    if not any(i["id"] == 16 for i in b["ask"]):
        b["ask"].append({
            "id": 16, "question": "What are customers on older phones saying?",
            "keywords": ["older phone", "older phones", "older iphone", "ipad", "old phone", "update", "unsupported"],
            "answer": (f"Since {wshort(onset)}, {sum(c['count'] for c in p1['channelSplit'])} public reviews say the latest app update will not run on an older "
                       f"iPhone or iPad, nearly all on the App Store: {p1['countOnAbove']} on Thu 12 Nov, against under 1 a day "
                       f"before. App Store one-star share moved from {p1['oneStarBefore']}% (1 Oct – 7 Nov) to {p1['oneStarAfter']}% (since 8 Nov)."),
            "show": "app_reviews", "layer": "public", "builtFrom": "App Store, Google Play and Trustpilot reviews (public).",
            "link": "/signal-brief/pattern/p01", "quotes": p1["quotes"][:2],
        })

    # ------------------------------------------------------------------ 1: the product is written LiSN, everywhere a user can see it
    return _replace_all(b, "LisN", "LiSN")


def v4_only(b: dict) -> dict:
    """v4 role only (/signal-brief-v4). The period switch moves the top strip too, from data already in the bundle:
    on the full window, "need you" counts the patterns that needed a decision at any point since 1 Aug (open now, or
    decided in the Decisions strip), and "with an owner acting" counts every pattern sent to an owner (the track record).
    Patterns moving and themes tracked are the same in both periods, so they are not changed."""
    b = _replace_all(b, "/signal-brief", "/signal-brief-v4")
    needed = list(dict.fromkeys([*b["columns"]["breaking"], *[r["patternId"] for r in b["decisionsStrip"]]]))
    with_owner = [p for p in b["patterns"] if p.get("ownerId") and p["type"] not in ("good_news", "noise", "settling")]
    # 8 Dec C1: the app card carries its deadline, like the savings card.
    for p in b["patterns"]:
        if p["id"] == "p01" and p.get("dayBadge") == "New today":
            p["dayBadge"] = "New today · decide today"
    # 09 B9: every one-star share carries its period.
    b = _replace_all(b, "App Store one-star share moved from 20% to 32%.",
                     "App Store one-star share moved from 20% (1 Oct – 7 Nov) to 32% (since 8 Nov).")
    b = _replace_all(b, "the one-star share moved from 20% to 32% since 8 Nov",
                     "the one-star share moved from 20% (1 Oct – 7 Nov) to 32% (since 8 Nov)")
    # 09 A4: on the quiet day the app cell (It just works × NatWest) reads Quiet.
    for row in b["quietDay"]["grid"]:
        if row["promiseId"] == "works":
            for c in row["cells"]:
                if c["col"] == "natwest":
                    c.update({"state": "quiet", "label": "Quiet", "patternIds": [], "mark": None, "changed": False})
    f1 = b["facts"]["p01"]
    b["copy"]["oneStarMentionLine"] = (f"{f1['oneStarMentioning']} of {f1['oneStarTotalSince']} one-star App Store reviews "
                                       f"since {wshort(d(b['publicFacts']['p01']['onsetDate']))[4:]} mention it.")
    s = b["strip"]
    s["needYouLabel"], s["ownerActingLabel"] = "need you", "with an owner acting"
    s["byPeriod"]["full"].update({
        "needYou": len(needed), "needYouLabel": "needed you since 1 Aug",
        "ownerActing": len(with_owner), "ownerActingLabel": "sent to an owner since 1 Aug",
    })
    return b
