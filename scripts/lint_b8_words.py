"""IND-B8 word lint: words kept off every screen and out of the findings file (IND-B8 §6, IND-B8a §4–§5).

Usage: python scripts/lint_b8_words.py <file> [<file> ...]   (exit 1 on any hit)

B8 §6 banned on screen: pilot, proof of concept, dashboard, heat map, sentiment score, unified view, 360, real-time,
AI-powered, replace, cross-sell target, push, synthetic, dummy, mock.
B8a adds: sentiment (any use), silos ("separate businesses" instead), and §4: "instead of" / "better than" next to the
bank's own AI or teams ("beside" instead).
B8 §2 rule 4: nothing is called a complaint; a public post is never "a complaint" (a reference to the bank's own
complaint process, e.g. "raised a complaint with the bank", is allowed by the allow-list below).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

RULES = [
    ("pilot", r"\bpilots?\b"),
    ("proof of concept", r"\bproof of concept\b|\bpoc\b"),
    ("dashboard", r"\bdashboards?\b"),
    ("heat map", r"\bheat ?maps?\b"),
    ("sentiment", r"\bsentiment\b"),
    ("unified view", r"\bunified view\b"),
    ("360", r"(?<![\d,.])360(?![\d,.])"),
    ("real-time", r"\breal[- ]?time\b"),
    ("AI-powered", r"\bai[- ]powered\b"),
    ("replace", r"\breplac(e|es|ed|ing)\b"),
    ("cross-sell target", r"\bcross[- ]sell target"),
    ("push", r"\bpush(es|ed|ing)?\b"),
    ("synthetic", r"\bsynthetic\b"),
    ("dummy", r"\bdumm(y|ies)\b"),
    ("mock", r"\bmock(s|ed|ing)?\b"),
    ("silos", r"\bsilos?\b|\bsiloed\b"),
    ("instead of / better than (the bank's AI or teams)", r"\b(instead of|better than)\b.{0,40}\b(ai|team|teams|mis|bi|crm|tagging)\b"),
    ("complaint (a post called a complaint)", r"\bcomplaints?\b"),
]
ALLOW = [
    r"raised (a |the )?complaint (to|with)", r"complaint (to|with) the (bank|rbi)", r"\bcomplaint number\b",
    r"nothing is called a complaint",
]


def lint(path: Path) -> list[str]:
    hits = []
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        clean = line
        for a in ALLOW:
            clean = re.sub(a, " ", clean, flags=re.I)
        for name, rx in RULES:
            for m in re.finditer(rx, clean, re.I):
                hits.append(f"{path}:{n}: '{m.group(0)}' ({name})")
    return hits


def main():
    files = [Path(p) for p in sys.argv[1:]]
    hits = [h for f in files for h in lint(f)]
    for h in hits:
        print(h)
    print(f"lint_b8_words: {len(hits)} hit(s) in {len(files)} file(s)")
    sys.exit(1 if hits else 0)


if __name__ == "__main__":
    main()
