"""UK-only lint for v3 (README "UK-only rule"; vocabulary §8; Cursor rules 6 and 9).

Scans every v3 file (source, comments, file names, seed, bundle) and, when a build exists, the built /signal-brief pages.
Exit code 1 on any hit. Public quotes in the bundle are the customers' own words: they are checked against the other-bank
list only (a quote naming another bank must never reach the screen) and skip the label rules.

Three files may name what they remove or guard against: this lint, the quote filter in common.py and check_v3.py.

Run: python scripts/natwest_v3/lint_v3.py            (or with --self-test to prove a planted "UPI" fails)
"""
from __future__ import annotations

import json
import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCAN = [
    ROOT / "frontend" / "components" / "natwest-v3",
    ROOT / "frontend" / "lib" / "natwest-v3",
    ROOT / "frontend" / "app" / "signal-brief",
    ROOT / "scripts" / "natwest_v3",
    ROOT / "data" / "seed" / "natwest_v3",
]
BUNDLE = ROOT / "data" / "out" / "natwest_v3" / "bundle.json"
BUILT = ROOT / "frontend" / ".next" / "server" / "app" / "signal-brief"
ALLOWED_FILES = {"lint_v3.py", "common.py", "check_v3.py"}

# Case-sensitive acronyms and symbols (word-bounded).
EXACT = ["EMI", "HNI", "UPI", "NEFT", "IMPS", "IFSC", "RBI", "IST", "ACH", "HELOC", "TAT", "KYC API", "Rs", "₹", "CRITICAL", "HIGH IMPACT", "FOS"]
# Case-insensitive words and phrases.
WORDS = [
    # India and earlier demos
    "Reserve Bank of India", "Internal Ombudsman", "PayZapp", "INDIE", "lakh", "crore", "rupee", "kindly revert",
    "relationship manager", "relationship-manager", "grievance", "nodal officer", "Technofino", "HDFC", "IndusInd",
    # US terms
    "checking account", "routing number", "zip code",
    # LisN labels never used
    "alert", "alerts", "risk score", "churn probability", "real-time", "live detection", "root cause found", "AI-powered",
    "influencer", "hashtag", "Public live", "outage", "failure", "locked out by the bank", "net sentiment",
    # Other banks and brands
    "MBNA", "Sterling", "Lloyds", "Barclays", "HSBC", "Santander", "Monzo", "Starling", "Nationwide", "Halifax", "Revolut",
    # Real things that must not appear
    "Sainsbury", "Nectar", "Evelyn", "Bestinvest", "Cushon", "Savings Pots", "Let's Do This", "12th of 17", "NPS 25",
]
OTHER_BANKS = ["MBNA", "Sterling", "Lloyds", "Barclays", "HSBC", "Santander", "Monzo", "Starling", "Nationwide", "Halifax", "Revolut"]


def patterns(terms, flags=0):
    return [(t, re.compile(rf"(?<![A-Za-z0-9]){re.escape(t)}(?![A-Za-z0-9])", flags)) for t in terms]


EXACT_RE = patterns(EXACT)
WORDS_RE = patterns(WORDS, re.I)
BANKS_RE = patterns(OTHER_BANKS, re.I)


def hits_in(text: str, rules) -> list[str]:
    return [t for t, rx in rules if rx.search(text)]


def scan_text(label: str, text: str, out: list[str], rules=None):
    for t in hits_in(text, rules or (EXACT_RE + WORDS_RE)):
        out.append(f"{label}: '{t}'")


def strip_quotes(obj):
    """Return (bundle without quote texts, list of quote texts)."""
    quotes = []

    def walk(x, key=None):
        if isinstance(x, dict):
            is_quote = "text" in x and ("channel" in x or "dateLabel" in x)
            out = {}
            for k, v in x.items():
                if is_quote and k == "text":
                    quotes.append(v)
                    continue
                out[k] = walk(v, k)
            return out
        if isinstance(x, list):
            return [walk(v) for v in x]
        return x

    return walk(obj), quotes


def run(scan=SCAN, bundle=BUNDLE, built=BUILT) -> list[str]:
    out: list[str] = []
    for base in scan:
        if not base.exists():
            continue
        for f in base.rglob("*"):
            if not f.is_file() or f.name in ALLOWED_FILES or "__pycache__" in f.parts:
                continue
            scan_text(f"file name {f.relative_to(ROOT) if f.is_relative_to(ROOT) else f}", f.name, out)
            if f.suffix in {".ts", ".tsx", ".py", ".json", ".md", ".css", ".sh"}:
                scan_text(str(f.relative_to(ROOT) if f.is_relative_to(ROOT) else f), f.read_text(encoding="utf-8"), out)
    if bundle.exists():
        data, quotes = strip_quotes(json.loads(bundle.read_text(encoding="utf-8")))
        scan_text("bundle", json.dumps(data, ensure_ascii=False), out)
        for q in quotes:
            scan_text(f"bundle quote '{q[:40]}…'", q, out, BANKS_RE)
    if built.exists():
        for f in built.rglob("*.html"):
            text = re.sub(r"<script[\s\S]*?</script>", " ", f.read_text(encoding="utf-8", errors="ignore"))
            text = re.sub(r"<[^>]+>", " ", text)
            scan_text(f"built {f.name}", text, out)
    return out


def self_test() -> int:
    with tempfile.TemporaryDirectory() as d:
        p = Path(d) / "planted.ts"
        p.write_text('export const x = "Pay by UPI";\n', encoding="utf-8")
        planted = run([Path(d)], Path(d) / "none.json", Path(d) / "none")
        p.write_text('export const x = "Pay by Faster Payments";\n', encoding="utf-8")
        clean = run([Path(d)], Path(d) / "none.json", Path(d) / "none")
    ok = bool(planted) and not clean
    print(f"self-test: planted 'UPI' -> {len(planted)} hit(s); clean -> {len(clean)} hit(s): {'PASS' if ok else 'FAIL'}")
    return 0 if ok else 1


def main() -> int:
    if "--self-test" in sys.argv:
        return self_test()
    hits = run()
    for h in hits:
        print(h)
    print(f"lint_v3: {len(hits)} hit(s)")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
