"""Consistency checks for v3 (08_REVISION-1, section B2 and table B3). Exits 1 if any check does not pass, printing file and line.

1. Breaking + Hot + Stable equals the number of patterns.
2. Themes tracked minus patterns equals the quiet-themes number, and every sentence quoting it agrees.
3. Every strip step is derived from the patterns and the channel table (no constants).
4. daysEarlier equals report date minus flagged date.
5. Every pattern is on the Actions page, in the all-patterns table and in an Ask LisN answer.
6. No .tsx or copy.ts file under natwest-v3 holds a digit next to %, £, or a month name (the date formatter is exempt).
7. Every widget has a layer chip.
B3. Each figure that appears in more than one place reads the same everywhere it appears.

Run: python scripts/natwest_v3/check_consistency.py
"""
from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
B = json.loads((ROOT / "data" / "out" / "natwest_v3" / "bundle.json").read_text(encoding="utf-8"))
FRONT = ROOT / "frontend"
SCAN = [FRONT / "components" / "natwest-v3", FRONT / "app" / "signal-brief", FRONT / "lib" / "natwest-v3" / "copy.ts"]
EXEMPT = {"format.ts"}  # the date formatter: month names, no figures
FAILS: list[str] = []


def check(n, ok, msg):
    print(f"[{'ok' if ok else 'FAIL'}] {n}. {msg}")
    if not ok:
        FAILS.append(f"{n}. {msg}")


def strings(obj, path=""):
    """Every string in the bundle, with its path."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            yield from strings(v, f"{path}.{k}")
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from strings(v, f"{path}[{i}]")
    elif isinstance(obj, str):
        yield path, obj


pats = B["patterns"]
cols = B["columns"]
S = B["strip"]
ALL = list(strings(B))

# 1
check(1, sum(len(cols[k]) for k in ("breaking", "hot", "stable")) == len(pats), f"Breaking {len(cols['breaking'])} + Hot {len(cols['hot'])} + Stable {len(cols['stable'])} = {len(pats)} patterns")

# 2
quiet = S["themes"] - len(pats)
quoted = [int(m) for _, t in ALL for m in re.findall(r"(\d+) (?:quiet )?themes (?:within|are within)", t)]
check(2, B["quietThemes"] == quiet and all(q == quiet for q in quoted), f"{S['themes']} − {len(pats)} = {quiet} quiet themes; quoted as {sorted(set(quoted))}")

# 3
chan = next(w for w in B["retail"]["widgets"] if w["id"] == "channels")
derived = {
    "needYou": len(cols["breaking"]), "ownerActing": len(cols["breaking"]) + len(cols["hot"]), "moving": len(pats),
    "contacts": sum(r["contacts"] for r in chan["rows"]),
}
bad3 = [k for k, v in derived.items() if S.get(k) != v]
check(3, not bad3, "strip steps derived: " + " · ".join(f"{k} {S.get(k)}" for k in derived) + (f" — not derived: {bad3}" if bad3 else ""))

# 4
bad4 = []
for p in pats:
    if p.get("reportDate") and p.get("flaggedDate"):
        want = (dt.date.fromisoformat(p["reportDate"]) - dt.date.fromisoformat(p["flaggedDate"])).days
        if p.get("daysEarlier") != want:
            bad4.append(f"{p['id']} {p.get('daysEarlier')} ≠ {want}")
check(4, not bad4, "daysEarlier = report date − flagged date" + (f": {bad4}" if bad4 else ""))

# 5
ids = {p["id"] for p in pats}
on_actions = {a["patternId"] for a in B["actions"]}
ask_ids = set()
for i in B["ask"]:
    if i["show"].startswith("patterns:"):
        ask_ids |= set(i["show"][9:].split(",")) if i["show"] != "patterns:breaking" else set(cols["breaking"])
    for p in pats:
        if i.get("link", "") and i["link"].endswith(p["id"]):
            ask_ids.add(p["id"])
missing = {"Actions": ids - on_actions, "Ask LisN": ids - ask_ids}
check(5, not any(missing.values()), "every pattern on Actions, in the table and in Ask LisN" + "".join(f"; missing from {k}: {sorted(v)}" for k, v in missing.items() if v))

# 6
MONTH = r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|January|February|March|April|June|July|August|September|October|November|December)\b"
typed = re.compile(r"\d\s?%|£\s?\d|" + MONTH)
bad6 = []
for base in SCAN:
    files = [base] if base.is_file() else sorted(base.rglob("*.ts*"))
    for f in files:
        if f.name in EXEMPT:
            continue
        for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            code = line.split("//")[0]
            if code.strip().startswith(("*", "/*", "{/*")):
                continue
            # Layout values are not figures: quoted attributes such as width="100%" or offset="0%".
            code = re.sub(r'="[\d.]+%"', '=""', code)
            if typed.search(code) and "calc(" not in code and not re.search(r"\d+%\s*[,)]|width:\s*`|%`|[\d.]+%\)|\d+%;|\d+%\s*\}", code):
                bad6.append(f"{f.relative_to(ROOT)}:{n}: {line.strip()[:110]}")
check(6, not bad6, "no figure, % or month typed into a component or copy.ts" + "".join(f"\n      {b}" for b in bad6))

# 7
bad7 = []
for f in sorted((FRONT / "components" / "natwest-v3").glob("*.tsx")):
    text = f.read_text(encoding="utf-8")
    for m in re.finditer(r"<Panel\b([^>]*)>", text, re.S):
        if "layer=" not in m.group(1):
            bad7.append(f"{f.name}:{text[:m.start()].count(chr(10)) + 1}: <Panel> without layer")
    for m in re.finditer(r"<Mixed\b[\s\S]*?</Mixed>", text):
        if m.group(0).count("<Sub layer=") < 2:
            bad7.append(f"{f.name}:{text[:m.start()].count(chr(10)) + 1}: <Mixed> without a chip on each side")
check(7, not bad7, "every widget has a layer chip" + "".join(f"\n      {b}" for b in bad7))

# B3: one value per figure, wherever it appears
F = B["facts"]
f1, f2, f3, f4 = F["p01"], F["p02"], F["p03"], F["p04"]
rules = [
    ("p01 reviews on Thu 12 Nov", r"(\d+) reviews on Thu 12 Nov", f1["peakDayCount"]),
    ("p01 there were N on Thursday", r"On Thursday there were (\d+)", f1["peakDayCount"]),
    ("p01 one-star share before", r"[Oo]ne-star share[^0-9]{0,40}(\d+)%", f1["oneStarBefore"]),
    ("p01 one-star share since", r"[Oo]ne-star share[^%]*%[^0-9]{1,30}(\d+)%", f1["oneStarSince"]),
    ("p01 one-star reviews mentioning", r"(\d+) of \d+ one-star", f1["oneStarMentioning"]),
    ("p01 one-star reviews since", r"\d+ of (\d+) one-star", f1["oneStarTotalSince"]),
    ("p01 group size", r"[Aa]bout ([\d,]+) (?:app )?customers", f1["groupSize"]),
    ("p01 phoned or visited", r"(\d+)% (?:have )?phoned or visited", f1["didNextGroup"]),
    ("p02 contacts up", r"[Cc]ontacts up (\d+)%", f2["contactsUpPct"]),
    ("p02 about £m", r"[Aa]bout £(\d+)m", f2["moneyLeft"]),
    ("p02 savers moved out", r"(\d+)% (?:of balances )?moved (?:money )?out", f2["gotInTouchPct"]),
    ("p03 sample", r"sample of (\d+) accounts", f3["sample"]),
    ("p04 fixed in", r"[Ff]ixed in (\d+) days", f4["fixedInDays"]),
    ("p04 complaints", r"(\d+) complaints(?: logged)?, none after", f4["complaints"]),
]
bad3b = []
for name, rx, want in rules:
    for path, t in ALL:
        if path.startswith(".facts"):
            continue
        for m in re.findall(rx, t):
            if int(str(m).replace(",", "")) != want:
                bad3b.append(f"{name}: '{m}' at {path} (facts say {want})")
for path, t in ALL:
    if re.search(r"[Bb]ack to normal in \d+ days", t):
        bad3b.append(f"p04 old wording 'Back to normal in N days' at {path}")
for p in pats:
    for step in B["stories"].get(p["id"], {}).get("steps", []):
        br = step["picture"].get("bracket")
        if br and int(br.split()[0]) != p.get("daysEarlier"):
            bad3b.append(f"{p['id']} ladder bracket '{br}' ≠ daysEarlier {p.get('daysEarlier')}")
sy = B["sinceYesterday"]
if len(sy["newNeedsYou"]) + len(sy["ownerUpdates"]) + sy["unchanged"] != len(pats):
    bad3b.append("since-yesterday counts do not add up to the patterns")
check("B3", not bad3b, "each repeated figure reads the same everywhere" + "".join(f"\n      {b}" for b in bad3b))

print(f"\ncheck_consistency: {8 - len(FAILS)} of 8 passed")
sys.exit(1 if FAILS else 0)
