"""Stage 1 · Normalise and redact the 1 Nov – 7 Dec 2026 HDFC public data (V5; B3a schema, B3b stages 1–2).
Reads the raw pull outside the repo (HDFC_V5_RAW, default ../hdfc_inputs/hdfc_nov_dec: one unified record format for
Play Store, App Store, X, Reddit posts and comments, forums; it holds names and handles) and writes
data/out/hdfc_v5/work/normalised.jsonl: one record per item, IST timestamps, author names hashed, text redacted.
Relevance is decided here, not by deletion: every item is kept with `relevant` = on_topic | mention_only | off_topic.
"""

from __future__ import annotations

import datetime as dt
import glob
import hashlib
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pii_names import ALLEGATION, redact_names  # noqa: E402  (shared with scripts/check_pii.py)

ROOT = Path(__file__).resolve().parents[2]
RAW = Path(os.environ.get("HDFC_V5_RAW", str(ROOT.parent / "hdfc_inputs" / "hdfc_nov_dec")))
OUT = ROOT / "data" / "out" / "hdfc_v5"
WORK = OUT / "work"
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))

# Store apps: title fragment → (display name, entity, business)
APPS = [
    ("HDFC Bank App", "HDFC Bank app", "hdfc_bank", "retail_banking"),
    ("PayZapp", "PayZapp", "hdfc_bank", "payments"),
    ("SmartWealth", "SmartWealth", "hdfc_bank", "wealth"),
    ("SmartHub", "SmartHub Vyapar", "hdfc_bank", "sme_merchant"),
    ("Corp Mobile", "Corp Mobile Banking", "hdfc_bank", "corporate"),
    ("Home Loans", "Home Loans", "hdfc_bank", "loans"),
    ("Loan Assist", "Loan Assist", "hdfc_bank", "loans"),
    ("HDFC Life", "HDFC Life", "hdfc_life", "group_company"),
    ("InvestRight", "HDFC Securities InvestRight", "hdfc_securities", "group_company"),
]

HDFC_RE = re.compile(
    r"hdfc|payzapp|infinia|regalia|millennia|diners\s*club|\bdcb\b|smartbuy|smart\s*buy|tata\s*neu|swiggy\s*(hdfc|card)|"
    r"pixel\s*(play|go)|marriott\s*bonvoy|indigo\s*(ka-ching|card)|irctc\s*hdfc|shoppers\s*stop|moneyback|freedom\s*card|"
    r"\bbiz\s*(black|power|grow)|imperia\b|phone\s*banking",
    re.I,
)
GROUP_RE = re.compile(r"hdfc\s*(life|ergo|securities|sec\b|amc|mutual\s*fund|mf\b|sky)|investright", re.I)
BANK_PRODUCT_RE = re.compile(r"credit\s*card|debit\s*card|savings|account|loan|upi|netbanking|net\s*banking|branch|\bemi\b|payzapp", re.I)
STOCK_RE = re.compile(r"share\s*price|stock|nifty|sensex|q[1-4]\s*results?|quarter(ly)?\s*results|\bnii\b|\bnim\b|target\s*price|market\s*cap|shares?\b|dividend|ipo\b|fii|dii|buy\s*call|intraday", re.I)
CX_RE = re.compile(r"card|account|app|customer|service|branch|loan|charge|complain|refund|emi|limit|reward|upi|kyc|fraud|call", re.I)
FINANCE_SUBS = {
    s.lower()
    for s in [
        "CreditCardsIndia", "IndianCreditCards", "CreditCardIndia", "personalfinanceindia", "IndiaFinance", "hdfcbank",
        "CardMaximiser", "UPI", "IndiaInvestments", "IndianbankHomeLoans", "LegalAdviceIndia", "CreditCardsIndia_",
        "SmartPaisaSpender", "Creditkeeda", "amexindia", "indianawardtravel", "awardtravelindia", "NRI_Finance", "nri",
        "Banking", "Airportloungeaccess", "IndiaDealsExchange", "InsuranceTroubleIndia", "InsuranceAdviceIndia",
        "mutualfunds", "MutualfundsIndia", "IndianMutualFunds", "DebtAdvice", "IndianCreditCardz", "creditcardreviewers",
        "swipeyield", "PriorityPass", "AirTravelIndia", "BangaloreRealEstates", "indianrealestate", "CarsIndia",
        "IndianStockMarket", "StockMarketIndia", "IndiaStocks", "IndianStocks", "IndianStreetBets", "IPO_India",
        "Mutual_Funds_Insights", "MutualFundSpendInvest", "StartInvestIN", "Raw_n_real_finance", "IndiaGlobalInvesting",
    ]
}
STOCK_SUBS = {s.lower() for s in ["IndianStockMarket", "StockMarketIndia", "IndiaStocks", "IndianStocks", "IndianStreetBets", "IPO_India"]}
# Brand and care handles are not customer voice.
# Bank care replies quoted or reposted by other accounts read as the bank's voice, not the customer's.
CARE_VOICE_RE = re.compile(
    r"^(dear|hi|hello|hey)\b.{0,80}?(please (let us know|share|dm|connect|reach)|we (are|'re|would|'d) (truly |really )?(sorry|like|here|glad)|our team|kindly (connect|share|dm))",
    re.I,
)
LEADING_HANDLES_RE = re.compile(r"^(?:\s*(?:\[[a-z ]+\]|@\w+))+\s*")
BRAND_HANDLE_RE = re.compile(r"(bank|care|cares|support|official|help|npci|rbi|_in$)", re.I)

# ------------------------------------------------------------------ redaction (B3b stage 2)
REDACT = [
    (re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+"), "[email]"),
    (re.compile(r"\b[\w.-]{2,}@(?:ok\w+|ybl|paytm|upi|ibl|axl|hdfcbank|icici|sbi|apl|yapl|axisbank|kotak)\b", re.I), "[upi]"),
    (re.compile(r"\b[A-Z]{5}\d{4}[A-Z]\b"), "[pan]"),
    (re.compile(r"(?<!\d)\d{4}\s\d{4}\s\d{4}(?!\d)"), "[aadhaar]"),
    (re.compile(r"(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)"), "[phone]"),
    (re.compile(r"(?:ending|last\s*4|xx+|\*{2,})\s*(\d{4})\b", re.I), r"ending \1"),
    (re.compile(r"\b(?:\d[ -]?){12,19}\b"), "[account]"),
    (re.compile(r"\b[A-Z]{1,4}\d{6,}\b"), "[reference]"),
    # Ticket, case and complaint numbers, whatever punctuation follows them.
    (re.compile(r"\b((?:ticket|case|complaint|reference|ref|sr|srn|request)\s*(?:no\.?|number|id)?\s*[:#.]?\s*)\d{6,}", re.I), r"\1[reference]"),
    (re.compile(r"(?<![\d.,₹])\d{6,}(?![\d.,])"), "[number]"),
]
# Role tags that pii_names puts where a person was named (handles become [handle]).
PERSON_TAG_RE = re.compile(r"\[(bank executive|public official|public figure|staff member|named third party|named person)\]")


def redact(text: str | None) -> str:
    if not text:
        return ""
    s = text
    for rx, rep in REDACT:
        s = rx.sub(rep, s)
    # People's names and handles become role tags; only institutional handles on an exact allowlist survive.
    s = redact_names(s)
    return s.strip()


def h(name: str | None) -> str | None:
    return hashlib.sha256(name.encode("utf-8")).hexdigest() if name else None


def to_ist(s: str) -> str:
    s = s.replace("Z", "+00:00")
    d = dt.datetime.fromisoformat(s)
    if d.tzinfo is None:
        d = d.replace(tzinfo=dt.timezone.utc)
    return d.astimezone(IST).isoformat(timespec="seconds")


def app_meta(title: str):
    for frag, name, entity, biz in APPS:
        if frag.lower() in title.lower():
            return name, entity, biz
    raise ValueError(title)


def base(**kw):
    rec = {
        "id": None, "bank": "hdfc", "source": None, "url": None, "created_at": None, "text": "", "title": None,
        "parent_id": None, "thread_id": None, "lang": None, "author_hash": None, "author_followers": None,
        "author_verified": None, "engagement": {}, "rating": None, "app_name": None, "app_id": None,
        "app_version": None, "entity": "hdfc_bank", "business_hint": None, "subreddit": None, "record_type": None,
        "reply": None, "relevant": "on_topic", "collected_at": None, "collector": None,
    }
    rec.update(kw)
    return rec


def _rows(name: str) -> list[dict]:
    return [json.loads(line) for line in open(RAW / name, encoding="utf-8") if line.strip()]


def _store(name: str, source: str) -> list[dict]:
    """Play Store and App Store reviews in the unified record format (app, rating, org_reply, author)."""
    out = []
    for r in _rows(name):
        app = r.get("app") or {}
        aname, entity, biz = app_meta(app.get("name") or "")
        rep_ = r.get("org_reply") or {}
        reply = None
        if rep_.get("replied") and rep_.get("text"):
            reply = {"text": redact(rep_["text"]), "at": to_ist(rep_["replied_at"]) if rep_.get("replied_at") else None}
        eng = r.get("engagement") or {}
        out.append(
            base(
                id=r["id"], source=source, url=r.get("url"), created_at=to_ist(r["created_at"]),
                text=redact(r.get("text")), title=redact(r.get("title")) or None, lang=r.get("lang"),
                author_hash=h((r.get("author") or {}).get("username")), engagement={"helpful": eng.get("helpful")},
                rating=int(r["rating"]) if r.get("rating") is not None else None, app_name=aname,
                app_id=app.get("store_id"), app_version=app.get("version"), entity=entity, business_hint=biz,
                record_type="review", reply=reply, collected_at=r.get("collected_at"), collector=r.get("actor_run_id"),
            )
        )
    return out


def playstore():
    return _store("playstore.jsonl", "playstore")


def appstore():
    return _store("appstore.jsonl", "appstore")


def x_posts():
    out = []
    for r in _rows("x.jsonl"):
        a = r.get("author") or {}
        text = r.get("text") or ""
        uname = a.get("username") or ""
        if BRAND_HANDLE_RE.search(uname) or CARE_VOICE_RE.search(LEADING_HANDLES_RE.sub("", redact(text))):
            rel = "off_topic"  # brand or care voice, not the customer's
        elif HDFC_RE.search(text):
            rel = "on_topic"
        else:
            rel = "off_topic"
        eng = r.get("engagement") or {}
        out.append(
            base(
                id=r["id"], source="x", url=f"https://x.com/i/status/{r['native_id']}", created_at=to_ist(r["created_at"]),
                text=redact(text), lang=r.get("lang"), author_hash=h(uname), author_followers=a.get("followers"),
                author_verified=a.get("verified"), parent_id=r.get("parent_id"), thread_id=r.get("thread_id"),
                engagement={k: eng.get(k) for k in ("likes", "replies", "reposts", "views")},
                record_type=r.get("record_type"), relevant=rel, collected_at=r.get("collected_at"),
                collector=r.get("actor_run_id"),
            )
        )
    return out


def reddit():
    rows = _rows("reddit_posts.jsonl") + _rows("reddit_comments.jsonl")
    posts = {r["id"]: r for r in rows if r["record_type"] == "post"}
    out = []
    for r in rows:
        m = re.search(r"reddit\.com/r/([^/]+)/", r.get("url") or "")
        sub = m.group(1) if m else None
        text = f"{r.get('title') or ''} {r.get('text') or ''}"
        root = posts.get(r.get("thread_id")) if r["record_type"] == "comment" else None
        root_on = bool(root and HDFC_RE.search(f"{root.get('title') or ''} {root.get('text') or ''}"))
        in_fin = (sub or "").lower() in FINANCE_SUBS
        in_stock = (sub or "").lower() in STOCK_SUBS
        if HDFC_RE.search(text) and (in_fin or r["record_type"] == "post"):
            rel = "on_topic"
        elif (
            r["record_type"] == "comment" and root_on and in_fin and not in_stock
            and len((r.get("text") or "").split()) >= 8
        ):
            rel = "on_topic"  # a substantive reply in an HDFC thread on a finance forum
        elif HDFC_RE.search(text):
            rel = "mention_only"
        else:
            rel = "off_topic"
        if rel == "on_topic" and (sub or "").lower() in STOCK_SUBS and STOCK_RE.search(text) and not CX_RE.search(text):
            rel = "mention_only"  # stock-market chatter, not customer experience
        eng = r.get("engagement") or {}
        out.append(
            base(
                id=r["id"], source="reddit", url=r.get("url"), created_at=to_ist(r["created_at"]),
                text=redact(r.get("text")), title=redact(r.get("title")) or None,
                author_hash=h((r.get("author") or {}).get("username")), parent_id=r.get("parent_id"),
                thread_id=r.get("thread_id"), engagement={"upvotes": eng.get("score") or eng.get("likes"), "replies": eng.get("replies")},
                subreddit=sub, record_type=r["record_type"], relevant=rel, collected_at=r.get("collected_at"),
                collector=r.get("actor_run_id"),  # None before 1 Sep; the September collector sets it
            )
        )
    return out


def forums():
    out = []
    for r in _rows("forums.jsonl"):
        out.append(
            base(
                id=r["id"], source="forum", url=r.get("url"), created_at=to_ist(r["created_at"]),
                text=redact(r.get("text")), title=redact(r.get("title")) or None, author_hash=None,
                engagement={}, record_type="post", subreddit=r.get("query_matched"), collected_at=r.get("collected_at"),
            )
        )
    return out


def main():
    WORK.mkdir(parents=True, exist_ok=True)
    recs = playstore() + appstore() + x_posts() + reddit() + forums()
    seen = set()
    out = []
    for r in recs:
        if r["id"] in seen:
            continue
        seen.add(r["id"])
        full = f"{r.get('title') or ''} {r['text']}"
        if r["entity"] == "hdfc_bank" and r["source"] not in ("playstore", "appstore") and GROUP_RE.search(full) and not BANK_PRODUCT_RE.search(full):
            r["entity"] = "other_group"
        if not r["text"] and not r.get("title"):
            r["relevant"] = "off_topic"
        # A quote that named a person is never used as evidence when it alleges something against them.
        r["names_person"] = bool(PERSON_TAG_RE.search(full))
        r["alleges_named"] = r["names_person"] and bool(ALLEGATION.search(full))
        out.append(r)
    with open(WORK / "normalised.jsonl", "w", encoding="utf-8") as f:
        for r in out:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    import collections
    c = collections.Counter((r["source"], r["relevant"]) for r in out)
    for k, v in sorted(c.items()):
        print(k, v)
    print("total", len(out))


if __name__ == "__main__":
    main()
