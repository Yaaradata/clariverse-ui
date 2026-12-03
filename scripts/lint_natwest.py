"""NatWest lint (docs/natwest/brief.md Step 1.4). Called by scripts/lint_terms.py and by the fixtures in test_checks.py.

Runs on the NatWest UI copy (string literals and JSX text in frontend/{components,lib}/natwest-pulse and
frontend/app/natwest-pulse), the register (data/public/natwest_*.json), the synthetic seed aggregates and the
page payloads including the Ask LisN answer bank (data/out/natwest_pulse/), and, when a build exists, the built NatWest
pages. Every hit starts with its rule id so a fixture can tell which rule fired:

- NW-INDIA  an India register term from the swap table (RBI, Internal Ombudsman, UPI, ₹, crore, TAT, ...).
- NW-HL06   an internal label on screen: version tags, decision, carry-forward, step and screen ids.
- NW-NAME   a person's name (our team, the bank's people named in the docs).
- NW-BANK   another demo bank's name (HDFC, IndusInd, Sterling, Starling, Openbank).
- NW-P3     "NatWest Group" as the subject, or another brand (Royal Bank of Scotland, RBS, Ulster) on screen.
- NW-CCO    on the Chief Customer Officer page (source, cco.json, built page, crawl): an internal label or a
            missing-data phrase (illustrative, synthetic, seed, mock, ..., "no data", "n/a", "0 of 0", "not in this demo";
            brief v2 has no By business section, so the phrase has no exemption) (NW-D115).
- NW-CCO-IMPORT  a CCO source file (CcoView.tsx, cco/*.tsx, the cco route pages) imports a Head of CX card the brief
            v2 bans (gauge ring, cohort card, product card, channel table, at-risk bars, morning-brief list, promise
            matrix, pattern card), or anything from components/natwest-pulse outside the chrome allowlist (NW-D115).
- NW-P2     a word the Pass 2 fit review bans (business head, deliverable, timeline, backend, Private as a tier, bare
            "Cards" as a product name, ...).

Customer quotes (evidence text) are exempt: they are the customer's words. The register's peer list may name Starling
as an upper benchmark (NW-D10); that list, and the brand-lens route that renders it, are the only exemptions.
"""

from __future__ import annotations

import html
import os
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FE = ROOT / "frontend"
UI_DIRS = [FE / "app" / "natwest-pulse", FE / "components" / "natwest-pulse", FE / "lib" / "natwest-pulse"]
PUBLIC = ROOT / "data" / "public"
SEED = ROOT / "data" / "seed" / "natwest_pulse"
OUT = ROOT / "data" / "out" / "natwest_pulse"
BUILD = FE / ".next" / "server" / "app" / "natwest-pulse"

# The swap table (brief Step 4). Each entry: (label, regex). Whole words; "Ombudsman" alone is allowed (the Financial
# Ombudsman Service), only the Indian schemes are banned.
INDIA_TERMS: list[tuple[str, str]] = [
    ("RBI", r"\bRBI\b"),
    ("Banking Ombudsman", r"\bBanking Ombudsman\b"),
    ("Internal Ombudsman", r"\bInternal Ombudsman\b"),
    ("IO", r"\bIO\b"),
    ("RB-IOS", r"\bRB-IOS\b"),
    ("CEPD", r"\bCEPD\b"),
    ("NPCI", r"\bNPCI\b"),
    ("UPI", r"\bUPI\b"),
    ("IMPS", r"\bIMPS\b"),
    ("NEFT", r"\bNEFT\b"),
    ("RTGS", r"\bRTGS\b"),
    ("PayZapp", r"\bPayZapp\b"),
    ("INDIE", r"\bINDIE\b"),
    ("net banking", r"\b[Nn]et ?[Bb]anking\b"),
    ("Play Store leads", r"\bPlay Store leads?\b"),
    ("₹", r"₹"),
    ("crore", r"\bcrores?\b"),
    ("lakh", r"\blakhs?\b"),
    ("TAT", r"\bTATs?\b"),
    ("KYC", r"\bKYC\b"),
    ("PAN", r"\bPAN\b"),
    ("Aadhaar", r"\bAadhaar\b"),
    ("EMI", r"\bEMIs?\b"),
    ("Cards Business Head", r"\bCards Business Head\b"),
    ("RM", r"\bRMs?\b"),
    ("RBI & Government", r"RBI\s*&\s*Government"),
    ("India", r"\bIndia(?:n)?\b"),
]
INDIA_RX = [(t, re.compile(p)) for t, p in INDIA_TERMS]

# Pass 2 fit review, section 15: words that read as HDFC, internal or non-NatWest on a NatWest screen.
P2_TERMS: list[tuple[str, str]] = [
    ("business head", r"\b[Bb]usiness [Hh]eads?\b"),
    ("MD's office", r"\bMD(?:'|&apos;|’)?s office\b"),
    ("relationship tier", r"\b[Rr]elationship tiers?\b"),
    ("deliverable", r"\b[Dd]eliverables?\b"),
    ("timeline", r"\b[Tt]imelines?\b"),
    ("compensation", r"\b[Cc]ompensation\b"),
    ("closure intent", r"\b[Cc]losure intent\b"),
    ("backend", r"\b[Bb]ack-?end\b"),
    ("revert", r"\b[Rr]evert(?:s|ed|ing)?\b"),
    ("listed customer", r"\b[Ll]isted customers?\b"),
    ("data intimacy", r"\b[Dd]ata intimacy\b"),
    ("household", r"\b[Hh]ouseholds?\b"),
    ("Private (tier)", r"\bPrivate\b"),
    ("Cards (bare product name)", r"(?<![Cc]redit )(?<![Dd]ebit )\bCards\b"),
    # Independent review, round 1 (NW-D59): HDFC and India leftovers and slips the first lint missed.
    ("grievance", r"\b[Gg]rievances?\b"),
    ("list A / list B", r"\blists? [AB]\b"),
    ("relationship-manager id", r"\bRELM-\d+"),
    ("escalation id", r"\bL2-\d+"),
    ("spends", r"\bspends\b"),
    ("skip Sundays", r"\bskips? Sundays\b"),
    ("temporary credit", r"\b[Tt]emporary credit\b"),
    ("stage payment", r"\b[Ss]tage (?:payment|release)s?\b"),
    ("title deeds", r"\b[Tt]itle deeds\b"),
    ("visa application", r"\b[Vv]isa application\b"),
    ("car finance dealer", r"\b[Cc]ar finance\b|\bdealer\b"),
    ("card variant", r"\b[Vv]ariants?\b"),
    ("card card", r"\bcredit card card\b"),
    # Independent review, round 3 (fix C): Indian or US English, HDFC collection history, removed stories.
    ("under process", r"\b[Uu]nder process\b"),
    ("attorney (not power of attorney)", r"(?<!power of )\b[Aa]ttorneys?\b"),
    ("collector history", r"\bcollector changed\b|\bcapped (?:late-September )?X run\b|\bcapped collection run\b"),
    ("reply-collection claim", r"Google Play replies are collected|exports carry no reply field|bank replies were not collected|exports hold no history"),
    ("eligibility and upgrades", r"\b[Ee]ligibility and upgrades?\b"),
    ("cards (bare, lower case)", r"(?<![Cc]redit )(?<![Dd]ebit )\bcards (?:items?|team|themes?|view|business)\b"),
]
P2_RX = [(t, re.compile(p)) for t, p in P2_TERMS]
# Screen-only words (NW-D59): checked on rendered pages and crawled text, where ids, routes and code are not visible.
SCREEN_TERMS: list[tuple[str, str]] = [
    ("business (not business days)", r"\b[Bb]usiness\b(?![\s-]+days?\b)"),
    ("MD's", r"\bMD(?:'|&apos;|’)?s\b"),
    ("undefined", r"\bundefined\b"),
    ("raw standard code", r"(?:^|·\s*)(?:fca|psr)\s*$"),
    # Review round 3 (fix C): "Ombudsman" alone is ambiguous in the UK (Pass 2 section 4); say Financial Ombudsman.
    ("Ombudsman (bare)", r"(?i)(?<!financial )\bombudsman\b"),
]
SCREEN_RX = [(t, re.compile(p, re.M)) for t, p in SCREEN_TERMS]


def screen_rules(s: str, where: str) -> list[str]:
    return [f"NW-P2 {where}: banned word on screen '{t}' in: {s.strip()[:90]}" for t, rx in SCREEN_RX if rx.search(s)]

# Pass 3 (NW-D50): NatWest Retail only. The dashboard's subject is "NatWest"; other brands are never on screen, except
# the footer's excluded-brands sentence and the App pulse toggle's excluded-brands line. The register (data/public)
# keeps the legal names and is not checked by this rule.
P3_TERMS: list[tuple[str, str]] = [
    ("NatWest Group", r"\bNatWest Group\b"),
    ("Royal Bank of Scotland", r"\bRoyal Bank of Scotland\b"),
    ("RBS", r"\bRBS\b"),
    ("Ulster", r"\bUlster\b"),
]
P3_RX = [(t, re.compile(p)) for t, p in P3_TERMS]
P3_EXEMPT = [
    "Royal Bank of Scotland, Ulster Bank and group companies are excluded.",
    "Excluded brands, not loaded:",
]
P3_EXEMPT_LIST = re.compile(r"Royal Bank of Scotland\s*·?\s*Ulster Bank\s*·?\s*Coutts\s*·?\s*Mettle")


def p3_rules(s: str, where: str) -> list[str]:
    for e in P3_EXEMPT:
        s = s.replace(e, " ")
    s = P3_EXEMPT_LIST.sub(" ", s)
    return [f"NW-P3 {where}: other brand or group name '{t}' in: {s.strip()[:90]}" for t, rx in P3_RX if rx.search(s)]

# HL-06: internal labels. Version tags, our decision and rule ids, brief steps and screen ids.
INTERNAL_ID = re.compile(
    r"\bV[1-4]\b|\bNW-D\d*|\bHL-\d*|\bIND-[A-Z]\d|\bDEC-\d|\bIV-\d\d|\bFB-\d\d\d|\bD\d\d\b|\bB1[01]\b|"
    r"\bS-(?:HOME|CHANNEL|CORA|FOS|DUTY|BRAND|AGENTS)\b|\bStep [0-5](?:\.\d+)?\b|\bMORNING_DECISIONS\b"
)
# People's names: our team and anyone the internal docs name. Never whitelisted.
PEOPLE = ["Vidya", "Ranjith", "Soumya", "Somya", "Anjani", "Pradeep", "Kartik", "Usha", "Kannan"]
PEOPLE_RX = re.compile(r"(?<![A-Za-z])(?:" + "|".join(PEOPLE) + r")(?![A-Za-z])")
# Other demo banks (brief Step 1.4).
OTHER_BANKS = ["HDFC", "IndusInd", "Sterling", "Starling", "Openbank"]
BANK_RX = re.compile(r"(?<![A-Za-z])(?:" + "|".join(OTHER_BANKS) + r")(?![A-Za-z])", re.I)

# Customer voice is the customer's words; search keywords are never shown; build notes are for the team.
SKIP_KEYS = {"redacted_text", "summary_raw", "text", "keywords", "build_note", "about", "url"}
# NW-D10: the register's peer list (key `peers`) may name the upper benchmarks. Nothing else may.
PEER_KEY = "peers"


def text_rules(s: str, where: str, allow_peer_names: bool = False) -> list[str]:
    hits = []
    for t, rx in INDIA_RX:
        if rx.search(s):
            hits.append(f"NW-INDIA {where}: India term '{t}' in: {s[:90]}")
    for t, rx in P2_RX:
        if rx.search(s):
            hits.append(f"NW-P2 {where}: banned word '{t}' in: {s[:90]}")
    m = INTERNAL_ID.search(s)
    if m:
        hits.append(f"NW-HL06 {where}: internal label '{m.group(0)}' in: {s[:90]}")
    m = PEOPLE_RX.search(s)
    if m:
        hits.append(f"NW-NAME {where}: person's name '{m.group(0)}' in: {s[:90]}")
    m = BANK_RX.search(s)
    if m and not (allow_peer_names and m.group(0).lower() == "starling"):
        hits.append(f"NW-BANK {where}: other demo bank '{m.group(0)}' in: {s[:90]}")
    return hits


STRING = re.compile(r'"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|\'((?:[^\'\\\n]|\\.)*)\'')
JSX_TEXT = re.compile(r">\s*([^<>{}\n;=()][^<>{}=;]*?)\s*<")
# Code, not copy: identifiers, import paths, hrefs, CSS.
IDENTIFIER = re.compile(r"\b\w+_\w+\b|\b[a-z]+[A-Z]\w*\b|\b[A-Z][a-z]+[A-Z]\w*\b|(?<![\w ])/[\w/\[\]-]+|@/[\w/.-]+")


def ui_strings(text: str):
    text = re.sub(r"/\*[\s\S]*?\*/", "", text)
    text = re.sub(r"(?m)^\s*//.*$", "", text)
    text = re.sub(r"(?m)\s//\s.*$", "", text)
    for m in STRING.finditer(text):
        s = next((g for g in m.groups() if g is not None), "")
        if s and re.search(r"[A-Za-z]{2}", s):
            yield s
    for m in JSX_TEXT.finditer(text):
        s = m.group(1)
        if s and re.search(r"[A-Za-z]{2}", s):
            yield s


def _ui_hits(text: str, rel: str, allow_peer_names: bool = False) -> list[str]:
    hits = []
    for s in ui_strings(text):
        if s.startswith(("@/", "./", "../", "/", "http", "node:")):
            continue
        s = re.sub(r"\$\{[^}]*\}", "", s)
        hits += text_rules(IDENTIFIER.sub("", s), rel, allow_peer_names=allow_peer_names)
        hits += p3_rules(s, rel)
    return hits


PUBLIC_SOURCES = {"appstore", "playstore", "x", "reddit", "trustpilot", "forum"}


def walk(o, path: str, out: list[tuple[str, str, bool]], peer: bool = False):
    if isinstance(o, dict):
        # A public item's summary and title are the customer's own words, like its text (NW-D84).
        customer = o.get("source") in PUBLIC_SOURCES or o.get("platform") in {"App Store", "Google Play", "X", "Reddit", "Trustpilot"}
        for k, v in o.items():
            if k in SKIP_KEYS or (customer and k in ("summary", "title")):
                continue
            walk(v, f"{path}.{k}", out, peer or k == PEER_KEY)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            walk(v, f"{path}[{i}]", out, peer)
    elif isinstance(o, str) and re.search(r"[A-Za-z]{2}", o) and not o.startswith(("http", "/")):
        out.append((path, o, peer))


def data_files() -> list[Path]:
    files = sorted(PUBLIC.glob("natwest_*.json"))
    files += [SEED / "aggregates.json"] if (SEED / "aggregates.json").exists() else []
    # evidence.json holds customer quotes and the audit-only URLs; its copy keys are walked like any payload.
    files += sorted(OUT.glob("*.json")) if OUT.exists() else []
    return files


CRAWLED_ROUTES = 0


def customer_quotes() -> list[str]:
    """Customer quotes as the pages show them (evidence summary, title and text). They are the customer's own words and
    exempt from every rule here (NW-D85); the rules apply to what is left of a page once they are taken out."""
    ev = OUT / "evidence.json"
    if not ev.exists():
        return []
    out = set()
    for e in json.loads(ev.read_text(encoding="utf-8")).values():
        for k in ("summary", "title", "redacted_text"):
            v = " ".join((e.get(k) or "").split())  # pages collapse the quote's line breaks
            if len(v) >= 15:
                out.add(v)
                out.add(v[:120])  # pages often show the opening of a long quote
    return sorted(out, key=len, reverse=True)


def without_quotes(text: str, quotes: list[str]) -> str:
    if not quotes or not any(rx.search(text) for _t, rx in INDIA_RX + P2_RX + P3_RX) and not BANK_RX.search(text)             and not any(rx.search(text) for _t, rx in SCREEN_RX):
        return text
    for q in quotes:
        if q in text:
            text = text.replace(q, " ")
    return text


# NW-D115: the Chief Customer Officer page shows no internal label and no missing-data wording (task rule, SW-D17/18).
CCO_TERMS: list[tuple[str, str]] = [
    ("illustrative", r"(?i)\billustrative\b"),
    ("synthetic", r"(?i)\bsynthetic\b"),
    ("seed", r"(?i)\bseed(?:s|ed)?\b"),
    ("mock", r"(?i)\bmock(?:s|ed|-?up)?\b"),
    ("dummy", r"(?i)\bdummy\b"),
    ("sample", r"(?i)\bsamples?\b"),
    ("placeholder", r"(?i)\bplaceholders?\b"),
    ("assumption / assumed", r"(?i)\bassum(?:ption|ptions|ed)\b"),
    ("estimate / estimated", r"(?i)\bestimat(?:e|es|ed)\b"),
    ("TODO", r"\bTODO\b"),
    ("lorem", r"(?i)\blorem\b"),
    ("no earlier period", r"(?i)\bno earlier period\b"),
    ("no reply data", r"(?i)\bno reply data\b"),
    ("no data", r"(?i)\bno data\b"),
    ("not available", r"(?i)\bnot available\b"),
    ("n/a", r"(?i)(?<![\w/])n/a(?![\w/])"),
    ("unavailable", r"(?i)\bunavailable\b"),
    ("not fetched", r"(?i)\bnot fetched\b"),
    ("no replies found", r"(?i)\bno replies found\b"),
    ("0 of 0", r"(?<![\d,.])0 of 0(?![\d,.])"),
    ("not in this demo", r"(?i)\bnot in this demo\b"),
]
CCO_RX = [(t, re.compile(p)) for t, p in CCO_TERMS]
CCO_ROUTE = "/natwest-pulse/v1/cco"
_CCO_APP = FE / "app" / "natwest-pulse" / "v1" / "cco"
CCO_SOURCES = (
    [FE / "components" / "natwest-pulse" / "CcoView.tsx"]
    + sorted((FE / "components" / "natwest-pulse" / "cco").glob("*.tsx"))
    + sorted(_CCO_APP.rglob("*.tsx"))
)
CCO_DATA = OUT / "cco.json"
CCO_BUILD = [BUILD / "v1" / "cco.html"]

# NW-D115 (brief v2 §1, §7): same skin, different instruments. The Head of CX cards the CCO page must not import.
CCO_BANNED_IMPORTS = {
    "SmallRing": "gauge ring", "Dial": "gauge ring", "DialsRow": "gauge ring", "HalfGauge": "gauge ring",
    "CohortStrip": "cohort card", "CustomerPulse": "morning-brief list card", "CardsModule": "product card",
    "DigitalModule": "product card", "ProductPulseTable": "product card", "Service": "channel table",
    "StoresPanel": "channel table", "SaveList": "at-risk bars", "BarRow": "at-risk bars",
    "MorningBrief": "morning-brief list card", "ServicePromiseView": "promise matrix",
    "SignalDetail": "pattern card", "EvidenceList": "pattern card", "OmbudsmanWatch": "Head of CX Ombudsman card",
}
# The only names a CCO file may take from components/natwest-pulse outside cco/: the chrome (shell, tile, table, tag,
# tokens, period hook).
CCO_IMPORT_ALLOW = {"C", "MONO", "cols", "tint", "Tile", "Table", "ProvenanceTag", "usePeriod", "Shell", "CcoView"}
_IMPORT = re.compile(r'import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"([^"]+)"|import\s+(\w+)\s+from\s+"([^"]+)"')


def cco_import_rules(text: str, where: str) -> list[str]:
    """NW-CCO-IMPORT: a banned Head of CX card, or a natwest-pulse name outside the chrome allowlist."""
    hits = []
    for m in _IMPORT.finditer(text):
        names, mod = (m.group(1), m.group(2)) if m.group(2) else (m.group(3), m.group(4))
        if "natwest-pulse" not in mod and not mod.startswith("."):
            continue  # react, next, lucide-react, ...
        if "/lib/" in mod:
            continue  # data and types, not cards
        in_cco = "/components/natwest-pulse/cco/" in where.replace("\\", "/")
        own = (
            "/cco/" in mod  # the eight instruments and their kit
            or mod == "./KitView"
            or (in_cco and mod.startswith("./"))
        )
        for raw in names.split(","):
            n = raw.strip().replace("type ", "").split(" as ")[0].strip()
            if not n:
                continue
            if n in CCO_BANNED_IMPORTS:
                hits.append(f"NW-CCO-IMPORT {where}: imports {n} ({CCO_BANNED_IMPORTS[n]}) from {mod}")
            elif not own and n not in CCO_IMPORT_ALLOW:
                hits.append(f"NW-CCO-IMPORT {where}: imports {n} from {mod}, outside the chrome allowlist")
    return hits


# NW-D118: the coverage line's stated comparison ("A manual QA sample at 1% would have read ...") is the brief's wording.
CCO_ALLOWED = [re.compile(r"(?i)\bA manual QA sample at \d+%")]


def cco_rules(s: str, where: str) -> list[str]:
    """NW-CCO."""
    for rx in CCO_ALLOWED:
        s = rx.sub(" ", s)
    return [f"NW-CCO {where}: banned on the CCO page '{t}' in: {s.strip()[:90]}" for t, rx in CCO_RX if rx.search(s)]


def cco_page_text(text: str, where: str) -> list[str]:
    """A whole CCO page's text."""
    return cco_rules(text, where)


def run() -> tuple[list[str], int]:
    hits: list[str] = []
    scanned = 0
    for d in UI_DIRS:
        if not d.exists():
            continue
        for f in sorted(d.rglob("*.ts*")):
            text = f.read_text(encoding="utf-8")
            if f in CCO_SOURCES:
                rel = str(f.relative_to(ROOT))
                for u in ui_strings(text):
                    if not u.startswith(("@/", "./", "../", "/", "http", "node:")):
                        hits += cco_rules(IDENTIFIER.sub("", u), rel)
                hits += cco_import_rules(text, rel)
            # NW-D107: the CCO page's peer ladders name Starling, as the register's peer list does (NW-D10).
            hits += _ui_hits(text, str(f.relative_to(ROOT)), allow_peer_names=f in CCO_SOURCES)
            scanned += 1
    for f in data_files():
        strings: list[tuple[str, str, bool]] = []
        walk(json.loads(f.read_text(encoding="utf-8")), str(f.relative_to(ROOT)), strings)
        for path, s, peer in strings:
            if f == CCO_DATA:
                hits += cco_rules(s, path)
            peer = peer or (f == CCO_DATA and ".ladders." in path)  # NW-D107: the CCO peer ladders
            hits += text_rules(IDENTIFIER.sub("", s), path, allow_peer_names=peer)
            if PUBLIC not in f.parents:
                hits += p3_rules(s, path)
        scanned += 1
    quotes = customer_quotes()
    if BUILD.exists():
        for f in sorted(BUILD.rglob("*.html")):
            text = f.read_text(encoding="utf-8", errors="replace")
            visible = html.unescape(re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>|<[^>]+>", " ", text))
            visible = without_quotes(visible, quotes)
            cco = f in CCO_BUILD
            if cco:
                hits += cco_page_text(visible, str(f.relative_to(ROOT)))
            hits += text_rules(visible, str(f.relative_to(ROOT)), allow_peer_names=cco)
            hits += p3_rules(visible, str(f.relative_to(ROOT)))
            hits += screen_rules(visible, str(f.relative_to(ROOT)))
            scanned += 1
    global CRAWLED_ROUTES
    crawl = ROOT / "qa" / "_crawl" / os.environ.get("NW_CRAWL", "natwest_pages.json")  # NW_CRAWL=natwest_pages_fast.json in FAST mode
    if crawl.exists():
        pages = json.loads(crawl.read_text(encoding="utf-8"))
        CRAWLED_ROUTES = len(pages)
        quote_text = "\n".join(quotes)
        for page in pages:
            cco = page["route"].split("?")[0] == CCO_ROUTE
            if cco:
                hits += cco_page_text(page["text"], f"route {page['route']}")
            for line in page["text"].splitlines():
                line = " ".join(line.split())
                # A quote arrives in pieces when the page wraps it; a piece of a customer quote is exempt too.
                if len(line) >= 30 and line in quote_text:
                    continue
                line = without_quotes(line, quotes)
                if line.strip():
                    hits += text_rules(line, f"route {page['route']}", allow_peer_names=cco or page["route"].split("?")[0].endswith("/market"))
                    hits += p3_rules(line, f"route {page['route']}")
                    hits += screen_rules(line, f"route {page['route']}")
            scanned += 1
    seen, out = set(), []
    for x in hits:
        if x[:140] not in seen:
            seen.add(x[:140])
            out.append(x)
    return out, scanned
