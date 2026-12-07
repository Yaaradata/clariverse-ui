"""IND-B8 step 1: write qa/public_findings_precision.md from the human marks in qa/samples/*.md.

Counts only (no post text, no ids). Per sheet: rows marked, tag correct, precision, whether the finding stands
(at least 15 correct and 85% or more), field accuracy and whether the fields are shown (85% or more), and the same
figures without the rows read while tuning.

Run:  python scripts/indusind_v4/b8_precision.py
"""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SAMPLES = ROOT / "qa" / "samples"
OUT = ROOT / "qa" / "public_findings_precision.md"
TAGGED = ROOT / "data" / "raw" / "indusind" / "public_tagged.jsonl"
ORDER = ["F1", "F2", "F3", "F5", "F6", "direction", "business", "journey"]
FINDING = {"F1", "F2", "F3", "F5", "F6"}
MIN_CORRECT, BAR = 15, 85
NAMES = {"F1": "Passed between businesses", "F2": "One standard or not", "F3": "Leaving or staying", "F5": "New customers",
         "F6": "Where it holds", "direction": "Direction (holds, breaks, neutral)", "business": "Business", "journey": "Journey step"}


def pct(a: int, b: int) -> str:
    return f"{round(100 * a / b)}%" if b else "–"


def marks(tag: str) -> list[dict]:
    out = []
    for line in (SAMPLES / f"{tag}.md").read_text(encoding="utf-8").splitlines():
        if re.match(r"^\| \d+ \|", line):
            c = [x.strip() for x in line.strip().strip("|").split("|")]
            if len(c) >= 11:
                out.append({"tag": c[8].upper()[:1], "fields": c[9].upper()[:1] if c[9] not in ("–", "-", "") else "–",
                            "tuning": "tuning" in c[10], "note": bool(c[10].replace("tuning", "").strip("; "))})
    return out


def stats(ms: list[dict]) -> dict:
    y = sum(m["tag"] == "Y" for m in ms)
    n = sum(m["tag"] in ("Y", "N") for m in ms)
    fy = sum(m["tag"] == "Y" and m["fields"] == "Y" for m in ms)
    fn = sum(m["tag"] == "Y" and m["fields"] in ("Y", "N") for m in ms)
    return {"y": y, "n": n, "fy": fy, "fn": fn}


def main():
    tagged = [json.loads(line) for line in open(TAGGED, encoding="utf-8")]
    use = [r for r in tagged if not r["excluded_from_findings"]]
    L = ["# IND-B8 step 1: hand-check precision (public findings)", "",
         "From the human marks in the hand-check workbook, imported into `qa/samples/*.md`. Counts only. Window 1 Nov – 4 Dec 2026, "
         "frozen 4 Dec 2026 23:59:59 IST. Samples were drawn by the B8 scripts; every finding under 50 items was checked in full, and rows "
         "read while the rules were tuned were kept in and marked.", "",
         f"**Rule:** a finding stands only with at least {MIN_CORRECT} items carrying the right tag and tag precision of {BAR}% or more. "
         f"A finding's fields are shown only if their own accuracy is {BAR}% or more; otherwise the findings say \"not reliable from public text\". "
         "Field accuracy counts only rows whose tag is correct and whose fields were marked Y or N.", "",
         "| Sheet | Items tagged | Rows marked | Tag correct | Precision | Stands? | Fields correct | Field accuracy | Fields shown? | Without tuning rows |",
         "|---|--:|--:|--:|--:|---|--:|--:|---|---|"]
    for tag in ORDER:
        ms = marks(tag)
        s, s0 = stats(ms), stats([m for m in ms if not m["tuning"]])
        items = sum(1 for r in use if r[tag]) if tag in FINDING else len(use)
        stands = ("yes" if s["y"] >= MIN_CORRECT and s["n"] and 100 * s["y"] / s["n"] >= BAR else "no") if tag in FINDING else "–"
        shown = ("yes" if s["fn"] and 100 * s["fy"] / s["fn"] >= BAR else "no") if tag in FINDING else "–"
        L.append(f"| {tag} · {NAMES[tag]} | {items:,} | {len(ms)} | {s['y']} of {s['n']} | {pct(s['y'], s['n'])} | {stands} | "
                 + (f"{s['fy']} of {s['fn']} | {pct(s['fy'], s['fn'])} | {shown} |" if tag in FINDING else "– | – | – |")
                 + f" {s0['y']} of {s0['n']} ({pct(s0['y'], s0['n'])}) |")
    L += ["", "Not hand-checked: F4 (11 items), F7 (11) and F8 (14), each below the minimum of 15, so none can be reported as a finding.", "",
          "**Map 1:** a cell is Breaking only from F1, F3 or F7 items, and only for those findings that stand on these marks. F1 stands; "
          "F3 does not; F7 is below the minimum. So Breaking comes from F1 alone (breaking_min_flagged = 1).", "",
          "**Direction, business, journey:** not findings in themselves; they place items on the map. Their precision is shown for reading "
          "the map, with no stand rule."]
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
