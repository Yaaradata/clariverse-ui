"""Chief Customer Officer page (NW-D103 onward): data/out/natwest_pulse/cco.json and docs/natwest/volume_validation.md.

Everything here reads the same register as the Head of Customer Experience page (periods.json, the internal seed, the
complaint register, the social inbox) and the Group Executive bundle (data/out/natwest_v3/bundle.json); the peer figures
are read from the build-time fetch in data/raw/natwest/peers/<date>/peers.json. Nothing in this file is typed per window:
every figure is recomputed for each of the four windows.

Per window (brief · 7d · 30d · all), with the CCO comparison rule (brief SW-D18 point 2): Morning brief vs 12 Nov, 7d vs
the previous 7 days, 30d vs the previous 30, Full window vs its first half.

  overlay      what the reused Head of CX sections need on this page: the Full window's first-half comparisons for the
               cohort cards and the Financial Ombudsman watch, the fifth cohort card, and the Bank response card from the
               internal social inbox (SW-D17).
  decisions    section 1   patterns routed to an owner (Group Executive bundle), Retail personal customers.
  outcomes     section 2   the four Consumer Duty outcomes plus foreseeable harm, all customers and vulnerable customers.
  peers        section 3   published figures, NatWest against five peers (no deltas by design).
  deadline     section 5   complaints reaching the 8-week deadline in the next five working days.
  unlogged     section 6   dissatisfaction not logged as a complaint, and five ranked contacts.
  failure      section 7   failure demand priced by channel.
  log          section 8   the decision log.
  brief        section 9   the morning brief by Consumer Duty outcome.
  ask          section 10  five rehearsed answers.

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
from common import OUT_APP, PERIODS, ROOT, SEED_V3, dump, load  # noqa: E402
from scale_v3 import is_complaint  # noqa: E402

V3 = ROOT / "data" / "out" / "natwest_v3" / "bundle.json"
PEERS_DIR = ROOT / "data" / "raw" / "natwest" / "peers" / "2026-12-03"
VALIDATION = ROOT / "docs" / "natwest" / "volume_validation.md"

FREEZE = P.END
COMPARE = {"brief": "vs 12 Nov", "7d": "vs previous 7 days", "30d": "vs previous 30 days", "all": "vs first half"}

# ---------------------------------------------------------------- seeded rates (ASSUMPTION rows in the validation file)
CUE_RATE = 0.04  # section 4 card 5: vulnerability cues heard, not on the register, as a share of the vulnerable cohort
CUE_DRIVERS = [("Health", 0.36), ("Life events", 0.22), ("Resilience", 0.28), ("Capability", 0.14)]  # FCA FG21/1 order
UNLOGGED_RATE = 0.035  # section 6: open contacts expressing dissatisfaction, not logged as complaints
REPLY_SHARE = {"appstore": 55, "playstore": 50, "trustpilot": 40, "x": 25, "reddit": 22}  # SW-D17 target shares
CHANNEL_COST = [("calls", "Calls", 6.50), ("whatsapp", "Cora", 0.30), ("chat", "Secure message", 2.20),
                ("emails", "Email", 2.60), ("branch", "Branch", 9.00)]
# Section 7 reasons, fixed order; each contact counts once, under its first matching reason.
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

# Section 2: the five promises as Consumer Duty outcomes (brief table), in the fixed row order.
OUTCOMES = [
    ("works", "Products and services", "Products and services do what customers expect"),
    ("value", "Price and value", "The price is fair for what customers get"),
    ("clear", "Consumer understanding", "Customers understand what we tell them"),
    ("there", "Consumer support", "Customers get help when they need it"),
    ("safe", "Avoiding foreseeable harm", "Customers are protected from fraud and scams"),
]
STATE_RANK = {"quiet": 0, "settling": 1, "fixed": 1, "building": 2, "strain": 3}
RANK_STATE = {0: "quiet", 1: "settling", 2: "building", 3: "strain"}
STATE_LABEL = {"quiet": "Quiet", "settling": "Settling", "building": "Building", "strain": "Under strain"}
WORSE = {"quiet": "building", "settling": "building", "building": "strain", "strain": "strain"}  # one step worse, capped
VULNERABLE_WORSE = {"works", "there"}  # seed rule: Products and services, Consumer support

# What the tile's source line says (the full period wording stays in peers.json and the manifest).
SCREEN_SOURCE = {
    "fos_uphold": ("Financial Ombudsman Service, half-yearly business data", "Apr–Sep 2026"),
    "cma_service": ("Ipsos service quality survey, personal current accounts, GB", "Aug 2026"),
    "app_rating": ("App Store UK and Google Play UK", "fetched 3 Dec 2026"),
    "complaints_per_1000": ("FCA firm-level complaints data, banking and credit cards",
                            "H1 2026; Monzo and Starling Oct 2025–Mar 2026"),
}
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


# ---------------------------------------------------------------- windows

def cco_window(p: dict) -> dict:
    """The CCO window: the pipeline's own window, except the Full window compares its second half with its first."""
    w = P.windows(p)
    if p["id"] == "all":
        w = {**w, "period_id": "all_first_half"}  # prev = first half, trend_cur = second half (periods_v3.windows)
    return w


def prev_window(w: dict) -> tuple[dt.datetime, dt.datetime]:
    """The comparison window as a whole window of its own: the previous period, or the first half of the full window."""
    return w["prev"]


def business_days_between(a: dt.datetime, b: dt.datetime) -> int:
    n, d = 0, a
    while d + dt.timedelta(days=1) <= b:
        d += dt.timedelta(days=1)
        if d.weekday() < 5:
            n += 1
    return n


# ---------------------------------------------------------------- section 4 and 5 overlay

def overlay(pid, per, w, inter, customers, notes, pub, W, complaints, products):
    base = per["customer_pulse"]["lists"]
    lists = [dict(x) for x in base]
    if pid == "all":
        fh = {x["id"]: x for x in P.customer_pulse(inter, customers, notes, w)["lists"]}
        for x in lists:
            f = fh[x["id"]]
            x.update(change_pct=f["change_pct"], open_change_pct=f["open_change_pct"],
                     not_responded_delta=f["not_responded_delta"], prev_volume=f["prev_volume"])
    pa = next(x for x in lists if x["id"] == "priority_a")
    s = lambda v: None if v is None else rnd(v * CUE_RATE)  # noqa: E731
    contacts = s(pa["volume"])
    drivers, left = [], contacts
    for i, (label, share) in enumerate(CUE_DRIVERS):
        n = left if i == len(CUE_DRIVERS) - 1 else rnd(contacts * share)
        left -= n
        drivers.append({"label": label, "contacts": n})
    cue = {
        "id": "cues",
        "label": "Vulnerability cues heard, not on the register",
        "members": s(pa["in_contact"]),
        "in_contact": s(pa["in_contact"]),
        "volume": s(pa["in_contact"]),  # the big figure on this card is customers (NW-D108)
        "contacts": contacts,
        "prev_volume": s(pa["prev_volume"]),
        "change_pct": pa["change_pct"],
        "open": s(pa["open"]),
        "waiting_on_customer": s(pa["waiting_on_customer"]),
        "not_responded_48h": s(pa["not_responded_48h"]),
        "open_delta": None,
        "open_change_pct": pa["open_change_pct"],
        "not_responded_delta": s(pa["not_responded_delta"]) if pa["not_responded_delta"] is not None else None,
        "rm": {"alerted": s(pa["rm"]["alerted"]), "of": s(pa["rm"]["of"])},
        "owner": "Financial Health and Support lead",
        "drivers": drivers,
        "not_responded_series": [{"end": x["end"], "count": s(x["count"])} for x in pa["not_responded_series"]],
        "volume_series": [{"end": x["end"], "count": s(x["count"])} for x in pa["volume_series"]],
    }
    # Bank response (SW-D17): every source from the internal social inbox; m = the source's on-topic items in the window.
    sp = per["social_pulse"]
    rows = []
    for x in sp["by_source"]:
        m = x["mentions"]
        if not m:
            continue
        n = max(1, rnd(REPLY_SHARE[x["source"]] * m / 100))
        rows.append({"source": x["source"], "label": x["label"], "n": n, "m": m,
                     "pct": pct(n, m) if m >= 3 else None, "indicative": 3 <= m < 20})
    tn, tm = sum(r["n"] for r in rows), sum(r["m"] for r in rows)
    bank_response = {"n": tn, "m": tm, "pct": pct(tn, tm) if tm >= 3 else None, "indicative": 3 <= tm < 20, "rows": rows}
    # High-impact change: the share change, or (nothing to compare a share with) the change in posts.
    ser = sp["high_impact_series"]
    hi_delta = (ser[-1]["count"] - ser[-2]["count"]) if len(ser) >= 2 else 0
    if pid == "all":
        fh_sp = P.social_pulse(pub, w, W)
        hi_change = fh_sp["high_impact_change_pct"]
    else:
        hi_change = sp["high_impact_change_pct"]
    out = {
        "compare_detail": COMPARE[pid],
        "lists": lists + [cue],
        "bank_response": bank_response,
        "high_impact_change_pct": hi_change,
        "high_impact_delta": hi_delta,
    }
    if pid == "all":
        out["ombudsman"] = omb.block(complaints, w, products)
        out["external_change_pct"] = per["cx_pulse"]["external"]["change_pct"]
    return out


def deadline_note(complaints) -> dict:
    """Section 5: complaints with no final response that reach the 8-week (or 15-business-day) deadline in the next five
    working days. A snapshot of the register at the freeze, so the same in every window."""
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


# ---------------------------------------------------------------- section 1 and 2

def active(pattern: dict, a: dt.datetime, b: dt.datetime) -> bool:
    """A pattern has activity in the window when it carries contacts or posts in it (daily series first, else weekly)."""
    for x in pattern.get("daily") or []:
        d = dt.datetime.fromisoformat(x["date"] + "T12:00:00+00:00")
        if a <= d < b and x["count"]:
            return True
    for x in pattern.get("weekly") or []:
        ws = dt.datetime.fromisoformat(x["week"] + "T00:00:00+00:00")
        if ws < b and ws + dt.timedelta(days=7) > a and x["count"]:
            return True
    return False


def decisions(v3: dict, w: dict) -> dict:
    a, b = w["start"], w["end"]
    if w["period_id"] == "brief":  # Morning brief: activity on 12 Nov
        a = dt.datetime(2026, 11, 12, tzinfo=dt.timezone.utc)
        b = a + dt.timedelta(days=1)
    pats = [p for p in v3["patterns"] if p["businessId"] == "retail" and active(p, a, b)]
    cols = v3["columns"]
    breaking = [p for p in pats if p["id"] in cols["breaking"]]
    hot = [p for p in pats if p["id"] in cols["hot"]]
    stable = [p for p in pats if p["id"] in cols["stable"]]
    def decide_by(p):  # the date a decision or the owner's report is due; nothing due sorts last
        f = p.get("facts2") or {}
        due = f.get("batchDate") or f.get("reportsOn") or f.get("reportDate")
        if not due and p["id"] in review_due:
            due = review_due[p["id"]]
        return (due or "9999", p.get("flaggedDate") or p.get("onsetDate") or "9999")

    review_due = {a["patternId"]: "2026-11-20" for a in v3["actions"] if "20 Nov" in a["text"]}
    order = sorted(breaking, key=decide_by) + sorted(hot, key=decide_by)
    cards = []
    for p in order[:3]:
        f = p.get("facts2") or {}
        owner_line = p.get("ownerLine") or p.get("ownerRole") or ""
        owner, _, confirmed = owner_line.partition(" · ")
        facts = [x["text"] for x in p.get("factLines") or []] or list(p.get("facts") or [])
        if not facts:
            facts = [f"Since {day_label(dt.date.fromisoformat(p['onsetDate']))}"]
            if p.get("flaggedDate"):
                facts.append(f"Flagged {day_label(dt.date.fromisoformat(p['flaggedDate']))}")
        size = (p.get("sizeLine") or "").rstrip(".").replace(". ", " · ")
        if not size and f.get("groupSize"):
            size = f"{f['groupSize']:,} customers"
            if f.get("contactNow") is not None:
                size += f" · {f['contactNow']}% got in touch after a missed payment, against {f['contactBefore']}% before"
        question = p.get("decision") or (
            f"{p['phrase'].replace(' · ', '; ')}. Let the review run before you decide?" if p.get("phrase") else None)
        cards.append({
            "id": p["id"],
            "status": "needs_decision" if p["status"] == "needs_executive" else "owner_acting",
            "product": p.get("productName") if p.get("productName") not in (None, "Cards") else "Credit cards",
            "evidence": "public" if p["anchor"] == "public" else "internal",
            "title": p["title"],
            "size": size,
            "facts": facts[:2],
            "question": question,
            "owner": owner or p.get("ownerRole"),
            "confirmed": confirmed or None,
            "outcome": next(o for pid, o, _ in OUTCOMES if pid == p["promiseId"]),
            "href": f"/signal-brief/pattern/{p['id']}" if p["id"] in v3["stories"] else None,
        })
    kinds = collections.Counter(p["type"] for p in stable)
    stable_rows = [{"id": p["id"], "title": p.get("shortTitle") or p["title"], "status": p.get("pill") or p["statusLabel"]}
                   for p in stable]
    sy = v3["sinceYesterday"]
    active_ids = {p["id"] for p in pats}
    new = [x for x in sy["newNeedsYou"] if x in active_ids]
    upd = [x for x in sy["ownerUpdates"] if x["patternId"] in active_ids]
    return {
        "need_you": len(breaking),
        "owner_acting": len(hot),
        "moving": len(breaking) + len(hot),
        "themes": v3["strip"]["themes"],
        "since": {"new": len(new), "updates": len(upd), "unchanged": len(pats) - len(new) - len(upd)},
        "cards": cards,
        "stable": {"fixed": kinds["fixed"], "good_news": kinds["good_news"], "set_aside": kinds["noise"],
                   "settling": kinds["settling"], "within_range": v3["quietThemes"], "rows": stable_rows},
        "pattern_outcomes": {p["id"]: next((o for pid, o, _ in OUTCOMES if pid == p["promiseId"]), None) for p in pats},
    }


def outcomes(v3: dict) -> dict:
    grid = {row["promiseId"]: row for row in v3["grids"]["product"]}
    new_today = set(v3["sinceYesterday"]["newNeedsYou"])
    rows = []
    for pid, label, plain in OUTCOMES:
        cells = grid[pid]["cells"]
        state = RANK_STATE[max((STATE_RANK[c["state"]] for c in cells), default=0)]
        vuln = WORSE[state] if pid in VULNERABLE_WORSE else state
        marks = sorted({c["mark"] for c in cells if c["mark"]})
        ids = sorted({x for c in cells for x in c["patternIds"]})
        changed = None
        if any(x in new_today for x in ids):
            changed = f"All customers and vulnerable moved to {STATE_LABEL[state]}"
        rows.append({"id": pid, "label": label, "plain": plain, "all": state, "vulnerable": vuln,
                     "evidence": marks, "patterns": len(ids), "pattern_ids": ids, "changed": changed})
    return {"rows": rows}


# ---------------------------------------------------------------- section 3

def peers() -> dict:
    path = PEERS_DIR / "peers.json"
    if not path.exists():
        sys.exit(f"cco.py: {path} is missing: section 3 reads only fetched, published peer figures")
    raw = json.load(open(path, encoding="utf-8"))["measures"]

    def tile(key, title, caption_of, fmt_value, lower_better, numeral=None):
        m = raw[key]
        vals = {b: m["values"].get(b) for b in BANKS if m["values"].get(b) is not None}
        if "NatWest" not in vals:
            sys.exit(f"cco.py: peers.json has no NatWest value for {key}")
        bars = sorted(vals.items(), key=lambda kv: kv[1], reverse=not lower_better)
        return {"id": key, "title": title, "numeral": numeral or fmt_value(vals["NatWest"]), "caption": caption_of(m, vals),
                "bars": [{"bank": b, "value": v, "label": fmt_value(v)} for b, v in bars], "lower_better": lower_better,
                "source": SCREEN_SOURCE[key][0], "period": SCREEN_SOURCE[key][1]}

    def ordinal(n):
        return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"

    cma = raw["cma_service"]
    app = raw["app_rating"]
    return {"tiles": [
        tile("fos_uphold", "Financial Ombudsman uphold rate", lambda m, v: "of NatWest cases decided were upheld",
             lambda x: f"{x:.0f}%", True),
        tile("cma_service", "Service quality rank", lambda m, v: f"would recommend NatWest: {v['NatWest']:.0f}%",
             lambda x: f"{x:.0f}%", False, numeral=f"{ordinal(cma['natwest_rank'])} of {cma['of']}"),
        tile("app_rating", "App rating", lambda m, v: "App Store, NatWest app; bars combine App Store and Google Play",
             lambda x: f"{x:.2f}", False, numeral=f"{app['app_store']['NatWest']:.1f}"),
        tile("complaints_per_1000", "Complaints per 1,000 accounts",
             lambda m, v: f"{m.get('product_group', 'banking')}, NatWest", lambda x: f"{x:.2f}".rstrip("0").rstrip("."), True),
    ]}


# ---------------------------------------------------------------- section 6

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


# ---------------------------------------------------------------- section 7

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


# ---------------------------------------------------------------- section 8, 9, 10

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


def decision_log(v3: dict) -> dict:
    rows = sorted((x for x in v3["decisionsStrip"] if not OTHER_BRAND.search(" ".join(str(v) for v in x.values()))),
                  key=lambda x: x["date"], reverse=True)
    return {"rows": [{"date": x["dateLabel"], "iso": x["date"], "who": x["who"], "decision": x["decision"], "next": x["next"]}
                     for x in rows], "track": v3["trackRecord"]}


def morning_brief(v3, per, dec, unl, dl) -> dict:
    pats = {p["id"]: p for p in v3["patterns"]}
    biz = {x["id"]: x for x in per["businesses"]}
    line_product = {"current": "current_accounts", "savings": "savings", "cards": "cards", "payments": "payments_fraud",
                    "mortgages": "mortgages"}

    def public_count(p):
        b = biz.get(line_product.get(p["productLine"], ""))
        n = b["external"]["volume"] if b else 0
        name = PRODUCT_LABEL.get(line_product.get(p["productLine"], ""), p["productLineLabel"])
        return f"{name}: {n:,} public item{'s' if n != 1 else ''} in the window."

    def outcome(p):
        return next(o for pid, o, _ in OUTCOMES if pid == p["promiseId"])

    def item(pid, status, internal):
        p = pats[pid]
        return {"outcome": outcome(p).upper(), "status": status, "title": p.get("shortTitle") or p["title"],
                "text": f"{internal} {public_count(p)}", "owner": p["ownerRole"]}

    f1, f2, f3 = pats["p01"]["facts2"], pats["p02"]["facts2"], pats["p03"]["facts2"]
    needs = [
        item("p01", "WATCH", f"About {f1['groupSize']:,} app customers on older phones; {f1['didNextGroup']}% phoned or visited a branch this week, against {f1['didNextOthers']}%."),
        item("p02", "WATCH", f"{f2['groupSize']:,} savers whose fixed term ends; {f2['gotInTouchPct']}% moved money out, against {f2['didNotPct']}%. Next letter batch Tue 17 Nov."),
        {"outcome": "CONSUMER SUPPORT", "status": "WATCH", "title": "Complaints reaching the 8-week deadline",
         "text": f"{dl['count']:,} complaints reach the final-response deadline by {dl['until']}; most in {dl['by_product'][0]['label'] if dl['by_product'] else 'no product'}.",
         "owner": "Complaints lead"},
    ]
    p05 = pats["p05"]
    building = [
        item("p03", "WATCH", f"{f3['groupSize']:,} customers with a support need; {f3['contactNow']}% got in touch after a missed payment, against {f3['contactBefore']}% before."),
        item("p05", "WATCH", f"Abandoned genuine payments after a scam warning {p05.get('changePct', 0)}% above the usual range, below the 30% line."),
        {"outcome": "CONSUMER SUPPORT", "status": "WATCH", "title": "Dissatisfaction not logged as a complaint",
         "text": f"{unl['now']['count']:,} open contacts express dissatisfaction with no complaint logged; {unl['now']['escalation']:,} use escalation language.",
         "owner": "Complaints lead"},
    ]
    improving = [
        item("p04", "IMPROVING", "Card declined at the till after a reissue: back within range since 9 Oct; no complaints after 9 Oct."),
        item("p07", "STABLE", "\"Easy to use\" remains the most common praise for the app; five-star share steady at 69%."),
        item("p06", "STABLE", "Switch-offer questions steady since late September; the top question is eligibility."),
    ]
    # SW-D18 point 5: an item whose text says "up" or "outside the bands" never sits under improving.
    for it in improving:
        assert " up " not in f" {it['text']} " and "outside the bands" not in it["text"], it
    return {"needs_you": needs, "building": building, "improving": improving,
            "retail": {"breaking": len(v3["columns"]["breaking"]), "hot": len(v3["columns"]["hot"])}}


def ask(pid, dec, outc, unl, fail30, dl, peer, ov, label, v3_actions) -> list[dict]:
    c = dec["cards"]
    need = [x for x in c if x["status"] == "needs_decision"]
    acts = {a["patternId"]: a["text"].split(". ")[0].rstrip(".") for a in v3_actions if a["state"] == "recommended"}
    q1 = (f"{len(need)} decisions this week: "
          + "; ".join(f"{(lambda t: t[:1].lower() + t[1:])(acts.get(x['id'], x['question']))} ({x['product']})" for x in need[:2]) + "."
          + " If not, Tuesday's letters reach more savers and the app issue stays in public reviews. (Decisions that need you)")
    cue = ov["lists"][-1]
    vul = next(x for x in ov["lists"] if x["id"] == "priority_a")
    worse = [r["label"] for r in outc["rows"] if STATE_RANK[r["vulnerable"]] > STATE_RANK[r["all"]]]
    strain = [r["label"] for r in outc["rows"] if r["vulnerable"] == "strain"]
    q2 = (f"{label}: vulnerable customers are under strain on {', '.join(strain[:3]).lower()}"
          + (f"; worse than everyone on {', '.join(worse).lower()}" if worse else "; the same status as all customers")
          + f". {cue['members']:,} customers showed vulnerability cues and are not on the register; "
          + f"{vul['open']:,} contacts from financially vulnerable customers are open. (Customer outcomes; Customer pulse)")
    top = dl["by_product"][:2]
    q3 = (f"{dl['count']:,} complaints reach the 8-week deadline by {dl['until']}: "
          + ", ".join(f"{x['label']} {x['count']:,}" for x in top)
          + ". 15 business days for payment services. (Financial Ombudsman watch)")
    rows = sorted(fail30["rows"], key=lambda r: -r["cost"])
    q4 = (f"Last 30 days: {fail30['total']['contacts']:,} avoidable contacts, £{fail30['total']['cost']:,} at channel cost. "
          f"Largest: {rows[0]['label']} £{rows[0]['cost']:,}, then {rows[1]['label']} £{rows[1]['cost']:,}. "
          f"Top friction point: {fail30['top']['label']}. (Cost of failure demand)")
    cma = next(t for t in peer["tiles"] if t["id"] == "cma_service")
    val = {b["bank"]: b["label"] for b in cma["bars"]}
    q5 = (f"Service quality, {cma['period']}: NatWest {cma['numeral']}, {val.get('NatWest')} would recommend; "
          f"Monzo {val.get('Monzo', '—')}, Lloyds Bank {val.get('Lloyds Bank', '—')}. Source: {cma['source']}. (Where NatWest stands)")
    out = []
    for i, (q, a, href) in enumerate([
        ("What should I decide this week, and what happens if I don't?", q1, "#decisions"),
        ("Where are vulnerable customers getting a worse outcome than everyone else?", q2, "#outcomes"),
        ("How many complaints breach the 8-week clock in the next five days, and in which product?", q3, "#ombudsman-watch"),
        ("What is failure demand costing us this month, and where?", q4, "#failure-demand"),
        ("How do we stand against Monzo and Lloyds on service quality right now?", q5, "#peers"),
    ]):
        assert len(a.split()) <= 60, (i, len(a.split()), a)
        out.append({"id": f"cco_{i + 1}", "q": q, "answer": a,
                    "link": {"label": "Go to the section", "href": f"/natwest-pulse/v1/cco?period={pid}{href}"}})
    return out


# ---------------------------------------------------------------- main

def main() -> int:
    per_all = load(OUT_APP / "periods.json")["periods"]
    v3 = json.load(open(V3, encoding="utf-8"))
    inter, customers, notes = P.load_internal()
    pub = P.load_public()
    W = P.source_weights(pub)
    complaints = omb.load_complaints()
    products = [(pid, P.PRODUCT_LABEL[pid]) for pid in P.PRODUCT_ORDER]
    complaint_custs = {(c["masked_id"], c["product"]) for c in complaints}
    mark_chasing(inter)
    for r in inter:
        r["_reason"] = reason_of(r)
    status_share = sum(r["w"] for r in inter if r["_reason"] == "status") / sum(r["w"] for r in inter)
    peer = peers()
    dl = deadline_note(complaints)
    out = {"freeze": FREEZE.isoformat(), "peers": peer, "deadline": dl, "outcomes": outcomes(v3), "log": decision_log(v3),
           "periods": {}}
    fail = {}
    for p in PERIODS:
        w = cco_window(p)
        fail[p["id"]] = failure(inter, w, status_share)
    for p in PERIODS:
        pid, w, per = p["id"], cco_window(p), per_all[p["id"]]
        ov = overlay(pid, per, w, inter, customers, notes, pub, W, complaints, products)
        dec = decisions(v3, w)
        unl = unlogged(inter, customers, w, complaint_custs)
        mb = morning_brief(v3, per, dec, unl, dl)
        out["periods"][pid] = {
            "id": pid, "compare": COMPARE[pid], "overlay": ov, "decisions": dec, "unlogged": unl, "failure": fail[pid],
            "brief": mb, "ask": ask(pid, dec, out["outcomes"], unl, fail["30d"], dl, peer, ov, per["label"], v3["actions"]),
        }
        print(pid, "decisions", dec["need_you"], dec["owner_acting"], dec["moving"], "| cue", ov["lists"][-1]["members"],
              "| unlogged", unl["now"], "| failure", fail[pid]["total"]["contacts"], fail[pid]["total"]["cost"],
              "| reply", ov["bank_response"]["n"], "of", ov["bank_response"]["m"])
    out = relabel(out)
    dump(out, OUT_APP / "cco.json")
    write_validation(out, status_share)
    return 0


def write_validation(out: dict, status_share: float) -> None:
    v = out["periods"]["7d"]
    prov("Vulnerability cues heard, not on the register (customers)", f"{v['overlay']['lists'][-1]['members']:,} (7 days)",
         "ASSUMPTION", "4% of the Financially vulnerable cohort's customers in contact in the same window")
    prov("Vulnerability cues: contacts, open, no reply 48h+, owners alerted", "4% of the cohort's figures", "DERIVED",
         "Financially vulnerable cohort figures (periods.json) x 4%")
    prov("Vulnerability cues by FCA driver", "Health 36% · Life events 22% · Resilience 28% · Capability 14%", "ASSUMPTION",
         "Split of the cue contacts across the four FCA drivers (FG21/1 order)")
    for s, share in REPLY_SHARE.items():
        prov(f"Bank response, {P.SOURCE_LABEL[s]}", f"{share}% of the source's on-topic items", "ASSUMPTION",
             "SW-D17 target share; n = round(share x m), at least 1; m = on-topic items in the window (public, real)")
    prov("High-impact handled n of m", "social inbox records", "DERIVED", "data/seed/natwest_pulse/social_inbox.json (NW-D100)")
    prov("Complaints reaching the deadline in five working days", f"{out['deadline']['count']:,} (to {out['deadline']['until']})",
         "DERIVED", "Complaint register at the freeze: no final response, not past the deadline, due within five working days")
    prov("Not logged as complaints", f"{v['unlogged']['now']['count']:,} (7 days)", "ASSUMPTION",
         "3.5% of open contacts in the window (contacts received in the window still open at its end)")
    prov("With escalation language", f"{v['unlogged']['now']['escalation']:,} (7 days)", "DERIVED",
         "Not logged x the share of open contacts carrying escalation language (internal seed)")
    prov("Older than 15 business days", f"{v['unlogged']['now']['older']:,} (7 days)", "DERIVED",
         "Not logged x the share of open contacts more than 15 business days old at the window end (weekdays; bank holidays not modelled)")
    prov("Five contacts not logged as complaints", "5 rows", "DERIVED",
         "Internal seed: open at the window end, negative, not a complaint, no complaint on the product; ranked by negative, repeat, escalation, unresolved, status-chasing")
    for c, n, cost in CHANNEL_COST:
        prov(f"Cost per contact, {n}", f"£{cost:.2f}", "ASSUMPTION",
             "Brief value; the public benchmark it cites is not in the repository (docs/natwest/research_pack.md has none): confirm in discovery")
    prov("Repeat contact", "internal seed flag", "DERIVED", "Interactions marked repeat (the service question card's repeat rung)")
    prov("Status-chasing", f"{status_share:.1%} of all contacts (full window)", "DERIVED",
         "Internal seed: a contact that arrives while the same customer's earlier contact on the same product is still open; counted before repeat contact")
    prov("Could not get through", "themes care_unreachable, cora_no_person", "DERIVED", "Internal seed themes")
    prov("App or login failure", "themes app login, speed and crashes, online banking, device block", "DERIVED", "Internal seed themes")
    prov("Letter or statement query", "themes statements and documents, loan closure documents", "DERIVED", "Internal seed themes")
    prov("Card reissue", "theme card dispatch", "DERIVED", "Internal seed theme")
    prov("Avoidable contacts and cost", f"{v['failure']['total']['contacts']:,} · £{v['failure']['total']['cost']:,} (7 days)",
         "DERIVED", "Sum of the six reasons over Calls, Cora, Secure message, Email and Branch, at the channel costs above")
    prov("Consumer Duty outcomes, all customers", "worst state of the Group Executive product grid", "DERIVED",
         "data/out/natwest_v3/bundle.json grids.product; Fixed reads Settling")
    prov("Consumer Duty outcomes, vulnerable customers", "one step worse on Consumer support and Products and services", "ASSUMPTION",
         "Seed rule; capped at Under strain")
    for t in out["peers"]["tiles"]:
        prov(f"Peers: {t['title']}", ", ".join(f"{b['bank']} {b['label']}" for b in t["bars"]), "ANCHOR",
             f"{t['source']}, {t['period']} (data/raw/natwest/peers/2026-12-03/manifest.json)")
    lines = ["# NatWest · Chief Customer Officer: provenance of every figure (NW-D103 onward)", "",
             "Written by `scripts/natwest_pulse/cco.py`. ANCHOR = a published figure; DERIVED = computed from the register or an",
             "anchor; ASSUMPTION = a seeded rate to confirm in discovery. None of these words appears on screen.", "",
             "| Figure | Value | Tag | Basis |", "|---|---|---|---|"]
    lines += [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in validation]
    VALIDATION.write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
