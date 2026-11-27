"""Shared paths and helpers for the v3 pipeline (frozen demo, Friday 13 November 2026, 07:45 GMT)."""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CLASSIFIED = ROOT / "data" / "out" / "natwest_pulse" / "work" / "classified.jsonl"
SEED = ROOT / "data" / "seed" / "natwest_v3"
OUT = ROOT / "data" / "out" / "natwest_v3"
REPORT = ROOT / "docs" / "public-layer-report.md"

TODAY = dt.datetime(2026, 11, 13, 7, 45, tzinfo=dt.timezone.utc)
WINDOW_START = dt.date(2026, 8, 1)
WINDOW_END = dt.date(2026, 11, 12)
LAST14_START = dt.date(2026, 10, 30)
PREV14_START = dt.date(2026, 10, 16)

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def d(s: str) -> dt.date:
    return dt.date.fromisoformat(s[:10])


def short(day: dt.date) -> str:
    """'12 Nov'."""
    return f"{day.day} {MONTHS[day.month - 1]}"


def wshort(day: dt.date) -> str:
    """'Thu 12 Nov'."""
    return f"{DAYS[day.weekday()]} {day.day} {MONTHS[day.month - 1]}"


def days(start: dt.date, end: dt.date):
    cur = start
    while cur <= end:
        yield cur
        cur += dt.timedelta(days=1)


def week_start(day: dt.date) -> dt.date:
    return day - dt.timedelta(days=day.weekday())


def read_jsonl(path: Path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                yield json.loads(line)


def write_json(path: Path, obj) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)


def read_json(path: Path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


# Quote rules (vocabulary 4c). A post that names another bank, a person, a link, profanity or an allegation is not shown.
OTHER_BANKS = re.compile(
    r"\b(lloyds?|barclays|hsbc|santander|monzo|starling|nationwide|halifax|revolut|first direct|chase|tsb|metro bank|"
    r"co-?op bank|virgin money|mbna|sterling|sainsbury'?s?|kraken|tesco bank|chime|wise|curve)\b",
    re.I,
)
PROFANE = re.compile(r"\b(f+u+c+k\w*|shit\w*|twat\w*|crap|bastard\w*|bloody|arse\w*|piss\w*|butt|idiot\w*|scam\w*)\b", re.I)
NOT_CLEAN = re.compile(r"\[(handle|link)\]|https?://|@\w+|#\w+|\bpaedo|\bfraud\b", re.I)
MAX_WORDS = 20


def words(text: str) -> int:
    return len(text.split())


def trim_quote(text: str) -> tuple[str, bool] | None:
    """Return (quote, trimmed) at 20 words or fewer, cut only at a sentence end. None if it cannot be cut cleanly."""
    clean = " ".join(text.replace("�", "'").split())
    if words(clean) <= MAX_WORDS:
        return clean, False
    out = ""
    for sentence in re.split(r"(?<=[.!?])\s+", clean):
        candidate = (out + " " + sentence).strip()
        if words(candidate) > MAX_WORDS:
            break
        out = candidate
    if not out or words(out) < 6:
        return None
    return out.rstrip(".!?… ") + "…", True


def quotable(r: dict) -> bool:
    text = (r.get("text") or "")
    return (
        r.get("relevant") == "on_topic"
        and not r.get("names_person")
        and not r.get("alleges_named")
        and not OTHER_BANKS.search(text)
        and not PROFANE.search(text)
        and not NOT_CLEAN.search(text)
        and trim_quote(text) is not None
    )


CHANNEL = {"appstore": "App Store", "playstore": "Google Play", "trustpilot": "Trustpilot", "reddit": "Reddit", "x": "X"}
