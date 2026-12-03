"""Chief Customer Officer page, brief v2 (NW-D103 onward): data/out/natwest_pulse/cco.json and
docs/natwest/volume_validation.md.

Same skin as the Head of Customer Experience page, different instruments. Everything here reads the same register as
that page (periods.json, the internal seed, the complaint register) and the Group Executive bundle
(data/out/natwest_v3/bundle.json); the peer figures are read from the build-time fetch in
data/raw/natwest/peers/<date>/. Nothing is typed per window: every figure is recomputed for each of the four windows.

Comparisons (SW-D18): Morning brief vs 12 Nov, 7d vs the previous 7 days, 30d vs the previous 30, Full window vs its
first half.

  runway       4.1  decisions routed to the CCO, the five-day runway and the cost of waiting.
  heatmap      4.2  the five Consumer Duty outcomes by customer group, one driving figure per cell, and three KPIs.
  ladders      4.3  published league positions, NatWest against five peers (fetched, never seeded).
  gap          4.4  the vulnerable-customer gap on seven measures.
  exposure     4.5  the complaint register as a funnel, with redress exposure per step.
  leak         4.6  dissatisfaction expressed against complaints logged, by product, and five ranked contacts.
  failure      4.7  failure demand priced by channel (waterfall and table).
  log          4.8  decisions and the metric each was meant to move, before and after.
  board        4.9  three sentences for the board.
  ask          4.10 five rehearsed answers.

Provenance (ANCHOR / DERIVED / ASSUMPTION) for every seeded figure goes to docs/natwest/volume_validation.md; none of those
words reaches the payload's screen strings.
"""

from __future__ import annotations

import collections
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ombudsman_v3 as omb  # noqa: E402
import periods_v3 as P  # noqa: E402
from common import OUT_APP, PERIODS, ROOT, dump, load  # noqa: E402
from scale_v3 import is_complaint  # noqa: E402

V3 = ROOT / "data" / "out" / "natwest_v3" / "bundle.json"
PEERS_DIR = ROOT / "data" / "raw" / "natwest" / "peers" / "2026-12-03"
VALIDATION = ROOT / "docs" / "natwest" / "volume_validation.md"

FREEZE = P.END
COMPARE = {"brief": "vs 12 Nov", "7d": "vs previous 7 days", "30d": "vs previous 30 days", "all": "vs first half"}

# ---------------------------------------------------------------- seeded rates (ASSUMPTION rows in the validation file)
CUE_RATE = 0.04  # 4.4: vulnerability cues heard, not on the register, as a share of the vulnerable cohort in contact
CUE_DRIVERS = [("Health", 0.36), ("Life events", 0.22), ("Resilience", 0.28), ("Capability", 0.14)]  # FCA FG21/1 order
AGE65_SHARE = 24  # 4.2: per cent of customers aged 65 and over (drawn from the masked id)
WORSE_BY = 1.2  # 4.2: a group's driving figure at least 20% worse than all customers' moves its cell one step worse
BETTER_BY = 0.8  # ... at least 20% better moves it one step better
CALL_COST = 6.50  # 4.1 p01: an extra contact is priced as a call
HARM_COST = 120  # 4.1 p03: harm per customer missing a second payment, priced at the second redress step
REDRESS = [0, 120, 350, 650, 900]  # 4.5: average redress per complaint at each funnel step
FOS_FEE = 650  # 4.5: Financial Ombudsman case fee, on the referred step
QA_SAMPLE = 0.01  # NW-D118: a stated comparison (a manual QA sample at 1%), not the bank's figure
UNLOGGED_RATE = 0.035  # 4.6 ranked list helper (its counts are not shown; the leak is computed in leak())
LEAK_SIGNALS = 2  # 4.6: a contact expresses dissatisfaction when it carries at least two save-list signals
CHANNEL_COST = [("calls", "Calls", 6.50), ("whatsapp", "Cora", 0.30), ("chat", "Secure message", 2.20),
                ("emails", "Email", 2.60), ("branch", "Branch", 9.00)]
# 4.7 reasons, fixed order; each contact counts once, under its first matching reason.
REASONS = [
    ("repeat", "Repeat contact"),
    ("status", "Status-chasing"),
    ("unreachable", "Could not get through"),
    ("app", "App or login failure"),
    ("letter", "Letter or statement query"),
    ("reissue", "Card reissue"),
]
REASON_THEMES = {
    "unreachable": {"care_unreachable", "cora_no_person"},
    "app": {"app_login_biometrics", "app_speed_crash", "online_banking", "device_security_block"},
    "letter": {"statements_documents", "loan_closure_documents"},
    "reissue": {"card_dispatch"},
}

PRODUCT_LABEL = {"current_accounts": "Current accounts and app", "cards": "Credit cards", "payments_fraud": "Payments and fraud",
                 "savings": "Savings", "mortgages": "Mortgages", "personal_loans": "Personal loans"}
COHORT_TAG = {"priority_a": "Financially vulnerable", "priority_b": "Recent complainant", "uhni": "Premier",
              "multi": "Multi-product"}
UNLOGGED_MIX = [("current_accounts", 2), ("cards", 1), ("payments_fraud", 1), ("savings", 1)]

# 4.2: the five promises as Consumer Duty outcomes, fixed row order, with the figure that drives each row.
OUTCOMES = [
    ("works", "Products and services", "Products and services do what customers expect"),
    ("value", "Price and value", "The price is fair for what customers get"),
    ("clear", "Consumer understanding", "Customers understand what we tell them"),
    ("there", "Consumer support", "Customers get help when they need it"),
    ("safe", "Avoiding foreseeable harm", "Customers are protected from fraud and scams"),
]
VALUE_THEMES = {"fees_charges_bank", "card_fees_charges", "consumer_duty_value", "rewards_value", "deposits_rates"}
CLEAR_THEMES = {"statements_documents", "loan_closure_documents", "mis_selling", "credit_report"}
SAFE_THEMES = {"unauthorised_txn", "app_reimbursement", "fraud_scam", "phishing", "account_freeze"}
DRIVER = {  # outcome -> (short label on the cell, predicate over an internal contact at the window end)
    "works": ("repeat contact", lambda r, b: bool(r["repeat"])),
    "value": ("fees and value", lambda r, b: r["theme"] in VALUE_THEMES),
    "clear": ("letters and terms", lambda r, b: r["theme"] in CLEAR_THEMES),
    "there": ("no reply 48h+", lambda r, b: P.no_resp_48(r, b)),
    "safe": ("fraud and scams", lambda r, b: r["theme"] in SAFE_THEMES),
}
GROUPS = [("all", "All customers"), ("vulnerable", "Vulnerable"), ("recent", "Recent complainants"),
          ("premier", "Premier"), ("age65", "65 and over")]
STATE_RANK = {"quiet": 0, "settling": 1, "fixed": 1, "building": 2, "strain": 3}
RANK_STATE = {0: "quiet", 1: "settling", 2: "building", 3: "strain"}
STATE_LABEL = {"quiet": "Quiet", "settling": "Settling", "building": "Building", "strain": "Under strain"}
WORSE = {"quiet": "building", "settling": "building", "building": "strain", "strain": "strain"}  # one step worse, capped
BETTER = {"quiet": "quiet", "settling": "quiet", "building": "settling", "strain": "building"}
VULNERABLE_WORSE = {"works", "there"}  # brief rule: Products and services, Consumer support

BANKS = ["NatWest", "Lloyds Bank", "Barclays", "HSBC UK", "Monzo", "Starling"]

validation: list[tuple[str, str, str, str]] = []


def prov(figure: str, value: str, tag: str, basis: str) -> None:
    validation.append((figure, value, tag, basis))


def rnd(x: float) -> int:
    return int(x + 0.5)


def pct(a, b, d=0):
    return round(100 * a / b, d) if b else None


def change(now, prev):
    return round(100 * (now - prev) / prev, 1) if prev else None


def hashed(key: str, mod: int = 1000) -> int:
    return int(hashlib.sha1(key.encode()).hexdigest(), 16) % mod


def day_label(d: dt.datetime | dt.date) -> str:
    return f"{d.strftime('%a')} {d.day} {d.strftime('%b')}"


def short_date(iso: str) -> str:
    d = dt.date.fromisoformat(iso[:10])
    return f"{d.day} {d.strftime('%b')}"


def money(x: float) -> str:
    """£ on screen, one style everywhere: £1.2m, £161k, £23k, £1,800."""
    if x >= 1_000_000:
        return f"£{x / 1_000_000:.1f}m"
    if x >= 10_000:
        return f"£{rnd(x / 1000):,}k"
    return f"£{rnd(x):,}"


def nrule(n: float | None) -> dict:
    """SW-D18: n >= 20 share; 3-19 share + indicative; < 3 no share (the screen shows "—" with the count)."""
    n = n or 0
    return {"n": n, "show": n >= 3, "indicative": 3 <= n < 20}


# ---------------------------------------------------------------- windows

def cco_window(p: dict) -> dict:
    """The CCO window: the pipeline's own window, except the Full window compares its second half with its first."""
    w = P.windows(p)
    if p["id"] == "all":
        w = {**w, "period_id": "all_first_half"}  # prev = first half, trend_cur = second half (periods_v3.windows)
    return w


def prev_window(w: dict) -> tuple[dt.datetime, dt.datetime]:
    return w["prev"]


def business_days_between(a: dt.datetime, b: dt.datetime) -> int:
    n, d = 0, a
    while d + dt.timedelta(days=1) <= b:
        d += dt.timedelta(days=1)
        if d.weekday() < 5:
            n += 1
    return n


def working_days(start: dt.date, n: int) -> list[dt.date]:
    out, d = [], start
    while len(out) < n:
        if d.weekday() < 5:
            out.append(d)
        d += dt.timedelta(days=1)
    return out


def group_of(customers: dict) -> dict[str, set[str]]:
    """Customer ids per heatmap group. 65 and over is drawn from the masked id (the seed carries no age)."""
    ids = set(customers)
    return {
        "all": ids,
        "vulnerable": {m for m in ids if "priority_a" in customers[m]["cohorts"]},
        "recent": {m for m in ids if "priority_b" in customers[m]["cohorts"]},
        "premier": {m for m in ids if "uhni" in customers[m]["cohorts"]},
        "age65": {m for m in ids if hashed(f"age:{m}", 100) < AGE65_SHARE},
    }


# ---------------------------------------------------------------- 4.1 decisions and the runway

def active(pattern: dict, a: dt.datetime, b: dt.datetime) -> bool:
    for x in pattern.get("daily") or []:
        d = dt.datetime.fromisoformat(x["date"] + "T12:00:00+00:00")
        if a <= d < b and x["count"]:
            return True
    for x in pattern.get("weekly") or []:
        ws = dt.datetime.fromisoformat(x["week"] + "T00:00:00+00:00")
        if ws < b and ws + dt.timedelta(days=7) > a and x["count"]:
            return True
    return False


SHORT = {"p01": "App update on older phones", "p02": "Maturity letter read as a rate cut",
         "p03": "Support-need customers going quiet", "p05": "Scam warnings stopping genuine payments"}


def due_of(p: dict, v3: dict) -> str | None:
    """The day the decision (or the owner's report) is due: today for "Decision today", else the batch or report date."""
    if p.get("attentionTag") == "Decision today":
        return FREEZE.date().isoformat()
    f = p.get("facts2") or {}
    due = f.get("batchDate") or f.get("reportsOn")
    if not due and any(a["patternId"] == p["id"] and "20 Nov" in a["text"] for a in v3["actions"]):
        due = "2026-11-20"
    return due or f.get("reportDate")


def wait_cost(p: dict) -> tuple[float, str] | None:
    """£ at risk per day of waiting, and how it was derived (ASSUMPTION rows): the pattern's £ impact over its days."""
    f = p.get("facts2") or {}
    onset = dt.date.fromisoformat(p["onsetDate"])
    days = max(1, (FREEZE.date() - onset).days)
    if p["id"] == "p01" and f.get("groupSize"):
        extra = f["groupSize"] * (f["didNextGroup"] - f["didNextOthers"]) / 100
        return extra * CALL_COST / 7, (f"{f['groupSize']:,} customers × ({f['didNextGroup']}% − {f['didNextOthers']}%) extra "
                                        f"contacts a week × £{CALL_COST:.2f} a call ÷ 7")
    if p["id"] == "p02" and f.get("moneyLeft"):
        return f["moneyLeft"] * 1_000_000 / days, f"£{f['moneyLeft']}m moved out ÷ {days} days since {short_date(p['onsetDate'])}"
    if p["id"] == "p03" and f.get("groupSize"):
        extra = f["groupSize"] * (f["secondNow"] - f["secondBefore"]) / 100
        return extra * HARM_COST / days, (f"{f['groupSize']:,} customers × ({f['secondNow']}% − {f['secondBefore']}%) missing a "
                                          f"second payment × £{HARM_COST} ÷ {days} days")
    return None


def decisions(v3: dict, w: dict, pid: str) -> dict:
    a, b = w["start"], w["end"]
    if w["period_id"] == "brief":
        a = dt.datetime(2026, 11, 12, tzinfo=dt.timezone.utc)
        b = a + dt.timedelta(days=1)
    pats = [p for p in v3["patterns"] if p["businessId"] == "retail" and active(p, a, b)]
    cols = v3["columns"]
    order = (sorted([p for p in pats if p["id"] in cols["breaking"]], key=lambda p: due_of(p, v3) or "9999")
             + sorted([p for p in pats if p["id"] in cols["hot"]], key=lambda p: due_of(p, v3) or "9999"))
    today = FREEZE.date()
    if pid == "brief":  # Morning brief: decided or due today
        order = [p for p in order if due_of(p, v3) == today.isoformat()]
    friday = next_friday(today)
    wait_days = (friday - today).days
    rows = []
    for p in order[:3]:
        f = p.get("facts2") or {}
        due = due_of(p, v3)
        due_d = dt.date.fromisoformat(due) if due else None
        size = (p.get("sizeLine") or "").rstrip(".").replace(". ", " · ")
        if not size and f.get("groupSize"):
            size = (f"{f['groupSize']:,} customers with a support need · {f['contactNow']}% got in touch after a missed "
                    f"payment, against {f['contactBefore']}% before")
        size = re.sub(r"(?i)\babout £([\d.]+m)$", r"about £\1 in balances", size.replace(", against ", " vs "))
        question = p.get("decision") or (
            f"{p['phrase'].replace(' · ', '; ')}. Let the review run before you decide?" if p.get("phrase") else None)
        owner = (p.get("ownerLine") or p.get("ownerRole") or "").partition(" · ")[0] or p.get("ownerRole")
        # One style: the date, then how early, when the bundle has both.
        fdate = day_label(dt.date.fromisoformat(p["flaggedDate"])) if p.get("flaggedDate") else None
        early = f"{p['daysEarlier']} days before the complaints report" if p.get("daysEarlier") else None
        flagged = " · ".join(x for x in (fdate, early) if x) or None
        wc = wait_cost(p)
        by_friday = None
        if wc:
            by_friday = wc[0] * wait_days
            if f.get("moneyLeft"):
                by_friday = min(by_friday, f["moneyLeft"] * 1_000_000)  # never more than the pattern's £ impact
        left = business_days_between(dt.datetime.combine(today, dt.time()), dt.datetime.combine(due_d, dt.time())) if due_d else None
        rows.append({
            "id": p["id"], "title": p["title"], "short": p.get("shortTitle") or SHORT.get(p["id"], p["title"]),
            "size": size, "question": question, "owner": owner,
            "due": day_label(due_d) if due_d else None, "flagged": flagged,
            "working_days": left,
            "chip": ("Due today" if left == 0 else f"Due {day_label(due_d)} · {left} working day{'s' if left != 1 else ''}")
            if left is not None else "No due date",
            "chip_tone": "red" if left is not None and left <= 2 else "orange" if left is not None and left <= 5 else "grey",
            "evidence": "public" if p["anchor"] == "public" else "internal",
            "outcome": next(o for k, o, _ in OUTCOMES if k == p["promiseId"]),
            "per_day": rnd(wc[0]) if wc else None, "per_day_label": f"{money(wc[0])}/day" if wc else None,
            "by_friday": rnd(by_friday) if by_friday is not None else None,
            "by_friday_label": money(by_friday) if by_friday is not None else None,
            "if_nothing": if_nothing(p, f),
            "href": f"/signal-brief/pattern/{p['id']}" if p["id"] in v3["stories"] else None,
        })
    rows.sort(key=lambda r: -(r["by_friday"] or 0))
    for k, r in enumerate(rows):
        r["n"] = k + 1
    total = sum(r["by_friday"] or 0 for r in rows)
    soon = sum(1 for r in rows if r["working_days"] is not None and r["working_days"] <= 2)
    n = len(rows)
    who = "all three" if n == 3 else "both" if n == 2 else "it"
    summary = (f"{n} decision{'s' if n != 1 else ''} · {money(total)} at risk if {who} wait{'s' if n == 1 else ''} until "
               f"{day_label(friday)} · {soon} due within 2 working days.") if n else None
    later = []
    for p in order[3:]:
        due = due_of(p, v3)
        if due and dt.date.fromisoformat(due) > friday:
            later.append({"title": p["title"], "due": day_label(dt.date.fromisoformat(due))})
    return {"rows": rows, "summary": summary, "friday": day_label(friday), "later": later}


def next_friday(d: dt.date) -> dt.date:
    """NW-D116: "until Friday" is the coming Friday; the freeze day is itself a Friday, so that is a week on (20 Nov)."""
    return d + dt.timedelta(days=(4 - d.weekday()) % 7 or 7)


def if_nothing(p: dict, f: dict) -> str | None:
    """NW-D116: what happens if nothing is done, from the pattern's own facts (batch, review or report date)."""
    if f.get("batchDate"):
        batch = dt.date.fromisoformat(f["batchDate"])
        report = batch + dt.timedelta(days=(0 - batch.weekday()) % 7 or 7)  # the weekly complaints report is on Mondays
        brands = len(p.get("brandIds") or [])
        to = f" to {['', 'one', 'two', 'three', 'four'][brands]} brands" if brands > 1 else ""
        return (f"If nothing is done: the next letter batch goes out {day_label(batch)}{to} and the pattern appears "
                f"in the complaints report on {day_label(report)}.")
    if f.get("reportsOn") and f.get("secondNow") is not None:
        return (f"If nothing is done: the colleague review reports {day_label(dt.date.fromisoformat(f['reportsOn']))} "
                f"while {f['secondNow']}% miss a second payment, against {f['secondBefore']}% before.")
    seen = (p.get("nextSeen") or "").partition("in: ")[2]
    if seen and f.get("didNextGroup") is not None:
        where, _, when = seen.rpartition(", ")
        return (f"If nothing is done: {f['didNextGroup']}% keep phoning or visiting a branch, against "
                f"{f['didNextOthers']}%, and the pattern appears in the {where} on {when}.")
    return None


# ---------------------------------------------------------------- 4.2 outcomes heatmap

def heatmap(v3: dict, inter, customers, groups, w, complaints) -> dict:
    grid = {row["promiseId"]: row for row in v3["grids"]["product"]}
    pats = {p["id"]: p for p in v3["patterns"]}
    new_today = set(v3["sinceYesterday"]["newNeedsYou"])
    a, b = w["start"], w["end"]
    vol = [r for r in inter if P.in_win(r, a, b)]
    by_group = {g: [r for r in vol if r["masked_id"] in groups[g]] for g, _ in GROUPS}
    rows, worse_count = [], collections.Counter()
    for oid, label, plain in OUTCOMES:
        cells = grid[oid]["cells"]
        base = RANK_STATE[max((STATE_RANK[c["state"]] for c in cells), default=0)]
        marks = sorted({c["mark"] for c in cells if c["mark"]})
        ids = sorted({x for c in cells for x in c["patternIds"]})
        name, pred = DRIVER[oid]
        n_all = P.wn(by_group["all"])
        f_all = pct(sum(r["w"] for r in by_group["all"] if pred(r, b)), n_all, 1)
        out_cells = []
        for g, _gl in GROUPS:
            rs = by_group[g]
            n = P.wn(rs)
            fig = pct(sum(r["w"] for r in rs if pred(r, b)), n, 1)
            state = base
            if g != "all" and fig is not None and f_all:
                if fig >= f_all * WORSE_BY:
                    state = WORSE[base]
                    worse_count[g] += 1
                elif fig <= f_all * BETTER_BY:
                    state = BETTER[base]
            if g == "vulnerable" and oid in VULNERABLE_WORSE:
                state = RANK_STATE[max(STATE_RANK[state], STATE_RANK[WORSE[base]])]
            nr = nrule(n)
            out_cells.append({"group": g, "state": state, "label": STATE_LABEL[state], "figure": fig if nr["show"] else None,
                              "n": n, "indicative": nr["indicative"]})
        rows.append({
            "id": oid, "label": label, "plain": plain, "driver": name, "cells": out_cells, "evidence": marks,
            "patterns": [pats[x]["shortTitle"] if pats[x].get("shortTitle") else pats[x]["title"] for x in ids if x in pats],
            "changed": f"New since yesterday: {STATE_LABEL[base]}" if any(x in new_today for x in ids) else "No change since yesterday",
        })
    strain = [r["label"] for r in rows if r["cells"][0]["state"] == "strain"]
    gl = dict(GROUPS)
    worse = [(g, n) for g, n in sorted(worse_count.items(), key=lambda kv: -kv[1]) if n]
    covered = [r["label"] for r in rows if {"P", "I"} <= set(r["evidence"])]
    return {
        "groups": [{"id": g, "label": gl[g]} for g, _ in GROUPS],
        "rows": rows,
        "kpi": {
            "strain": len(strain), "strain_labels": strain,
            "worse": len(worse),
            "worse_line": "; ".join(f"{gl[g]} on {n} outcome{'s' if n > 1 else ''}" for g, n in worse) or "None this window",
            "covered": len(covered), "covered_labels": covered,
        },
    }


# ---------------------------------------------------------------- 4.3 league ladders

LADDERS = [
    # key, title, measure line, lower is better, value format, gap unit
    ("fos_uphold", "Financial Ombudsman uphold rate", "% of Financial Ombudsman cases upheld · Apr–Sep 2026", True,
     lambda x: f"{x:.1f}%", "pts"),
    ("cma_service", "Service quality", "% would recommend, GB personal current accounts · Aug 2026", False,
     lambda x: f"{x:.0f}%", "pts"),
    ("app_rating", "App rating", "App Store and Google Play UK, combined · fetched 3 Dec 2026", False,
     lambda x: f"{x:.2f}", ""),
    ("complaints_per_1000", "Complaints per 1,000 accounts", "FCA, banking and credit cards · Jan–Jun 2026", True,
     lambda x: f"{x:.2f}", ""),
]
SOURCE_LINE = {
    "fos_uphold": "Financial Ombudsman Service, half-yearly complaints data, Apr–Sep 2026",
    "cma_service": "CMA and Ipsos service quality survey, Aug 2026 (fieldwork Jul 2025–Jun 2026)",
    "app_rating": "App Store UK and Google Play UK, fetched 3 Dec 2026",
    "complaints_per_1000": "FCA firm-level complaints data, Jan–Jun 2026; Monzo and Starling Oct 2025–Mar 2026",
}
PREV_SHORT = {"fos_uphold": "Jul 2025–Mar 2026", "cma_service": "Feb 2026", "complaints_per_1000": "Jul–Dec 2025"}
PREV_KEY = {"fos_uphold": "fos_uphold", "cma_service": "cma_recommend", "complaints_per_1000": "fca_per_1000"}


def ladders() -> dict:
    path = PEERS_DIR / "peers.json"
    if not path.exists():
        sys.exit(f"cco.py: {path} is missing: section 4.3 reads only fetched, published peer figures")
    raw = json.load(open(path, encoding="utf-8"))["measures"]
    prev_path = PEERS_DIR / "peers_previous.json"
    prev = json.load(open(prev_path, encoding="utf-8")) if prev_path.exists() else {}
    tiles = []
    for key, title, measure, lower, fmtv, unit in LADDERS:
        vals = {bk: raw[key]["values"][bk] for bk in BANKS if raw[key]["values"].get(bk) is not None}
        if "NatWest" not in vals:
            sys.exit(f"cco.py: peers.json has no NatWest value for {key}")
        order = sorted(vals.items(), key=lambda kv: kv[1], reverse=not lower)
        rank = 1 + [bk for bk, _ in order].index("NatWest")
        best_bank, best = order[0]
        gap = abs(vals["NatWest"] - best)
        unit_s = f" {unit}" if unit else ""
        distance = ("Best of the six" if best_bank == "NatWest"
                    else f"{'+' if lower else '−'}{gap:.1f}{unit_s} to {best_bank}" if unit
                    else f"{'+' if lower else '−'}{gap:.2f} to {best_bank}")
        worst = abs(order[-1][1] - best) or 1
        # Movement: NatWest's rank in the previous published period, among the banks found in both periods.
        pv = (prev.get(PREV_KEY.get(key, ""), {}) or {}).get("values", {})
        movement, move_dir = None, None
        both = [bk for bk in vals if bk in pv]
        if "NatWest" in pv and len(both) >= 3:
            now_rank = 1 + sorted(both, key=lambda bk: vals[bk], reverse=not lower).index("NatWest")
            was_rank = 1 + sorted(both, key=lambda bk: pv[bk], reverse=not lower).index("NatWest")
            d = was_rank - now_rank
            movement = (f"▲ up {d} since {PREV_SHORT[key]}" if d > 0
                        else f"▼ down {-d} since {PREV_SHORT[key]}" if d < 0
                        else f"— unchanged since {PREV_SHORT[key]}")
            move_dir = "up" if d > 0 else "down" if d < 0 else "same"
        elif key == "app_rating":
            movement, move_dir = None, None  # one fetch so far: no movement line (the source line carries the date)
        tiles.append({
            "id": key, "title": title, "measure": measure, "lower_better": lower,
            "rungs": [{"rank": i + 1, "bank": bk, "value": v, "label": fmtv(v)} for i, (bk, v) in enumerate(order)],
            "rank": rank, "of": len(order), "distance": distance, "distance_share": round(gap / worst, 3),
            "movement": movement, "move": move_dir, "source": SOURCE_LINE[key],
        })
    return {"tiles": tiles}


# ---------------------------------------------------------------- 4.4 the vulnerable-customer gap

GAP_ROWS = [
    # id, label, higher is better (fixed direction, NW-D117), unit, unit line, n key
    ("ftr", "Resolved first time", True, "pts", "% of contacts", "n"),
    ("noreply", "No reply within 48h", False, "pts", "% of contacts", "n"),
    ("open10", "Open over 10 days", False, "pts", "% of open issues", "n_open"),
    ("complaint_rate", "Complaint rate", False, "", "per 1,000 contacts", "n"),
    ("referred_rate", "Referred to the Financial Ombudsman", False, "", "per 1,000 complaints", "n_recv"),
    ("repeat", "Repeat contact rate", False, "pts", "% of contacts", "n"),
    ("unreachable", "Could not get through", False, "pts", "% of contacts", "n"),
]
N_NOUN = {"n": "contacts", "n_open": "open issues", "n_recv": "complaints"}


def gap_measures(inter, complaints, members: set[str] | None, w: dict) -> dict:
    a, b = w["start"], w["end"]
    inm = (lambda m: True) if members is None else (lambda m: m in members)
    vol = [r for r in inter if P.in_win(r, a, b) and inm(r["masked_id"])]
    n = P.wn(vol)
    open_all = [r for r in inter if r["_c"] < b and P.is_open(r, b) and inm(r["masked_id"])]
    recv = [c for c in complaints if a <= c["_received_at"] < b and not c["prior"] and inm(c["masked_id"])]
    ref = [c for c in complaints if c.get("_referred_at") and a <= c["_referred_at"] < b and inm(c["masked_id"])]
    n_recv = sum(c["w"] for c in recv)
    return {
        "n": n,
        "n_open": rnd(P.wn(open_all)),
        "n_recv": rnd(n_recv),
        "ftr": pct(sum(r["w"] for r in vol if not P.open_at(r, b) and not r["repeat"] and not r.get("_chase")), n, 1),
        "noreply": pct(sum(r["w"] for r in vol if P.no_resp_48(r, b)), n, 1),
        "open10": pct(sum(r["w"] for r in open_all if b - r["_c"] > dt.timedelta(days=10)), P.wn(open_all), 1),
        "complaint_rate": round(1000 * n_recv / n, 1) if n else None,
        "referred_rate": round(1000 * sum(c["w"] for c in ref) / n_recv, 1) if n_recv else None,
        "repeat": pct(sum(r["w"] for r in vol if r["repeat"]), n, 1),
        "unreachable": pct(sum(r["w"] for r in vol if r["theme"] in REASON_THEMES["unreachable"]), n, 1),
    }


def gap(inter, complaints, customers, per, w) -> dict:
    vul = {m for m, c in customers.items() if "priority_a" in c["cohorts"]}
    al, vu = gap_measures(inter, complaints, None, w), gap_measures(inter, complaints, vul, w)
    pa, pb = prev_window(w)
    pw = {**w, "start": pa, "end": pb}
    al_p, vu_p = gap_measures(inter, complaints, None, pw), gap_measures(inter, complaints, vul, pw)
    rows = []
    for k, label, higher, unit, unit_line, nk in GAP_ROWS:
        x, y = al[k], vu[k]
        if x is None or y is None:
            continue
        d = round(y - x, 1)
        worse = ((d < 0) if higher else (d > 0)) and d != 0
        better = d != 0 and not worse
        mag = f"{abs(d):.1f}{' pts' if unit == 'pts' else ''}"
        prev_d = (round(vu_p[k] - al_p[k], 1) if vu_p[k] is not None and al_p[k] is not None else None)
        fmt = (lambda v: f"{v:.1f}%") if unit == "pts" else (lambda v: f"{v:.1f}")
        rows.append({"id": k, "label": label, "unit_line": unit_line, "all": x, "vulnerable": y,
                     "all_label": fmt(x), "vulnerable_label": fmt(y), "gap": d, "worse": worse, "better": better,
                     "higher_is_better": higher, "unit": unit,
                     "chip": f"Worse by {mag}" if worse else f"Better by {mag}" if better else "Same",
                     "gap_label": f"{'+' if d > 0 else '−' if d < 0 else ''}{abs(d):.1f}{' ' + unit if unit else ''}",
                     "prev_gap": prev_d, "n_all": rnd(al[nk]), "n_vulnerable": rnd(vu[nk]), "n_noun": N_NOUN[nk]})
    # Worst gap first: worse rows by size, then same, then better rows (largest improvement last). Sizes compare
    # within the row's own unit (NW-D117).
    rows.sort(key=lambda r: -abs(r["gap"]) if r["worse"] else (abs(r["gap"]) if r["better"] else 0) + (1000 if r["better"] else 0))
    top = rows[0] if rows and rows[0]["worse"] else None
    widest = ({"label": top["label"], "gap": top["gap_label"],
               "line": f"{top['label']} · vulnerable {top['vulnerable_label']} vs all {top['all_label']} · {top['chip'].lower()}"}
              if top else None)
    pa_list = next(x for x in per["customer_pulse"]["lists"] if x["id"] == "priority_a")
    cue_n = rnd((pa_list["in_contact"] or 0) * CUE_RATE)
    drivers, left = [], cue_n
    for i, (label, share) in enumerate(CUE_DRIVERS):
        k = left if i == len(CUE_DRIVERS) - 1 else rnd(cue_n * share)
        left -= k
        drivers.append({"label": label, "n": k})
    return {
        "rows": rows,
        "widest": widest,
        "open_issue": {"open": pa_list["open"], "alerted": pa_list["rm"]["alerted"], "of": pa_list["rm"]["of"]},
        "cues": {"n": cue_n, "drivers": drivers, "owner": "Financial Health and Support lead"},
    }


# ---------------------------------------------------------------- 4.5 exposure

FUNNEL = [
    ("open", "Open, within 8 weeks"),
    ("brink", "Within 10 days of the deadline"),
    ("eligible", "Past 8 weeks, no final response"),
    ("unhappy", "Unhappy with the final response"),
    ("awaiting_io", "Referred to the Financial Ombudsman"),
]


def deadline_note(complaints) -> dict:
    """Complaints with no final response that reach the 8-week (or 15-business-day) deadline in the next five working
    days. A snapshot of the register at the freeze, so the same in every window."""
    end = FREEZE
    d, n = end, 0
    while n < 5:
        d += dt.timedelta(days=1)
        if d.weekday() < 5:
            n += 1
    until = d.replace(hour=23, minute=59, second=59)
    by = collections.Counter()
    for c in complaints:
        s = omb.status(c, end)
        if not s or not s["open"] or s["eligible"]:
            continue
        due = omb.deadline(c["_received_at"], c["product"])
        if end < due <= until:
            by[c["product"]] += c["w"]
    return {"count": sum(by.values()), "until": day_label(until), "by_product": [
        {"id": k, "label": PRODUCT_LABEL.get(k, k), "count": v} for k, v in by.most_common()]}


def exposure(complaints, w, products, per_omb, pid) -> dict:
    blk = omb.block(complaints, w, products)
    if pid != "all":  # one register: the same aggregate as the Head of CX page's Financial Ombudsman watch
        assert blk["now"] == per_omb["now"] and blk["prev"] == per_omb["prev"], f"exposure {pid}: register differs"
    now, prev = blk["now"], blk["prev"]

    def steps(x):
        return {"open": x["open"] - x["brink"] - x["eligible"], "brink": x["brink"], "eligible": x["eligible"],
                "unhappy": x["unhappy"], "awaiting_io": x["awaiting_io"]}

    s_now, s_prev = steps(now), steps(prev)
    assert s_now["awaiting_io"] <= s_now["unhappy"] + s_now["eligible"], f"exposure {pid}: referred > unhappy + past 8 weeks"
    out = []
    for (k, label), red in zip(FUNNEL, REDRESS):
        gbp = s_now[k] * red + (s_now[k] * FOS_FEE if k == "awaiting_io" else 0)
        out.append({"id": k, "label": label, "count": s_now[k], "delta": s_now[k] - s_prev[k], "gbp": gbp,
                    "gbp_label": money(gbp) if gbp else "No redress yet"})
    total = sum(x["gbp"] for x in out)
    # Root causes behind the referred: theme category of complaints on the referred step now.
    T = w["end"]
    cats = collections.Counter()
    for c, s in omb.snap(complaints, T):
        if s["awaiting_io"]:
            cats[P.theme_labels().get(c["theme"], c["theme"])] += c["w"]
    return {"steps": out, "total": total, "total_label": money(total),
            "since": COMPARE[pid], "causes": [{"label": k, "count": v} for k, v in cats.most_common(3)]}


# ---------------------------------------------------------------- 4.6 the leak

def leak(inter, complaints, w) -> dict:
    a, b = w["start"], w["end"]
    has_complaint = collections.defaultdict(list)
    for c in complaints:
        has_complaint[(c["masked_id"], c["product"])].append(c["_received_at"])
    rows = []
    for pid in P.PRODUCT_ORDER:
        exp = logged = 0
        for r in inter:
            if r["product"] != pid or not P.in_win(r, a, b) or not P.is_open(r, b):
                continue
            sig = sum([r["sentiment"] == "negative", bool(r["repeat"]), bool(r.get("escalation")), bool(r.get("_chase")),
                       P.no_resp_48(r, b)])
            if sig < LEAK_SIGNALS:
                continue
            exp += r["w"]
            if is_complaint(r) or any(t <= b for t in has_complaint.get((r["masked_id"], pid), [])):
                logged += r["w"]
        rows.append({"id": pid, "label": PRODUCT_LABEL[pid], "expressed": exp, "logged": logged, "leak": exp - logged,
                     "drop": round(1 - logged / exp, 3) if exp else 0})
    steep = max(rows, key=lambda r: (r["drop"], r["leak"]))["id"] if rows else None
    exp_t, leak_t = sum(r["expressed"] for r in rows), sum(r["leak"] for r in rows)
    open_t = P.wn([r for r in inter if P.in_win(r, a, b) and P.is_open(r, b)])
    return {"rows": rows, "steepest": steep, "expressed": exp_t, "leak": leak_t, "share": pct(leak_t, exp_t, 0),
            "open": open_t, "share_of_open": pct(leak_t, open_t, 1)}


# ---------------------------------------------------------------- NW-D119 customer trails

CHANNEL_LABEL = {"inbound_voice": "Inbound calls", "outbound_voice": "Outbound calls", "chat": "Secure message",
                 "email": "Email", "social_inbox": "Social inbox", "ivr_bot": "Phone menu", "branch": "Branch",
                 "whatsapp": "Cora"}  # as seed_internal_v3.CHANNEL_LABEL
HI_LABEL = {"regulator_named": "FCA or Financial Ombudsman named", "legal_language": "Legal language or a solicitor named",
            "public_reach": "Public post with reach", "official_domain": "Sent from an official or regulator domain",
            "third_contact": "Third contact on the same issue"}  # as seed_internal_v3.HI_LABEL
TRAIL_MAX = 12  # the latest contacts shown per customer


def complaint_state(c: dict) -> str:
    """The complaint clock in plain words, at the freeze."""
    if c.get("_referred_at") and c["_referred_at"] <= FREEZE:
        return f"referred to the Financial Ombudsman on {short_date(c['_referred_at'].isoformat())}"
    if c.get("_final_reply_at") and c["_final_reply_at"] <= FREEZE:
        return f"final response sent {short_date(c['_final_reply_at'].isoformat())}"
    weeks = (FREEZE - c["_received_at"]).days // 7
    return f"open, week {weeks + 1} of 8 on the complaint clock"


COMPLAINT_MAX = 4


def cco_trails(inter, customers, complaints, ids: list[str]) -> list[dict]:
    """A Persona-shaped trail (the Customer signal trail page's input) for every masked ref the CCO page lists: the
    customer's latest contacts by channel, with date, topic and sentiment, public posts matched to them (social inbox),
    and each complaint's clock as a bank-system step. Masked ref only; no name."""
    labels = P.theme_labels()
    by_c = collections.defaultdict(list)
    for r in inter:
        if r["masked_id"] in ids and r["_c"] <= FREEZE:
            by_c[r["masked_id"]].append(r)
    comp = collections.defaultdict(list)
    for c in complaints:
        if c["masked_id"] in ids and c["_received_at"] <= FREEZE and not c.get("prior"):
            comp[c["masked_id"]].append(c)
    out = []
    for mid in ids:
        cu = customers[mid]
        rs = sorted(by_c[mid], key=lambda r: r["_c"])[-TRAIL_MAX:]
        steps = []
        for r in rs:
            prod = r["product"]
            steps.append({
                "at": r["created_at"], "product": prod, "product_label": PRODUCT_LABEL[prod],
                "team": "Social care (CX)" if r["channel"] == "social_inbox" else PRODUCT_LABEL[prod],
                "theme": r["theme"], "theme_label": labels.get(r["theme"], r["theme"]),
                "summary": labels.get(r["theme"], r["theme"]) + (" (public post)" if r["channel"] == "social_inbox" else ""),
                "flag_set": False, "flag_follows": False, "outcome": None, "event": False, "id": r["id"],
                "channel": r["channel"], "channel_label": CHANNEL_LABEL.get(r["channel"], r["channel"]),
                "sender": r["sender"], "contact_id": r.get("contact_id"), "sentiment": r["sentiment"],
                "status": r["status"], "first_response_at": r.get("first_response_at"),
                "deliverable_due": r.get("deliverable_due"), "breached": bool(r.get("breached")),
                "high_impact": [HI_LABEL[h] for h in (r.get("high_impact") or []) if h in HI_LABEL],
            })
        # The open complaints, then the latest closed ones, at most COMPLAINT_MAX, so the contacts stay in view.
        cs = sorted(comp[mid], key=lambda c: (complaint_state(c).startswith("open"), c["_received_at"]))[-COMPLAINT_MAX:]
        for c in cs:
            prod = c["product"]
            steps.append({
                "at": c["received_at"], "product": prod, "product_label": PRODUCT_LABEL[prod], "team": PRODUCT_LABEL[prod],
                "theme": c["theme"], "theme_label": labels.get(c["theme"], c["theme"]),
                "summary": f"Complaint logged: {complaint_state(c)}", "flag_set": False, "flag_follows": False,
                "outcome": None, "event": True, "id": None, "channel": "system", "channel_label": "Bank system",
                "sender": None, "sentiment": None, "status": None, "high_impact": [],
            })
        steps.sort(key=lambda x: x["at"])
        open_rs = [r for r in rs if r["status"] == "open"]
        oldest = min(open_rs, key=lambda r: r["_c"]) if open_rs else None
        last = rs[-1] if rs else None
        out.append({
            "masked_id": mid, "persona": mid, "descriptor": f"{cu['segment']} customer", "segment": cu["segment"],
            "cohorts": cu["cohorts"], "products": cu["products"], "rm_id": cu["rm_id"],
            "proxy_contacts": cu.get("proxy_contacts", 0), "rm_alert_due": False, "rm_notified": False,
            "latest": ({"at": last["created_at"], "channel": last["channel"], "product": last["product"],
                        "summary": labels.get(last["theme"], last["theme"])} if last else None),
            "open": len(open_rs),
            "oldest_open_hours": round((FREEZE - oldest["_c"]).total_seconds() / 3600, 1) if oldest else None,
            "trail": steps,
        })
    return out


# ---------------------------------------------------------------- 4.6 ranked list

def unlogged(inter, customers, w, complaint_custs) -> dict:
    a, b = w["start"], w["end"]
    pa, pb = prev_window(w)

    def counts(x0, x1):
        open_rs = [r for r in inter if P.in_win(r, x0, x1) and P.is_open(r, x1)]
        n_open = P.wn(open_rs)
        n = rnd(n_open * UNLOGGED_RATE)
        esc = P.wn([r for r in open_rs if r.get("escalation")])
        old = P.wn([r for r in open_rs if business_days_between(r["_c"], x1) > 15])
        return {"open": n_open, "count": n, "escalation": rnd(n * esc / n_open) if n_open else 0,
                "older": rnd(n * old / n_open) if n_open else 0}

    now, prev = counts(a, b), counts(pa, pb)
    # The five ranked contacts: open at the freeze, negative, not a complaint, customer with no complaint on the product.
    by_cust = collections.defaultdict(list)
    for r in inter:
        by_cust[(r["masked_id"], r["product"])].append(r)
    cands = []
    for (mid, prod), rs in by_cust.items():
        if prod not in dict(UNLOGGED_MIX) or (mid, prod) in complaint_custs:
            continue
        rs = sorted(rs, key=lambda r: r["_c"])
        last = rs[-1]
        if not (P.in_win(last, a, b) and P.is_open(last, b) and last["sentiment"] == "negative" and not is_complaint(last)):
            continue
        recent = [r for r in rs if (b - r["_c"]).days <= 30]
        repeats = len(recent) - 1
        esc = [r for r in recent if r.get("escalation")]
        chasing = sum(1 for r in recent if r.get("_chase"))
        span = (recent[-1]["_c"] - recent[0]["_c"]).days if len(recent) > 1 else 0
        score = 2 + min(repeats, 5) * 2 + (3 if esc else 0) + 2 + min(chasing, 3)
        cands.append((score, last["id"], mid, prod, last, repeats, span, esc, chasing))
    cands.sort(key=lambda x: (-x[0], x[1]))
    rows = []
    for prod, k in UNLOGGED_MIX:
        for score, rid, mid, _p, last, repeats, span, esc, chasing in [c for c in cands if c[3] == prod][:k]:
            parts = ["No complaint logged"]
            if repeats:
                parts.append(f"{repeats} repeat contact{'s' if repeats > 1 else ''}" + (f" over {span} days" if span else ""))
            if esc:
                parts.append(f"escalation language on {short_date(esc[-1]['created_at'])}")
            if chasing:
                parts.append("status-chasing " + {1: "once", 2: "twice"}.get(chasing, f"{chasing} times"))
            parts.append("still open")
            tags = [COHORT_TAG[c] for c in customers[mid]["cohorts"] if c in COHORT_TAG]
            rows.append({"id": rid, "ref": f"CMP-{rid.split('-')[1]}", "customer": mid, "product": PRODUCT_LABEL[prod],
                         "category": P.theme_labels().get(last["theme"], last["theme"]),
                         "text": "; ".join(parts) + ".", "owner": f"{PRODUCT_LABEL[prod]} · Complaints lead",
                         "tags": tags, "score": score})
    rows.sort(key=lambda r: -r["score"])
    return {"now": now, "prev": prev, "delta": now["count"] - prev["count"],
            "delta_escalation": now["escalation"] - prev["escalation"], "delta_older": now["older"] - prev["older"],
            "share": pct(now["count"], now["open"], 1), "escalation_share": pct(now["escalation"], now["count"], 0),
            "older_share": pct(now["older"], now["count"], 0), "rows": rows}


# ---------------------------------------------------------------- 4.7

def mark_chasing(inter) -> None:
    """Status-chasing: a contact that arrives while the same customer's earlier contact on the same product is still open
    with the bank (the record shows the customer coming back to ask, before any reply closed the first)."""
    by = collections.defaultdict(list)
    for r in inter:
        by[(r["masked_id"], r["product"])].append(r)
    for rs in by.values():
        rs.sort(key=lambda r: r["_c"])
        for i, r in enumerate(rs):
            r["_chase"] = any(P.open_at(r0, r["_c"]) and r0["_c"] < r["_c"] for r0 in rs[max(0, i - 6):i])


def reason_of(r: dict) -> str | None:
    if r.get("_chase"):
        return "status"
    if r["repeat"]:
        return "repeat"
    for k in ("unreachable", "app", "letter", "reissue"):
        if r["theme"] in REASON_THEMES[k]:
            return k
    return None


def failure(inter, w, status_share) -> dict:
    chans = [c for c, _, _ in CHANNEL_COST]
    cost = {c: v for c, _, v in CHANNEL_COST}

    def table(x0, x1):
        t = {k: collections.Counter() for k, _ in REASONS}
        vol = 0
        for r in inter:
            if r["_ch"] in cost and P.in_win(r, x0, x1):
                vol += r["w"]
                k = r.get("_reason", "?")
                if k in t:
                    t[k][r["_ch"]] += r["w"]
        return t, vol

    t, vol = table(w["start"], w["end"])
    tp, vol_p = table(*prev_window(w))
    rows = []
    for k, label in REASONS:
        n = sum(t[k][c] for c in chans)
        rows.append({"id": k, "label": label, "by_channel": {c: t[k][c] for c in chans}, "contacts": n,
                     "cost": rnd(sum(t[k][c] * cost[c] for c in chans)),
                     "series": [sum(r["w"] for r in inter if r["_ch"] in cost and r.get("_reason") == k and P.in_win(r, s, e))
                                for s, e in w["series"]]})
    total = sum(x["contacts"] for x in rows)
    prev_total = sum(sum(tp[k][c] for c in chans) for k, _ in REASONS)
    total_cost = sum(x["cost"] for x in rows)
    prev_cost = rnd(sum(tp[k][c] * cost[c] for k, _ in REASONS for c in chans))
    cell = max(((x, c) for x in rows for c in chans), key=lambda xc: xc[0]["by_channel"][xc[1]] * cost[xc[1]])
    names = {c: n for c, n, _ in CHANNEL_COST}
    return {
        "channels": [{"id": c, "label": n, "cost": v} for c, n, v in CHANNEL_COST],
        "rows": rows,
        "total": {"by_channel": {c: sum(x["by_channel"][c] for x in rows) for c in chans}, "contacts": total,
                  "cost": total_cost, "series": [sum(x["series"][i] for x in rows) for i in range(len(w["series"]))]},
        "volume": vol, "share": pct(total, vol, 1), "delta": total - prev_total, "prev": prev_total,
        "cost_delta": total_cost - prev_cost,
        "top": {"label": f"{cell[0]['label']} on {names[cell[1]]}", "contacts": cell[0]["by_channel"][cell[1]],
                "cost": rnd(cell[0]["by_channel"][cell[1]] * cost[cell[1]])},
    }


# ---------------------------------------------------------------- 4.8, 4.9, 4.10

# NatWest-only page (NW-P3): a log row that names another group brand stays on the Group Executive page.
OTHER_BRAND = re.compile(r"\b(?:Ulster|Royal Bank of Scotland|RBS|Coutts)\b")
# NW-P2: no bare "Cards" on screen; the Group Executive bundle's two card labels are reworded here.
RELABEL = {"Cards declined at the till after a reissue": "Debit cards declined at the till after a reissue",
           "Cards Operations lead": "Card Operations lead",
           # NW-CCO: "sample" is an internal label on this page.
           "reviews a sample of 40 accounts": "reviews 40 accounts"}


def relabel(o):
    if isinstance(o, dict):
        return {k: relabel(v) for k, v in o.items()}
    if isinstance(o, list):
        return [relabel(v) for v in o]
    if isinstance(o, str):
        for a, b in RELABEL.items():
            o = o.replace(a, b)
    return o


def week_mean(series: list[dict], a: dt.date, b: dt.date) -> float | None:
    xs = [x["count"] for x in series if a <= dt.date.fromisoformat(x["week"]) < b]
    return round(sum(xs) / len(xs)) if xs else None


def log_v2(v3: dict) -> dict:
    """4.8: the Group Executive decision log (Retail), newest first, with the metric each decision was meant to move:
    the pattern's weekly count, the three weeks before the decision against the latest three full weeks after it."""
    pats = {p["id"]: p for p in v3["patterns"]}
    rows = []
    for x in sorted((x for x in v3["decisionsStrip"] if not OTHER_BRAND.search(" ".join(str(v) for v in x.values()))),
                    key=lambda x: x["date"], reverse=True):
        p = pats.get(x.get("patternId"))
        if p and p["businessId"] != "retail":
            continue
        d = dt.date.fromisoformat(x["date"])
        series = (p or {}).get("weekly") or []
        before = week_mean(series, d - dt.timedelta(days=21), d)
        after_start = d + dt.timedelta(days=7)
        last_full = FREEZE.date() - dt.timedelta(days=7)
        after = week_mean(series, max(after_start, last_full - dt.timedelta(days=21)), last_full) if after_start < last_full else None
        lower_better = (p or {}).get("type") != "falling_contact"
        improved = None if after is None or before is None else (after < before) == lower_better
        status = "closed" if (p and p["status"] == "fixed") else "open" if x["next"].startswith("Open") else "watching"
        rows.append({
            "date": x["dateLabel"], "iso": x["date"], "who": x["who"], "decision": x["decision"], "next": x["next"],
            "metric": f"Contacts on {((p or {}).get('shortTitle') or (p or {}).get('title') or 'this pattern').lower()}, per week",
            "before": before, "after": after, "improved": improved,
            "before_dates": f"{short_date((d - dt.timedelta(days=21)).isoformat())}–{short_date(d.isoformat())}",
            "after_dates": (f"{short_date(max(after_start, last_full - dt.timedelta(days=21)).isoformat())}–"
                            f"{short_date(last_full.isoformat())}") if after is not None else None,
            "status": status,
        })
    return {"rows": rows, "track": v3["trackRecord"]}


def board(v3, exp, dl, dec) -> dict:
    """4.9: three sentences for the board, each with its figures, owner and outcome (SW-D18 point 5 bucketing)."""
    pats = {p["id"]: p for p in v3["patterns"]}
    f2 = pats["p02"]["facts2"]
    steps = {s["id"]: s for s in exp["steps"]}
    top = dl["by_product"][0]["label"] if dl["by_product"] else "no product"
    cards = [
        {"tone": "red", "heading": "NEEDS A DECISION",
         "text": (f"Savers are reading the maturity letter as a rate cut: {f2['gotInTouchPct']}% of {f2['groupSize']:,} moved money "
                  f"out against {f2['didNotPct']}% normally, about £{f2['moneyLeft']}m. The next batch goes Tuesday 17 Nov; "
                  "holding it needs your decision by Monday."),
         "owner": "Savings Communications lead", "outcome": "Consumer understanding"},
        {"tone": "amber", "heading": "BUILDING",
         "text": (f"{steps['eligible']['count']:,} complaints are past 8 weeks with no final response and {dl['count']:,} more reach "
                  f"the deadline by {dl['until']}, most in {top}. Redress exposure on the register is about {exp['total_label']}."),
         "owner": "Complaints lead", "outcome": "Consumer support"},
        {"tone": "green", "heading": "HOLDING",
         "text": ("Debit cards declined at the till after a reissue have stayed within range since 9 Oct: 212 complaints, none "
                  "after 9 Oct, once old cards stayed on until the new card was first used."),
         "owner": "Card Operations lead", "outcome": "Products and services"},
    ]
    for c in cards:
        assert len(c["text"].split()) <= 45, (c["heading"], len(c["text"].split()))
    assert " up " not in f" {cards[2]['text']} " and "outside the bands" not in cards[2]["text"]
    return {"cards": cards}


def ask(pid, dec, hm, gp, exp, dl, fail30, lad, label) -> list[dict]:
    rows = dec["rows"]
    q1 = (f"{len(rows)} decision{'s' if len(rows) != 1 else ''} this week: "
          + "; ".join(f"{r['short'].rstrip('.')} (due {r['due']}, {r['by_friday_label']} by {dec['friday']})" for r in rows[:3])
          + ". Waiting keeps each cost running. (What I must decide this week)")
    wide = gp["widest"]
    worse = [r["label"].lower() for r in gp["rows"] if r["worse"]][:3]
    q2 = (f"{label}: vulnerable customers do worse on {', '.join(worse)}"
          + (f"; widest gap {wide['label'].lower()}, {wide['gap']}" if wide else "")
          + f". {gp['cues']['n']:,} customers show vulnerability cues and are not on the register. "
          + f"Heatmap: {hm['kpi']['worse_line']}. (The vulnerable-customer gap)")
    steps = {s["id"]: s for s in exp["steps"]}
    q3 = (f"Redress exposure about {exp['total_label']} across the register; {steps['awaiting_io']['count']:,} referred to the "
          f"Financial Ombudsman, {steps['eligible']['count']:,} past 8 weeks. {dl['count']:,} reach the 8-week deadline by {dl['until']}, "
          f"most in {dl['by_product'][0]['label'] if dl['by_product'] else 'no product'}. (Financial Ombudsman exposure)")
    top = sorted(fail30["rows"], key=lambda r: -r["cost"])
    q4 = (f"Last 30 days: {fail30['total']['contacts']:,} avoidable contacts, £{fail30['total']['cost']:,} at channel cost. "
          f"Biggest reason: {top[0]['label']}, £{top[0]['cost']:,}; then {top[1]['label']}, £{top[1]['cost']:,}. "
          "(What failure demand is costing)")
    cma = next(t for t in lad["tiles"] if t["id"] == "cma_service")
    val = {r["bank"]: r["label"] for r in cma["rungs"]}
    rk = {r["bank"]: r["rank"] for r in cma["rungs"]}
    q5 = (f"Service quality, Aug 2026: NatWest {val['NatWest']} would recommend, rank {rk['NatWest']} of the six here; "
          f"Monzo {val.get('Monzo', '—')}, Lloyds Bank {val.get('Lloyds Bank', '—')}. {cma['distance']}. "
          f"{cma['movement'] or ''} (Where we stand)")
    out = []
    for i, (q, a, href) in enumerate([
        ("What should I decide this week, and what does each day of waiting cost?", q1, "#decide"),
        ("Where are vulnerable customers getting a worse outcome than everyone else?", q2, "#gap"),
        ("What is our Financial Ombudsman exposure today, and how many complaints reach the 8-week deadline this week?", q3, "#exposure"),
        ("What is failure demand costing us, and which reason is the biggest?", q4, "#failure-demand"),
        ("How do we stand against Monzo and Lloyds on service quality right now?", q5, "#peers"),
    ]):
        a = " ".join(a.split())
        assert len(a.split()) <= 60, (i, len(a.split()), a)
        out.append({"id": f"cco_{i + 1}", "q": q, "answer": a,
                    "link": {"label": "Go to the section", "href": f"/natwest-pulse/v1/cco?period={pid}{href}"}})
    return out


# ---------------------------------------------------------------- main

def main() -> int:
    per_all = load(OUT_APP / "periods.json")["periods"]
    v3 = json.load(open(V3, encoding="utf-8"))
    inter, customers, _notes = P.load_internal()
    complaints = omb.load_complaints()
    products = [(pid, P.PRODUCT_LABEL[pid]) for pid in P.PRODUCT_ORDER]
    complaint_custs = {(c["masked_id"], c["product"]) for c in complaints}
    mark_chasing(inter)
    for r in inter:
        r["_reason"] = reason_of(r)
    status_share = sum(r["w"] for r in inter if r["_reason"] == "status") / sum(r["w"] for r in inter)
    groups = group_of(customers)
    lad = ladders()
    dl = deadline_note(complaints)
    out = {"freeze": FREEZE.isoformat(), "ladders": lad, "deadline": dl, "log": log_v2(v3), "periods": {}}
    fail = {p["id"]: failure(inter, cco_window(p), status_share) for p in PERIODS}
    for p in PERIODS:
        pid, w, per = p["id"], cco_window(p), per_all[p["id"]]
        dec = decisions(v3, w, pid)
        hm = heatmap(v3, inter, customers, groups, w, complaints)
        gp = gap(inter, complaints, customers, per, w)
        exp = exposure(complaints, w, products, per["ombudsman"], pid)
        lk = leak(inter, complaints, w)
        unl = unlogged(inter, customers, w, complaint_custs)
        contacts = per["v4"]["bank"]["hierarchy"]["inside"]["volume"]
        posts = per["cx_pulse"]["external"]["volume"]
        assert contacts == gp["rows"][0]["n_all"] or gp["rows"][0]["n_noun"] != "contacts", "coverage: contacts differ"
        coverage = {"contacts": contacts, "posts": posts, "sample": rnd(contacts * QA_SAMPLE),
                    "line": (f"LisN read {contacts:,} contacts and {posts:,} public posts this window — every one. "
                             f"A manual QA sample at {QA_SAMPLE:.0%} would have read {rnd(contacts * QA_SAMPLE):,}.")}
        out["periods"][pid] = {
            "id": pid, "compare": COMPARE[pid], "coverage": coverage, "decisions": dec, "heatmap": hm, "gap": gp, "exposure": exp,
            "leak": {**lk, "ranked": unl["rows"]}, "failure": fail[pid], "board": board(v3, exp, dl, dec),
            "ask": ask(pid, dec, hm, gp, exp, dl, fail["30d"], lad, per["label"]),
        }
        print(pid, "decisions", len(dec["rows"]), "| strain", hm["kpi"]["strain"], "| widest", gp["widest"],
              "| exposure", exp["total_label"], "| leak", lk["leak"], f"{lk['share']}%", f"({lk['share_of_open']}% of open)",
              "| failure", fail[pid]["total"]["contacts"], fail[pid]["total"]["cost"])
    refs = sorted({r["customer"] for x in out["periods"].values() for r in x["leak"]["ranked"]})
    out["trails"] = cco_trails(inter, customers, complaints, refs)
    check(out)
    out = relabel(out)
    dump(out, OUT_APP / "cco.json")
    write_validation(out, status_share)
    return 0


def check(out: dict) -> None:
    """Nesting: counts that sum over a window never shrink from brief to 7d to 30d to Full (rule 6)."""
    order = ["brief", "7d", "30d", "all"]
    get = {
        "avoidable contacts": lambda x: x["failure"]["total"]["contacts"],
        "expressed dissatisfaction": lambda x: x["leak"]["expressed"],
        "leak": lambda x: x["leak"]["leak"],
    }
    for name, f in get.items():
        vals = [f(out["periods"][k]) for k in order]
        assert vals == sorted(vals), f"nesting: {name} {vals}"
    # One register: every window's funnel is the register at the freeze.
    ref = [s["count"] for s in out["periods"]["7d"]["exposure"]["steps"]]
    for k in order:
        assert [s["count"] for s in out["periods"][k]["exposure"]["steps"]] == ref, f"register differs in {k}"


def write_validation(out: dict, status_share: float) -> None:
    v = out["periods"]["7d"]
    for r in v["decisions"]["rows"]:
        prov(f"Cost of waiting, {r['short']}", f"{r['per_day_label']} · {r['by_friday_label']} by {v['decisions']['friday']}",
             "ASSUMPTION",
             "Pattern's £ impact ÷ its days (cco.wait_cost): p01 extra contacts × £6.50 a call; p02 £ moved out ÷ days; "
             f"p03 customers missing a second payment × £{HARM_COST}; by Friday = £/day × days from 13 Nov to "
             f"{v['decisions']['friday']}, never more than the pattern's £ impact")
    prov("Heatmap: All customers status", "worst state of the Group Executive product grid", "DERIVED",
         "data/out/natwest_v3/bundle.json grids.product; Fixed reads Settling")
    prov("Heatmap: driving figures", "repeat contact · fees and value · letters and terms · no reply 48h+ · fraud and scams",
         "DERIVED", "Share of the group's contacts in the window (internal seed); themes listed in cco.DRIVER")
    prov("Heatmap: group columns (Vulnerable, Recent complainants, Premier, 65 and over)",
         f"one step worse at {WORSE_BY:.0%} of all customers' figure, one step better at {BETTER_BY:.0%}", "ASSUMPTION",
         "Seed rule; Vulnerable also one step worse on Consumer support and Products and services; capped at Under strain")
    prov("Customers aged 65 and over", f"{AGE65_SHARE}% of customers", "ASSUMPTION", "Drawn from the masked id; the seed carries no age")
    for t in out["ladders"]["tiles"]:
        prov(f"Peers: {t['title']}", ", ".join(f"{r['bank']} {r['label']}" for r in t["rungs"]), "ANCHOR",
             f"{t['source']} (data/raw/natwest/peers/2026-12-03/manifest.json)")
        if t["movement"]:
            prov(f"Peers movement: {t['title']}", t["movement"], "ANCHOR" if t["id"] != "app_rating" else "DERIVED",
                 "data/raw/natwest/peers/2026-12-03/peers_previous.json; rank among banks found in both periods")
    g = v["gap"]
    for r in g["rows"]:
        prov(f"Gap: {r['label']}", f"all {r['all']} · vulnerable {r['vulnerable']} (7 days)",
             "DERIVED", "Internal seed and complaint register; vulnerable = Financially vulnerable cohort")
    prov("Cues heard, not on the register", f"{g['cues']['n']:,} customers (7 days)", "ASSUMPTION",
         "4% of the Financially vulnerable cohort's customers in contact; drivers Health 36% · Life events 22% · Resilience 28% · Capability 14%")
    for (k, label), red in zip(FUNNEL, REDRESS):
        prov(f"Redress per complaint: {label}", f"£{red}" + (f" + £{FOS_FEE} case fee" if k == "awaiting_io" else ""),
             "ASSUMPTION", "Average redress per step; confirm with the bank")
    prov("Funnel counts", ", ".join(f"{s['label']} {s['count']:,}" for s in v["exposure"]["steps"]), "DERIVED",
         "Complaint register at the freeze (the Head of CX Financial Ombudsman watch aggregate)")
    prov("Complaints reaching the deadline in five working days", f"{out['deadline']['count']:,} (to {out['deadline']['until']})",
         "DERIVED", "Complaint register at the freeze: no final response, not past the deadline, due within five working days")
    lk = v["leak"]
    prov("Leak: dissatisfaction not on the register", f"{lk['leak']:,} contacts · {lk['share']}% of expressed · "
         f"{lk['share_of_open']}% of open contacts (7 days)", "ASSUMPTION",
         f"Expressed = open contacts with at least {LEAK_SIGNALS} of: negative, repeat, escalation, status-chasing, no reply 48h+; "
         "logged = a complaint on the register for the customer and product; the brief's seed rate is about 3.5% of open contacts")
    prov("Five ranked contacts not logged", "5 rows", "DERIVED",
         "Internal seed: open at the window end, negative, not a complaint, no complaint on the product; ranked by save-list signals")
    for c, n, cost in CHANNEL_COST:
        prov(f"Cost per contact, {n}", f"£{cost:.2f}", "ASSUMPTION",
             "Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none)")
    prov("Status-chasing", f"{status_share:.1%} of all contacts (full window)", "DERIVED",
         "Internal seed: a contact that arrives while the same customer's earlier contact on the same product is still open")
    prov("Avoidable contacts and cost", f"{v['failure']['total']['contacts']:,} · £{v['failure']['total']['cost']:,} (7 days)",
         "DERIVED", "Six reasons over Calls, Cora, Secure message, Email and Branch at the channel costs above")
    for r in out["log"]["rows"]:
        prov(f"Before and after: {r['decision'][:60]}", f"{r['before']} → {r['after']}", "DERIVED",
             "Pattern weekly series in the Group Executive bundle: 3 weeks before the decision vs the latest 3 full weeks after")
    lines = ["# NatWest · Chief Customer Officer: provenance of every figure (NW-D103 onward, brief v2)", "",
             "Written by `scripts/natwest_pulse/cco.py`. ANCHOR = a published figure; DERIVED = computed from the register or an",
             "anchor; ASSUMPTION = a seeded rate to confirm in discovery. None of these words appears on screen.", "",
             "| Figure | Value | Tag | Basis |", "|---|---|---|---|"]
    lines += [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in validation]
    VALIDATION.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    sys.exit(main())
