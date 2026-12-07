"""IND-B8 step 1 · Items read while tuning the rules (tuning leakage).

While writing and fixing the rules, spot-checks printed some items to the screen. Those items must not be in the
hand-check samples. This script matches the fragments that were read (kept locally, never committed:
data/raw/indusind/b8_tuning_fragments.json, {"round": [fragment, ...]}) back to item ids, and writes
data/raw/indusind/b8_tuning_seen.json ({id: [rounds]}), which b8_samples.py leaves out.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "indusind"


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", s or "").strip().lower()


def main():
    frags = json.loads((RAW / "b8_tuning_fragments.json").read_text(encoding="utf-8"))
    rows = [json.loads(line) for line in open(RAW / "public_ingested.jsonl", encoding="utf-8")]
    texts = [(r["id"], norm(f"{r.get('title') or ''} {r.get('text') or ''}")) for r in rows]
    seen: dict[str, list[str]] = {}
    missing = []
    for rnd, items in frags.items():
        for f in items:
            nf = norm(f)
            hits = [i for i, t in texts if nf in t]
            if not hits:
                missing.append((rnd, f))
            for i in hits:
                seen.setdefault(i, []).append(rnd)
    # Rows whose text was read for another reason also count as read: rows glossed by hand, rows used as examples.
    for name, rnd in (("b8_gloss.json", "glossed"), ("b8_examples.json", "examples")):
        p = RAW / name
        if p.exists():
            d = json.loads(p.read_text(encoding="utf-8"))
            ids = d.keys() if name == "b8_gloss.json" else d.get("_text", {}).keys()
            for i in ids:
                seen.setdefault(i, []).append(rnd)
    # Sample rows whose marks (hand or pre-score) drove a later rule fix ({"round": [id, ...]}).
    p = RAW / "b8_marked_ids.json"
    if p.exists():
        for rnd, ids in json.loads(p.read_text(encoding="utf-8")).items():
            for i in ids:
                seen.setdefault(i, []).append(rnd)
    (RAW / "b8_tuning_seen.json").write_text(json.dumps(seen, indent=1), encoding="utf-8")
    print(f"items read while tuning: {len(seen)}; fragments with no match: {len(missing)}")
    for rnd, f in missing:
        print("  no match:", rnd, f[:60])


if __name__ == "__main__":
    main()
