"""Checks for the NatWest Business Banking demo (brief 02 §7), over the bundle, the sources and, if built, the pages.

  python scripts/natwest_bb/check_bb.py            # bundle + sources (+ frontend/.next pages when present)
  python scripts/natwest_bb/check_bb.py --selftest # must-fail fixtures for every rule
"""

from __future__ import annotations

import datetime as dt
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_bb  # noqa: E402

BUNDLE = ROOT / "data" / "out" / "natwest_bb" / "bundle.json"
SOURCES = [
    *sorted((ROOT / "frontend" / "components" / "natwest-bb").glob("*.ts*")),
    *sorted((ROOT / "frontend" / "lib" / "natwest-bb").glob("*.ts")),
    *sorted((ROOT / "frontend" / "app" / "signal-brief-bb").rglob("*.tsx")),
]
PAGES = ROOT / "frontend" / ".next" / "server" / "app" / "signal-brief-bb"

# Brief §3 "remove entirely" and §7: no retail brand, product, list or story; no older-screen terms.
BANNED = [
    (r"\bLisN\b", "spelled LisN (brief §2: LiSN)"),
    (r"Royal Bank|Ulster Bank|Coutts|Rooster Money", "removed brand"),
    (r"Open Cards|Cards drill", "removed Cards screen"),
    (r"\bPremier\b|support need recorded|multi-product|recent complainants", "removed customer list"),
    (r"older phones|maturity letter|missed card payment|scam warning|switch offer|mortgage", "removed story"),
    (r"risk index|media monitor|hashtag|\bEMI\b|\bHNI\b|KYC API|HELOC", "older-screen term"),
    (r"How satisfied are customers|within usual range panel|Consumer Duty|complaints clock", "removed panel"),
    (r"\(n\s*=", "never (n=...) in labels"),
    (r"Nothing to do", "no panel ends in Nothing to do"),
    (r"highest day in 90 days|the 30% line", "removed rising rule"),
    (r"Financial Ombudsman(?! Service)", "Financial Ombudsman never stands alone"),
    (r"\b286 themes|\b11 patterns", "removed status strip"),
    (r"Needs you", "change list 03: the chip reads Worth a look"),
]

INTERNAL_EXPECTED = {
    "a_contacts": "1.6 times usual",
    "a_switch": "between 1 in 20 and 1 in 10",
    "b_weeks": ["1.1x", "1.3x", "1.9x", "2.4x"],
    "b_share": "about half",
}


def lint_text(name: str, text: str) -> list[str]:
    hits = []
    for pat, why in BANNED:
        for m in re.finditer(pat, text):
            hits.append(f"{name}: {why}: {m.group(0)!r}")
    return hits


def check_bundle(b: dict) -> list[str]:
    errs = []
    start = dt.date.fromisoformat(b["meta"]["windowStart"])
    end = dt.date.fromisoformat(b["meta"]["windowEnd"])
    quotes = [*b["a"]["quotes"], b["b"]["quote"]]
    if b["a"]["positiveQuote"]:
        quotes.append(b["a"]["positiveQuote"])
    if b["d"]["quote"]:
        quotes.append(b["d"]["quote"])
    for q in quotes:
        d = dt.date.fromisoformat(q["date"])
        if not start <= d <= end:
            errs.append(f"quote date out of window: {q['date']}")
        if build_bb.sentences(q["text"]) > 2:
            errs.append(f"quote over two sentences: {q['text'][:60]}")
        if not q.get("source") or not q.get("dateLabel"):
            errs.append("quote without a source or date")
        if q["dateLabel"] != build_bb.dlabel(d):
            errs.append(f"quote date label wrong: {q['dateLabel']}")
    # header weekday matches the date
    wd = end.strftime("%a")
    if not b["meta"]["dateLabel"].startswith(f"{wd} {end.day} "):
        errs.append(f"header weekday does not match {end}: {b['meta']['dateLabel']}")
    ia = b["internal"]
    if ia["a_contacts"]["value"] != INTERNAL_EXPECTED["a_contacts"]:
        errs.append("internal 2.6 contacts value differs from brief §6")
    if ia["a_switch"]["value"] != INTERNAL_EXPECTED["a_switch"]:
        errs.append("internal 2.6 switch value differs from brief §6")
    if [w["value"] for w in ia["b_weeks"]] != INTERNAL_EXPECTED["b_weeks"]:
        errs.append("internal 3.5 week values differ from brief §6")
    if ia["b_share"] != INTERNAL_EXPECTED["b_share"]:
        errs.append("internal 3.5 share differs from brief §6")
    # every figure on screen equals a fresh computation from the crawl
    fresh = build_bb.build()
    if json.dumps(fresh, sort_keys=True) != json.dumps(b, sort_keys=True):
        errs.append("bundle is stale: rerun scripts/natwest_bb/build_bb.py")
    # brief decision rules
    # C is out of the run below ten real items (brief decision rule, NW-D132)
    if b["c"]["items"] >= 10:
        errs.append("C tally reached 10: revisit the Screen 4 decision rule")
    if b["c"]["shown"] or any(r["id"] == "c" for r in b["register"]):
        errs.append("C is on screen with fewer than ten real items")
    # change list 03 (14 Dec 2026), section 4 checklist
    if any(r["layer"] not in ("public", "internal", "both", "public+synthetic") for r in b["register"]):
        errs.append("register row with a layer other than public, internal or both")
    if b["featureTop"]["shown"] and b["featureTop"]["items"] < 5:
        errs.append("feature row shown with fewer than five items (brief 5.3)")
    if [r["id"] for r in b["register"]] != ["m", "b", "d", "good"]:
        errs.append(f"register rows changed: {[r['id'] for r in b['register']]}")
    m = b["m"]
    if not m["limits"] or any(not (t["url"] and t["captured"]) for t in m["limits"]):
        errs.append("M2 tile without a source page or capture date")
    allowed = {"about 1 in 20", "about 1 in 25", "about 1 in 30", "about 1 in 40", "about 1 in 100",
               "about 1 in 10", "about 4 in 10", "about 5 in 10"}
    if {r["value"] for r in m["signs"] + m["next90"]} != allowed:
        errs.append("Pattern M synthetic values differ from doc 04 section 6")
    if m["items"] and not m["quotes"]:
        errs.append("M3: items but no quote")
    if [r["layer"] for r in b["register"] if "synthetic" in r["layer"]] != ["public+synthetic"] or b["register"][0]["id"] != "m":
        errs.append("synthetic layer outside the Pattern M register row")
    if "synthetic" in b["d"]:
        errs.append("Card D still carries a synthetic example")
    for pid, per in b["periods"].items():
        for row in per["grid"]:
            for c in row["cells"]:
                if c["pattern"] in ("m", "b") and c["state"] != "pattern":
                    errs.append(f"{pid}: a lead pattern sits in a {c['state']} cell ({row['job']} x {c['door']})")
                if c["state"] == "building" and not c["pattern"] and not c["quotes"]:
                    errs.append(f"{pid}: Building cell with nothing to open ({row['job']} x {c['door']})")
                for q in c["quotes"]:
                    if not start <= dt.date.fromisoformat(q["date"]) <= end or build_bb.sentences(q["text"]) > 2:
                        errs.append(f"cell quote out of window or over two sentences: {q['text'][:50]}")
    if b["ask"]["shown"] and not any(re.search(r"tax digital", i["question"], re.I) for i in b["ask"]["intents"]):
        errs.append("Ask bar shown but cannot answer brief 02's pre-loaded question (change 10)")
    for i in b["ask"]["intents"]:
        if i["layer"] not in ("public", "internal"):
            errs.append(f"Ask answer with a layer other than public or internal: {i['id']}")
        for q in i["quotes"]:
            if not start <= dt.date.fromisoformat(q["date"]) <= end or build_bb.sentences(q["text"]) > 2:
                errs.append(f"Ask quote out of window or over two sentences: {q['text'][:50]}")
    for st in b["b"]["journey"]:
        if st["layer"] not in ("public", "internal"):
            errs.append(f"journey step without a public or internal layer: {st['step']}")
    more = json.dumps(b["more"], ensure_ascii=False)
    if re.search(r"£|\b(DRN|case|ref)[- ]?\d", more, re.I):
        errs.append("More views carries pounds or a case reference")
    errs += lint_text("bundle", json.dumps(b, ensure_ascii=False))
    return errs


def selftest() -> int:
    must_fail = [
        "LisN brief",
        "Ulster Bank contact",
        "from 12 items (n=12)",
        "Nothing to do",
        "referred to the Financial Ombudsman.",
        "286 themes",
        "Premier customers",
        "Ask LisN",
        "Needs you",
    ]
    bad = [t for t in must_fail if not lint_text("fixture", t)]
    clean = lint_text("fixture", "LiSN: Customer Signal Brief. Financial Ombudsman Service decision.")
    b = json.loads(BUNDLE.read_text(encoding="utf-8"))
    b2 = json.loads(json.dumps(b))
    b2["internal"]["b_weeks"][0]["value"] = "1.2x"
    b3 = json.loads(json.dumps(b))
    b3["b"]["quote"]["date"] = "2026-10-01"
    b4 = json.loads(json.dumps(b))
    b4["periods"]["full"]["cards"]["a"] = 9
    b5 = json.loads(json.dumps(b))
    b5["ask"]["shown"] = True
    b6 = json.loads(json.dumps(b))
    b6["periods"]["full"]["grid"][1]["cells"][1]["state"] = "quiet"
    for name, x in (("internal changed", b2), ("date outside window", b3), ("figure typed", b4), ("ask shown", b5),
                    ("lead pattern in a quiet cell", b6)):
        if not check_bundle(x):
            bad.append(name)
    if bad or clean:
        print("SELFTEST FAIL:", bad, clean)
        return 1
    print(f"selftest ok: {len(must_fail)} text fixtures and 5 bundle fixtures fail as they should; clean text passes")
    return 0


def main() -> int:
    if "--selftest" in sys.argv:
        return selftest()
    b = json.loads(BUNDLE.read_text(encoding="utf-8"))
    errs = check_bundle(b)
    for f in SOURCES:
        errs += lint_text(str(f.relative_to(ROOT)), f.read_text(encoding="utf-8"))
    pages = (sorted(PAGES.rglob("*.html")) if PAGES.exists() else []) + [p for p in [PAGES.parent / "signal-brief-bb.html"] if p.exists()]
    for f in pages:
        text = re.sub(r"<script.*?</script>", "", f.read_text(encoding="utf-8"), flags=re.S)
        errs += lint_text(str(f.relative_to(ROOT)), text)
        # doc 04: SYNTHETIC EXAMPLE only on Pattern M, its brief card and its register row
        if f.stem in ("b", "more") and re.search(r"Synthetic example|SYNTHETIC EXAMPLE", text.replace("Panels marked SYNTHETIC EXAMPLE", ""), re.I):
            errs.append(f"{f.relative_to(ROOT)}: synthetic tag outside Pattern M")
    if any(p.stem == "a" and p.parent.name == "pattern" for p in pages):
        errs.append("old Pattern A page is still built (doc 04: not reachable)")
    for e in errs:
        print("FAIL", e)
    print(f"check_bb: {len(SOURCES)} sources, {len(pages)} built pages, {len(errs)} problems")
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
