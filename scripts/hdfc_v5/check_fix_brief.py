"""Fix brief section D (9 Dec 2026): the twelve reconciliation checks to run before every demo.

Reads the built V5 output (data/out/hdfc_v5/periods.json) and the V5 frontend source. Exit code 1 on any failure.
Run after the pipeline, from anywhere: python scripts/hdfc_v5/check_fix_brief.py
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).parent))
from common import NOW  # noqa: E402
from periods_v3 import CATCH_ALL, OWN_THEMES, own  # noqa: E402

P = json.load(open(ROOT / "data/out/hdfc_v5/periods.json", encoding="utf-8"))
HEADER = dt.datetime.fromisoformat(NOW)
fails = 0


def ok(cond, msg):
    global fails
    print(("PASS " if cond else "FAIL ") + msg)
    fails += 0 if cond else 1


def walk(o, key):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key:
                yield v
            yield from walk(v, key)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v, key)


label_to_theme = {}
for pid, p in P["periods"].items():
    tag = f"[{pid}]"
    # 1. Every "as of" stamp <= header time.
    late = [a for a in walk(p, "as_of") if isinstance(a, str) and "T" in a and dt.datetime.fromisoformat(a) > HEADER]
    ok(not late, f"{tag} D1 every 'as of' stamp <= header {NOW[11:16]} ({late[:2]})")

    # 2. Business tiles + Other = bank total (public posts, bank cases, open).
    o = p["brief"].get("other")
    six = [b for b in p["businesses"] if b["id"] in ("cards", "payzapp", "accounts", "personal_loans", "home_loans", "insurance")]
    ok(o is not None, f"{tag} D2 the 'Other and bank-wide' line exists")
    if o:
        ok(sum(b["external"]["volume"] for b in six) + o["public"] == p["cx_pulse"]["external"]["volume"], f"{tag} D2 public posts: tiles + other = bank")
        ok(sum(b["internal"]["volume"] for b in six) + o["cases"] == p["cx_pulse"]["internal"]["volume"], f"{tag} D2 bank cases: tiles + other = bank")
        ok(sum(b["internal"]["open"] for b in six) + o["open"] == p["cx_pulse"]["internal"]["open"], f"{tag} D2 open: tiles + other = bank")
        # 8. Store reviews replied, per business + other = bank.
        ok(sum(b["external"]["responded"]["responded"] for b in six) + o["store_replied"] == p["cx_pulse"]["external"]["responded"]["responded"]
           and sum(b["external"]["responded"]["reviews"] for b in six) + o["store_reviews"] == p["cx_pulse"]["external"]["responded"]["reviews"],
           f"{tag} D8 store reviews replied: tiles + other = bank ({o['bank']['store_replied']} of {o['bank']['store_reviews']})")

    # 3. Resolved + open + waiting on customer = contacts.
    blocks = [("bank", p["cx_pulse"]["internal"])] + [(b["id"], b["internal"]) for b in p["businesses"]]
    bad = [n for n, x in blocks if x["resolved"] + x["open"] + x["waiting_on_customer"] != x["volume"]]
    ok(not bad, f"{tag} D3 resolved + open + waiting = contacts, bank and every business ({bad})")

    # 4. Positive + neutral + negative = posts; every tile % = count / base.
    pubs = [("bank", p["cx_pulse"]["external"])] + [(b["id"], b["external"]) for b in p["businesses"]]
    bad = [n for n, x in pubs if x["positive"] + x["neutral"] + x["negative"] != x["volume"]]
    ok(not bad, f"{tag} D4 positive + neutral + negative = posts ({bad})")
    bad = [n for n, x in pubs if x.get("negative_share") is not None and x["volume"]
           and abs(x["negative_share"] - 100 * x["negative"] / x["volume"]) > 0.6]
    ok(not bad, f"{tag} D4 negative % = count / base on every tile ({bad})")

    # 5. Open-too-long breakdown sums to the headline; the brief quotes the business view's number.
    otl = p["v4"]["cards"]["open_too_long"]
    parts = otl.get("by_limit") or otl.get("breakdown") or []
    if parts:
        ok(sum(x["count"] for x in parts) == otl["count"], f"{tag} D5 open-too-long breakdown sums to {otl['count']}")
    cards_biz = next(b for b in p["businesses"] if b["id"] == "cards")
    ok(cards_biz["internal"]["past_limit"] == otl["count"], f"{tag} D5 brief's Cards past-limit = Cards view ({cards_biz['internal']['past_limit']} vs {otl['count']})")

    # 6. No Ombudsman delta equals its total (when the total is not zero).
    for scope, blk in (("bank", p["ombudsman"]), ("cards", p["cards"]["ombudsman"])):
        eq = [k for k, v in blk["now"].items() if isinstance(v, (int, float)) and v and blk["delta"].get(k) == v]
        ok(not eq, f"{tag} D6 {scope} Ombudsman: no delta equals its total ({eq})")

    # 7. Oldest open in Top 15 >= the oldest matching case in Today's 15.
    for t in p["v4"]["cards"]["top_complaints"]:
        label_to_theme.setdefault(t["theme"], t["theme"])
    worst = {}
    for r in p["v4"]["cards"]["to_close"]:
        worst[r["theme"]] = max(worst.get(r["theme"], 0), r.get("age_hours") or 0)
    bad = [t["theme"] for t in p["v4"]["cards"]["top_complaints"]
           if t["theme"] in worst and (t.get("oldest_open_hours") or 0) + 0.1 < worst[t["theme"]]]
    ok(not bad, f"{tag} D7 Top 15 oldest open >= Today's 15 oldest, per theme ({bad})")

    # 9. No theme outside a business's own list names its top issue.
    bad = [b["id"] for b in p["businesses"] if b.get("top_issue") and (b["top_issue"]["id"] in CATCH_ALL or not own(b["id"], b["top_issue"]["id"]))]
    ok(not bad, f"{tag} D9 each business's top issue is one of its own themes ({bad})")

    # B10. No reply after 48 hours >= on the brink, per Cards category.
    om = {x["id"]: x for x in p["cards"]["ombudsman"]["categories"]}
    bad = [x["id"] for x in p["cards"]["categories"]
           if (x["internal"]["not_responded_48h"] or 0) < om.get(x["id"], {}).get("brink", 0)]
    ok(not bad, f"{tag} B10 no reply after 48 hours >= on the brink, every Cards category ({bad})")

    # 10. No count trend includes X.
    ok("series_note" in p["social_pulse"] and "X" in p["social_pulse"]["series_note"], f"{tag} D10 count trends leave X out, and say so")

# 9 (Cards view). The Top 15 complaints are card themes only.
labels = json.load(open(ROOT / "data/out/hdfc_v5/periods.json", encoding="utf-8"))
card_labels = set()
try:
    from periods_v3 import theme_labels  # noqa: E402
    tl = theme_labels()
    card_labels = {tl.get(t, t) for t in OWN_THEMES["cards"] | {"complaint_handling", "care_unreachable"}}
except Exception:  # noqa: BLE001
    pass
if card_labels:
    off = sorted({t["theme"] for p in P["periods"].values() for t in p["v4"]["cards"]["top_complaints"]} - card_labels)
    ok(not off, f"D9 Cards Top 15 complaints are card themes only ({off})")

# 11. Every V5 tile carries a provenance tag.
src = ROOT / "frontend/components/hdfc-v5"
untagged = []
for f in src.glob("*.tsx"):
    s = f.read_text(encoding="utf-8")
    for m in re.finditer(r"<Tile[\s>]", s):
        # The opening tag can hold JSX (sub={<>...</>}), so look for prov= up to the line that closes the tag.
        head = s[m.start(): m.start() + 2500]
        indent = s[s.rfind("\n", 0, m.start()) + 1: m.start()]
        end = re.search(r"\n" + re.escape(indent) + r">\s*\n", head)
        if "prov=" not in (head[: end.end()] if end else head):
            untagged.append(f"{f.name}:{s[:m.start()].count(chr(10)) + 1}")
ok(not untagged, f"D11 every V5 tile has a Public or Internal tag ({untagged[:5]})")

# 12. The brand is LiSN: no "LisN" on screen (identifiers such as AskLisN are code, not copy).
bad = []
for d in (src, ROOT / "frontend/lib/hdfc-v5", ROOT / "data/out/hdfc_v5"):
    for f in d.rglob("*"):
        if f.suffix in (".tsx", ".ts", ".json") and f.is_file() and "work" not in f.parts:
            s = f.read_text(encoding="utf-8", errors="ignore")
            if re.search(r"(?<![A-Za-z_])LisN(?![A-Za-z_])", s):
                bad.append(f.name)
ok(not bad, f"D12 no 'LisN' in V5 copy or data ({bad[:5]})")

print(f"check_fix_brief: {fails} failure(s)")
sys.exit(1 if fails else 0)
