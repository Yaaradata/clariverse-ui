"""Complaint register for the Ombudsman watch (docs/demo-rebuild/ombudsman_watch_design.md). Internal · illustrative.

Writes data/seed/hdfc_v5/complaints.jsonl: one record per formal complaint. It is deterministic: every random draw
comes from a per-complaint generator seeded with SEED and the complaint's id.

What is taken from the existing sample (interactions.jsonl), unchanged:
  the complaint     every contact the bank measured against the 30-day complaint-resolution rule
                    (deliverable "complaint_resolution"), except IVR bot calls
  received_at       the contact's created_at
  final_reply_at    the date the thread was closed, or the date a resolution was sent (waiting on the customer);
                    none while the thread is open
  issue             the customer's most recent earlier contact on the same product (the issue being escalated), or,
                    when there is none, a draw from that product's own issue mix
  contacts          the customer's later contacts: on the same product, or with escalation language on any product;
                    "same_issue" marks a negative contact on the same issue (the complaint's issue, or complaint handling)
What is synthetic (assumptions in MORNING_DECISIONS D26):
  outcome           resolved / partly rejected / rejected, for complaints with a final reply (about 10% rejected)
  decision_at       when the bank decided to partly or fully reject, which must be reviewed by the Internal Ombudsman
                    before the final reply (RBI directions, 16 Jan 2026)
  io_reviewed_at    when that review finished; for an open complaint with a decision it may still be pending
  unhappy_at / how  the customer coming back after the reply: reopening the complaint, or contacting again on the issue
                    (30% of rejected or partly rejected complaints, 2.2% of resolved ones)
All four come from complaint_rules.decide, which the seed also uses to mark the IO rung on the contact.
"""

from __future__ import annotations

import collections
import datetime as dt
import json
import re
import random

from common import PERIOD_END, SEED, SEED_V3, load
from complaint_rules import decide

END = dt.datetime.fromisoformat(PERIOD_END)
LISTS = ("priority_a", "priority_b", "uhni")  # the bank's own lists (the derived "multi" cohort is not a list)
# Escalation language on a contact: an RBI or Ombudsman named, or legal / consumer-court language.
ESC_IMPACT = {"regulator_named": "RBI or Ombudsman named", "legal_language": "Consumer court or legal notice"}
ESC_RUNG = {"rbi_ombudsman": "RBI or Ombudsman named", "io": "RBI or Ombudsman named"}


def ts(s):
    return dt.datetime.fromisoformat(s) if s else None


def iso(t):
    return t.isoformat(timespec="minutes") if t else None


def escalation_terms(r) -> list[str]:
    terms = {ESC_IMPACT[h] for h in r["high_impact"] if h in ESC_IMPACT}
    if r.get("escalation") in ESC_RUNG:
        terms.add(ESC_RUNG[r["escalation"]])
    return sorted(terms)


# Four earlier windows of the same length (38 days each, so nothing lands inside the window): the register then reaches back to early July, which covers the
# 30 + 90 days a complaint can stay on the Ombudsman watch. The book was a little smaller before (share kept).
OPEN_MEAN = float(__import__("os").environ.get("HDFC_V5_OPEN_MEAN", "18"))  # days, tuned so the full-window change in
# "on the brink" stays within about 20% of the total (fix brief A2)
CARRY = [(dt.timedelta(days=38), 1.0), (dt.timedelta(days=76), 1.0), (dt.timedelta(days=114), 1.0), (dt.timedelta(days=152), 0.5)]


SPLIT = 4  # each carried complaint becomes 4 lighter copies spread over 2 days (fix brief A2)
_ISO = re.compile(r"^\d{4}-\d\d-\d\dT\d\d:\d\d")


def _shift_all(o, d: dt.timedelta):
    """Every timestamp in a complaint moved back by d (receipt, reply, review, contacts alike)."""
    if isinstance(o, dict):
        return {k: _shift_all(v, d) for k, v in o.items()}
    if isinstance(o, list):
        return [_shift_all(v, d) for v in o]
    if isinstance(o, str) and _ISO.match(o):
        return (ts(o) - d).isoformat(timespec="minutes")
    return o


def carried_in(out: list[dict]) -> list[dict]:
    """The carried-in book, with each copy split into SPLIT lighter copies moved back a further 0-2 days. The window
    sample has a few very heavy complaints (one can stand for 600+); split and spread, one complaint crossing day 30
    or day 120 no longer swings the Ombudsman counts by hundreds in a day."""
    rng = random.Random(4417)
    res = []
    for shift, share in CARRY:
        for b in _carried(out, shift, share):
            ws = [b["w"] // SPLIT + (1 if i < b["w"] % SPLIT else 0) for i in range(SPLIT)]
            for i, wi in enumerate(ws):
                if not wi:
                    continue
                c = _shift_all(b, dt.timedelta(days=rng.uniform(0, 2)))
                res.append({**c, "id": f"{b['id']}-{i + 1}", "w": wi})
    return res


def _carried(out: list[dict], CARRY_SHIFT: dt.timedelta, CARRY_SHARE: float) -> list[dict]:
    # Share of window complaints still open at age k days (as seen at the period end), by received age, weighted.
    tot, still = collections.Counter(), collections.Counter()
    for c in out:
        k = int((END - ts(c["received_at"])) / dt.timedelta(days=1))
        tot[k] += c["w"]
        if not c["final_reply_at"]:
            still[k] += c["w"]
    raw = [still[k] / tot[k] if tot[k] else None for k in range(40)]
    sm = []
    for k in range(40):  # 5-day smoothing, non-increasing
        xs = [raw[j] for j in range(max(0, k - 2), min(40, k + 3)) if raw[j] is not None]
        v = sum(xs) / len(xs) if xs else (sm[-1] if sm else 1.0)
        sm.append(min(v, sm[-1]) if sm else v)
    tail = float(__import__("os").environ.get("HDFC_V5_TAIL", "0.95"))  # daily survival beyond day 40 (A2 tuning)
    # The last days of the curve rest on a handful of complaints received on 1 Nov and fall to zero; that edge would
    # reply every carried complaint by day 39. Past day 34 the curve continues from the day 26-34 level instead.
    late = [raw[k] for k in range(26, 35) if raw[k] is not None]
    base = sum(late) / len(late) if late else 0.0
    for k in range(35, 40):
        sm[k] = min(sm[34], max(sm[k], base * tail ** (k - 34)))

    # Constant daily survival (A2 tuning): 0.965 keeps the Ombudsman changes mostly within 5-30% of the totals; the
    # smoothed window curve has flat stretches where nothing is replied, which overfilled the older book.
    q = __import__("os").environ.get("HDFC_V5_Q", "0.965")

    def surv(t: int) -> float:
        if q:
            return float(q) ** t
        return sm[t] if t < 40 else sm[-1] * tail ** (t - 39)
    """Complaints received before the window opened (25 Sep - 31 Oct) and still in the register on 1 Nov, so the
    Ombudsman watch has a real starting point and its changes are changes, not the whole book (fix brief A2,
    MORNING_DECISIONS D36). Each is a copy of a window complaint moved back 37 days, kept only when it is still open
    or was replied after 1 Nov; open ones get a reply 5-40 days after receipt when that falls before the period end."""
    sh = lambda t: iso(ts(t) - CARRY_SHIFT) if t else None  # noqa: E731
    back = []
    for c in out:
        rng = random.Random(f"{SEED}:carried:{CARRY_SHIFT.days}:{c['id']}")
        if rng.random() > CARRY_SHARE:
            continue
        rec = ts(c["received_at"]) - CARRY_SHIFT
        b = {**c, "id": c["id"].replace("CMP-", f"CMP-C{CARRY_SHIFT.days}-"), "source_id": None, "carried_in": True,
             "received_at": iso(rec),
             "contacts": [{**x, "at": sh(x["at"])} for x in c["contacts"]]}
        if c["final_reply_at"]:
            for k in ("final_reply_at", "decision_at", "io_reviewed_at", "unhappy_at", "reopened_at"):
                b[k] = sh(c[k])
        else:
            # Still open in the window copy: give the older complaint the life it would have had. A decision to reject
            # goes to Internal Ombudsman review, then the reply; otherwise a reply 5-40 days after receipt. About 1 in
            # 7 is still without a reply at the period end (the stuck tail that becomes eligible).
            dec = ts(c["decision_at"]) - CARRY_SHIFT if c["decision_at"] else None
            if dec:
                io = dec + dt.timedelta(days=rng.uniform(25, 75))  # reviews queue: 25-75 days, so the older book awaits review like the window (A2)
                reply = io + dt.timedelta(days=rng.uniform(1, 4))
                outcome = rng.choice(["partly_rejected", "rejected"])
                p_back = 0.30
            else:
                # Reply delay drawn from the window's own replied complaints that took at least as long as this one
                # has already been open (it was still open at that age), so the older book replies the way the bank
                # replies now. None that slow: it stays without a reply (the stuck tail that becomes eligible).
                # It has already been open `age` days. Each further day it is replied with the window's own daily
                # hazard at that age (share still open at age t vs t-1), so the older book holds as many complaints
                # near day 30 as the window does now (steady state).
                age = (END - ts(c["received_at"])) / dt.timedelta(days=1)
                t = int(age)
                while t < 200 and rng.random() < surv(t + 1) / max(surv(t), 1e-9):
                    t += 1
                reply = rec + dt.timedelta(days=t + 1 - rng.random())
                io, outcome, p_back = None, "resolved", 0.022
            if reply and reply > END:
                reply = None
            if not reply:
                io = io if io and io <= END and rng.random() < 0.5 else None
            back_at = reply + dt.timedelta(days=rng.uniform(3, 20)) if reply and rng.random() < p_back else None
            if back_at and back_at > END:
                back_at = None
            b.update({"final_reply_at": iso(reply), "outcome": outcome if reply else None, "decision_at": iso(dec),
                      "io_reviewed_at": iso(io), "unhappy_at": iso(back_at),
                      "unhappy_how": rng.choice(["reopened", "contacted again"]) if back_at else None})
            b["reopened_at"] = b["unhappy_at"] if b["unhappy_how"] == "reopened" else None
        back.append(b)
    return back


def main():
    inter = [json.loads(line) for line in open(SEED_V3 / "interactions.jsonl", encoding="utf-8")]
    inter.sort(key=lambda r: (r["created_at"], r["id"]))
    customers = {c["masked_id"]: c for c in load(SEED_V3 / "customers.json")}
    by_cust = collections.defaultdict(list)
    for r in inter:
        by_cust[r["masked_id"]].append(r)
    # Each product's own issue mix, from negative contacts that are not the complaint itself.
    mix = collections.defaultdict(collections.Counter)
    for r in inter:
        if r["theme"] != "complaint_handling" and r["sentiment"] == "negative":
            mix[r["product"]][r["theme"]] += 1

    out = []
    for r in inter:
        if r["deliverable"] != "complaint_resolution" or r["channel"] == "ivr_bot":
            continue
        rng = random.Random(f"{SEED}:complaint:{r['id']}")
        received = ts(r["created_at"])
        earlier = [x for x in by_cust[r["masked_id"]]
                   if x["product"] == r["product"] and x["created_at"] < r["created_at"] and x["theme"] != "complaint_handling"]
        if earlier:
            issue = earlier[-1]["theme"]
        else:
            themes, weights = zip(*sorted(mix[r["product"]].items()))
            issue = rng.choices(themes, weights=weights)[0]

        d = decide(r)  # outcome, IO review and whether the customer came back: one set of rules (complaint_rules.py)
        reply, outcome, decision, io_done = d["reply"], d["outcome"], d["decision_at"], d["io_reviewed_at"]
        unhappy_at, unhappy_how = d["unhappy_at"], d["unhappy_how"]
        contacts = []
        for x in by_cust[r["masked_id"]]:
            if x["id"] == r["id"] or x["created_at"] <= r["created_at"]:
                continue
            terms = escalation_terms(x)
            same_product = x["product"] == r["product"]
            if not same_product and not terms:
                continue
            contacts.append({
                "at": x["created_at"],
                "channel": x["channel"],
                # A later contact on the same issue counts as a sign the customer is unhappy only when it is negative.
                "same_issue": same_product and x["theme"] in (issue, "complaint_handling") and x["sentiment"] == "negative",
                "escalation": terms,
            })
        cust = customers.get(r["masked_id"], {})
        out.append({
            "id": "CMP-" + r["id"].split("-", 1)[1],
            "source_id": r["id"],
            "w": r["w"],  # the bank-scale complaints this sample complaint stands for (scale_v3.py)
            "masked_id": r["masked_id"],
            "product": r["product"],
            "theme": issue,
            "channel": r["channel"],
            "received_at": r["created_at"],
            "final_reply_at": iso(reply),
            "outcome": outcome,
            "decision_at": iso(decision),
            "io_reviewed_at": iso(io_done),
            # Unhappy with the reply: the customer reopened the complaint or contacted the bank again on the issue.
            "unhappy_at": iso(unhappy_at),
            "unhappy_how": unhappy_how,
            "reopened_at": iso(unhappy_at) if unhappy_how == "reopened" else None,
            "escalation": escalation_terms(r),
            "lists": [c for c in cust.get("cohorts", []) if c in LISTS],
            "contacts": contacts,
        })
    out += carried_in(out)
    with open(SEED_V3 / "complaints.jsonl", "w", encoding="utf-8") as f:
        for c in out:
            f.write(json.dumps(c, ensure_ascii=False) + "\n")
    replied = [c for c in out if c["final_reply_at"]]
    print("complaints", len(out), "replied", len(replied),
          "outcomes", dict(collections.Counter(c["outcome"] for c in replied)),
          "open with a decision", sum(1 for c in out if not c["final_reply_at"] and c["decision_at"]),
          "unhappy", sum(1 for c in out if c["unhappy_at"]))


if __name__ == "__main__":
    main()
