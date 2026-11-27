"""Revision 2 (09_REVISION-2) and 2b (10_REVISION-2b), 27 Nov: totals that agree, a quiet day derived from the data,
and the labels behind "one pill per row, brand · product in grey, promise names only in the grids".
"""
from __future__ import annotations

from common import d, short, wshort

STATE_ORDER = ["strain", "building", "fixed", "settling", "quiet"]
STATE_LABEL = {"strain": "Under strain", "building": "Building", "fixed": "Fixed", "settling": "Settling", "quiet": "Quiet"}
APP_PATTERNS = {"p01", "p07"}  # 10 §3: "Mobile app" rather than "Current accounts and app"


def nf(n: int) -> str:
    return f"{n:,}"


def strongest(states):
    for s in STATE_ORDER:
        if s in states:
            return s
    return "quiet"


def apply(b: dict, pub: dict) -> None:
    pats = {p["id"]: p for p in b["patterns"]}
    bank = b["bank"]
    owners = {o["id"]: o["role"] for o in bank["owners"]}
    promises = {p["id"]: p for p in bank["promises"]}
    brands = {x["id"]: x for x in bank["brands"]}
    names = bank["productNames"]
    widgets = {w["id"]: w for w in b["retail"]["widgets"]}
    f1, f2 = b["facts"]["p01"], b["facts"]["p02"]

    # ------------------------------------------------------------------ 09 A1, A2: public counts by period
    sat = widgets["satisfaction"]["rows"]
    on_topic = sum(r["fullItems"] for r in sat)
    last14 = widgets["public"]["panel"]["items"]
    s = b["strip"]
    s["publicItems"] = last14
    s["volumesLine"] = f"{s['contactsLabel']} contacts (illustrative) and {nf(last14)} public reviews and posts (real)"
    full = s["byPeriod"]["full"]
    full["publicItems"] = on_topic
    full["volumesLine"] = f"{full['contactsLabel']} contacts (illustrative) and {nf(on_topic)} public reviews and posts (real)"
    b["copy"]["collectedNote"] = (f"{nf(pub['rawCount'])} items collected; {nf(on_topic)} are about NatWest customers' experience "
                                  "and are counted here.")
    b["publicCounts"] = {"collected": pub["rawCount"], "onTopic": on_topic, "last14": last14}

    # ------------------------------------------------------------------ 09 A9: every repeat-contact figure carries its period
    c = b["cards"]
    ip = c["internalPulse"]
    c["pulseInsight"] = (f"Card contacts are {'up' if ip['changePct'] >= 0 else 'down'} {abs(ip['changePct'])}%; repeat contact within 7 days "
                         f"is {ip['repeatPct']}% against {ip['usualRepeatPct']}% usual.")
    fullp = c["byPeriod"]["full"]
    fullp["pulseInsight"] = fullp["pulseInsight"].replace("repeat contact is", "repeat contact within 7 days is")

    # ------------------------------------------------------------------ 09 A11: one decision owner, read from the decision
    for pid, story in b["stories"].items():
        dec = story.get("decision")
        if not dec:
            continue
        for a in b["actions"]:
            if a["id"] in dec["actionIds"] and a.get("state") == "recommended":
                a["decisionWith"] = dec["with"]

    # ------------------------------------------------------------------ 09 B1: the Retail grid sentence, built from the grid
    pl = {x["id"]: x["label"] for x in bank["productLines"]}
    strained = [(row["label"], pl[cell["col"]]) for row in b["retail"]["grid"] for cell in row["cells"] if cell["state"] == "strain"]
    words = {1: "One promise is", 2: "Two promises are", 3: "Three promises are", 4: "Four promises are"}
    need = len(b["columns"]["breaking"])
    if strained:
        b["retail"]["gridInsight"] = (f"{words.get(len(strained), f'{len(strained)} promises are')} under strain: "
                                      + ", ".join(f"{p} in {line}" for p, line in strained) + ".")
    b["retail"]["gridAction"] = {"id": "w-grid", "text": f"Open the {'two' if need == 2 else need} that need a decision today.",
                                 "ownerId": "group_exec", "ownerRole": owners["group_exec"], "state": "recommended", "stateDate": None}

    # ------------------------------------------------------------------ 09 B3: complaints clock, past 8 weeks
    clock = widgets["clock"]
    past = sum(r["past"] for r in clock["rows"])
    top = max(clock["rows"], key=lambda r: r["past"])
    clock["insight"] = f"{nf(past)} complaints are past 8 weeks with no final response; {top['past']} are in {top['productLine']}."
    clock["action"].update({"text": f"Ask the Complaints lead to review those {nf(past)} today."})

    # ------------------------------------------------------------------ 09 B4: the moving card category is the app-update pattern
    moving = [r for r in c["categories"] if r["movingSince"]]
    big = max(c["categories"], key=lambda r: r["contacts"])
    if moving:
        m = moving[0]
        c["categoriesInsight"] = (f"{big['category']} is the largest; {m['category']} is the only one moving, since {m['movingLabel']}. "
                                  f"It is part of '{pats['p01']['title']}'.")
        c["categoriesAction"] = {"id": "w-c-cats", "text": "Open that pattern.", "ownerId": "digital", "ownerRole": owners["digital"],
                                 "state": "recommended", "stateDate": None, "href": "/signal-brief/pattern/p01"}
    c["sums"] = {
        "categories": {k: sum(r[k] for r in c["categories"]) for k in ("contacts", "open", "waiting48")},
        "journey": sum(r["contacts"] for r in c["journey"]),
    }

    # ------------------------------------------------------------------ 09 B5, B9: card lines
    pats["p02"]["factLines"] = [fl for fl in pats["p02"]["factLines"] if "£" not in fl["text"]]
    for fl in pats["p01"]["factLines"]:
        if fl["text"].startswith("One-star share"):
            fl["text"] = (f"One-star share of App Store reviews {f1['oneStarBefore']}% (1 Oct – 7 Nov) → "
                          f"{f1['oneStarSince']}% (since 8 Nov)")

    # ------------------------------------------------------------------ 09 B7: product lines count patterns moving, not set aside
    for card in b["retail"]["productLines"]:
        ps = [pats[pid] for pid in card["patternIds"]]
        card["setAside"] = sum(1 for p in ps if p["type"] == "noise")
        card["moving"] = sum(1 for p in ps if p["type"] != "noise")
        card["patternIds"] = [p["id"] for p in ps if p["type"] != "noise"]

    # ------------------------------------------------------------------ 10: grey line, layer labels, plain promise lines
    for p in b["patterns"]:
        order = sorted(p["brandIds"], key=lambda x: brands[x]["order"])
        notes = p.get("brandNotes") or {}
        brand_txt = ", ".join(brands[x]["chip"] + (f" ({notes[x]})" if x in notes else "") for x in order)
        product = names["app"] if p["id"] in APP_PATTERNS else names.get(p["productLine"], p["productLineLabel"])
        p["productName"] = product
        p["metaLine"] = f"{brand_txt} · {product}"
        p["layerLabel"] = b["scenario"]["chips"]["public" if p["anchor"] == "public" else "internal"]
        p["promisePlain"] = promises[p["promiseId"]]["plain"] if p.get("promiseId") else None
        p["promiseOutcome"] = promises[p["promiseId"]]["dutyOutcome"] if p.get("promiseId") else None
    b["copy"]["mixedCardNote"] = "○ = internal · illustrative"
    b["copy"]["mixedHeaderNote"] = "internal panels are marked"
    for grid in (b["grids"]["brand"], b["grids"]["product"], b["retail"]["grid"]):
        for row in grid:
            row["plain"] = promises[row["promiseId"]]["plain"]

    # ------------------------------------------------------------------ 09 A4: the quiet day, derived from the same bundle
    # Without p01; p02 moves to Hot with "Decision coming". Every count and the grid then derive as on the real brief.
    quiet_ids = [p["id"] for p in b["patterns"] if p["id"] != "p01"]
    att = {pid: pats[pid]["attention"] for pid in quiet_ids}
    att["p02"] = "hot"
    cols = {a: [pid for pid in quiet_ids if att[pid] == a] for a in ("breaking", "hot", "stable")}
    grid = []
    for row in b["grids"]["brand"]:
        cells = []
        for cell in row["cells"]:
            ps = [pats[pid] for pid in quiet_ids if pats[pid].get("promiseId") == row["promiseId"] and pats[pid]["brandStates"].get(cell["col"])]
            st = strongest([p["brandStates"][cell["col"]] for p in ps])
            ids = [p["id"] for p in ps if p["brandStates"][cell["col"]] == st] if st != "quiet" else []
            layers = {pats[i]["layer"] for i in ids}
            cells.append({**cell, "state": st, "label": STATE_LABEL[st], "patternIds": ids, "changed": False,
                          "mark": ("P" if layers == {"public"} else "I") if ids else None})
        grid.append({**row, "cells": cells})
    retail_q = [pid for pid in quiet_ids if pats[pid]["businessId"] == "retail"]
    quiet_themes = b["strip"]["themes"] - len(quiet_ids)
    b["quietDay"].update({
        "strip": {"needYou": len(cols["breaking"]), "ownerActing": len(cols["breaking"]) + len(cols["hot"]), "moving": len(quiet_ids),
                  "themes": b["strip"]["themes"]},
        "columns": cols,
        "tags": {"p02": f"Decision coming {wshort(d(f2['batchDate']))}"},
        "line": (f"Nothing needs you today. {len(cols['hot'])} are with owners, on track. 1 decision is coming: maturity letter, "
                 f"by {wshort(d(f2['batchDate']))}."),
        "stableLine": b["stableLine"].rsplit(".", 2)[0] + f". {quiet_themes} themes within range.",
        "quietThemes": quiet_themes,
        "grid": grid,
        "retail": {"breaking": sum(1 for pid in retail_q if att[pid] == "breaking"), "hot": sum(1 for pid in retail_q if att[pid] == "hot")},
    })
