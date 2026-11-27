"""Internal layer (illustrative): seeded for a bank of about 20 million customers, from the numbers in the data contract.

Every value here is illustrative and is shown with the chip "Internal · illustrative". Series are generated from a fixed
seed so a rebuild never changes a figure.
"""
from __future__ import annotations

import datetime as dt
import random

from common import WINDOW_START, days, week_start

RNG = random.Random(20261113)


def jitter(base, spread):
    return base + RNG.uniform(-spread, spread)


def p01_calls():
    """Calls about app access per 10,000 app customers, daily. Usual 6 (range 4–8)."""
    fixed = {"2026-11-09": 7, "2026-11-10": 8, "2026-11-11": 9, "2026-11-12": 13}
    out = []
    for x in days(WINDOW_START, dt.date(2026, 11, 12)):
        k = x.isoformat()
        v = fixed.get(k, round(jitter(6, 1.4)))
        out.append({"date": k, "value": v, "rangeLow": 4, "rangeHigh": 8})
    return out


def p02_series():
    """Contacts per 1,000 maturing customers, daily, by brand. Range band 34–42."""
    out = []
    for brand in ("natwest", "rbs", "ulster"):
        for x in days(dt.date(2026, 9, 14), dt.date(2026, 11, 12)):
            k = x.isoformat()
            if brand in ("natwest", "rbs"):
                if x < dt.date(2026, 10, 22):
                    v = jitter(38, 2.6)
                elif x <= dt.date(2026, 10, 29):
                    v = 41 + (55 - 41) * (x - dt.date(2026, 10, 22)).days / 7
                else:
                    v = RNG.uniform(53, 57)
            else:
                if x < dt.date(2026, 11, 5):
                    v = jitter(37, 2.6)
                else:
                    v = 43 + (49 - 43) * (x - dt.date(2026, 11, 5)).days / 7
            out.append({"brandId": brand, "date": k, "value": round(v, 1), "rangeLow": 34, "rangeHigh": 42})
    return out


def p03_weekly():
    """Weekly shares, w/c 03/08 to w/c 02/11. Group falls 27% → 15%; others 31% → 30%. Second missed 24% → 30%."""
    weeks, w = [], dt.date(2026, 8, 3)
    while w <= dt.date(2026, 11, 2):
        weeks.append(w)
        w += dt.timedelta(days=7)
    contact, second = [], []
    onset = dt.date(2026, 10, 5)
    after = [x for x in weeks if x >= onset]
    for x in weeks:
        if x < onset:
            g, s = jitter(27, 0.8), jitter(24, 0.7)
        else:
            i = after.index(x) / max(1, len(after) - 1)
            g, s = 27 - 12 * i, 24 + 6 * i
        o = 31 - (1 if x >= onset else 0) * (after.index(x) / max(1, len(after) - 1) if x in after else 0)
        contact.append({"week": x.isoformat(), "group": round(g), "others": round(o)})
        second.append({"week": x.isoformat(), "group": round(s), "others": 19})
    return contact, second


def p04_series():
    """'Card declined' contacts per 1,000 reissued cards, NatWest, LS and BD. Baseline 10 (range 8–12)."""
    fixed = {"2026-09-28": 13, "2026-09-29": 15, "2026-09-30": 16, "2026-10-01": 17, "2026-10-02": 16, "2026-10-03": 15,
             "2026-10-04": 14, "2026-10-05": 14, "2026-10-06": 13, "2026-10-07": 13, "2026-10-08": 13, "2026-10-09": 11}
    out = []
    for x in days(dt.date(2026, 9, 7), dt.date(2026, 10, 25)):
        k = x.isoformat()
        out.append({"date": k, "value": fixed.get(k, round(jitter(10, 1.5))), "rangeLow": 8, "rangeHigh": 12})
    return out


def weekly_series(base, start, change_from=None, change_pct=0, spread=0.05, end=dt.date(2026, 11, 12)):
    out, w = [], week_start(start)
    while w <= end:
        v = base * (1 + RNG.uniform(-spread, spread))
        if change_from and w >= change_from:
            v = base * (1 + change_pct / 100) * (1 + RNG.uniform(-spread / 2, spread / 2))
        out.append({"week": w.isoformat(), "count": round(v)})
        w += dt.timedelta(days=7)
    return out


# The bank's own channels, last 14 days (30 Oct – 12 Nov) and the 14 days before. Scale rule: about 25 million calls and
# 12.9 million Cora conversations a year, so about 960,000 calls and 500,000 Cora conversations in 14 days.
CHANNELS = [
    # channel, contacts, resolved, open, waiting on customer, open over 48h, previous contacts, previous open over 48h
    ("Calls", 961400, 902300, 41200, 17900, 9840, 948100, 8610),
    ("Cora chat", 498200, 471600, 18300, 8300, 2110, 489700, 2050),
    ("Secure message", 412300, 371000, 28600, 12700, 6420, 405800, 6380),
    ("Email", 168900, 149200, 13800, 5900, 3970, 171200, 3920),
    ("Branch", 301700, 296400, 3900, 1400, 520, 297300, 510),
    ("Social inbox", 47600, 43100, 3100, 1400, 690, 46900, 670),
]

GROUP_TILES = [
    # list, customers in the list, contacts, previous contacts, open, waiting over 48h, in a moving pattern, pattern
    ("Customers with a support need recorded", 412600, 38420, 36110, 2140, 640, 9800, "p03"),
    ("Recent complainants (90 days)", 96300, 11870, 12240, 1460, 510, 95, "p02"),
    ("Premier customers", 823900, 54180, 52090, 2210, 380, 610, "p02"),
    ("Multi-product customers (four or more)", 2948000, 131460, 128870, 5120, 990, 540, "p02"),
]

# Complaints clock by product line: within 8 weeks with 10 days or fewer left · past 8 weeks, no final response ·
# unhappy with the final response (within 6 months) · with the Financial Ombudsman Service.
COMPLAINTS = [
    ("Current accounts and app", "8 weeks", 412, 21, 188, 46),
    ("Savings", "8 weeks", 286, 9, 74, 17),
    ("Cards", "8 weeks", 238, 14, 121, 33),
    ("Mortgages", "8 weeks", 121, 6, 58, 22),
    ("Personal loans", "8 weeks", 64, 3, 29, 8),
    ("Payments and fraud (payment services)", "15 business days", 57, 4, 96, 41),
]

CARD_CHANNELS = {
    "contacts": 118640, "previous": 111930, "resolved": 104210, "open": 9870, "waiting": 3110, "open48": 1440,
    "escalated": 2290, "repeatPct": 17, "usualRepeatPct": 13,
}

CARD_CATEGORIES = [
    # category, contacts, open, waiting over 48h, moving since (None = steady), promise, owner
    ("Disputes, refunds and reversals", 24810, 2640, 410, None, "safe", "cards_ops"),
    ("Fees and charges", 9120, 610, 90, None, "value", "cards_product"),
    ("Rewards", 4380, 220, 30, None, "value", "cards_product"),
    ("Limits", 7240, 480, 60, None, "clear", "cards_product"),
    ("Applications and verification", 8960, 1130, 220, None, "works", "cards_ops"),
    ("Card delivery", 15630, 1520, 260, None, "works", "cards_ops"),
    ("Service and complaint handling", 11870, 1360, 240, None, "there", "complaints"),
    ("Closure", 3310, 260, 40, None, "value", "retention"),
    ("Eligibility and card changes", 4720, 310, 40, None, "clear", "cards_product"),
    ("App and online card servicing", 13220, 790, 130, "2026-11-09", "works", "digital"),
    ("Other", 9070, 130, 0, None, None, None),
]

CARD_CLOCK = [
    # category, clock, within 8 weeks (10 days or fewer left), past deadline no final response
    ("Disputes and unauthorised transactions", "15 business days", 31, 6),
    ("Fees and charges", "8 weeks", 44, 3),
    ("Card delivery", "8 weeks", 52, 2),
    ("Service and complaint handling", "8 weeks", 63, 2),
    ("Other card complaints", "8 weeks", 48, 1),
]

REVIEW_LIST = [
    # masked reference, category, reason, owner, list
    ("CC-••••-4721", "Disputes and unauthorised transactions", "2 business days to the final-response deadline", "cards_ops", "Recent complainants (90 days)"),
    ("CC-••••-1186", "Service and complaint handling", "Unhappy with the reply; 3 contacts in 10 days", "complaints", "Customers with a support need recorded"),
    ("CC-••••-9054", "Card delivery", "4 repeat contacts in 14 days, by calls and Cora chat", "cards_ops", "Premier customers"),
    ("CC-••••-3370", "Fees and charges", "5 days to the final-response deadline", "cards_product", "Multi-product customers (four or more)"),
    ("CC-••••-6612", "Service and complaint handling", "Missed a second payment; no contact since", "fin_health", "Customers with a support need recorded"),
]

JOURNEY = [
    # stage, contacts, negative share, repeat share, usual repeat share
    ("Open", 9870, 21, 9, 10),
    ("Activate", 12440, 18, 12, 11),
    ("Everyday use", 38610, 24, 13, 13),
    ("Service requests", 27330, 29, 16, 15),
    ("Disputes and fraud", 22980, 41, 24, 18),
    ("Close", 7410, 33, 11, 12),
]

CARD_LISTS = [
    # list, share of card contacts, share of the card customer base
    ("Customers with a support need recorded", 9, 5),
    ("Recent complainants (90 days)", 6, 2),
    ("Premier customers", 8, 9),
    ("Multi-product customers (four or more)", 21, 23),
    ("Not in a listed group", 56, 61),
]

REPEAT_BY_CATEGORY = [
    # category, repeats within 30 days, contacts
    ("Disputes, refunds and reversals", 5960, 24810),
    ("Card delivery", 3280, 15630),
    ("Service and complaint handling", 2490, 11870),
    ("App and online card servicing", 1720, 13220),
    ("Applications and verification", 1250, 8960),
]

CARD_CLOSURES = {"closedPct": 0.41, "usualPct": 0.40}


# Full window, 1 Aug – 12 Nov: 104 days against the 14 of the default period. Contacts and resolved scale with a fixed
# per-channel seasonal factor (late summer runs a little quieter); open, waiting and open over 48 hours are counts as at
# 13 Nov 07:45, so they are the same in both periods.
FULL_DAYS = 104
SEASONAL = {"Calls": 0.96, "Cora chat": 0.93, "Secure message": 0.95, "Email": 1.02, "Branch": 1.01, "Social inbox": 0.94}
RETAIL_CUSTOMERS = 20_000_000


def full_window(n: int, k: float = 0.96) -> int:
    """Scale a 14-day count to the 104-day window, rounded to the nearest 100."""
    return int(round(n * FULL_DAYS / 14 * k, -2))
