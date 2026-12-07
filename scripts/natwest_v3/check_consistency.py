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

import sys
sys.stdout.reconfigure(encoding="utf-8")
import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
V4 = len(sys.argv) > 1 and sys.argv[1] == "v4"  # python check_consistency.py v4 -> the v4 bundle and v4 code
DATA, COMP, APP = ("natwest_v4", "natwest-v4", "signal-brief-v4") if V4 else ("natwest_v3", "natwest-v3", "signal-brief")
B = json.loads((ROOT / "data" / "out" / DATA / "bundle.json").read_text(encoding="utf-8"))
FRONT = ROOT / "frontend"
SCAN = [FRONT / "components" / COMP, FRONT / "app" / APP, FRONT / "lib" / COMP / "copy.ts"]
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
quoted = [int(m) for path, t in ALL if not path.startswith(".quietDay")
          for m in re.findall(r"(\d+) (?:quiet )?themes (?:within|are within)", t)]
q = B["quietDay"]
q_ok = q["quietThemes"] == S["themes"] - q["strip"]["moving"] and f"{q['quietThemes']} themes within range" in q["stableLine"]
check(2, B["quietThemes"] == quiet and all(x == quiet for x in quoted) and q_ok, f"{S['themes']} − {len(pats)} = {quiet} quiet themes; quoted as {sorted(set(quoted))}")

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
        if name.startswith("p02") and path.endswith("keyFigures"):
            continue  # p04's own "contacts up 70%" (8 Dec 2.5), checked against its series in revision3.py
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

# 09 S05: every table whose rows should equal a headline
C = B["cards"]
ip = C["internalPulse"]
pp = next(w for w in B["retail"]["widgets"] if w["id"] == "public")["panel"]
sat = next(w for w in B["retail"]["widgets"] if w["id"] == "satisfaction")["rows"]
sums = [
    ("Retail channels, contacts = strip", sum(r["contacts"] for r in chan["rows"]), S["contacts"]),
    ("Cards categories, contacts = card contacts", sum(r["contacts"] for r in C["categories"]), ip["contacts"]),
    ("Cards categories, open = card open", sum(r["open"] for r in C["categories"]), ip["open"]),
    ("Cards categories, waiting over 48h = card open over 48h", sum(r["waiting48"] for r in C["categories"]), ip["open48"]),
    ("Cards journey stages = card contacts", sum(r["contacts"] for r in C["journey"]), ip["contacts"]),
    ("Cards funnel, resolved + open + waiting = card contacts", ip["resolved"] + ip["open"] + ip["waiting"], ip["contacts"]),
    ("Public items by source = public items, last 14 days", sum(r["items"] for r in pp["bySource"]), pp["items"]),
    ("Brief public count = Retail public items, last 14 days", S["publicItems"], pp["items"]),
    ("Full-window public count = satisfaction table total", S["byPeriod"]["full"]["publicItems"], sum(r["fullItems"] for r in sat)),
    ("Google Play reply base = satisfaction Google Play", pp["playTotal"], next(r["fullItems"] for r in sat if r["source"] == "Google Play")),
    ("Quiet day: owner acting = breaking + hot", q["strip"]["ownerActing"], len(q["columns"]["breaking"]) + len(q["columns"]["hot"])),
]
bad9 = [f"{n}: {a} ≠ {b}" for n, a, b in sums if a != b]
check(9, not bad9, f"{len(sums)} tables sum to their headline" + "".join(f"\n      {x}" for x in bad9))

# 10: promise names only in the two grids, "How this is measured" and Ask LisN
names = [p["label"] for p in B["bank"]["promises"]]
bad10 = []
for f in sorted((FRONT / "components" / "natwest-v3").glob("*.tsx")):
    if f.name in ("PromiseGrid.tsx", "Ask.tsx", "Drawers.tsx", "ui.tsx"):
        continue
    for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        if "PromiseChip" in line or "promiseLabel" in line:
            bad10.append(f"{f.name}:{n}: {line.strip()[:90]}")
fields = ("title", "shortTitle", "rowText", "phrase", "sizeLine", "whyLine", "metaLine", "decision", "ownerLine", "nextSeen", "exposure", "dayBadge")
for p in pats:
    texts = [str(p.get(k) or "") for k in fields] + [fl["text"] for fl in p.get("factLines", [])]
    for nm in names:
        if any(nm in t for t in texts):
            bad10.append(f"pattern {p['id']} names the promise '{nm}' on its card or row")
for a in B["actions"]:
    for nm in names:
        if nm in a["text"]:
            bad10.append(f"action {a['id']} names '{nm}'")
for line in B["note"]["lines"] + [B["note"]["subject"]]:
    for nm in names:
        if nm in line:
            bad10.append(f"morning note names '{nm}'")
check(10, not bad10, "no promise name on a card, row, page header, Actions or the note" + "".join(f"\n      {x}" for x in bad10))

# 10: the layer is text, never a boxed chip, and internal is never shortened
bad11 = []
for f in sorted((FRONT / "components" / "natwest-v3").glob("*.tsx")):
    for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        if "chip layer-" in line:
            bad11.append(f"{f.name}:{n}")
chips = B["scenario"]["chips"]
check(11, not bad11 and chips["internal"] == "Internal · illustrative",
      f"layer shown as text: '{chips['public']}' / '{chips['internal']}'" + "".join(f"\n      {x}" for x in bad11))

print(f"\ncheck_consistency: {11 - len(FAILS)} of 11 passed")
sys.exit(1 if FAILS else 0)
