"""IND-B8 step 1 · Hand-check samples (B8 §2 rule 1).

Eleven samples of 50 random items each, fixed seed: F1–F8 (drawn from items tagged with that finding), plus business,
journey step and direction (drawn from all items used for findings). A tag with fewer than 50 items is sampled in full.

Writes qa/samples/<tag>.md (local only: qa/samples/ is in .git/info/exclude while the repo is public). Each row: id,
redacted text, English gloss where the text is not English, source and date, the tag and its fields, a column for an
independent pre-score, "correct (Y/N)" and "note" for the hand-check.
"""

from __future__ import annotations

import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from b8_ingest import detect_language  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
TAGGED = ROOT / "data" / "raw" / "indusind" / "public_tagged.jsonl"
GLOSS = ROOT / "data" / "raw" / "indusind" / "b8_gloss.json"  # id → English gloss (written for non-English rows)
OUT = ROOT / "qa" / "samples"
SEED = 20261211  # fifth draw, direction only after the direction fix (earlier: 20261207-20261210)
FULL = {"F4"}  # checked in full (close to the minimum)
N = 50

SOURCE = {"play": "Play Store", "appstore": "App Store", "x": "X", "youtube": "YouTube", "reddit": "Reddit", "gmaps": "Google Maps"}
FINDINGS = {
    "F1": "Passed between businesses, or having to repeat themselves",
    "F2": "One standard or not: promised timeline against what happened; person against bot; reply or no reply",
    "F3": "Leaving or staying: closure intent, switching, or adding a product",
    "F4": "What is missing: a product, feature or service asked for and not found",
    "F5": "New customers: applying, verification, delivery, activation, first login or funding, and where they stall",
    "F6": "Where it holds: the customer describes the bank working well",
    "F7": "Escalation: names the RBI, the Ombudsman or a court",
    "F8": "Opportunity signal: a need, plan or interest the bank could serve",
}
TAGS = {
    "business": "Business (one of eight)",
    "journey": "Journey step (Join, Use, Get help, Grow, Leave)",
    "direction": "Direction (holds, breaks, neutral)",
}


def has_hand_marks(path: Path) -> bool:
    """True when any row of an existing sample file has a mark in the "correct (Y/N)" column."""
    if not path.exists():
        return False
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("| ") and line.split("|")[1].strip().isdigit():
            cols = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cols) >= 11 and (cols[8] or cols[9]):  # split marks: tag correct, fields correct
                return True
            if len(cols) == 9 and cols[7]:  # older single-mark files (business, F6, journey)
                return True
    return False


def cell(s) -> str:
    return str(s if s is not None else "—").replace("|", "/").replace("\n", " ").replace("\r", " ").strip() or "—"


def fields(r: dict, tag: str) -> str:
    if tag in FINDINGS:
        return "; ".join(f"{k}: {v}" for k, v in (r[tag] or {}).items() if v not in (None, [], ""))
    if tag == "business":
        return f"business: {r['business']} ({r['business_how']})"
    if tag == "journey":
        return f"journey: {r['journey']} ({r['journey_how']})"
    return f"direction: {r['direction']}"


def main():
    from b8_ingest import assert_clean_scripts

    assert_clean_scripts()
    rows = [json.loads(line) for line in open(TAGGED, encoding="utf-8")]
    use = [r for r in rows if not r["excluded_from_findings"]]
    gloss = json.loads(GLOSS.read_text(encoding="utf-8")) if GLOSS.exists() else {}
    seen_path = ROOT / "data" / "raw" / "indusind" / "b8_tuning_seen.json"
    seen = set(json.loads(seen_path.read_text(encoding="utf-8"))) if seen_path.exists() else set()
    OUT.mkdir(parents=True, exist_ok=True)
    need_gloss = []
    summary = []
    # --only F1,F2,... redraws just those samples (files being hand-checked are left alone)
    only = None
    if "--only" in sys.argv:
        only = set(sys.argv[sys.argv.index("--only") + 1].split(","))
    for tag, desc in {**FINDINGS, **TAGS}.items():
        if only and tag not in only:
            continue
        tagged = [r for r in use if (r[tag] if tag in FINDINGS else r[tag] is not None)]
        # Items read while tuning the rules are left out (tuning leakage); F4 is checked in full on request, marked.
        # A finding under 50 items is checked in full, tuning-read rows included and marked, so every item is counted
        # (a finding stands only with at least 15 correct items and 85% precision).
        full = tag in FULL or (tag in FINDINGS and len(tagged) < N)
        pool = tagged if full else [r for r in tagged if r["id"] not in seen]
        left_out = len(tagged) - len(pool)
        rng = random.Random(f"{SEED}:{tag}")
        pick = pool if len(pool) <= N else rng.sample(pool, N)
        pick.sort(key=lambda r: r["id"])
        L = [f"# Hand-check sample: {tag}", "",
             f"**Tag:** {desc}.  ",
             f"**Window:** 1 Nov – 4 Dec 2026 (freeze 4 Dec 2026 23:59:59 IST). **Tagged:** {len(tagged)}. "
             + (f"**Read while tuning:** {sum(1 for r in tagged if r['id'] in seen)} (kept in, marked \"tuning\" in the note column). " if full
                else f"**Left out, read while tuning:** {left_out}. ") + f"**Pool:** {len(pool)}. "
             f"**Sample:** {len(pick)} ({'all of them' if len(pick) == len(pool) else f'random, seed {SEED}'}).", "",
             "Mark two things. **Tag correct (Y/N)**: Y if this item belongs under this tag. **Fields correct (Y/N)**: Y if "
             "every field shown is right (leave blank if the tag is wrong). The finding stands on the tag; a field is shown "
             "only if its own accuracy is 85% or more. **Pre-score** columns are filled by an independent reviewer, not by "
             "the rules' author. Text is redacted; handles and names are replaced.", "",
             "| # | id | text (redacted) | English gloss | source · date | tag and fields | pre-score tag | pre-score fields "
             "| tag correct (Y/N) | fields correct (Y/N) | note |",
             "|--:|---|---|---|---|---|---|---|---|---|---|"]
        for i, r in enumerate(pick, 1):
            text = f"{r.get('title') + ' — ' if r.get('title') else ''}{r['text']}"
            text = text if len(text) <= 600 else text[:600] + "…"
            g = gloss.get(r["id"])
            lang = r["language"] if r["language"] not in ("en", None) else detect_language(text)  # Play marks Hinglish as en
            if lang not in ("en", None) and not g:
                need_gloss.append({"id": r["id"], "language": r["language"], "text": text})
            L.append(f"| {i} | {r['id']} | {cell(text)} | {cell(g) if lang not in ('en', None) else ''} | "
                     f"{SOURCE[r['source']]} · {r['created_at'][:10]} | {cell(fields(r, tag))} |  |  |  |  | {'tuning' if r['id'] in seen else ''} |")
        target = OUT / f"{tag}.md"
        if has_hand_marks(target):
            # the hand-check has started on this file: never overwrite it
            print(f"  {tag}: kept as is (hand marks present)")
            summary.append((tag, len(tagged), left_out, len(pool), -1))
            continue
        target.write_text("\n".join(L) + "\n", encoding="utf-8", newline="\n")
        summary.append((tag, len(tagged), left_out, len(pool), len(pick)))
    # rows still needing an English gloss, for the gloss pass
    (ROOT / "data" / "raw" / "indusind" / "b8_gloss_todo.json").write_text(json.dumps({x["id"]: x for x in need_gloss}, ensure_ascii=False, indent=1), encoding="utf-8")
    for tag, tagged, left, pool, n in summary:
        print(f"  {tag:10} tagged {tagged:5}  left out (tuning) {left:3}  pool {pool:5}  sample {n}")
    print("rows needing a gloss:", len({x['id'] for x in need_gloss}))


if __name__ == "__main__":
    main()
