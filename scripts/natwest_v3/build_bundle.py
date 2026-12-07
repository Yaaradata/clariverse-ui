"""Build the frozen v3 bundle: data/out/natwest_v3/bundle.json.

Public voice is computed from the classified crawl (public_layer.py). Internal figures are illustrative, from the seed
files and internal_layer.py. The two are never summed. Every derived figure (days earlier, grids, strip counts, insight
sentences) is computed here, so no component types a number.

Run: python scripts/natwest_v3/build_bundle.py
"""
from __future__ import annotations

import datetime as dt
import sys

import internal_layer as I
import public_layer
import revision1
import revision2
import revision3
from common import OUT, REPORT, SEED, d, read_json, short, write_json, wshort

STATE_ORDER = ["strain", "building", "fixed", "settling", "quiet"]
STATE_LABEL = {"strain": "Under strain", "building": "Building", "fixed": "Fixed", "settling": "Settling", "quiet": "Quiet"}
STATUS_LABEL = {
    "needs_executive": "Needs a decision", "owner_reviewing": "Owner reviewing", "colleague_review": "With a colleague for review",
    "owner_informed": "Owner informed", "fixed": "Fixed", "no_action": "No action",
}
WITH_OWNER = {"needs_executive", "owner_reviewing", "colleague_review", "owner_informed"}
ACCEPT_CAPTION = "Recommended by LisN. A person decides. LisN records the decision; it does not act on it."


def fmt_int(n: int) -> str:
    return f"{n:,}"


def fmt_m(n: float) -> str:
    return f"{n / 1_000_000:.1f}m"


def pct(a, b):
    return round(100 * a / b) if b else None


def change(cur, prev):
    return round(100 * (cur - prev) / prev) if prev else None


def updown(x):
    return "up" if x >= 0 else "down"


def main():
    scenario = read_json(SEED / "scenario.json")
    bank = read_json(SEED / "bank.json")
    seed = read_json(SEED / "patterns.json")
    pub, report = public_layer.build()
    owners = {o["id"]: o["role"] for o in bank["owners"]}
    lines = {p["id"]: p["label"] for p in bank["productLines"] + seed["extraProductLines"]}
    promises = {p["id"]: p for p in bank["promises"]}
    brands = {b["id"]: b for b in bank["brands"]}

    # ---------------------------------------------------------------- patterns
    patterns = seed["patterns"]
    by_id = {p["id"]: p for p in patterns}
    p01 = by_id["p01"]
    p01.update({"aboveRangeDate": pub["p01"]["aboveRangeDate"], "flaggedDate": pub["p01"]["flaggedDate"], "onsetDate": pub["p01"]["onsetDate"]})
    n12 = pub["p01"]["countOnAbove"]
    p01["rowText"] = "Since Thursday, App Store reviews say the latest update will not run on older iPhones and iPads."
    p01["facts"] = [
        f"First mention {wshort(d(p01['onsetDate']))}",
        f"{n12} reviews on {wshort(d(p01['aboveRangeDate']))}; usually under 1 a day",
        f"One-star share of App Store reviews {pub['p01']['oneStarBefore']}% → {pub['p01']['oneStarAfter']}%",
    ]
    by_id["p06"]["rowText"] = "Talked about on Reddit and X since late September." + (
        f" Top question: {pub['p06']['topQuestion']}." if pub["p06"]["topQuestion"] else "")
    by_id["p06"]["needsReview"] = True
    by_id["p07"]["rowText"] = f"{pub['p07']['fiveStarPct']}% of App Store reviews in the window are five-star."
    by_id["p07"]["phrase"] = f"{pub['p07']['fiveStarPct']}% of App Store reviews are five-star"
    by_id["p08"]["rowText"] = f"{pub['p08']['n']} reviews in the window." + (
        f" Most common praise: \"{pub['p08']['topPraise']}\"." if pub["p08"]["topPraise"] else "")
    by_id["p08"]["needsReview"] = True
    by_id["p09"]["rowText"] = f"{pub['p09']['spikeCount']} posts on X in one day. News about tokenised deposits, not customers. Set aside."
    by_id["p09"]["title"] = f"\"Mortgage\" mentions jumped on {pub['p09']['spikeLabel']}"

    schedule = seed["reportingSchedule"]
    for p in patterns:
        p["ownerRole"] = owners.get(p.get("ownerId")) if p.get("ownerId") else None
        p["productLineLabel"] = lines.get(p["productLine"])
        p["promiseLabel"] = promises[p["promiseId"]]["label"] if p.get("promiseId") else None
        p["statusLabel"] = STATUS_LABEL[p["status"]]
        p["layer"] = "public" if p["anchor"] == "public" else "internal"
        p["anchorLabel"] = "Public-anchored" if p["anchor"] == "public" else "Illustrative"
        p["brandChips"] = [brands[b]["chip"] for b in sorted(p["brandIds"], key=lambda b: brands[b]["order"])]
        p["sinceLabel"] = short(d(p["onsetDate"])) if p.get("onsetDate") else None
        first = schedule["firstShows"].get(p["id"])
        if first and p.get("flaggedDate"):
            p["daysEarlier"] = (d(first) - d(p["flaggedDate"])).days
            p["reportDate"] = first

    # Weekly series for sparklines and inline expands.
    weekly = {
        "p01": [{"week": w["week"], "count": w["count"]} for w in public_layer.weekly(
            [{"_day": d(x["date"])} for x in pub["p01"]["daily"] for _ in range(x["count"])])],
        "p06": pub["p06"]["weekly"], "p07": pub["p07"]["weekly"], "p08": pub["p08"]["weekly"],
        "p09": [{"week": w["week"], "count": w["count"]} for w in public_layer.weekly(
            [{"_day": d(x["date"])} for x in pub["p09"]["daily"] for _ in range(x["count"])], dt.date(2026, 9, 7), dt.date(2026, 10, 5))],
        "p02": I.weekly_series(390, dt.date(2026, 8, 3), dt.date(2026, 10, 19), 45),
        "p03": I.weekly_series(1310, dt.date(2026, 8, 3), dt.date(2026, 10, 5), -40),
        "p04": I.weekly_series(480, dt.date(2026, 8, 3), None),
        "p05": I.weekly_series(2240, dt.date(2026, 8, 3), dt.date(2026, 10, 19), 18, 0.03),
        "p10": I.weekly_series(140, dt.date(2026, 8, 3), None),
        "p11": I.weekly_series(62, dt.date(2026, 8, 3), None, 0, 0.12),
    }
    # p04: the reissue week rises then returns; p10: the redesign bump, then back within range.
    for w in weekly["p04"]:
        if w["week"] in ("2026-09-28", "2026-10-05"):
            w["count"] = round(w["count"] * (1.7 if w["week"] == "2026-09-28" else 1.3))
    for w in weekly["p10"]:
        if w["week"] in ("2026-10-19", "2026-10-26"):
            w["count"] = round(w["count"] * (1.6 if w["week"] == "2026-10-19" else 1.25))
    for p in patterns:
        p["weekly"] = weekly.get(p["id"], [])

    inline_quotes = {
        "p05": [
            {"text": "The warning made me think my builder was a scammer, so I cancelled. He wasn't.", "channel": "Calls", "dateLabel": "3 Nov"},
            {"text": "Customer stopped a genuine Faster Payment after the scam warning; asked how to send it safely.", "channel": "Calls, colleague summary", "dateLabel": "6 Nov"},
        ],
        "p10": [
            {"text": "Where has the interest line gone on the new statement?", "channel": "Secure message", "dateLabel": "21 Oct"},
            {"text": "Client asked for the old statement layout; walked through the new summary page.", "channel": "Private banker note", "dateLabel": "23 Oct"},
        ],
        "p11": [
            {"text": "Can I export my invoices to my accounting software?", "channel": "In-app message", "dateLabel": "28 Oct"},
            {"text": "A CSV export of invoices would save me an hour a month.", "channel": "Secure message", "dateLabel": "5 Nov"},
        ],
    }
    for pid in ("p05", "p10", "p11"):
        by_id[pid]["quotes"] = [dict(q, layer="internal") for q in inline_quotes[pid]]
    for pid in ("p06", "p07", "p08"):
        by_id[pid]["quotes"] = pub[pid]["quotes"]
    by_id["p09"]["quotes"] = []
    by_id["p09"]["daily"] = pub["p09"]["daily"]
    by_id["p09"]["statusLine"] = f"{pub['p09']['tokenisedN']} of {pub['p09']['spikeCount']} posts that day are about tokenised deposits. Excluded from every other theme."
    status_lines = {
        "p05": "Owner informed on 9 Nov. Below the 30% line; reviewed again on 20 Nov.",
        "p06": "With Retail Marketing. No action for the executive.",
        "p07": "Nothing to do. Good news worth sharing with the app team.",
        "p08": "Nothing to do. Good news worth sharing with the app team.",
        "p10": "Back within range since 2 Nov.",
        "p11": "Shared with the Business Banking Product lead as a request, not a problem.",
    }
    for pid, line in status_lines.items():
        by_id[pid]["statusLine"] = line

    # ---------------------------------------------------------------- grids (computed, never typed)
    def strongest(states):
        for s in STATE_ORDER:
            if s in states:
                return s
        return "quiet"

    def grid(columns, col_of):
        rows = []
        for pr in sorted(bank["promises"], key=lambda x: x["order"]):
            cells = []
            for col in columns:
                hits = [p for p in patterns if p.get("promiseId") == pr["id"] and col_of(p, col)]
                states = [col_of(p, col) for p in hits]
                state = strongest(states)
                top = [p for p in hits if col_of(p, col) == state] if state != "quiet" else []
                layers = sorted({p["layer"] for p in top})
                cells.append({"col": col, "state": state, "label": STATE_LABEL[state], "patternIds": [p["id"] for p in top],
                              "mark": ("P" if layers == ["public"] else "I") if top else None})
            rows.append({"promiseId": pr["id"], "label": pr["label"], "dutyOutcome": pr["dutyOutcome"], "cells": cells})
        return rows

    brand_cols = [b["id"] for b in sorted(bank["brands"], key=lambda b: b["order"])]
    brand_grid = grid(brand_cols, lambda p, b: p["brandStates"].get(b) if p.get("brandStates") else None)
    grid_lines = [l["id"] for l in bank["productLines"] if l["inGrid"]]
    retail_ids = {p["id"] for p in patterns if p["businessId"] == "retail"}

    def line_state(p, line):
        if p["id"] not in retail_ids or p["productLine"] != line or not p["brandStates"]:
            return None
        return strongest(list(p["brandStates"].values()))

    product_grid = grid(grid_lines, line_state)

    # ---------------------------------------------------------------- channel table and strip
    ch_rows = []
    for name, contacts, resolved, open_, waiting, o48, prev, prev48 in I.CHANNELS:
        ch_rows.append({"channel": name, "contacts": contacts, "resolved": resolved, "open": open_, "waiting": waiting,
                        "open48": o48, "previous": prev, "previousOpen48": prev48, "open48Change": change(o48, prev48)})
    ch_total = sum(r["contacts"] for r in ch_rows)
    strip = {
        "contacts": ch_total, "contactsLabel": fmt_m(ch_total), "themes": seed["themesTracked"], "moving": len(patterns),
        "withOwner": sum(1 for p in patterns if p["status"] in WITH_OWNER),
        "needYou": sum(1 for p in patterns if p["attention"] == "breaking"),
    }
    ch_full = []
    for r in ch_rows:
        k = I.SEASONAL[r["channel"]]
        ch_full.append(dict(r, contacts=I.full_window(r["contacts"], k), resolved=I.full_window(r["resolved"], k),
                            previous=None, previousOpen48=None, open48Change=None))
    ch_full_total = sum(r["contacts"] for r in ch_full)
    strip["byPeriod"] = {"full": {"contacts": ch_full_total, "contactsLabel": fmt_m(ch_full_total)}}
    cols = {a: [p["id"] for p in patterns if p["attention"] == a] for a in ("breaking", "hot", "stable")}
    quiet_themes = strip["themes"] - strip["moving"]

    # ---------------------------------------------------------------- stories for the four full patterns
    p1 = pub["p01"]
    trail_p01 = [
        {"date": p01["onsetDate"], "status": "First mention in public reviews", "by": "LisN", "enteredBy": "lisn", "note": "One App Store review"},
        {"date": p01["flaggedDate"], "status": "Above range and flagged", "by": "LisN", "enteredBy": "lisn",
         "note": "Sent to the Digital lead with the start date, the customer group and the reviews."},
        {"date": "2026-11-12", "status": "What changed: confirmed by the owner", "by": "Digital lead", "enteredBy": "owner",
         "note": "The current version needs a newer operating system. Older versions stopped working on 12 November. The change is deliberate, for security."},
        {"date": "2026-11-13", "status": "Needs a decision", "by": "Group Executive", "enteredBy": "approver",
         "note": "Write to these customers today with their other ways to bank, and offer help setting up Online Banking?"},
    ]
    calls = I.p01_calls()
    marks01 = [
        {"date": p01["onsetDate"], "label": f"First mention · {wshort(d(p01['onsetDate']))}", "accent": False},
        {"date": p01["flaggedDate"], "label": f"Flagged by LisN · {wshort(d(p01['flaggedDate']))}", "accent": True},
    ]
    version_marks = [{"date": v["firstSeen"], "label": f"App {v['version']} first reviewed"} for v in p1["versions"] if v["firstSeen"] >= "2026-10-15"]
    stories = {}
    stories["p01"] = {
        "steps": [
            {"key": "since", "layer": "public",
             "headline": f"It began with one review on {wshort(d(p01['onsetDate'])).replace('Sun', 'Sunday')}. On Thursday there were {n12}.".replace(" 8 Nov", " 8 November"),
             "picture": {"kind": "dailyBars", "series": p1["daily"][-30:], "maxLine": p1["prevMax"], "maxLabel": f"Highest day in the previous 90 days: {p1['prevMax']}",
                         "marks": marks01, "versionMarks": version_marks, "from": p1["daily"][-30]["date"]},
             "caption": f"This is small: {n12} reviews. It is shown because it rose from almost nothing in one day.",
             "side": {"kind": "versionTable", "title": "Reviews by app version", "rows": p1["versions"],
                      "note": "App Store reviews since 1 Oct. Reviews from an older phone still carry the last version it can run."}},
            {"key": "who", "layer": "internal",
             "headline": "About 310,000 app customers are on a phone or tablet that cannot run the current version.",
             "picture": {"kind": "pairedBars", "groupLabel": "On an older phone", "compareLabel": "All app customers", "unit": "%", "rows": [
                 {"label": "Aged 65 and over", "value": 34, "compare": 17},
                 {"label": "Support need recorded", "value": 12, "compare": 7},
                 {"label": "Never set up Online Banking", "value": 62, "compare": 41},
                 {"label": "Premier", "value": 6, "compare": 9}]},
             "caption": "Share of the group against all app customers. Device and app-version file, by customer group."},
            {"key": "say", "layer": "public", "headline": "In their words.",
             "picture": {"kind": "quotes", "quotes": p1["quotes"], "facts": [
                 f"App Store one-star share: {p1['oneStarBefore']}% before 8 Nov, {p1['oneStarAfter']}% since",
                 f"{p1['oneStarMentionN']} of {p1['oneStarAfterN']} one-star App Store reviews since 8 Nov mention it"]}},
            {"key": "do", "layer": "internal", "tag": "Say, joined to do",
             "headline": "They are picking up the phone and going to a branch.",
             "picture": {"kind": "bigBars", "unit": "%", "rows": [
                 {"label": "Customers on older phones: 11% have phoned or visited a branch since Monday", "value": 11, "accent": True},
                 {"label": "Other app customers: 3%", "value": 3, "accent": False}],
                 "line": "62% of them have never set up Online Banking, so the app was their only digital way in."},
             "caption": "Mon 9 – Thu 12 Nov. By customer group. Association, not proof of cause."},
            {"key": "changed", "layer": "internal", "headline": "Confirmed by the owner: the change is deliberate.",
             "picture": {"kind": "trail", "trail": trail_p01, "ownerCard": {
                 "text": "The current version needs a newer operating system. Older versions stopped working on 12 November. The change is deliberate, for security.",
                 "by": "Digital lead, 12 Nov"},
                 "line": "LisN gave the owner the date, the customer group and the reviews. The owner named the change."}},
            {"key": "earlier", "layer": "internal",
             "headline": f"Flagged the day it rose, {p01['daysEarlier']} days before the next weekly complaints report.",
             "picture": {"kind": "ladder", "bracket": f"{p01['daysEarlier']} days earlier", "steps": [
                 {"label": f"First review {short(d(p01['onsetDate']))}"},
                 {"label": f"LisN flags it {short(d(p01['flaggedDate']))}", "accent": True},
                 {"label": f"Weekly complaints report {short(d(p01['reportDate']))}"},
                 {"label": "Final responses due; Financial Ombudsman Service becomes an option", "hatched": True},
                 {"label": "Press, social media, trust", "hatched": True}]},
             "caption": "Hatched steps show the usual path if nothing is done. They are not forecasts."},
            {"key": "next", "layer": "internal", "headline": "A decision for today.",
             "picture": {"kind": "decision",
                         "question": "Write to these customers today with their other ways to bank — Online Banking, telephone, branch — and offer help setting up Online Banking?",
                         "with": "Group Executive, Digital lead", "buttons": ["Write today", "Wait"],
                         "watch": "What to watch: calls about app access back within 4–8 per 10,000; one-star share back to its usual level."},
             "actionIds": ["a01"]},
        ],
        "ops": {"repeatContact7dPct": 19, "usualRepeatPct": 11, "openOver48h": 312, "complaintsLogged": 146,
                "within8Weeks": 146, "past8Weeks": 0, "series": calls,
                "review": [
                    {"ref": "AP-••••-2290", "reason": "Called twice since Tuesday; no Online Banking set up", "owner": "Digital lead"},
                    {"ref": "AP-••••-7713", "reason": "Branch visit, aged 65 and over, support need recorded", "owner": "Financial Health and Support lead"},
                    {"ref": "AP-••••-0461", "reason": "Complaint logged on 12 Nov; 8 weeks from that date", "owner": "Complaints lead"}]},
    }

    trail_p02 = [
        {"date": "2026-10-22", "status": "First day above range", "by": "LisN", "enteredBy": "lisn"},
        {"date": "2026-10-26", "status": "Flagged and routed", "by": "LisN", "enteredBy": "lisn"},
        {"date": "2026-10-26", "status": "Owner reviewing", "by": "Savings Communications lead", "enteredBy": "owner"},
        {"date": "2026-10-28", "status": "What changed: confirmed by the owner", "by": "Savings Communications lead", "enteredBy": "owner",
         "note": "The maturity letter was refreshed on 20 October. The new version opens with the rate the account will move to. The options to reinvest are now on page 2."},
        {"date": "2026-10-30", "status": "Action approved", "by": "Head of Savings", "enteredBy": "approver", "note": "Corrected letter drafted. In review for customer understanding."},
        {"date": "2026-11-03", "status": "Scheduled batch sent", "by": "Savings Communications lead", "enteredBy": "owner", "note": "Ulster Bank customers received the refreshed letter as scheduled."},
        {"date": "2026-11-05", "status": "Same pattern starting in Ulster Bank", "by": "LisN", "enteredBy": "lisn"},
        {"date": "2026-11-13", "status": "Needs a decision", "by": "Group Executive", "enteredBy": "approver",
         "note": "Next letter batch is Tuesday 17 November. Hold it until the corrected letter is approved?"},
    ]
    q02 = [
        ("Letter says my rate's being cut. Nobody asked me.", "Calls", "23 Oct"),
        ("Do I lose the tax-free bit of my ISA if I don't reply?", "Secure message", "23 Oct"),
        ("Had to ring up to find out I could just pick another fixed term.", "Calls", "26 Oct"),
        ("Customer confused by maturity letter; thought the lower rate was compulsory. Explained options.", "Calls, colleague summary", "28 Oct"),
        ("Moved it elsewhere in the end. Easier than working out the letter.", "Secure message", "2 Nov"),
        ("Got my fixed rate letter today. Is the rate really dropping that much?", "Cora chat, Ulster Bank", "5 Nov"),
    ]
    p02 = by_id["p02"]
    stories["p02"] = {
        "steps": [
            {"key": "since", "layer": "internal", "headline": "It began on Thursday 22 October, five days before the rate change was announced.",
             "picture": {"kind": "brandLines", "series": I.p02_series(), "range": [34, 42], "brands": ["natwest", "rbs", "ulster"],
                         "marks": [{"date": "2026-10-22", "label": "First above range · 22 Oct"}, {"date": "2026-10-26", "label": "Flagged by LisN · 26 Oct", "accent": True}],
                         "knownDates": [{"date": "2026-10-27", "label": "Savings rate change announced · 27 Oct"}],
                         "ownerDates": [{"date": "2026-10-20", "label": "Owner: letter refreshed · 20 Oct", "tooltip": "Entered by the owner on 28 Oct. LisN did not have this date."}],
                         "unit": "Contacts per 1,000 maturing customers"},
             "caption": "Known dates are shown for reference. They are not causes."},
            {"key": "who", "layer": "internal", "headline": "Nine in ten of these contacts are from savers whose fixed term is about to end.",
             "picture": {"kind": "groupTable", "columns": ["Group", "Contacts", "Per 1,000", "Usual"], "rows": [
                 ["Savers whose fixed term ends within 30 days", "3,380", "55", "38"],
                 ["Premier customers", "610", "14", "11"],
                 ["Multi-product customers (four or more)", "540", "9", "8"],
                 ["Recent complainants (90 days)", "95", "21", "19"],
                 ["Not in a listed group", "210", "2", "2"]],
                 "note": "A customer can be in more than one group.",
                 "line": "NatWest and Royal Bank of Scotland from 22 Oct. Starting in Ulster Bank from 5 Nov. Not seen in Coutts or Mettle."}},
            {"key": "say", "layer": "internal", "headline": "Customers keep mentioning a letter.",
             "picture": {"kind": "quotes", "quotes": [{"text": t, "channel": c, "dateLabel": dl, "layer": "internal"} for t, c, dl in q02[:4]],
                         "mix": [{"label": "Calls", "value": 58}, {"label": "Cora chat", "value": 21}, {"label": "Secure message", "value": 11},
                                 {"label": "Branch", "value": 7}, {"label": "Other", "value": 3}]}},
            {"key": "do", "layer": "internal", "tag": "Say, joined to do", "headline": "Savers who got in touch moved more of their money out.",
             "picture": {"kind": "bigBars", "unit": "%", "rows": [
                 {"label": "Savers who got in touch: 26% of balances moved out at maturity · 3,380 customers", "value": 26, "accent": True},
                 {"label": "Similar savers who didn't: 18% · 58,020 customers", "value": 18, "accent": False}],
                 "line": "Across all 61,400, 79% of balances stayed, against 82% in the eight weeks before. About £26m left above the usual rate."},
             "caption": "Fixed terms ending 22 Oct – 12 Nov. By customer group. Association, not proof of cause."},
            {"key": "changed", "layer": "internal", "headline": "Confirmed by the owner.",
             "picture": {"kind": "trail", "trail": trail_p02, "ownerCard": {"text": trail_p02[3]["note"], "by": "Savings Communications lead, 28 Oct"}}},
            {"key": "earlier", "layer": "internal", "headline": f"Flagged {p02['daysEarlier']} days before the weekly complaints report.",
             "picture": {"kind": "ladder", "bracket": f"{p02['daysEarlier']} days earlier", "steps": [
                 {"label": "First above range 22 Oct"}, {"label": "LisN flags it 26 Oct", "accent": True},
                 {"label": f"Weekly complaints report {short(d(p02['reportDate']))}"},
                 {"label": "Final responses due; Financial Ombudsman Service becomes an option", "hatched": True},
                 {"label": "Press, social media, trust", "hatched": True}]},
             "caption": "Hatched steps show the usual path if nothing is done. They are not forecasts."},
            {"key": "next", "layer": "internal", "headline": "A decision by Tuesday.",
             "picture": {"kind": "decision", "question": "Next letter batch: Tuesday 17 November. Hold it until the corrected letter is approved?",
                         "with": "Group Executive, Head of Savings", "buttons": ["Hold the batch", "Send as planned"],
                         "watch": "What to watch: contacts back within 34–42; balances staying back to 82%."},
             "actionIds": ["a02", "a03"]},
        ],
        "ops": {"repeatContact7dPct": 21, "usualRepeatPct": 12, "openOver48h": 46, "complaintsLogged": 184, "within8Weeks": 184, "past8Weeks": 0,
                "review": [
                    {"ref": "SV-••••-3184", "reason": "Fixed term ends in 4 days; called twice about the letter", "owner": "Savings Communications lead"},
                    {"ref": "SV-••••-5521", "reason": "Fixed Rate ISA; asked about losing the tax-free status", "owner": "Head of Savings"},
                    {"ref": "SV-••••-9067", "reason": "Complaint logged 2 Nov; balance moved out at maturity", "owner": "Complaints lead"}]},
    }

    contact, second = I.p03_weekly()
    stories["p03"] = {
        "steps": [
            {"key": "since", "layer": "internal", "headline": "Fewer of these customers are getting in touch, and more are missing a second payment.",
             "picture": {"kind": "weeklyPair", "charts": [
                 {"title": "Got in touch within 14 days of a missed payment", "series": contact, "from": "27%", "to": "15%", "othersLine": "Other customers 31% → 30%"},
                 {"title": "Missed a second payment", "series": second, "from": "24%", "to": "30%", "othersLine": "Other customers 19%"}],
                 "marks": [{"week": "2026-10-05", "label": "Started · w/c 5 Oct"}, {"week": "2026-10-19", "label": "Flagged by LisN · 19 Oct", "accent": True}]}},
            {"key": "who", "layer": "internal", "headline": "One group: customers with a support need recorded.",
             "picture": {"kind": "single", "value": "9,800", "label": "Customers with a support need recorded who missed a card payment",
                         "line": "The support need comes from the bank's own register. LisN does not infer it."}},
            {"key": "say", "layer": "internal", "headline": "In their words.",
             "picture": {"kind": "quotes", "quotes": [
                 {"text": "I've missed my card payment. Is there anyone I can talk to who won't just chase me?", "channel": "Secure message", "dateLabel": "14 Oct", "layer": "internal"},
                 {"text": "I kept meaning to ring. It's hard to make that call.", "channel": "Calls", "dateLabel": "27 Oct", "layer": "internal"}]}},
            {"key": "do", "layer": "internal", "tag": "Say, joined to do", "headline": "More are missing a second payment.",
             "picture": {"kind": "weeklyPair", "charts": [
                 {"title": "Missed a second payment", "series": second, "from": "24%", "to": "30%", "othersLine": "Other customers 19%"}]},
             "caption": "Weekly, w/c 3 Aug to w/c 2 Nov. By customer group. Association, not proof of cause."},
            {"key": "changed", "layer": "internal", "headline": "No cause claimed.",
             "picture": {"kind": "trail", "trail": [
                 {"date": "2026-10-19", "status": "Flagged and routed", "by": "LisN", "enteredBy": "lisn"},
                 {"date": "2026-10-20", "status": "With a colleague for review", "by": "Financial Health and Support lead", "enteredBy": "owner"},
                 {"date": "2026-11-02", "status": "Review under way", "by": "Financial Health and Support lead", "enteredBy": "owner",
                  "note": "A sample of 40 accounts is being called by the specialist team. Reports Friday 20 November."}],
                 "ownerCard": {"text": "With a colleague for review since 20 Oct. A sample of 40 accounts is being called by the specialist team. Reports Friday 20 November.",
                               "by": "Financial Health and Support lead"},
                 "line": "No customer has been contacted by LisN."}},
            {"key": "next", "layer": "internal", "headline": "With a colleague. Reports Friday 20 November.",
             "picture": {"kind": "decision", "question": "No decision for you today. The specialist team reports on Friday 20 November.",
                         "with": "Financial Health and Support lead", "buttons": [],
                         "watch": "What to watch: contact within 14 days back towards 27%; second missed payments back towards 24%."},
             "actionIds": ["a04"]},
        ],
    }

    stories["p04"] = {
        "steps": [
            {"key": "since", "layer": "internal", "headline": "'Card declined' contacts rose in two postcode areas on Monday 28 September.",
             "picture": {"kind": "line", "series": I.p04_series(), "range": [8, 12], "unit": "'Card declined' contacts per 1,000 reissued cards · NatWest, LS and BD",
                         "marks": [{"date": "2026-09-28", "label": "First above range · 28 Sep"}, {"date": "2026-09-30", "label": "Flagged by LisN · 30 Sep", "accent": True},
                                   {"date": "2026-10-02", "label": "Owner: fixed · 2 Oct"}, {"date": "2026-10-09", "label": "Back to normal · 9 Oct", "green": True}]}},
            {"key": "who", "layer": "internal", "headline": "Customers sent a replacement debit card, in LS and BD.",
             "picture": {"kind": "single", "value": "48,600", "label": "Customers sent a replacement card in the last 30 days",
                         "line": "Debit cards, NatWest, postcode areas LS and BD."}},
            {"key": "say", "layer": "internal", "headline": "In their words.",
             "picture": {"kind": "quotes", "quotes": [
                 {"text": "Card declined at the shop. New one hasn't even arrived.", "channel": "Calls", "dateLabel": "29 Sep", "layer": "internal"},
                 {"text": "Old card stopped working before the replacement came.", "channel": "Cora chat", "dateLabel": "30 Sep", "layer": "internal"},
                 {"text": "New card arrived today and works fine, thanks for sorting it.", "channel": "Secure message", "dateLabel": "6 Oct", "layer": "internal"}]}},
            {"key": "do", "layer": "internal", "tag": "Say, joined to do", "headline": "Customers in these areas spent less on their cards that week.",
             "picture": {"kind": "bigBars", "unit": "%", "signed": True, "rows": [
                 {"label": "LS and BD −6%", "value": -6, "accent": True}, {"label": "Rest of England and Wales 0%", "value": 0, "accent": False}]},
             "caption": "Debit card spending, week of 28 Sep. By postcode area. Association, not proof of cause."},
            {"key": "changed", "layer": "internal", "headline": "Confirmed by the owner, and fixed.",
             "picture": {"kind": "trail", "trail": [
                 {"date": "2026-09-28", "status": "First day above range", "by": "LisN", "enteredBy": "lisn"},
                 {"date": "2026-09-30", "status": "Flagged and routed", "by": "LisN", "enteredBy": "lisn"},
                 {"date": "2026-10-01", "status": "What changed: confirmed by the owner", "by": "Cards Operations lead", "enteredBy": "owner",
                  "note": "For one reissue batch on 21 September, old cards were switched off before the new cards arrived."},
                 {"date": "2026-10-02", "status": "Fixed", "by": "Cards Operations lead", "enteredBy": "owner", "note": "Old cards switched back on until the new card is first used."},
                 {"date": "2026-10-09", "status": "Back to normal", "by": "LisN", "enteredBy": "lisn"}],
                 "ownerCard": {"text": "For one reissue batch on 21 September, old cards were switched off before the new cards arrived.", "by": "Cards Operations lead, 1 Oct"}}},
            {"key": "earlier", "layer": "internal", "headline": f"Flagged {by_id['p04']['daysEarlier']} days before the weekly complaints report.",
             "picture": {"kind": "ladder", "bracket": f"{by_id['p04']['daysEarlier']} days earlier", "stoppedAfter": 2, "steps": [
                 {"label": "First above range 28 Sep"}, {"label": "LisN flags it 30 Sep", "accent": True},
                 {"label": f"Weekly complaints report {short(d(by_id['p04']['reportDate']))}"},
                 {"label": "Final responses due; Financial Ombudsman Service becomes an option", "hatched": True},
                 {"label": "Press, social media, trust", "hatched": True}]},
             "caption": "Stopped here. Hatched steps show the usual path if nothing is done. They are not forecasts."},
            {"key": "next", "layer": "internal", "headline": "Back to normal in 8 days.",
             "picture": {"kind": "outcome", "tiles": ["Back to normal in 8 days", "212 complaints logged, none after 9 Oct", "Card spending recovered by the week of 12 Oct"]},
             "actionIds": ["a05"]},
        ],
    }

    # ---------------------------------------------------------------- actions (library A1–A12)
    actions = [
        {"id": "a01", "patternId": "p01", "templateId": "A2", "text": "Write to affected customers with their other ways to bank. Offer help setting up Online Banking.",
         "ownerId": "digital", "decisionWith": "Group Executive", "state": "recommended", "stateDate": None, "ruleFired": "A confirmed change removes a way of banking for a group"},
        {"id": "a02", "patternId": "p02", "templateId": "A3", "text": "Hold the next letter batch on Tuesday 17 November until the corrected version is approved.",
         "ownerId": "savings_comms", "decisionWith": "Head of Savings", "state": "recommended", "stateDate": None, "ruleFired": "A confirmed cause is a communication with another batch scheduled"},
        {"id": "a03", "patternId": "p02", "templateId": "A4", "text": "Check Ulster Bank: the same letter went out there on 3 November.",
         "ownerId": "head_savings", "state": "accepted", "stateDate": "2026-11-05", "ruleFired": "A confirmed cause applies to another brand"},
        {"id": "a04", "patternId": "p03", "templateId": "A5", "text": "Have a colleague review a sample of 40 accounts.",
         "ownerId": "fin_health", "state": "accepted", "stateDate": "2026-10-20", "ruleFired": "A falling-contact pattern in a customer group with a support need"},
        {"id": "a05", "patternId": "p04", "templateId": "A12", "text": "Closed. Confirm 'card declined' contacts stay within range for two more weeks.",
         "ownerId": "cards_ops", "state": "accepted", "stateDate": "2026-10-09", "ruleFired": "A fixed pattern"},
        {"id": "a06", "patternId": "p05", "templateId": "A8", "text": "Watch: below the 30% line. Review again on 20 Nov.",
         "ownerId": "pay_fraud", "state": "recommended", "stateDate": None, "ruleFired": "A building pattern"},
        {"id": "a07", "patternId": "p06", "templateId": "A9", "text": "Share with the Retail Marketing lead as a request, not a problem.",
         "ownerId": "marketing", "state": "accepted", "stateDate": "2026-11-02", "ruleFired": "A steady request theme"},
        {"id": "a08", "patternId": "p07", "templateId": "A10", "text": "Nothing to do. Good news worth sharing with the app team.",
         "ownerId": "digital", "state": "recommended", "stateDate": None, "ruleFired": "A positive theme"},
        {"id": "a09", "patternId": "p08", "templateId": "A10", "text": "Nothing to do. Good news worth sharing with the app team.",
         "ownerId": "digital", "state": "recommended", "stateDate": None, "ruleFired": "A positive theme"},
        {"id": "a10", "patternId": "p09", "templateId": "A11", "text": "Set aside: not customers.", "ownerId": None, "state": "accepted", "stateDate": "2026-09-25", "ruleFired": "A noise pattern"},
        {"id": "a11", "patternId": "p11", "templateId": "A9", "text": "Share with the Business Banking Product lead as a request, not a problem.",
         "ownerId": "business_product", "state": "accepted", "stateDate": "2026-10-30", "ruleFired": "A steady request theme"},
    ]

    # ---------------------------------------------------------------- Retail Banking widgets
    def widget(wid, title, layer, insight, action=None, **data):
        return {"id": wid, "title": title, "layer": layer, "insight": insight, "action": action, **data}

    def act(text, owner_id, state="recommended", state_date=None, aid=None, template=None):
        a = {"id": aid or f"w-{abs(hash(text)) % 10**6}", "text": text, "ownerId": owner_id, "ownerRole": owners.get(owner_id),
             "state": state, "stateDate": state_date, "templateId": template}
        return a

    def strain_line(rows, cols_label):
        for r in rows:
            hit = [cols_label(c["col"]) for c in r["cells"] if c["state"] == "strain"]
            if hit:
                return r["label"], hit
        return None, []

    pl_label = {l["id"]: l["label"] for l in bank["productLines"]}
    pr_, hit = strain_line(product_grid, lambda c: pl_label[c])
    tiles = []
    for name, size, contacts, prev, open_, w48, in_pat, pid in I.GROUP_TILES:
        tiles.append({"label": name, "customers": size, "contacts": contacts, "changePct": change(contacts, prev), "open": open_, "waiting48": w48,
                      "inPattern": in_pat, "patternId": pid, "patternTitle": by_id[pid]["title"]})
    t0 = tiles[0]
    ch_top = max(ch_rows, key=lambda r: r["contacts"])
    rising48 = [r for r in ch_rows if (r["open48Change"] or 0) > 10]
    clock = [{"productLine": a, "clock": b, "near": c, "past": e, "unhappy": f, "withFos": g} for a, b, c, e, f, g in I.COMPLAINTS]
    near_total = sum(r["near"] for r in clock)
    clock_top = max(clock, key=lambda r: r["near"])
    pp = pub["publicPanel"]
    as_row = next(r for r in pp["bySource"] if r["source"] == "App Store")
    product_cards = []
    top_theme = {"current": "The app on older phones", "savings": "Maturity letters", "cards": "Missed payments and support", "mortgages": "Rate switch questions",
                 "loans": "Applications and decisions", "payments": "Scam warnings on genuine payments"}
    open_share = {"current": 4, "savings": 6, "cards": 8, "mortgages": 5, "loans": 3, "payments": 7}
    card_quotes = {"current": p1["quotes"][3] if len(p1["quotes"]) > 3 else None, "cards": (pub["cardsPublic"]["quotes"] or [None])[0]}
    for l in bank["productLines"]:
        states = []
        for row in product_grid:
            c = next((c for c in row["cells"] if c["col"] == l["id"]), None)
            if c and c["state"] != "quiet":
                states.append({"promise": row["label"], "state": c["state"], "label": c["label"]})
        moving = [p for p in patterns if p["productLine"] == l["id"] and p["businessId"] == "retail"]
        state_word = STATE_LABEL[strongest([s["state"] for s in states])] if states else "Quiet"
        product_cards.append({"id": l["id"], "label": l["label"], "states": states, "moving": len(moving), "patternIds": [p["id"] for p in moving],
                              "topTheme": top_theme[l["id"]], "quote": card_quotes.get(l["id"]), "openShare": open_share[l["id"]],
                              "insight": f"{l['label']}: {state_word.lower()}. Top theme: {top_theme[l['id']].lower()}.",
                              "href": "/signal-brief/product/cards" if l["id"] == "cards" else None})
    satisfaction_rows = [r for r in pub["satisfaction"]]
    sat_store = [r for r in satisfaction_rows if r["source"] in ("App Store", "Google Play")]
    retail = {
        "grid": product_grid,
        "gridInsight": f"In Retail Banking, {pr_} is under strain in {' and '.join(hit)}." if pr_ else "In Retail Banking, every promise is within its normal range.",
        "widgets": [
            widget("who", "Who is getting in touch?", "internal",
                   f"{t0['label']} contacts are {updown(t0['changePct'])} {abs(t0['changePct'])}% on the previous period; {fmt_int(t0['inPattern'])} are part of '{t0['patternTitle']}'.",
                   act("Review with the Financial Health and Support lead.", "fin_health", aid="w-who"), tiles=tiles),
            widget("public", "What is the public saying?", "public",
                   f"Public reviews are {updown(pp['changePct'])} {abs(pp['changePct'])}% on the previous period. App Store one-star share moved from {p1['oneStarBefore']}% to {p1['oneStarAfter']}%.",
                   act("Open 'App update: customers on older phones say they can no longer bank'.", "digital", aid="w-public"), panel=pp),
            widget("channels", "How are customers reaching us?", "internal",
                   f"{ch_top['channel']} carries {pct(ch_top['contacts'], ch_total)}% of contacts; open over 48 hours is {updown(rising48[0]['open48Change'])} {abs(rising48[0]['open48Change'])}% on the previous period."
                   if rising48 else f"{ch_top['channel']} carries {pct(ch_top['contacts'], ch_total)}% of contacts; open over 48 hours is level.",
                   act(f"Ask the Contact Centre lead for the cause of the rise in open cases.", "contact_ops", aid="w-channels", template="A7") if rising48 else None,
                   rows=ch_rows, risingChannel=rising48[0]["channel"] if rising48 else None),
            widget("clock", "Complaints clock", "internal",
                   f"{fmt_int(near_total)} complaints are within 10 days of the final-response deadline; {clock_top['productLine']} has the most.",
                   act(f"Send the {fmt_int(near_total)} complaints nearest the deadline to the Complaints lead today.", "complaints", aid="w-clock", template="A6"),
                   rows=clock, footnote="Final response due within 8 weeks; 15 business days for payment-services complaints."),
            widget("satisfaction", "How satisfied are customers, by source?", "public",
                   f"App Store reviews average {as_row['fullAvg']} stars over the window against {next(r for r in sat_store if r['source']=='Google Play')['fullAvg']} on Google Play.",
                   None, rows=satisfaction_rows,
                   note="Ratings from app-store reviews only. Trustpilot is a one-star sample and never feeds a rating. X and Reddit are counted, not scored."),
        ],
        "productLines": product_cards,
        "periodNotes": {
            "last14": "Last 14 days, 30 Oct – 12 Nov. Change against the 14 days before.",
            "full": "1 Aug – 12 Nov. No earlier data, so no change is shown. Open figures are as at 13 Nov, 07:45.",
        },
    }

    # ---------------------------------------------------------------- the full-window variant of each period widget
    rate_all = ch_full_total / I.RETAIL_CUSTOMERS * 1000
    tiles_full = [dict(t, contacts=I.full_window(t["contacts"]), changePct=None) for t in tiles]
    tf0 = tiles_full[0]
    ppf = pub["publicPanelFull"]
    ppf_top = max(ppf["bySource"], key=lambda r: r["items"])
    gp_full = next(r for r in ppf["bySource"] if r["source"] == "Google Play")
    as_full = next(r for r in ppf["bySource"] if r["source"] == "App Store")
    chf_top = max(ch_full, key=lambda r: r["contacts"])
    full_variants = {
        "who": {"tiles": tiles_full, "action": None,
                "insight": f"{tf0['label']}: {round(tf0['contacts'] / tf0['customers'] * 1000)} contacts per 1,000 customers over the window, against {round(rate_all)} across Retail Banking."},
        "public": {"panel": ppf, "action": None,
                   "insight": f"Most public items over the window are on {ppf_top['source']}; App Store reviews average {as_full['avg']} stars against {gp_full['avg']} on Google Play."},
        "channels": {"rows": ch_full, "action": None, "risingChannel": None,
                     "insight": f"{chf_top['channel']} carries {pct(chf_top['contacts'], ch_full_total)}% of contacts over the window; {fmt_int(chf_top['open48'])} are open over 48 hours as at 13 Nov."},
    }
    for w in retail["widgets"]:
        if w["id"] in full_variants:
            w["byPeriod"] = {"full": full_variants[w["id"]]}

    # ---------------------------------------------------------------- Cards widgets
    cp = pub["cardsPublic"]
    cc = I.CARD_CHANNELS
    cats = [{"category": a, "contacts": b, "open": c, "waiting48": e, "movingSince": f, "movingLabel": short(d(f)) if f else "steady",
             "promise": promises[g]["label"] if g else None, "ownerRole": owners.get(h) if h else None} for a, b, c, e, f, g, h in I.CARD_CATEGORIES]
    pub_cat = {r["category"]: r["items"] for r in cp["byCategory"]}
    for r in cats:
        r["publicItems"] = pub_cat.get(r["category"], 0)
    cat_big = max(cats, key=lambda r: r["contacts"])
    cat_moving = [r for r in cats if r["movingSince"]]
    clock_c = [{"category": a, "clock": b, "near": c, "past": e} for a, b, c, e in I.CARD_CLOCK]
    past_total = sum(r["past"] for r in clock_c)
    past_top = max(clock_c, key=lambda r: r["past"])
    journey = [{"stage": a, "contacts": b, "negative": c, "repeat": e, "usualRepeat": f} for a, b, c, e, f in I.JOURNEY]
    j_top = max(journey, key=lambda r: r["repeat"])
    lists_ = [{"label": a, "contactShare": b, "baseShare": c} for a, b, c in I.CARD_LISTS]
    over = max(lists_[:-1], key=lambda r: r["contactShare"] - r["baseShare"])
    repeats = [{"category": a, "repeats": b, "contacts": c} for a, b, c in I.REPEAT_BY_CATEGORY]
    rp_top = repeats[0]
    src_top = max(cp["bySource"], key=lambda r: r["items"])
    out_top = max(cp["outcomes"], key=lambda r: r["items"])
    theme_names = {
        "app_usability": "app features and usability", "care_unreachable": "can't reach customer service", "app_praise": "app praise",
        "dispute_chargeback": "disputes and chargebacks", "card_eligibility_upgrade": "eligibility and card changes", "merchant_pos": "declined at the till",
        "general_dissatisfaction": "general dissatisfaction", "rewards_value": "rewards", "branch_service": "branch service", "fraud_scam": "fraud and scams",
        "atm_debit_card": "debit card and cash machines", "unauthorised_txn": "unauthorised transactions", "card_fees_charges": "fees and charges",
        "app_login_biometrics": "log-in and biometrics", "app_speed_crash": "app speed and crashes", "service_praise": "service praise",
        "closure_requests": "closure requests", "refund_delay": "refund delays", "card_limit": "limits", "card_application": "applications",
        "statements_documents": "statements and documents", "account_freeze": "account blocks", "complaint_handling": "complaint handling",
    }
    def cap(x):
        return x[:1].upper() + x[1:]

    for t in cp["themes"]:
        t["label"] = cap(theme_names.get(t["theme"], t["theme"].replace("_", " ")))
    for o in cp["outcomes"]:
        o["topThemeLabels"] = [theme_names.get(t, t.replace("_", " ")) for t in o["topThemes"]]
    cards = {
        "patternIds": ["p03", "p04"],
        "internalPulse": dict(cc, changePct=change(cc["contacts"], cc["previous"])),
        "publicPulse": {"items": cp["items"], "last14": cp["last14"], "storeAvg": cp["storeAvg"], "replies": cp["replies"], "playItems": cp["playItems"]},
        "pulseInsight": f"Card contacts are {updown(change(cc['contacts'], cc['previous']))} {abs(change(cc['contacts'], cc['previous']))}%; repeat contact is {cc['repeatPct']}% against {cc['usualRepeatPct']}% usual.",
        "pulseAction": act("Ask the Cards Operations lead which category is driving repeats.", "cards_ops", aid="w-c-pulse"),
        "byPeriod": {"full": {
            "internalPulse": dict(cc, contacts=I.full_window(cc["contacts"]), resolved=I.full_window(cc["resolved"]),
                                  escalated=I.full_window(cc["escalated"]), previous=None, changePct=None),
            "pulseInsight": f"Card contacts over the window are {round(100 * I.full_window(cc['contacts']) / ch_full_total)}% of Retail Banking contacts; repeat contact is {cc['repeatPct']}% against {cc['usualRepeatPct']}% usual.",
        }},
        "clock": clock_c, "clockInsight": f"{past_total} card complaints are past the deadline with no final response; most are {past_top['category'].lower()}.",
        "clockAction": act(f"Send to the Cards Operations lead today.", "cards_ops", aid="w-c-clock", template="A6"),
        "review": [{"ref": a, "category": b, "reason": c, "ownerRole": owners[e], "list": f} for a, b, c, e, f in I.REVIEW_LIST],
        "categories": cats,
        "categoriesInsight": (f"{cat_big['category']} is the largest; {cat_moving[0]['category']} is the only one moving, since {cat_moving[0]['movingLabel']}."
                              if cat_moving else f"{cat_big['category']} is the largest; no category is moving."),
        "categoriesAction": act(f"Ask the {cat_moving[0]['ownerRole']} to review.", next(o['id'] for o in bank['owners'] if o['role'] == cat_moving[0]['ownerRole']), aid="w-c-cats") if cat_moving else None,
        "happy": {"themes": cp["themes"], "insight": f"The most common theme is {cp['themes'][0]['label'].lower()}, with {cp['themes'][0]['count']} items." if cp["themes"] else None},
        "rising": {"rising": cp["rising"], "insight": "No card theme is above its range in this period." if not cp["rising"] else
                   f"{theme_names.get(cp['rising']['theme'], cp['rising']['theme'])} is above its range since {short(d(cp['rising']['since']))}."},
        "service": {"missedStandard": cp["missedStandard"], "waiting48": cc["open48"], "askingWhere": 14,
                    "insight": f"{cp['missedStandard']} public items describe a missed standard; {fmt_int(cc['open48'])} internal contacts have waited over 48 hours."},
        "serviceAction": act("Ask the Cards Operations lead for the cause.", "cards_ops", aid="w-c-service"),
        "tiles": {"painTheme": cp["themes"][0]["label"] if cp["themes"] else None, "painCount": cp["themes"][0]["count"] if cp["themes"] else 0,
                  "switchingSaid": cp["switchingSaid"], "risingTheme": None, "highImpact": cp["highImpact"], "escalation": cp["escalationLanguage"],
                  "closedPct": I.CARD_CLOSURES["closedPct"], "usualClosedPct": I.CARD_CLOSURES["usualPct"]},
        "tilesInsight": f"{cp['switchingSaid']} customers said they would leave; closures are level with the usual rate.",
        "journey": journey, "journeyInsight": f"{j_top['stage']} has the highest repeat share at {j_top['repeat']}%.",
        "journeyAction": act(f"Ask the Cards Operations lead to look at {j_top['stage'].lower()}.", "cards_ops", aid="w-c-journey") if j_top["repeat"] > j_top["usualRepeat"] else None,
        "lists": lists_, "listsInsight": f"{over['label']} make {over['contactShare']}% of card contacts and {over['baseShare']}% of the customer base.",
        "repeats": repeats, "repeatsInsight": f"{rp_top['category']} has the most repeat contact: {fmt_int(rp_top['repeats'])} of {fmt_int(rp_top['contacts'])}.",
        "repeatsAction": act("Ask the Cards Operations lead for the top repeat reason.", "cards_ops", aid="w-c-repeat"),
        "bySource": cp["bySource"], "bySourceInsight": f"Most public card items are on {src_top['source']}.",
        "weekly": cp["weekly"], "range": cp["range"], "trendInsight": f"Public card items are {'within' if cp['withinRange'] else 'above'} their usual range.",
        "quotes": cp["quotes"],
        "outcomes": cp["outcomes"], "outcomesInsight": f"Most card themes fall under {out_top['outcome']}.",
    }

    # ---------------------------------------------------------------- explain ("Why LisN flagged this")
    explain = {
        "p01": {"rule": f"Reviews saying the update will not run on the customer's device reached {n12} on {wshort(d(p01['aboveRangeDate']))}. The highest on any day in the previous 90 days was {p1['prevMax']}.",
                "seenIn": p1["channelSplit"], "compared": "The highest daily count in the previous 90 days.", "samples": p1["quotes"][:3]},
        "p02": {"rule": "Contacts per 1,000 maturing customers were above the normal range (34–42) for 3 days running, in 4 channels. First day above range: Thursday 22 October.",
                "seenIn": [{"channel": "Calls", "count": 2158}, {"channel": "Cora chat", "count": 781}, {"channel": "Secure message", "count": 409}, {"channel": "Branch", "count": 260}],
                "compared": "The same weeks in the previous 12 months, adjusted for weekday.", "samples": [{"text": t, "channel": c, "dateLabel": dl} for t, c, dl in q02[:3]]},
        "p03": {"rule": "Contact within 14 days of a first missed payment fell below its range for customers with a support need recorded, for 2 weeks running, while second missed payments rose.",
                "seenIn": [{"channel": "Calls", "count": 1180}, {"channel": "Secure message", "count": 240}],
                "compared": "The same weeks in the previous 12 months, adjusted for weekday.", "samples": [
                    {"text": "I kept meaning to ring. It's hard to make that call.", "channel": "Calls", "dateLabel": "27 Oct"}]},
        "p04": {"rule": "'Card declined' contacts per 1,000 reissued cards in LS and BD were above the normal range (8–12) for 3 days running, in 2 channels.",
                "seenIn": [{"channel": "Calls", "count": 152}, {"channel": "Cora chat", "count": 60}],
                "compared": "The same weeks in the previous 12 months, adjusted for weekday.", "samples": [
                    {"text": "Card declined at the shop. New one hasn't even arrived.", "channel": "Calls", "dateLabel": "29 Sep"}]},
    }

    # ---------------------------------------------------------------- Ask LisN (12 intents, keyword matched, no model)
    clear_row = next(r for r in brand_grid if r["promiseId"] == "clear")
    ask = [
        {"id": 1, "question": "What needs me today?", "keywords": ["need", "today", "me", "urgent", "breaking", "decision"],
         "answer": f"{strip['needYou']} patterns need you today: the app update on older phones, and the maturity letter read as a rate cut.",
         "show": "patterns:breaking", "layer": "public", "builtFrom": "The one-minute brief: every pattern, its owner and status.", "link": "/signal-brief/pattern/p01"},
        {"id": 2, "question": "Where is 'Clear and upfront' under strain?", "keywords": ["clear", "upfront", "understanding"],
         "answer": "In Savings for NatWest and Royal Bank of Scotland, and starting in Ulster Bank. Coutts is settling after a statement redesign.",
         "show": "grid_row:clear", "bars": stories["p02"]["steps"][3]["picture"]["rows"], "layer": "internal",
         "builtFrom": "The promise grid, computed from the patterns. Illustrative internal figures.", "link": "/signal-brief/pattern/p02"},
        {"id": 3, "question": "Where else is this promise under strain?", "keywords": ["else", "promise", "where", "other brands"],
         "answer": "The grid row for this pattern's promise, by brand.", "show": "grid_row:current", "layer": "internal",
         "builtFrom": "The promise grid, computed from the patterns.", "link": None},
        {"id": 4, "question": "When did this start?", "keywords": ["when", "start", "began", "since"], "answer": None, "show": "step:since", "layer": None,
         "builtFrom": "The pattern's Since-when step.", "link": None},
        {"id": 5, "question": "Who is it hitting?", "keywords": ["who", "hitting", "group", "affected", "customers"], "answer": None, "show": "step:who", "layer": "internal",
         "builtFrom": "The pattern's Who step.", "link": None},
        {"id": 6, "question": "What did those customers do next?", "keywords": ["do next", "did", "next", "behaviour", "moved"], "answer": None, "show": "step:do", "layer": "internal",
         "builtFrom": "The pattern's What-they-do-next step.", "link": None},
        {"id": 7, "question": "What changed, and who confirmed it?", "keywords": ["changed", "confirm", "cause", "owner"], "answer": None, "show": "step:changed", "layer": "internal",
         "builtFrom": "The pattern's status trail. Causes are the owner's entry.", "link": None},
        {"id": 8, "question": "How much earlier than the complaints report?", "keywords": ["earlier", "complaints report", "days", "early"], "answer": None, "show": "step:earlier",
         "layer": "internal", "builtFrom": "The pattern's ladder and the weekly complaints report schedule.", "link": None},
        {"id": 9, "question": "What are customers saying about the app?", "keywords": ["app", "saying", "reviews", "rating", "store"],
         "answer": f"App Store reviews are {pub['p07']['fiveStarPct']}% five-star over the window; the one-star share moved from {p1['oneStarBefore']}% to {p1['oneStarAfter']}% since 8 Nov, led by older phones.",
         "show": "app_reviews", "layer": "public", "builtFrom": "App Store and Google Play reviews (public).", "link": "/signal-brief/pattern/p01",
         "quotes": [p1["quotes"][0]] + pub["p07"]["quotes"][1:2]},
        {"id": 10, "question": "What's the good news this week?", "keywords": ["good news", "good", "praise", "positive", "fixed"],
         "answer": "The app is still praised as easy to use, parents rate Rooster Money, and the card reissue pattern was fixed in 8 days.",
         "show": "patterns:p07,p08,p04", "layer": "public", "builtFrom": "Public reviews; illustrative internal figures for the card reissue.", "link": "/signal-brief/pattern/p04"},
        {"id": 11, "question": "What did LisN set aside?", "keywords": ["set aside", "noise", "ignore", "mortgage", "news"],
         "answer": f"{pub['p09']['spikeCount']} posts on X on {pub['p09']['spikeLabel']} mentioning mortgages. News about tokenised deposits, not customers.",
         "show": "p09", "layer": "public", "builtFrom": "X posts (public).", "link": None},
        {"id": 12, "question": "What is this built from?", "keywords": ["built", "data", "source", "measured", "feeds"],
         "answer": "Phase 1 reads public reviews and posts, contact summaries, the complaints log and survey comments, and what customer groups do next.",
         "show": "phase1", "layer": "internal", "builtFrom": "How this is measured.", "link": None},
    ]
    ask_pages = {"brief": [1, 2, 10], "retail": [2, 9, 11], "cards": [2, 9, 11], "pattern": [3, 6, 7], "actions": [1, 10, 12], "more": [1, 12, 9]}

    bundle = {
        "scenario": scenario, "bank": bank, "strip": strip, "columns": cols, "quietThemes": quiet_themes,
        "patterns": patterns, "groups": seed["groups"], "grids": {"brand": brand_grid, "product": product_grid},
        "stories": stories, "explain": explain, "actions": actions, "retail": retail, "cards": cards,
        "ask": ask, "askPages": ask_pages, "acceptCaption": ACCEPT_CAPTION,
        "publicFacts": {"p01": {k: v for k, v in p1.items() if k not in ("daily", "quotes")}},
    }
    for a in actions:
        a["ownerRole"] = owners.get(a["ownerId"]) if a["ownerId"] else None
        a["patternTitle"] = by_id[a["patternId"]]["title"]
    revision1.apply(bundle, pub)  # 08_REVISION-1: facts, rebuilt sentences, new brief data
    revision2.apply(bundle, pub)  # 09 and 10: totals that agree, quiet day, labels
    bundle = revision3.apply(bundle, pub)  # fixes for 8 Dec: copy, dates, agreed figures, LiSN
    write_json(OUT / "bundle.json", bundle)
    # v4 (the Group Executive demo for 8 Dec, /signal-brief-v4, its own role): the same bundle, its links on the v4 route.
    write_json(OUT.parent / "natwest_v4" / "bundle.json", revision3.v4_only(bundle))

    # Public-layer report for Ranjith (T04/T05): pipeline value next to the brief's expected value.
    lines_md = ["# Public layer report (v3)", "", "Written by `scripts/natwest_v3/build_bundle.py`. The pipeline's figure is the one on screen.", "",
                "| Fact | Brief expected | Pipeline | Same? |", "|---|---|---|---|"]
    for name, exp, got in report:
        same = "yes" if str(exp).replace(",", "") == str(got).replace(",", "") else ("—" if exp == "—" else "differs")
        lines_md.append(f"| {name} | {exp} | {got} | {same} |")
    lines_md += ["", f"Crawl rows read: {pub['rawCount']}. Rows marked 'needs human review' are p06 and p08 row text."]
    REPORT.write_text("\n".join(lines_md) + "\n", encoding="utf-8")
    print(f"bundle: {OUT / 'bundle.json'}  patterns {len(patterns)}  strip {strip}")
    return bundle


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
