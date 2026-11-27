"""Public layer (real): every figure here is computed from the classified crawl. Nothing is typed."""
from __future__ import annotations

import collections
import datetime as dt
import hashlib
import re

from common import (
    CHANNEL, CLASSIFIED, LAST14_START, PREV14_START, TODAY, WINDOW_END, WINDOW_START,
    d, days, quotable, read_jsonl, short, trim_quote, week_start, wshort,
)

# Theme p01: a customer says the latest app update will not install or run on their phone or tablet, needs a newer
# operating system, or forces a new device.
OLDER_DEVICE = re.compile(
    r"\bios ?1[0-9]\b|\bios version\b|my ios\b|software doesn'?t support|(phone|ipad|iphone|mobile|device)s? (which|that)? ?"
    r"(has nothing wrong|cannot support|can'?t support|will not take|won'?t take|will not download)|"
    r"(will no longer|no longer) (support|able to run|run)|"
    r"\b(old|older|slightly older)\b[^.]{0,20}\b(phone|iphone|ipad|device|mobile|handset)|(phone|ipad|iphone|mobile) is \d+ ?years? old|"
    r"buy a new (phone|handset|mobile|iphone)|spend money on a new phone|afford (a new )?phones?|"
    r"most modern phone|newer ios|can'?t update app|won'?t up ?date|app not supported|iphone ?[4-8]\b|"
    r"since the update i can no longer|i-?phone \d+ which will not|says to update but",
    re.I,
)
STORE = {"appstore", "playstore"}


CARD_CATEGORY_THEMES = [
    ("Disputes, refunds and reversals", ["dispute_chargeback", "refund_delay", "failed_txn_reversal", "unauthorised_txn"]),
    ("Fees and charges", ["card_fees_charges", "fees_charges_bank"]),
    ("Rewards", ["rewards_value", "reward_redemption", "offers_deals"]),
    ("Limits", ["card_limit"]),
    ("Applications and verification", ["card_application", "account_opening"]),
    ("Card delivery", ["card_dispatch"]),
    ("Service and complaint handling", ["care_unreachable", "complaint_handling", "general_dissatisfaction", "cora_unresolved"]),
    ("Closure", ["closure_requests"]),
    ("Eligibility and card changes", ["card_eligibility_upgrade"]),
    ("App and online card servicing", ["app_usability", "app_login_biometrics", "app_speed_crash", "online_banking", "new_app_release"]),
]


def load():
    rows = []
    for r in read_jsonl(CLASSIFIED):
        created = dt.datetime.fromisoformat(r["created_at"])
        if created > TODAY or d(r["created_at"]) < WINDOW_START:
            continue
        r["_day"] = created.date()
        rows.append(r)
    return rows


def on_topic(rows):
    return [r for r in rows if r.get("relevant") == "on_topic"]


def text_of(r):
    return f"{r.get('title') or ''} {r.get('text') or ''}"


def series(items, start=WINDOW_START, end=TODAY.date()):
    c = collections.Counter(r["_day"] for r in items)
    return [{"date": x.isoformat(), "count": c.get(x, 0)} for x in days(start, end)]


def weekly(items, start=WINDOW_START, end=TODAY.date()):
    c = collections.Counter(week_start(r["_day"]) for r in items)
    out, w = [], week_start(start)
    while w <= end:
        out.append({"week": w.isoformat(), "count": c.get(w, 0)})
        w += dt.timedelta(days=7)
    return out


def first_above_range(daily):
    """Public rising rule: the first day whose count exceeds the highest daily count of the previous 90 days."""
    for i, p in enumerate(daily):
        prev = [q["count"] for q in daily[max(0, i - 90):i]]
        if len(prev) >= 30 and p["count"] > max(prev) and p["count"] >= 3:
            return p["date"], max(prev)
    return None, None


def quote(r, pattern_id=None):
    text, trimmed = trim_quote(r["text"])
    return {
        "id": "q" + hashlib.md5(r["id"].encode()).hexdigest()[:8],
        "patternId": pattern_id, "layer": "public", "channel": CHANNEL[r["source"]],
        "date": r["_day"].isoformat(), "dateLabel": short(r["_day"]), "text": text, "trimmed": trimmed,
    }


def pick_quotes(items, n, pattern_id, prefer_dates=True):
    seen_days, out = collections.Counter(), []
    # A trimmed cut must still say something on its own: at least 8 words (second reader, 27 Nov).
    pool = [r for r in items if quotable(r) and len(r["text"].split()) >= 7
            and (not trim_quote(r["text"])[1] or len(trim_quote(r["text"])[0].split()) >= 8)]
    pool.sort(key=lambda r: (-r["_day"].toordinal(), trim_quote(r["text"])[1], len(r["text"])))
    for r in pool:
        if prefer_dates and seen_days[r["_day"]] >= 2:
            continue
        out.append(quote(r, pattern_id))
        seen_days[r["_day"]] += 1
        if len(out) == n:
            break
    return out


def pct(a, b):
    return round(100 * a / b) if b else None


def store_stats(items):
    rated = [r for r in items if r.get("rating")]
    n = len(rated)
    return {
        "n": n,
        "avg": round(sum(r["rating"] for r in rated) / n, 2) if n else None,
        "oneStarPct": pct(sum(1 for r in rated if r["rating"] == 1), n),
        "fiveStarPct": pct(sum(1 for r in rated if r["rating"] == 5), n),
        "oneStarN": sum(1 for r in rated if r["rating"] == 1),
    }


def build():
    rows = load()
    on = on_topic(rows)
    report = []

    # ---------------- p01: older devices -----------------
    p01_items = [r for r in on if OLDER_DEVICE.search(text_of(r))]
    p01_daily = series(p01_items)
    above, prev_max = first_above_range(p01_daily)
    onset = next(
        (r["_day"] for r in sorted(p01_items, key=lambda r: r["_day"])
         if r["_day"] >= dt.date(2026, 11, 1) and re.search(r"ios ?1[0-9]|update", text_of(r), re.I)),
        None,
    )
    by_day = {p["date"]: p["count"] for p in p01_daily}
    split_since = collections.Counter(CHANNEL[r["source"]] for r in p01_items if r["_day"] >= dt.date(2026, 11, 5))
    app_store = [r for r in on if r["source"] == "appstore" and r.get("app_name") == "NatWest app"]
    before = store_stats([r for r in app_store if dt.date(2026, 10, 1) <= r["_day"] <= dt.date(2026, 11, 7)])
    after = store_stats([r for r in app_store if r["_day"] >= dt.date(2026, 11, 8)])
    one_star_after = [r for r in app_store if r["_day"] >= dt.date(2026, 11, 8) and r.get("rating") == 1]
    one_star_mention = [r for r in one_star_after if OLDER_DEVICE.search(text_of(r))]
    pre_nov = [p["count"] for p in p01_daily if p["date"] < "2026-11-01"]
    versions = collections.Counter(
        (r.get("app_version") or "unknown") for r in app_store if r["_day"] >= dt.date(2026, 10, 1)
    )
    version_rows = []
    for v, n in versions.most_common(4):
        items = [r for r in app_store if r["_day"] >= dt.date(2026, 10, 1) and (r.get("app_version") or "unknown") == v]
        first = min(r["_day"] for r in items)
        st = store_stats(items)
        mention = sum(1 for r in items if OLDER_DEVICE.search(text_of(r)))
        version_rows.append({"version": v, "firstSeen": first.isoformat(), "firstSeenLabel": short(first), "reviews": n,
                             "oneStarPct": st["oneStarPct"], "mentions": mention})
    version_rows.sort(key=lambda x: x["firstSeen"])
    p01 = {
        "daily": p01_daily,
        "onsetDate": onset.isoformat() if onset else None,
        "aboveRangeDate": above, "flaggedDate": above, "prevMax": prev_max,
        "countOnAbove": by_day.get(above), "countToday": by_day.get(TODAY.date().isoformat()),
        "preNovMax": max(pre_nov), "preNovMean": round(sum(pre_nov) / len(pre_nov), 2),
        "channelSplit": [{"channel": k, "count": v} for k, v in split_since.most_common()],
        "oneStarBefore": before["oneStarPct"], "oneStarAfter": after["oneStarPct"],
        "avgBefore": before["avg"], "avgAfter": after["avg"],
        "oneStarMentionN": len(one_star_mention), "oneStarAfterN": len(one_star_after),
        "quotes": pick_quotes([r for r in p01_items if r["_day"] >= dt.date(2026, 11, 8) and r["source"] in STORE | {"trustpilot"}], 4, "p01"),
        "versions": version_rows,
        "total": len(p01_items),
    }
    report.append(("p01 onset date", "2026-11-08", p01["onsetDate"]))
    report.append(("p01 above-range and flagged date", "2026-11-12", above))
    report.append(("p01 count on Thu 12 Nov", 12, p01["countOnAbove"]))
    report.append(("p01 count by 07:45 Fri 13 Nov", 3, p01["countToday"]))
    report.append(("p01 highest daily count before November", "3 or fewer", p01["preNovMax"]))
    report.append(("p01 channel split since 5 Nov", "App Store 17 · Google Play 4 · Trustpilot 1 · X 1",
                   " · ".join(f"{c['channel']} {c['count']}" for c in p01["channelSplit"])))
    report.append(("App Store one-star share, 1 Oct – 7 Nov → 8–13 Nov", "21% → 33%", f"{before['oneStarPct']}% → {after['oneStarPct']}%"))
    report.append(("One-star App Store reviews since 8 Nov that mention it", "16 of 40", f"{len(one_star_mention)} of {len(one_star_after)}"))
    report.append(("App Store average rating, same two periods", "3.96 → 3.52", f"{before['avg']} → {after['avg']}"))

    # ---------------- p07: app praise -----------------
    window = [r for r in on if WINDOW_START <= r["_day"] <= TODAY.date()]
    as_window = [r for r in window if r["source"] == "appstore" and r.get("app_name") == "NatWest app"]
    st = store_stats(as_window)
    easy = [r for r in window if r["source"] in STORE and re.search(r"easy to use|easy to navigate|simple to use", text_of(r), re.I)]
    p07 = {"fiveStarPct": st["fiveStarPct"], "n": st["n"], "weekly": weekly(easy), "easyN": len(easy),
           "quotes": pick_quotes([r for r in easy if r.get("rating") == 5], 2, "p07")}
    report.append(("p07 five-star share of App Store reviews in the window", "69%", f"{st['fiveStarPct']}% of {st['n']}"))

    # ---------------- p08: Rooster Money -----------------
    rooster = [r for r in window if r.get("app_name") == "NatWest Rooster Money"]
    rooster_praise = [r for r in rooster if (r.get("rating") or 0) >= 4]
    praise_words = collections.Counter()
    for r in rooster_praise:
        for phrase in ("easy to use", "pocket money", "chores", "great app", "teaches", "kids love", "love it"):
            if phrase in text_of(r).lower():
                praise_words[phrase] += 1
    top_praise = praise_words.most_common(1)[0][0] if praise_words else None
    p08 = {"n": len(rooster), "weekly": weekly(rooster), "praisePct": pct(len(rooster_praise), len(rooster)),
           "topPraise": top_praise, "quotes": pick_quotes(rooster_praise, 2, "p08")}
    report.append(("p08 Rooster Money reviews in the window (needs human review)", "—", f"{len(rooster)}; top praise '{top_praise}'"))

    # ---------------- p06: switch offer -----------------
    # On-topic customer posts only (NW-D92): no moderator or bot boilerplate, no posts mainly about another bank.
    boiler = re.compile(r"^(\*\*You've asked|Although this is beermoneyuk|National Westminster Bank Plc\. Registered|A lot of people have bank switch)", re.I)
    switch_items = [r for r in on if r["source"] in ("x", "reddit") and not boiler.search(r["text"].strip())
                    and re.search(r"\bswitch(ing|ed)?\b", text_of(r), re.I)
                    and re.search(r"£ ?(200|175|1,?250)|switch offer|bonus|incentive", text_of(r), re.I)]
    questions = [r for r in switch_items if "?" in r["text"]]
    q_terms = collections.Counter()
    for r in questions:
        t = text_of(r).lower()
        if re.search(r"eligib|already|before|previous|last year|joint|closed|\brbs\b|ulster|again", t):
            q_terms["whether they are eligible after an earlier switch or account"] += 1
        elif re.search(r"1,?250|pay in|paid in|stay in the account|deposit", t):
            q_terms["how the £1,250 pay-in works"] += 1
        elif re.search(r"didn'?t get|not received|when will|how long|still waiting", t):
            q_terms["when the payment arrives"] += 1
    p06 = {"n": len(switch_items), "weekly": weekly(switch_items), "topQuestion": q_terms.most_common(1)[0][0] if q_terms else None,
           "questions": len(questions), "questionSplit": dict(q_terms), "quotes": pick_quotes(questions, 2, "p06", prefer_dates=False)}
    report.append(("p06 switch-offer posts on Reddit and X (needs human review)", "—", f"{len(switch_items)}; top question '{p06['topQuestion']}'"))

    # ---------------- p09: 'mortgage' on X, noise -----------------
    x_mort = [r for r in rows if r["source"] == "x" and re.search(r"mortgage", text_of(r), re.I)]
    x_daily = series(x_mort, dt.date(2026, 9, 10), dt.date(2026, 10, 8))
    spike = max(x_daily, key=lambda p: p["count"])
    spike_items = [r for r in x_mort if r["_day"].isoformat() == spike["date"]]
    tokenised = sum(1 for r in spike_items if re.search(r"tokeni[sz]ed|token|deposit", text_of(r), re.I))
    p09 = {"daily": x_daily, "spikeDate": spike["date"], "spikeLabel": short(d(spike["date"])), "spikeCount": spike["count"],
           "tokenisedN": tokenised, "noiseIds": [r["id"] for r in spike_items]}
    report.append(("p09 'mortgage' posts on X, peak day", "21 on 24 Sep", f"{spike['count']} on {spike['date']} ({tokenised} about tokenised deposits)"))

    # ---------------- Retail: what is the public saying -----------------
    def period(items, start, end):
        return [r for r in items if start <= r["_day"] <= end]

    last14 = period(on, LAST14_START, WINDOW_END)
    prev14 = period(on, PREV14_START, LAST14_START - dt.timedelta(days=1))
    by_src = []
    for src in ("appstore", "playstore", "trustpilot", "reddit", "x"):
        cur = [r for r in last14 if r["source"] == src]
        prv = [r for r in prev14 if r["source"] == src]
        full = [r for r in window if r["source"] == src]
        row = {"source": CHANNEL[src], "items": len(cur), "previous": len(prv), "fullItems": len(full)}
        if src in STORE:
            s_cur, s_full = store_stats(cur), store_stats(full)
            row.update({"avg": s_cur["avg"], "oneStarPct": s_cur["oneStarPct"], "fullAvg": s_full["avg"], "fullOneStarPct": s_full["oneStarPct"],
                        "fiveStarPct": s_cur["fiveStarPct"], "fullFiveStarPct": s_full["fiveStarPct"]})
        if src == "trustpilot":
            row["note"] = "one-star sample"
        sent = collections.Counter(r["sentiment"] for r in full)
        row.update({"positive": sent.get("positive", 0), "neutral": sent.get("neutral", 0), "negative": sent.get("negative", 0)})
        by_src.append(row)
    # Replies are counted on the same on-topic base as every other public table (09 A3).
    play_all = [r for r in window if r["source"] == "playstore"]
    replies = sum(1 for r in play_all if r.get("reply"))
    top_day = collections.Counter(r["_day"] for r in last14).most_common(1)[0]
    public_panel = {
        "bySource": by_src, "items": len(last14), "previous": len(prev14), "changePct": pct(len(last14) - len(prev14), len(prev14)),
        "playReplies": replies, "playTotal": len(play_all), "topDay": top_day[0].isoformat(), "topDayLabel": wshort(top_day[0]), "topDayCount": top_day[1],
        "fullItems": len(window),
    }
    # The same panel for the full window (1 Aug – 12 Nov). No earlier data, so no "vs previous" (FB-016).
    full_period = period(on, WINDOW_START, WINDOW_END)
    full_src = []
    for src in ("appstore", "playstore", "trustpilot", "reddit", "x"):
        items = [r for r in full_period if r["source"] == src]
        row = {"source": CHANNEL[src], "items": len(items), "previous": None}
        if src in STORE:
            st_ = store_stats(items)
            row.update({"avg": st_["avg"], "oneStarPct": st_["oneStarPct"], "fiveStarPct": st_["fiveStarPct"]})
        if src == "trustpilot":
            row["note"] = "one-star sample"
        full_src.append(row)
    full_top = collections.Counter(r["_day"] for r in full_period).most_common(1)[0]
    public_panel_full = {
        "bySource": full_src, "items": len(full_period), "previous": None, "changePct": None,
        "playReplies": replies, "playTotal": len(play_all), "topDay": full_top[0].isoformat(), "topDayLabel": wshort(full_top[0]), "topDayCount": full_top[1],
    }
    report.append(("Google Play reviews with a bank reply", "696 of 1,034", f"{replies} of {len(play_all)}"))

    # ---------------- Cards: public items -----------------
    cards = [r for r in window if r.get("business") == "cards"]
    themes = collections.Counter(t for r in cards for t in (r.get("themes") or []) if t != "other")
    theme_rows = []
    for t, n in themes.most_common(3):
        items = [r for r in cards if t in (r.get("themes") or [])]
        q = pick_quotes(items, 1, None, prefer_dates=False)
        theme_rows.append({"theme": t, "count": n, "quote": q[0] if q else None})
    cards_src = []
    for src in ("appstore", "playstore", "trustpilot", "reddit", "x"):
        items = [r for r in cards if r["source"] == src]
        if not items:
            continue
        sent = collections.Counter(r["sentiment"] for r in items)
        rated = [r for r in items if r.get("rating")]
        cards_src.append({"source": CHANNEL[src], "items": len(items), "positive": sent.get("positive", 0), "neutral": sent.get("neutral", 0),
                          "negative": sent.get("negative", 0), "avg": round(sum(r["rating"] for r in rated) / len(rated), 2) if rated and src in STORE else None})
    cards_weekly = weekly(cards)
    vals = [w["count"] for w in cards_weekly[:-2]]
    cards_range = (min(vals), max(vals))
    last_weeks = cards_weekly[-2:]
    pillar_label = {"products_services": "Products and services", "support": "Consumer support", "understanding": "Consumer understanding", "price_value": "Price and value"}
    outcome_rows = []
    for k, label in pillar_label.items():
        items = [r for r in cards if r.get("pillar") == k]
        th = collections.Counter(t for r in items for t in (r.get("themes") or []) if t != "other")
        outcome_rows.append({"outcome": label, "items": len(items), "topThemes": [t for t, _ in th.most_common(2)]})
    missed = [r for r in cards if r.get("promise_break")]
    switching = [r for r in cards if r.get("switching") or r.get("closure_intent")]
    # Rising rule per card theme over the last 14 days.
    rising = None
    for t in themes:
        items = [r for r in cards if t in (r.get("themes") or [])]
        a, _ = first_above_range(series(items))
        if a and d(a) >= LAST14_START:
            rising = {"theme": t, "since": a}
            break
    replies_cards = sum(1 for r in cards if r["source"] == "playstore" and r.get("reply"))
    play_cards = sum(1 for r in cards if r["source"] == "playstore")
    cards_public = {
        "items": len(cards), "last14": len([r for r in cards if r["_day"] >= LAST14_START]),
        "themes": theme_rows, "bySource": cards_src, "weekly": cards_weekly, "range": cards_range,
        "withinRange": all(cards_range[0] <= w["count"] <= cards_range[1] for w in last_weeks),
        "outcomes": outcome_rows, "missedStandard": len(missed), "switchingSaid": len(switching), "rising": rising,
        "replies": replies_cards, "playItems": play_cards,
        "storeAvg": store_stats([r for r in cards if r["source"] in STORE])["avg"],
        "painTheme": theme_rows[0]["theme"] if theme_rows else None,
        "escalationLanguage": sum(1 for r in cards if r.get("escalation_intent")),
        "highImpact": sum(1 for r in cards if (r.get("intensity") or 0) >= 3),
        "quotes": [t["quote"] for t in theme_rows if t["quote"]],
    }

    # Public items by card category (catalogue PC "Issues by category"). The classifier's themes map to the 11 categories
    # by this table; an item takes the first category its themes reach, in table order; anything else is "Other".
    cat_rows = []
    counted = set()
    for cat, ths in CARD_CATEGORY_THEMES:
        n = 0
        for r in cards:
            if r["id"] in counted:
                continue
            if set(r.get("themes") or []) & set(ths):
                counted.add(r["id"])
                n += 1
        cat_rows.append({"category": cat, "items": n})
    cat_rows.append({"category": "Other", "items": sum(1 for r in cards if r["id"] not in counted)})
    cards_public["byCategory"] = cat_rows
    report.append(("Public card items by category (theme mapping in public_layer.CARD_CATEGORY_THEMES)", "—",
                   " · ".join(f"{c['category']} {c['items']}" for c in cat_rows)))

    # Satisfaction by source (catalogue "Added by Usha"): ratings and shares by source, full window.
    satisfaction = by_src

    channel_counts = collections.Counter(CHANNEL[r["source"]] for r in on)
    report.append(("On-topic public items in the crawl (after the filter)", "—", " · ".join(f"{k} {v}" for k, v in channel_counts.most_common())))

    return {
        "p01": p01, "p06": p06, "p07": p07, "p08": p08, "p09": p09,
        "publicPanel": public_panel, "publicPanelFull": public_panel_full, "cardsPublic": cards_public, "satisfaction": satisfaction,
        "onTopicByChannel": dict(channel_counts), "rawCount": len(rows),
    }, report
