"""Made-up fan posts in the crawl's own file format, so every screen can be built and tested before the crawl arrives.

Used only by `build_csk.py --sample`, in a temporary folder. Nothing here is a real post, person or count, and the
screens say so wherever a figure from it appears. Loading a real crawl replaces all of it.
"""
from __future__ import annotations

import csv
import json
import random
from datetime import datetime, timedelta
from pathlib import Path

CUTOFF = "2026-12-22T18:00"
DAYS = {16: 0, 17: 1, 18: 2, 19: 3, 20: 4, 21: 5, 22: 6}
# topic: posts a day before the auction, then posts on 16, 17, 18, 19, 20, 21 and 22 Dec
SHAPE = {
    "role": (3, [92, 74, 63, 55, 58, 71, 49]), "purse": (4, [112, 131, 96, 41, 34, 46, 28]), "jakhar": (1, [44, 52, 27, 17, 19, 78, 57]), "jakhar_price": (0, [31, 24, 11, 6, 5, 9, 5]),
    "veer": (0, [22, 14, 7, 3, 2, 19, 8]), "veer_price": (0, [47, 29, 11, 5, 4, 7, 3]), "deshpande": (0, [48, 37, 15, 8, 6, 7, 4]), "kamboj": (0, [2, 1, 3, 15, 7, 38, 24]),
    "pathirana": (1, [41, 17, 7, 4, 3, 3, 2]), "avesh": (0, [34, 21, 9, 4, 3, 3, 2]), "avesh_price": (0, [14, 6, 2, 1, 0, 0, 0]), "smith": (0, [9, 6, 3, 1, 1, 1, 0]), "rana": (0, [16, 11, 6, 3, 2, 2, 1]),
    "kamra": (0, [6, 3, 1, 1, 0, 1, 0]), "sarfaraz": (0, [3, 2, 2, 27, 12, 6, 4]), "ruturaj": (1, [5, 4, 4, 5, 6, 24, 13]),
}
TEXT = {
    "role": {"English": ["Who is the finisher now that Livingstone is gone?", "We need a plan for death overs", "Two overseas slots open and no finisher", "Who takes the powerplay and who takes the last overs?", "Who controls the middle overs without a finisher?"], "Tanglish": ["Finisher yaaru machi? Death overs la enna plan?", "Overseas slot rendu iruku, replacement illa"], "Tamil": ["கடைசி ஓவர் யார் போடுவாங்க? வெளிநாட்டு வீரர் இடம் காலியா இருக்கு", "லிவிங்ஸ்டன் இடத்துல யாரு? பினிஷர் வேணும்"]},
    "purse": {"English": ["Why keep 19.35 in the purse?", "So much purse money left unspent"], "Tanglish": ["Purse la ivlo money left, enna plan machi?"], "Tamil": ["19.35 கோடி பர்ஸ் ஏன் மிச்சம்?"]},
    "jakhar": {"English": ["Samant Jakhar hitting straight looks good", "Jakhar innings was clean hitting"], "Tanglish": ["Jakhar hitting semma, straight ah adikuraan"], "Tamil": ["ஜாகர் hitting நல்லா இருக்கு"]},
    "jakhar_price": {"English": ["Jakhar for 5.2 crore, let us see"], "Tanglish": ["Jakhar ku 5.2 crore, enna solreenga?"], "Tamil": ["ஜாகர் 5.2 crore சரியா?"]},
    "veer": {"English": ["Good fifty from Prashant Veer"], "Tanglish": ["Veer batting semma today"], "Tamil": ["பிரசாந்த் வீர் batting அருமை"]},
    "veer_price": {"English": ["Prashant Veer back at a lower price"], "Tanglish": ["Veer price drop, enna machi"], "Tamil": ["பிரசாந்த் வீர் price குறைஞ்சிடுச்சு"]},
    "deshpande": {"English": ["Welcome back Tushar Deshpande", "Deshpande is back home"], "Tanglish": ["Tushar Deshpande welcome back machi"], "Tamil": ["தேஷ்பாண்டே welcome back"]},
    "kamboj": {"English": ["Kamboj took wickets again and nobody noticed"], "Tanglish": ["Kamboj bowling vera level"], "Tamil": ["கம்போஜ் bowling அருமை"]},
    "pathirana": {"English": ["Will miss Pathirana"], "Tanglish": ["Pathirana illa, feel aagudhu machi"], "Tamil": ["பத்திரனா இல்லாம கஷ்டம்"]},
    "avesh": {"English": ["Avesh bowling in the powerplay could work"], "Tanglish": ["Avesh bowling semma"], "Tamil": ["Avesh bowling நல்லா இருக்கும்"]}, "avesh_price": {"English": ["Avesh at that price is fair"]},
    "smith": {"English": ["What role does Nathan Smith have?"]}, "rana": {"English": ["Nitish Rana as a left-hand bat makes sense"], "Tanglish": ["Nitish Rana batting namma ku ok"]}, "kamra": {"English": ["Tell us more about Daksh Kamra"]},
    "sarfaraz": {"English": ["Sarfaraz batting in the middle order please"], "Tanglish": ["Sarfaraz batting vera level"]}, "ruturaj": {"English": ["Ruturaj will be fine, one innings only"], "Tanglish": ["Ruturaj batting pathi kavala illa"]},
}
OTHER = {  # other teams' own communities, posts a day from 16 Dec
    "rr": {"Who bowls the death overs for us now?": 13, "Nahid Rana in the powerplay please": 9, "Our purse is nearly gone": 7, "Middle overs need a plan": 4, "Good luck to Deshpande at CSK": 4, "Happy to see Samson settle at CSK": 5},
    "lsg": {"Who replaces Marsh as finisher?": 12, "Why is there purse money left?": 9, "We need a replacement for the top order": 6},
}
# (signal, side, language, platform, day, text, English meaning)
QUOTES = [
    ("missing-role", "asks", "youtube", 21, "லிவிங்ஸ்டன் இடத்துல யாரு? பினிஷர் வேணும்", "Who takes Livingstone's place? We need a finisher"),
    ("missing-role", "asks", "instagram", 19, "Death overs la enna plan? Overseas slot rendu iruku", "What is the plan for the last overs? There are two overseas places"),
    ("missing-role", "asks", "reddit", 18, "Fine with the buys. I just want to know who finishes now", None),
    ("missing-role", "opposite", "reddit", 20, "We have enough all-rounder options. A replacement is not needed", None),
    ("missing-role", "opposite", "youtube", 21, "Finisher nalla irukanga, wait pannunga machi", "We have good finishers, just wait"),
    ("missing-role", "opposite", "instagram", 19, "A finisher can come from the squad we already have", None),
    ("jakhar", "opposite", "youtube", 22, "One innings only. Let Jakhar settle in first", None),
    ("purse-again", "opposite", "reddit", 19, "A full purse is useful later in the season", None),
    ("jakhar", "asks", "youtube", 21, "ஜாகர் எப்படி இவ்ளோ straight-ஆ அடிக்கிறார்?", "How does Jakhar hit so straight?"),
    ("jakhar", "asks", "instagram", 22, "Jakhar net practice video podunga, semma hitting", "Post a net practice video of Jakhar, great hitting"),
    ("jakhar", "opposite", "reddit", 21, "Good hitting from Jakhar, but there was no pressure in that chase", None),
    ("purse-again", "asks", "reddit", 21, "Still do not get why the purse was not used", None),
    ("purse-again", "asks", "youtube", 18, "Purse la ivlo money left, enna reason?", "So much money left in the purse, what is the reason?"),
    ("purse-again", "opposite", "youtube", 18, "The purse question was answered. Let us talk about the squad", None),
    ("veer", "asks", "instagram", 21, "Veer batting semma, adhu pathi pesunga", "Veer batted well, talk about that"), ("veer", "opposite", "reddit", 17, "Let Veer settle in before we talk about him", None),
    ("homecoming", "asks", "instagram", 16, "தேஷ்பாண்டே welcome back", "Welcome back, Deshpande"), ("homecoming", "opposite", "reddit", 17, "Happy for Deshpande, but what is his role this time?", None),
    ("kamboj", "asks", "x", 21, "Kamboj took three again. Show us how", None), ("kamboj", "opposite", "reddit", 21, "Kamboj did well, but CSK has posted about it already", None),
    ("pathirana", "asks", "x", 16, "Will miss Pathirana in yellow", None), ("pathirana", "opposite", "reddit", 17, "Pathirana has moved on and so should we", None),
]


def make(folder: Path) -> dict:
    """Writes the crawl files and returns the matching decisions."""
    rng = random.Random(23)
    rows, last = [], {}

    def add(text, day, channel, team="csk", teams=None, space="team_community", hour=None, **kw):
        at = datetime(2026, 12, day) + timedelta(minutes=(hour * 60 if hour is not None else rng.randrange(0, 720 if day == 22 else 1100)))
        rid = f"s{len(rows)}"
        topic = kw.pop("topic", None)
        parent = ""
        if topic and topic in last and rng.random() < 0.62:
            parent = rng.choice(last[topic][channel]) if last[topic].get(channel) else ""
        if topic and not parent:
            last.setdefault(topic, {}).setdefault(channel, []).append(rid)
        rows.append({"channel": channel, "id": rid, "created_at": at.isoformat() + "Z", "title": "", "text": text, "author": f"made-up-{rng.randrange(900)}", "parent_id": parent, "url": "", "teams": json.dumps(teams or [team]),
                     "team_primary": team, "audience": space, "language": "", "is_official": "", "toxicity_flag": "", "likes": 0, "account_group": "", **kw})
        return rid

    def platform():
        return rng.choices(["youtube", "instagram", "reddit", "x"], [34, 28, 22, 16])[0]

    for topic, (before, after) in SHAPE.items():
        plan = [(d, before) for d in range(1, 16)] + [(16 + i, n) for i, n in enumerate(after)]
        for day, n in plan:
            for _ in range(n):
                langs = TEXT[topic]
                lang = rng.choices(list(langs), [{"English": 50, "Tanglish": 27, "Tamil": 23}[k] for k in langs])[0]
                add(rng.choice(langs[lang]), day, platform(), topic=topic)
    for text, n in (("CSK purse is the talk of the auction", 9), ("Livingstone leaving hurts CSK, no replacement", 6), ("Jakhar is a big hitter, CSK did well", 4)):
        for day in range(16, 23):
            for _ in range(n):
                add(text, day, rng.choice(["reddit", "x"]), "", ["csk"], "neutral")
    for team, lines in OTHER.items():
        for text, n in lines.items():
            for day in range(16, 23):
                for _ in range(n):
                    add(text, day, platform(), team, [team, "csk"] if "Deshpande" in text or "Samson" in text else [team])
    for day in range(16, 23):
        for _ in range(6):
            add("left out", day, "x", toxicity_flag="true")
    quotes = []
    for signal, side, channel, day, text, gloss in QUOTES:
        rid = add(text, day, channel, hour=6)
        quotes.append({"channel": channel, "id": rid, "signal": signal, "side": side, "gloss": gloss, "checkedBy": "sample"})
    with open(folder / "sample.csv", "w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, rows[0])
        w.writeheader()
        w.writerows(rows)
    return {"confirmed": {"missing-role": True, "jakhar": True, "purse-again": False}, "quotes": quotes}
