"""Revision 1 (08_REVISION-1, 27 Nov): one `facts` block per pattern, every repeated sentence rebuilt from it, and the
data behind the new brief, pattern page, decisions strip, quiet-day view and morning note.

Rule B: no figure, date, count or owner name is typed into a component or copy.ts. Every one is read from the bundle; a
sentence that holds a figure is a template filled here from `facts`.
"""
from __future__ import annotations

import datetime as dt
import re

from common import TODAY, d, short, wshort

DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def long_day(iso: str) -> str:
    x = d(iso)
    return f"{DAY_NAMES[x.weekday()]} {x.day} {MONTH_NAMES[x.month - 1]}"


def nf(n: int) -> str:
    return f"{n:,}"


def working_days(start: dt.date, end: dt.date) -> int:
    """Working days after `start` up to and including `end`."""
    n, x = 0, start
    while x < end:
        x += dt.timedelta(days=1)
        if x.weekday() < 5:
            n += 1
    return n


def share_word(pct: int) -> str:
    if 30 <= pct <= 36:
        return "A third"
    if 45 <= pct <= 55:
        return "Half"
    if 20 <= pct <= 27:
        return "A quarter"
    return f"{pct}%"


def version_key(v: str):
    return tuple(int(x) for x in re.findall(r"\d+", v)[:3]) or (0,)


def apply(b: dict, pub: dict) -> None:
    pats = {p["id"]: p for p in b["patterns"]}
    owners = {o["id"]: o["role"] for o in b["bank"]["owners"]}
    stories = b["stories"]
    p1 = pub["p01"]
    today = TODAY.date()
    yesterday = today - dt.timedelta(days=1)

    # ------------------------------------------------------------------ B1. facts
    facts = {
        "p01": {
            "firstMention": p1["onsetDate"], "flaggedOn": p1["flaggedDate"], "peakDayCount": p1["countOnAbove"],
            "prior90Max": p1["prevMax"], "oneStarBefore": p1["oneStarBefore"], "oneStarSince": p1["oneStarAfter"],
            "oneStarMentioning": p1["oneStarMentionN"], "oneStarTotalSince": p1["oneStarAfterN"],
            "groupSize": 310000, "didNextGroup": 11, "didNextOthers": 3, "neverOnlineBanking": 62, "neverOnlineBankingAll": 41,
            "aged65": 34, "aged65All": 17, "supportNeed": 12, "supportNeedAll": 7,
            "reportDate": pats["p01"]["reportDate"], "daysEarlier": pats["p01"]["daysEarlier"],
            "ownerRole": owners["digital"], "decisionWith": owners["group_exec"], "ownerConfirmedOn": "2026-11-12",
            "ownerConfirmation": "deliberate, for security",
        },
        "p02": {
            "firstAboveRange": "2026-10-22", "flaggedOn": pats["p02"]["flaggedDate"], "contactsUpPct": 45,
            "groupSize": 61400, "gotInTouchPct": 26, "didNotPct": 18, "gotInTouchN": 3380, "didNotN": 58020,
            "stayedPct": 79, "stayedBeforePct": 82, "moneyLeft": round(61400 * 14100 * 0.03 / 1_000_000),
            "reportDate": pats["p02"]["reportDate"], "daysEarlier": pats["p02"]["daysEarlier"], "batchDate": "2026-11-17",
            "ownerConfirmedOn": "2026-10-28", "ulsterLetter": "2026-11-03", "ulsterStart": "2026-11-05",
            "ownerRole": owners["savings_comms"], "decisionWith": owners["head_savings"],
            "ownerConfirmation": "the maturity letter was refreshed on 20 October",
        },
        "p03": {
            "flaggedOn": pats["p03"]["flaggedDate"], "contactBefore": 27, "contactNow": 15, "othersBefore": 31, "othersNow": 30,
            "secondBefore": 24, "secondNow": 30, "secondOthers": 19, "sample": 40, "reportsOn": "2026-11-20", "groupSize": 9800,
            "ownerRole": owners["fin_health"],
        },
        "p04": {
            "firstAboveRange": "2026-09-28", "flaggedOn": pats["p04"]["flaggedDate"], "fixedOn": "2026-10-02",
            "withinRangeOn": "2026-10-09", "reportDate": pats["p04"]["reportDate"], "daysEarlier": pats["p04"]["daysEarlier"],
            "complaints": 212, "spendDrop": 6, "groupSize": 48600, "ownerRole": owners["cards_ops"],
            "ownerConfirmation": "old cards were switched off before the new cards arrived",
        },
        "p05": {"changePct": 18, "threshold": b["scenario"]["buildingThreshold"], "reviewOn": "2026-11-20", "ownerRole": owners["pay_fraud"]},
        "p07": {"fiveStarPct": pub["p07"]["fiveStarPct"]},
    }
    f4 = facts["p04"]
    f4["fixedInDays"] = (d(f4["fixedOn"]) - d(f4["flaggedOn"])).days
    f4["backAfterFixDays"] = (d(f4["withinRangeOn"]) - d(f4["fixedOn"])).days
    for pid, f in facts.items():
        pats[pid]["facts2"] = f
    b["facts"] = facts
    f1, f2, f3 = facts["p01"], facts["p02"], facts["p03"]

    # ------------------------------------------------------------------ A6, A1, C3: the two Breaking cards
    pats["p01"]["rowText"] = "This week, App Store reviews say the latest update will not run on older iPhones and iPads."
    pats["p01"]["factLines"] = [
        {"text": f"First mention {wshort(d(f1['firstMention']))}", "layer": "public"},
        {"text": f"{f1['peakDayCount']} reviews on {wshort(d(f1['flaggedOn']))}; usually under 1 a day", "layer": "public"},
        {"text": f"One-star share of App Store reviews {f1['oneStarBefore']}% → {f1['oneStarSince']}%", "layer": "public"},
    ]
    pats["p01"].update({
        "sizeLine": f"About {nf(f1['groupSize'])} customers. {f1['didNextGroup']}% phoned or visited a branch this week, against {f1['didNextOthers']}%.",
        "whyLine": f"{share_word(f1['aged65'])} are aged 65 and over, and it is already in public reviews.",
        "exposure": "Already visible in public",
        "nextSeen": f"You would next see this in: weekly complaints report, {wshort(d(f1['reportDate']))}",
        "dayBadge": "New today",
        "ownerLine": f"{f1['ownerRole']} · confirmed the change is {f1['ownerConfirmation']}",
    })
    wd = working_days(today, d(f2["batchDate"]))
    pats["p02"]["factLines"] = [
        {"text": f"Since {wshort(d(f2['firstAboveRange']))}", "layer": "internal"},
        {"text": f"Flagged {f2['daysEarlier']} days before the complaints report", "layer": "internal"},
        {"text": f"About £{f2['moneyLeft']}m left above the usual rate", "layer": "internal"},
    ]
    pats["p02"].update({
        "sizeLine": f"{nf(f2['groupSize'])} savers. {f2['gotInTouchPct']}% moved money out, against {f2['didNotPct']}%. About £{f2['moneyLeft']}m.",
        "whyLine": "One letter, three brands. The next batch goes " + DAY_NAMES[d(f2["batchDate"]).weekday()] + ".",
        "exposure": "Only visible inside the bank so far",
        "nextSeen": f"First appeared in the weekly complaints report on {wshort(d(f2['reportDate']))}, {f2['daysEarlier']} days after LisN flagged it",
        "dayBadge": f"Decision by {wshort(d(f2['batchDate']))} · {wd} working days",
        "decision": f"Next letter batch goes {long_day(f2['batchDate'])}. Hold it until the corrected letter is approved?",
    })
    pats["p02"]["rowText"] = f"Contacts up {f2['contactsUpPct']}% among savers whose fixed term is ending, and those savers are moving more money out."

    # ------------------------------------------------------------------ A8: card reissue wording, everywhere
    p4_line = f"Flagged {f4['daysEarlier']} days early. Fixed in {f4['fixedInDays']} days. Back within range a week later."
    pats["p04"]["phrase"] = p4_line
    pats["p04"]["rowText"] = p4_line
    nxt = next(s for s in stories["p04"]["steps"] if s["key"] == "next")
    nxt["headline"] = f"Fixed in {f4['fixedInDays']} days. Back within range a week later."
    nxt["picture"]["tiles"] = [
        f"Fixed in {f4['fixedInDays']} days, back within range a week later",
        f"{f4['complaints']} complaints logged, none after {short(d(f4['withinRangeOn']))}",
        "Card spending recovered by the week of " + short(d(f4["reportDate"])),
    ]

    # ------------------------------------------------------------------ A16: ladders. Hatched steps on p02 only.
    cap01 = "If nothing is done, the next places this shows are complaints and final responses. Not a forecast."
    for pid in ("p01", "p04"):
        step = next((s for s in stories[pid]["steps"] if s["key"] == "earlier"), None)
        if step:
            step["picture"]["steps"] = [s for s in step["picture"]["steps"] if not s.get("hatched")]
            step["caption"] = cap01 if pid == "p01" else "Stopped here, before the weekly complaints report."
    e1 = next(s for s in stories["p01"]["steps"] if s["key"] == "earlier")
    e1["picture"]["steps"][-1]["label"] = f"Weekly complaints report, {wshort(d(f1['reportDate']))}"

    # ------------------------------------------------------------------ A14: version table into the drawer, sorted
    since = next(s for s in stories["p01"]["steps"] if s["key"] == "since")
    side = since.pop("side", None)
    if side:
        side["rows"].sort(key=lambda r: version_key(r["version"]))
        side["firstSeenHeader"] = "First seen since 1 Oct"
        b["explain"]["p01"]["versions"] = side
    # D3: the Who panel drops Premier.
    who = next(s for s in stories["p01"]["steps"] if s["key"] == "who")
    who["picture"]["rows"] = [r for r in who["picture"]["rows"] if r["label"] != "Premier"]

    # ------------------------------------------------------------------ A7: p01 operations view
    stories["p01"]["ops"].update({"repeatContact7dPct": 19, "usualRepeatPct": 11, "openOver48h": 14, "complaintsLogged": 41,
                                  "within8Weeks": 41, "past8Weeks": 0})
    stories["p01"]["ops"]["review"][0]["ref"] = "AP-••••-9461"

    # ------------------------------------------------------------------ D1: one decision bar per pattern
    decisions = {
        "p01": {"question": "Write to these customers today with their other ways to bank — Online Banking, telephone, branch — and offer help setting up Online Banking?",
                "with": f"{f1['decisionWith']}, {f1['ownerRole']}",
                "watch": "What to watch: calls about app access back within 4–8 per 10,000; one-star share back to its usual level.",
                "confirmation": f"{f1['ownerRole']}, {short(d(f1['ownerConfirmedOn']))}: {f1['ownerConfirmation']}", "actionIds": ["a01"]},
        "p02": {"question": pats["p02"]["decision"], "with": f"{owners['group_exec']}, {f2['decisionWith']}",
                "watch": "What to watch: contacts back within 34–42; balances staying back to " + f"{f2['stayedBeforePct']}%.",
                "confirmation": f"{f2['ownerRole']}, {short(d(f2['ownerConfirmedOn']))}: {f2['ownerConfirmation']}", "actionIds": ["a02", "a03"]},
        "p03": {"question": f"No decision for you today. The specialist team reports on {long_day(f3['reportsOn'])}.",
                "with": f3["ownerRole"],
                "watch": f"What to watch: contact within 14 days back towards {f3['contactBefore']}%; second missed payments back towards {f3['secondBefore']}%.",
                "confirmation": f"{f3['ownerRole']}: no cause claimed. A sample of {f3['sample']} accounts is being called.", "actionIds": ["a04"]},
        "p04": {"question": nxt["headline"], "with": f4["ownerRole"], "watch": "",
                "confirmation": f"{f4['ownerRole']}, {short(d('2026-10-01'))}: {f4['ownerConfirmation']}", "actionIds": ["a05"],
                "outcome": nxt["picture"]["tiles"]},
    }
    for pid, dec in decisions.items():
        stories[pid]["decision"] = dec

    # ------------------------------------------------------------------ A3, A2, C1: the attention strip
    cols = b["columns"]
    s = b["strip"]
    s["needYou"] = len(cols["breaking"])
    s["ownerActing"] = len(cols["breaking"]) + len(cols["hot"])
    s["withOwner"] = s["ownerActing"]
    s["publicItems"] = pub["rawCount"]
    s["volumesLine"] = f"{s['contactsLabel']} contacts (illustrative) and {nf(pub['rawCount'])} public reviews and posts (real)"
    full = s.get("byPeriod", {}).get("full")
    if full:
        full["volumesLine"] = f"{full['contactsLabel']} contacts (illustrative) and {nf(pub['rawCount'])} public reviews and posts (real)"

    # ------------------------------------------------------------------ C1 stable line, derived from pattern types
    kinds = [("fixed", "fixed"), ("good_news", "good news"), ("noise", "set aside"), ("settling", "settling"), ("request", "request")]
    stable = [pats[pid] for pid in cols["stable"]]
    parts = []
    for t, label in kinds:
        n = sum(1 for p in stable if p["type"] == t)
        if n:
            parts.append(f"{n} {label}{'s' if label == 'request' and n > 1 else ''}")
    b["stableLine"] = f"{len(stable)} stable: " + " · ".join(parts) + f". {b['quietThemes']} themes within range."

    # ------------------------------------------------------------------ E1 since yesterday, C4 changed cells
    new = [p["id"] for p in b["patterns"] if p["attention"] == "breaking" and p.get("flaggedDate") == yesterday.isoformat()]
    updates = [{"patternId": "p02", "text": "Corrected letter drafted, awaiting approval."}]
    unchanged = len(b["patterns"]) - len(new) - len(updates)
    b["sinceYesterday"] = {"newNeedsYou": new, "ownerUpdates": updates, "unchanged": unchanged,
                           "line": f"Since yesterday: {len(new)} new needs you · {len(updates)} owner update · {unchanged} unchanged"}
    for row in b["grids"]["brand"]:
        for c in row["cells"]:
            c["changed"] = any(pid in new for pid in c["patternIds"])

    # ------------------------------------------------------------------ E2 decisions strip, E4 track record
    act = {a["id"]: a for a in b["actions"]}
    b["decisionsStrip"] = sorted([
        {"date": "2026-10-02", "dateLabel": short(d("2026-10-02")), "who": f4["ownerRole"],
         "decision": "Old cards switched back on until the new card is first used",
         "next": f"Back within range by {short(d(f4['withinRangeOn']))}. {f4['complaints']} complaints, none after {short(d(f4['withinRangeOn']))}",
         "patternId": "p04"},
        {"date": act["a03"]["stateDate"], "dateLabel": short(d(act["a03"]["stateDate"])), "who": owners["head_savings"],
         "decision": "Check Ulster Bank for the same letter",
         "next": f"Same pattern confirmed there from {short(d(f2['ulsterStart']))}; now counted", "patternId": "p02"},
        {"date": act["a04"]["stateDate"], "dateLabel": short(d(act["a04"]["stateDate"])), "who": f3["ownerRole"],
         "decision": f"A colleague reviews a sample of {f3['sample']} accounts",
         "next": f"Open. Reports {wshort(d(f3['reportsOn']))}", "patternId": "p03"},
    ], key=lambda r: r["date"])
    with_owner = [p for p in b["patterns"] if p.get("ownerId") and p["type"] not in ("good_news", "noise", "settling")]
    confirmed = [p for p in with_owner if p["id"] in ("p01", "p02", "p04")]
    review = [p for p in with_owner if p["status"] == "colleague_review"]
    watched = [p for p in with_owner if p["type"] == "building"]
    requests = [p for p in with_owner if p["type"] in ("request", "campaign")]
    noise = [p for p in b["patterns"] if p["type"] == "noise"]
    b["trackRecord"] = (f"Since 1 August: {len(with_owner)} patterns sent to an owner — {len(confirmed)} confirmed by the owner, "
                        f"{len(review)} under review, {len(watched)} being watched, {len(requests)} passed on as requests. "
                        f"{len(noise)} spike set aside as not customers.")

    # ------------------------------------------------------------------ E3 quiet-day view, E5 morning note
    hot = len(cols["hot"])
    b["quietDay"] = {
        "banner": "Sample: a day when nothing needs you",
        "line": f"Nothing needs you today. {hot} are with owners, on track. 1 decision is coming: maturity letter, by {wshort(d(f2['batchDate']))}.",
    }
    b["note"] = {
        "subject": f"LisN · {DAY_NAMES[today.weekday()]} {today.day} {MONTH_NAMES[today.month - 1]} · {s['needYou']} need you",
        "lines": [
            f"New: customers on older phones say the app update has locked them out. About {nf(f1['groupSize'])} customers; already in public reviews. Decision today.",
            f"Maturity letter: next batch goes {long_day(f2['batchDate'])}. Hold it until the corrected letter is approved?",
            f"Nothing else needs you. {hot} are with owners.",
        ],
        "cta": "Open the brief →",
    }

    # ------------------------------------------------------------------ A9, A10: Actions page
    acts = b["actions"]
    if not any(a["patternId"] == "p10" for a in acts):
        acts.append({"id": "a12", "patternId": "p10", "templateId": None, "text": "No action. Settling since the redesign on 19 Oct.",
                     "ownerId": "private_service", "ownerRole": owners["private_service"], "state": "no_action", "stateDate": None,
                     "ruleFired": "A settling pattern", "patternTitle": pats["p10"]["title"]})
    for a in acts:
        if pats[a["patternId"]]["status"] == "no_action":
            a["state"] = "no_action"
    order = [p["id"] for p in b["patterns"]]
    acts.sort(key=lambda a: (order.index(a["patternId"]), a["id"]))

    # ------------------------------------------------------------------ A15 and copy with figures moved into the bundle
    b["copy"] = {
        "gridLegend": ("Under strain: a pattern is rising against this promise and those customers then do something that costs them or "
                       f"the bank. Building: rising, below the {b['scenario']['buildingThreshold']}% line. Quiet: within the normal range."),
        "periodNote": "Internal figures run to Thursday 12 November. Public reviews include those posted before 07:45 on Friday 13 November.",
        "phaseTitle": "Phase 1: the 12-week test",
        "periodLabels": {p["id"]: ("last 14 days" if p["id"] == "last14" else "1 Aug – 12 Nov") for p in b["scenario"]["periods"]},
        "stripFull": "contacts and posts, 1 Aug – 12 Nov",
        "publicWindow": "1 Aug – 13 Nov",
    }

    # ------------------------------------------------------------------ F: Ask LisN, two new answers and one covering every pattern
    ask = b["ask"]
    upd = updates[0]
    ask.append({"id": 13, "question": "What changed since yesterday?", "keywords": ["yesterday", "changed since", "new today", "since yesterday"],
                "answer": (f"{len(new)} new needs you: {pats[new[0]]['title']}. {len(updates)} owner update: {pats[upd['patternId']]['title']} — "
                           f"{upd['text']} {unchanged} unchanged.") if new else b["sinceYesterday"]["line"],
                "show": "since_yesterday", "layer": "internal", "builtFrom": "Pattern statuses and owner entries since yesterday.", "link": "/signal-brief/pattern/p01"})
    ask.append({"id": 14, "question": "What happened after earlier decisions?", "keywords": ["earlier decisions", "happened after", "decided", "track record", "what happened"],
                "answer": f"{len(b['decisionsStrip'])} decisions, with what happened next. {b['trackRecord']}",
                "show": "decisions", "layer": "internal", "builtFrom": "Owner decisions and what customers did afterwards.", "link": None})
    ask.append({"id": 15, "question": "Show me every pattern", "keywords": ["every pattern", "all patterns", "list", "everything moving"],
                "answer": f"All {len(b['patterns'])} patterns moving, with owner and status.", "show": "patterns:" + ",".join(order),
                "layer": "internal", "builtFrom": "The one-minute brief: every pattern, its owner and status.", "link": None})
    for i in ask:
        if i["id"] == 10:
            i["answer"] = (f"The app is still praised as easy to use, parents rate Rooster Money, and the card reissue pattern was fixed in "
                           f"{f4['fixedInDays']} days.")
        if i["id"] == 4:
            i["answer"] = f"First mention {wshort(d(f1['firstMention']))}; {f1['peakDayCount']} reviews on {wshort(d(f1['flaggedOn']))}."
    b["askPages"]["brief"] = [1, 13, 2]
    b["askPages"]["more"] = [13, 14, 15]
    b["askPages"]["actions"] = [14, 1, 15]
