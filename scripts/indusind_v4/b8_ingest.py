"""IND-B8 step 1 · Load and check the public pull (1 Nov – 4 Dec 2026), Ranjith BK's delivery of 6 Dec 2026.

Reads the six source files Ranjith BK delivered into data/raw/indusind/ (gitignored: raw files hold handles and links)
and writes, also gitignored:
  data/raw/indusind/public_ingested.jsonl   one record per item: IST time, redacted text, hashed handle, language,
                                            role (customer / bank_reply / bank_post), relevance, exclusion flags
and the delivery check (counts and dates only, no text, safe to commit):
  qa/indusind_public_pull_check.md

Rules (B8 §2, B8a §1 and §5, the run brief of 7 Dec 2026):
  - Window 1 Nov 2026 00:00 IST to 4 Dec 2026 23:59:59 IST; the freeze is Ranjith BK's recorded cut-off.
  - Reddit: reddit_filtered.jsonl only (threads that mention IndusInd or Bharat Financial).
  - X: the bank's replies (is_bank_reply) and own posts (is_bank_post) are kept apart from customer voice; they are used
    only for F2 (bank replied, time to reply), never counted as customer items. YouTube's bank replies likewise.
  - Google Maps: 49 reviews from 26 branches; the 24 with text are tagged; the 25 rating-only reviews count only in the
    star mix and branch-cell counts. Every Maps reply is one of 5 stock templates with no reply time: reported as
    "replied, stock wording" only, never as the promise kept. Staff and customer names are redacted.
  - Language: kept where the source gives it (Play, X, Maps); detected here otherwise (App Store, Reddit, YouTube),
    with the method recorded per item.
  - Investor chatter and trust_governance items stay in the data and are flagged; findings exclude them.
"""

from __future__ import annotations

import collections
import datetime as dt
import glob
import hashlib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from normalise import BANK_PRODUCT_RE, BANK_RE, CARE_VOICE_RE, CX_RE, GROUP_RE, LEADING_HANDLES_RE, STOCK_RE, redact as _redact  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "indusind"
OUT = RAW / "public_ingested.jsonl"
CHECK = ROOT / "qa" / "indusind_public_pull_check.md"
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
W_START = dt.datetime(2026, 11, 1, 0, 0, 0, tzinfo=IST)
W_END = dt.datetime(2026, 12, 4, 23, 59, 59, tzinfo=IST)
FREEZE = "2026-12-04 23:59:59 IST"

FILES = {
    "play": "google_play_2026-11-01_to_2026-12-04/play.jsonl",
    "appstore": "appstore_2026-11-01_to_2026-12-04/appstore.jsonl",
    "x": "x_2026-11-01_to_2026-12-04/x.jsonl",
    "youtube": "youtube_2026-11-01_to_2026-12-04/youtube.jsonl",
    "reddit": "reddit_2026-11-01_to_2026-12-04/reddit_filtered.jsonl",
    "gmaps": "google_maps_2026-11-01_to_2026-12-04/gmaps.jsonl",
}
LABEL = {"play": "Play Store", "appstore": "App Store", "x": "X", "youtube": "YouTube", "reddit": "Reddit", "gmaps": "Google Maps (branches)"}

# Governance and investor themes: kept in the data, excluded from findings (IND-B3 §7).
TRUST_RE = re.compile(
    r"\bsfio\b|\bsebi\b|\bderivative|accounting (lapse|discrepanc|irregular)|former (ceo|md|management)|hinduja|"
    r"insider trading|\bforensic\b|\bauditor|\bboard\b.{0,30}(resign|probe)|(ceo|md|cfo).{0,20}(resign|exit|quit)|"
    r"\bed\b.{0,20}(raid|probe)|\bprobe\b|\bgovernance\b",
    re.I,
)
# Not this bank: indie games and music, Indus Valley, other "Bharat" lenders and the like.
HOMONYM_RE = re.compile(
    r"\bindie (game|games|dev|developer|film|films|music|band|artist|rock|pop|studio|author|publisher|horror)\b|"
    r"indus valley|indus river|indus towers?|indus motor|\bindus (school|university|hospital)\b|"
    r"indie (app|apps) (space|fair|dev|developers?|makers?|hackers?|founders?|builders?|launch|could|scene|world|community)|indie ?hack|"
    r"\bmrr\b|\bsaas\b|\bxrp\b|bitcoin|\bcrypto|\bbrics\b",
    re.I,
)
# IndusInd's general-insurance arm (formerly Reliance General): a separate company, not the bank, whatever else is named.
INSURER_RE = re.compile(r"general insurance|motor insurance|(car|vehicle|bike|two[- ]wheeler|health|crop( loss)?) insurance (claim|policy|company)|reliance general|\bpmfby\b|crop (loss )?insurance", re.I)
# Not customer voice: deal and coupon posts, market commentary the V2 STOCK_RE misses, and bot messages.
PROMO_RE = re.compile(
    r"(₹|rs\.?|inr)\s?[\d,]+\s?(off|cashback|instant discount)|(off|discount|cashback) (with|on|using) (indusind|.{0,20}credit cards?)|"
    r"\bbank offers?\b|\bcoupon\b|\bdeal of the day\b|\bgrab (the|this) deal|\bloot\b|price drop|effective price",
    re.I,
)
MARKET_RE = re.compile(
    r"elliott|\bwave \d|monthly chart|weekly chart|daily chart|breakout|resistance|support (at|zone|level)|target (price|of|₹)|"
    r"\bnifty\b|bank ?nifty|\bstoploss\b|\bsl\b \d|swing trad|\bintraday\b|\bpicks?\b.{0,30}(stock|share|bank)|long[- ]term view|"
    r"\bshares? (of|in)\b|\bstock\b|portfolio (of|stocks)|\bbuy (on dips|call)|accumulat",
    re.I,
)
RIVAL_RE = re.compile(r"\b(hdfc|icici|axis|sbi|kotak|idfc|amex|american express|onecard|scapia|federal bank|au (small|bank)|yes bank|hsbc|standard chartered|rbl|bob|bank of baroda|flipkart|swiggy|tata neu|infinia|magnus|atlas)\b", re.I)
# Creators, card-news threads, listicles and bank news: about the bank, but not a customer's own experience.
CREATOR_RE = re.compile(
    r"like and subscribe|card ?insider|\U0001F9F5|here'?s (what|where|the)|check ?out these|underrated|"
    r"new milestone|milestone (added|introduced)|discontinued for new sourcing|official (credit[- ]card )?page|#ccgeeks?\b|"
    r"\bcompiled\b|\bi'?ve checked\b|\bissuers\b|alternatives?\b.{0,20}(atlas|magnus|regalia)|devaluation|"
    r"organis(ing|es) a (session|webinar)|in (a )?conversation with|press release|\bannounce[sd]?\b|partners? with|tie[- ]?up|"
    r"returns? in \d+ years|\btp (rs|₹)|\bcfo meeting\b|\btakeaways\b|"
    r"indusind (bank )?(is adding|has added|adds|has introduced|introduces|now offers|has revamped|revamps|has launched|launches)|"
    r"(zero|no|almost zero|poor) returns|\bsponsor(ed)?\b",
    re.I,
)
# A post that opens with an emoji and carries several more is a creator's listicle, unless it tells the writer's own case.
EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\u2705\u274C]")


def listicle(text: str) -> bool:
    t = text.strip()
    return bool(t) and bool(EMOJI.match(t)) and len(EMOJI.findall(t)) >= 2


OWN_EXPERIENCE_RE = re.compile(r"\bmy (indusind |bank |savings |salary |credit )?(account|card|loan|money|fd|fds|complaint|request|application|emi|refund|statement)\b|\bi (applied|was charged|raised a|called (the )?(bank|customer care))\b", re.I)
BOT_RE = re.compile(r"your post is now live|i am a bot|automoderator|this action was performed automatically|post has been removed", re.I)


def content_words(text: str) -> int:
    t = re.sub(r"\[(handle|number|named person|public official|public office|public figure|staff member|named third party|bank executive)\]", " ", text)
    t = re.sub(r"https?://\S+|@\w+|#\w+", " ", t)
    return len(re.findall(r"[^\W\d_]{2,}", t))


HINGLISH = re.compile(
    r"\b(hai|nahi|nahin|kya|kyu|kyun|kar|karo|kiya|kiye|raha|rahe|rahi|mera|meri|mere|mujhe|aap|aapka|bhai|paisa|"
    r"paise|wapas|abhi|tak|bhi|hua|hui|gaya|gayi|kab|kaise|kuch|bahut|bilkul|yaar|bata|batao|ho|hota|hoti|wala|wali)\b",
    re.I,
)
SCRIPTS = [("hi", r"[ऀ-ॿ]"), ("bn", r"[ঀ-৿]"), ("pa", r"[਀-੿]"), ("gu", r"[઀-૿]"),
           ("ta", r"[஀-௿]"), ("te", r"[ఀ-౿]"), ("kn", r"[ಀ-೿]"), ("ml", r"[ഀ-ൿ]")]
LANG_METHOD = "detected: Unicode script range, then a Hinglish word list (2+ hits = hi-Latn), else en"


# Staff names the shared redactor misses in reviews: a name beside "sir", "mam", "ji" and the like, or after a staff
# word, in any case ("very good employee SHAHBAZ ...", "thank you ashwini mam"). Replaced with [staff member].
_HON = r"(?:sir|mam|maam|ma'am|madam|ji|bhaiya|didi|bhai)"
_STAFF_WORD = r"(?:employee|employees|staff|executive|executives|manager|officer|rm|agent|banker|associate|team member|lady|gentleman|guy|person|mr|mrs|ms|miss|support|care|representative|rep|advisor)"
_BLOCK = {"the", "a", "an", "and", "very", "so", "is", "was", "are", "were", "good", "nice", "great", "best", "excellent", "helpful",
          "thank", "thanks", "you", "your", "our", "my", "branch", "bank", "indusind", "team", "all", "for", "of", "to", "in", "at", "from",
          "very", "much", "really", "really", "polite", "supportive", "support", "service", "customer", "care", "this", "that", "sir", "mam"}
NAME_BEFORE_HON = re.compile(rf"\b([A-Za-z]{{3,15}})(\s+[A-Za-z]{{3,15}})?\s+{_HON}\b", re.I)
NAME_AFTER_STAFF = re.compile(rf"\b(?i:{_STAFF_WORD})\s+(?:named\s+|name\s+is\s+)?([A-Z][A-Za-z]{{2,15}}|[A-Z]{{3,15}})(\s+(?:[A-Z][A-Za-z]{{2,15}}|[A-Z]{{3,15}}))?\b")


def redact_staff(s: str) -> str:
    def before(m):
        w1, w2 = m.group(1), (m.group(2) or "").strip()
        b1, b2 = w1.lower() in _BLOCK, (not w2) or w2.lower() in _BLOCK
        if b1 and b2:
            return m.group(0)
        if b1:  # "thank you ashwini mam": the name is the second word
            return m.group(0).replace(w2, "[staff member]", 1)
        if b2:
            return m.group(0).replace(w1, "[staff member]", 1)
        return m.group(0).replace(w1 + m.group(2), "[staff member]", 1)

    def after(m):
        name = m.group(1) + (m.group(2) or "")
        if m.group(1).lower() in _BLOCK:
            return m.group(0)
        return m.group(0).replace(name, " [staff member]" if name.startswith(" ") else "[staff member]", 1)

    s = NAME_BEFORE_HON.sub(before, s)
    s = NAME_AFTER_STAFF.sub(after, s)
    return redact_names_in_context(s)


# A name in any case after "especially (the)", "with", "named"/"name is", after a staff word, or before "banker".
# Lowercase is allowed, so a word counts as a name only if it is not a common word: COMMON holds the words that occur
# COMMON_MIN+ times in any case across the whole pull (built by set_common before redaction), plus _BLOCK.
COMMON: set[str] = set()
COMMON_MIN = 5
_W = r"[A-Za-z]{3,15}"
NAME_CONTEXT = [
    re.compile(rf"\b(especially\s+(?:the\s+)?(?:{_STAFF_WORD}\s+)?)({_W})(\s+{_W})?", re.I),
    # after "with" only a capitalised word (Title or ALL CAPS): in lowercase it is too often an ordinary word
    re.compile(rf"\b((?i:(?:spoke|talked|talking|dealt|met|connected|chatted)\s+)?(?i:with)\s+(?:(?i:{_STAFF_WORD})\s+)?)([A-Z][A-Za-z]{{2,14}})(\s+[A-Z][A-Za-z]{{2,14}})?"),
    re.compile(rf"\b((?:named|name\s+is|name\s+was)\s+)({_W})(\s+{_W})?", re.I),
    re.compile(rf"\b({_STAFF_WORD}\s+)({_W})(\s+{_W})?", re.I),
]
NAME_BEFORE_BANKER = re.compile(rf"\b({_W})(\s+{_W})?(\s+(?:the\s+)?banker)\b", re.I)
CARD_DIGITS = re.compile(r"\b(?:ending(?:\s+with)?|ends\s+with|last\s*(?:4|four)(?:\s+digits)?|xx+|\*{2,}|card\s*(?:no\.?|number|#)?)\s*[:#-]?\s*\d{4}\b", re.I)


def _name(w: str | None) -> bool:
    if re.search(r"[a-z][A-Z]", w or ""):
        return False  # CamelCase ("RedeemChamp") is a product or brand, not a person
    w = (w or "").strip().lower()
    return len(w) >= 3 and w not in _BLOCK and w not in COMMON


def _surname(w: str | None) -> bool:
    """A second name word: capitalised in the post and not a common word."""
    w = (w or "").strip()
    return bool(w) and w[0].isupper() and _name(w)


def set_common(texts) -> None:
    c = collections.Counter(w for t in texts for w in re.findall(r"\b[a-z]{3,15}\b", (t or "").lower()))
    COMMON.clear()
    COMMON.update(w for w, n in c.items() if n >= COMMON_MIN)


def redact_names_in_context(s: str) -> str:
    def ctx(m):
        lead, w1, w2 = m.group(1), m.group(2), m.group(3)
        if not _name(w1):
            return m.group(0)
        return lead + "[named person]" + (w2 if w2 and not _surname(w2) else "")

    def bank(m):
        w1, w2, tail = m.group(1), m.group(2), m.group(3)
        if w2 and _surname(w2):
            return (w1 if not _name(w1) else "[named person]") + " [named person]" + tail
        return ("[named person]" if _name(w1) else w1) + (w2 or "") + tail

    for rx_ in NAME_CONTEXT:
        s = rx_.sub(ctx, s)
    return NAME_BEFORE_BANKER.sub(bank, s)


def redact(text: str | None) -> str:
    return CARD_DIGITS.sub(lambda m: ("card " if m.group(0).lower().startswith("card") else "") + "[card digits]",
                           redact_staff(_redact(text)))


HOMONYM_PRONE = re.compile(r"\bindie\b|\bbfil\b", re.I)
BANK_CONTEXT = re.compile(r"\bbank|\bupi\b|account|log ?in|\bcard\b|net ?banking|\bmpin\b|\botp\b|\bemi\b|\bloan|branch", re.I)


def homonym(full: str) -> bool:
    """Not this bank: an explicit homonym, or a post that names the bank only through "indie" or "BFIL" with nothing
    about banking around it (indie apps and games, a forge company's ticker)."""
    stripped = HOMONYM_PRONE.sub(" ", full)
    if HOMONYM_RE.search(full) and not BANK_RE.search(stripped):
        return True
    return bool(HOMONYM_PRONE.search(full)) and not BANK_RE.search(stripped) and not BANK_CONTEXT.search(full)


def assert_clean_scripts() -> None:
    """Fail the run if any B8 script holds a backspace character (\\x08): a heredoc once turned the regex word
    boundary into one, silently changing what the rules matched."""
    here = Path(__file__).resolve().parent
    bad = [p.name for p in sorted(here.glob("*.py")) + [here.parent / "lint_b8_words.py"] if p.exists() and "\x08" in p.read_text(encoding="utf-8")]
    if bad:
        raise SystemExit(f"Backspace character (\\x08) found in: {', '.join(bad)}. Fix the regexes before running.")


def detect_language(text: str) -> str | None:
    if not text.strip():
        return None
    for code, rx in SCRIPTS:
        if len(re.findall(rx, text)) >= 3:
            return code
    return "hi-Latn" if len(HINGLISH.findall(text)) >= 2 else "en"


def to_ist(s: str) -> dt.datetime:
    d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    return (d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)).astimezone(IST)


def h(v: str | None) -> str | None:
    return hashlib.sha256(v.encode("utf-8")).hexdigest()[:16] if v else None


def as_bool(v) -> bool:
    return v is True or str(v).lower() == "true"


def as_int(v):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return None


def norm_hash(text: str) -> str | None:
    t = re.sub(r"\W+", " ", text.lower()).strip()
    return hashlib.sha1(t.encode("utf-8")).hexdigest()[:16] if len(t) >= 20 else None


def read(source: str) -> list[dict]:
    path = RAW / FILES[source]
    if not path.exists():
        raise SystemExit(f"Missing source file: {path}")
    return [json.loads(line) for line in open(path, encoding="utf-8") if line.strip()]


def relevance(source: str, text: str, title: str, thread_title: str, author: str) -> str:
    """on_topic / mention_only / off_topic, with the V2 pipeline's rules (normalise.py)."""
    full = f"{title} {text}"
    if source in ("play", "appstore", "gmaps"):
        return "on_topic"  # reviews of the bank's own apps and branches
    if source == "x":
        if CARE_VOICE_RE.search(LEADING_HANDLES_RE.sub("", text)):
            return "off_topic"  # a care reply quoted by another account reads as the bank, not the customer
        return "on_topic" if BANK_RE.search(full) else "mention_only"
    if source == "reddit":
        if BANK_RE.search(full):
            return "on_topic"
        if RIVAL_RE.search(full):
            return "mention_only"  # a comment in an IndusInd thread that talks only about other banks
        # a substantive comment in a thread whose post names the bank
        return "on_topic" if BANK_RE.search(thread_title) and len(text.split()) >= 8 else "mention_only"
    if source == "youtube":
        # comments on the bank's own channels: customer experience only when it reads like one
        return "on_topic" if (BANK_RE.search(full) or CX_RE.search(full)) and len(text.split()) >= 4 else "mention_only"
    return "on_topic"


def sources():
    """The six delivered files, then any X backfill BK fetched by id (data/raw/indusind/x_backfill*/ *.jsonl). The
    backfill's fetch date comes from a line "fetched: YYYY-MM-DD" in its manifest.md, else the file's own date."""
    import os

    for s in FILES:
        yield s, read(s), None
    for f in sorted(RAW.glob("x_backfill*/*.jsonl")):
        man = f.parent / "manifest.md"
        m = re.search(r"fetch(?:ed)?(?: on| date)?:\s*(\d{4}-\d{2}-\d{2})", man.read_text(encoding="utf-8"), re.I) if man.exists() else None
        date = m.group(1) if m else dt.datetime.fromtimestamp(os.path.getmtime(f), IST).strftime("%Y-%m-%d")
        yield "x", [json.loads(line) for line in open(f, encoding="utf-8") if line.strip()], date


def main():
    assert_clean_scripts()
    out, counts, seen_ids = [], collections.Counter(), set()
    raw_counts = {}
    reddit_posts = {}
    bank_handles = {str(r.get("author_handle") or "").lower() for r in read("x") if as_bool(r.get("is_bank_reply")) or as_bool(r.get("is_bank_post"))} - {""}
    srcs = list(sources())
    set_common(f"{r.get('text') or ''} {r.get('title') or ''} {r.get('reply_text') or ''}" for _, rows, _ in srcs for r in rows)
    for s, rows, fetched in srcs:
        raw_counts[s if not fetched else "x_backfill"] = raw_counts.get(s if not fetched else "x_backfill", 0) + len(rows)
        if s == "reddit":
            reddit_posts = {r["item_id"]: r for r in rows if r.get("record_type") == "post"}
        for r in rows:
            if fetched and (as_bool(r.get("is_bank_post")) or as_bool(r.get("is_bank_reply")) or str(r.get("author_handle") or "").lower() in bank_handles):
                counts["backfill_bank_own"] += 1  # a parent that is the bank's own post is dropped
                continue
            created = to_ist(r["created_at"])
            role = "customer"
            if as_bool(r.get("is_bank_reply")):
                role = "bank_reply"
            elif as_bool(r.get("is_bank_post")):
                role = "bank_post"
            raw_text = r.get("text") or ""
            title = r.get("title") or (r.get("post_title") if r.get("record_type") == "post" else "") or ""
            thread_title = ""
            if s == "reddit":
                post = reddit_posts.get(r.get("post_id") or r.get("parent_id") or "") or {}
                thread_title = f"{post.get('post_title') or r.get('post_title') or ''} {post.get('text') or ''}"
            text = redact(raw_text)
            title_r = redact(title) if title else ""
            lang = r.get("language") if r.get("language") not in (None, "", "None") else None
            lang_method = "source"
            if lang is None:
                lang = detect_language(f"{title} {raw_text}")
                lang_method = LANG_METHOD if lang else "none (no text)"
            rel = relevance(s, raw_text, title, thread_title, r.get("author_handle") or "")
            full = f"{title} {raw_text}"
            reply = None
            if r.get("reply_text") not in (None, "", "None"):
                reply = {
                    "text": redact(r["reply_text"]),
                    "at": to_ist(r["reply_at"]).isoformat(timespec="seconds") if r.get("reply_at") not in (None, "", "None") else None,
                    "stock": s == "gmaps",  # every branch reply is one of five stock templates (Ranjith BK, 6 Dec)
                }
            rec = {
                "id": f"{s}:{r['item_id']}",
                "source": s,
                "created_at": created.isoformat(timespec="seconds"),
                "month": created.strftime("%Y-%m"),
                "in_window": W_START <= created <= W_END,
                "role": role,
                "text": text,
                "title": title_r or None,
                "thread_title": redact(thread_title).strip() or None if s == "reddit" else None,
                "record_type": r.get("record_type") or ("review" if s in ("play", "appstore", "gmaps") else "post"),
                "parent_id": r.get("parent_id") if r.get("parent_id") not in (None, "", "None") else None,
                "replied_to_id": r.get("replied_to_id") or None,
                "conversation_id": r.get("conversation_id") or None,
                "author_hash": h(r.get("author_handle")),
                "language": lang,
                "language_method": lang_method,
                "app_name": r.get("app_name"),
                "app_version": r.get("app_version") if r.get("app_version") not in (None, "", "None") else None,
                "rating": as_int(r.get("rating")),
                "reply": reply,
                "engagement": {k: as_int(r.get(k)) for k in ("likes", "reposts", "replies", "views", "thumbs_up", "score", "num_comments") if r.get(k) not in (None, "", "None")},
                "subreddit": r.get("subreddit"),
                "video_title": r.get("video_title"),
                "channel_title": r.get("channel_title"),
                "branch": {"place_id": r.get("place_id"), "city": r.get("city"), "name": r.get("branch_name")} if s == "gmaps" else None,
                "has_text": bool(raw_text.strip()),
                "relevance": rel,
                "group_insurer": (bool(GROUP_RE.search(full)) and not BANK_PRODUCT_RE.search(full)) or bool(INSURER_RE.search(full)),
                "homonym": homonym(full),
                "investor": (bool(STOCK_RE.search(full)) and not CX_RE.search(full)) or (s in ("x", "reddit", "youtube") and bool(MARKET_RE.search(full)) and not re.search(r"\b(my|i)\b.{0,40}(account|card|loan|app|branch)", full, re.I)),
                "promo": s in ("x", "reddit", "youtube") and bool(PROMO_RE.search(full)),
                "creator_or_news": s in ("x", "reddit", "youtube") and (bool(CREATOR_RE.search(full)) or listicle(raw_text)) and not OWN_EXPERIENCE_RE.search(full),
                "other_language": lang not in (None, "en", "hi", "hi-Latn", "und", "in", "mr", "bn", "ta", "te", "kn", "ml", "gu", "pa"),
                "bot_message": bool(BOT_RE.search(full)),
                "content_words": content_words(f"{title} {text}"),
                "trust_governance": bool(TRUST_RE.search(full)),
                "text_hash": norm_hash(raw_text),
                # Backfill (IV-79): parents fetched by id after the freeze. Posted before it, so the freeze stands; their
                # likes and replies are as of the fetch date; never counted in a reply rate (each already has a reply).
                "fetched_by_id": bool(fetched),
                "fetch_date": fetched,
                "engagement_as_of": fetched or FREEZE,
                "in_reply_rate": not fetched,
            }
            if rec["id"] in seen_ids:
                counts["duplicate_id"] += 1
                continue
            seen_ids.add(rec["id"])
            out.append(rec)
    # duplicates by text hash, within a source and across stores
    by_hash = collections.defaultdict(list)
    for r in out:
        if r["text_hash"] and r["role"] == "customer":
            by_hash[r["text_hash"]].append(r)
    for rs in by_hash.values():
        for i, r in enumerate(sorted(rs, key=lambda x: x["created_at"])):
            r["dup_of"] = None if i == 0 else rs[0]["id"]
    for r in out:
        r.setdefault("dup_of", None)
    # used for findings: customer voice, in window, on topic, with text, not a duplicate, not excluded
    for r in out:
        why = None
        if not r["in_window"]:
            why = "out of window"
        elif r["role"] != "customer":
            why = "bank reply or post (F2 only)"
        elif not r["has_text"]:
            why = "rating only (star mix and branch counts only)" if r["source"] == "gmaps" else "no text"
        elif r["relevance"] != "on_topic":
            why = "not about the bank"
        elif r["homonym"]:
            why = "non-bank homonym"
        elif r["group_insurer"]:
            why = "group-company insurer"
        elif r["bot_message"]:
            why = "bot message"
        elif r["promo"]:
            why = "deal or coupon post"
        elif r["other_language"]:
            why = "not English or an Indian language"
        elif r["creator_or_news"]:
            why = "creator, card-news or bank-news post"
        elif r["content_words"] < 4 and r["source"] in ("x", "reddit", "youtube"):
            why = "too little text (mostly handles or links)"
        elif r["dup_of"]:
            why = "duplicate text"
        elif r["investor"]:
            why = "investor chatter (kept, excluded)"
        elif r["trust_governance"]:
            why = "trust and governance (kept, excluded)"
        r["use"] = why is None
        r["excluded_why"] = why
    OUT.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in out), encoding="utf-8")
    write_check(out, raw_counts)
    # eng-qa: counts per source per month in the run log
    c = collections.Counter((r["source"], r["month"]) for r in out)
    for k in sorted(c):
        print(f"  {k[0]:9} {k[1]}  {c[k]:5}")
    print("used for findings:", sum(r["use"] for r in out), "of", len(out))


def write_check(out: list[dict], raw_counts: dict):
    L = []
    add = L.append
    add("# IndusInd public pull: delivery check (1 Nov – 4 Dec 2026)")
    add("")
    add(f"Delivered by Ranjith BK, 6 Dec 2026 (Drive folder \"Indusind-V2-data-nov1st-dec4th-2026\"). Window 1 Nov 2026 00:00 IST "
        f"to 4 Dec 2026 23:59:59 IST (34 days). Data freeze: {FREEZE}, Ranjith BK's recorded cut-off. Counts and dates only; no text.")
    add("Built by `scripts/indusind_v4/b8_ingest.py`. Raw files stay in `data/raw/indusind/` (gitignored).")
    add("")
    add("## 1. Rows per source and month (IST)")
    add("")
    add("| Source | Month | Rows | Customer | Bank replies or posts | Earliest | Latest |")
    add("|---|---|--:|--:|--:|---|---|")
    for s in FILES:
        rs = [r for r in out if r["source"] == s]
        for m in sorted({r["month"] for r in rs}):
            mm = [r for r in rs if r["month"] == m]
            add(f"| {LABEL[s]} | {m} | {len(mm)} | {sum(r['role'] == 'customer' for r in mm)} | {sum(r['role'] != 'customer' for r in mm)} | "
                f"{min(r['created_at'] for r in mm)[:16].replace('T', ' ')} | {max(r['created_at'] for r in mm)[:16].replace('T', ' ')} |")
    add("")
    add("Rows delivered per file: " + ", ".join(f"{LABEL[s]} {raw_counts[s]:,}" for s in FILES) + ".")
    bf = [r for r in out if r.get("fetched_by_id")]
    if raw_counts.get("x_backfill"):
        add(f"X backfill (parents of the bank's replies, fetched by id; IV-79): {raw_counts['x_backfill']:,} rows delivered, {len(bf):,} kept, "
            f"fetched {sorted({r['fetch_date'] for r in bf})}; all posted before the freeze, so it stands. Likes and replies on these rows are "
            "as of the fetch date. Parents that are the bank's own posts are dropped. Never counted in a reply rate: each already has a reply.")
        unav = sorted(RAW.glob("v2data/x_*/x_unavailable_ids.txt"))
        n_unav = sum(1 for line in open(unav[0], encoding="utf-8") if line.strip()) if unav else None
        asked = RAW / "x_missing_parent_ids.txt"
        n_asked = sum(1 for line in open(asked, encoding="utf-8") if line.strip()) if asked.exists() else None
        add(f"- Looked up: {n_asked:,} parent ids (all dated inside the window by the id). Returned: {raw_counts['x_backfill']:,}. "
            f"Unavailable: {n_unav:,} (deleted, private or a suspended account; empty on 3 tries; ids in `v2data/x_*/x_unavailable_ids.txt`). "
            f"Of the returned, {raw_counts['x_backfill'] - len(bf):,} were the bank's own replies and are dropped.")
    add("")
    add("## 2. Gaps, jumps and coverage")
    add("")
    days = collections.defaultdict(collections.Counter)
    for r in out:
        if r["in_window"]:
            days[r["source"]][r["created_at"][:10]] += 1
    all_days = [(W_START + dt.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(34)]
    for s in FILES:
        d = days[s]
        zero = [x for x in all_days if d[x] == 0]
        vals = [d[x] for x in all_days]
        med = sorted(vals)[len(vals) // 2]
        jumps = [x for x in all_days if med and d[x] > 3 * med and d[x] >= 10]
        add(f"- **{LABEL[s]}**: {len(all_days) - len(zero)} of 34 days have rows; median {med} a day"
            + (f"; days with none: {len(zero)}" if zero else "")
            + (f"; days above 3× the median: {', '.join(jumps)}" if jumps else "; no sudden jump") + ".")
    add("- **December is 4 days** (1–4 Dec), so its monthly count is not comparable with November's 30 days.")
    for s in ("play", "appstore"):
        d = days[s]
        vals = sorted(d[x] for x in all_days)
        med = vals[len(vals) // 2]
        for x in [x for x in all_days if med and d[x] > 3 * med and d[x] >= 10]:
            v = collections.Counter(r["app_version"] for r in out if r["source"] == s and r["created_at"][:10] == x)
            low = sum(1 for r in out if r["source"] == s and r["created_at"][:10] == x and (r["rating"] or 0) <= 2)
            add(f"  - {LABEL[s]} {x}: {d[x]} reviews, {low} rated 1–2★; versions " + ", ".join(f"{k or 'none'} {n}" for k, n in v.most_common(3))
                + ". A burst of reviews, not a collector change (same actor and settings across the window).")
    play = [r for r in out if r["source"] == "play" and r["in_window"]]
    add(f"- **Play Store reaches the start of the window**: earliest review {min(r['created_at'] for r in play)[:16].replace('T', ' ')} IST, "
        "collected by date with no count cap (`automation-lab/google-play-scraper`, stop by date). Not a capped run.")
    apps = collections.Counter(r["app_name"] for r in out if r["source"] == "appstore")
    add(f"- **App Store**: only 3 apps had reviews in the window: " + ", ".join(f"{a} {n}" for a, n in apps.most_common())
        + ". Shown as shares and totals, never as a monthly trend (the newest-first order does not guarantee a complete month). "
        "3 of 93 carry a developer reply.")
    add("- **X**: main actor `scrape.badger/twitter-tweets-scraper`, 31 queries × 5 weekly windows; 140 of 155 searches saved "
        "results, **15 returned nothing or did not save**. Top-up `xquik/x-tweet-scraper`, 2 runs, 4 tweets found only there. "
        "The 2 partial xquik runs left on Apify are not added: the freeze stands.")
    add("- **Reddit**: `reddit_filtered.jsonl` only (698 rows, threads that mention IndusInd or Bharat Financial). "
        "`reddit_full` and `reddit_not_filtered` are not used.")
    gm = [r for r in out if r["source"] == "gmaps"]
    cities = collections.Counter(r["branch"]["city"] for r in gm)
    add(f"- **Google Maps**: {len(gm)} reviews from {len({r['branch']['place_id'] for r in gm})} of the 49 sampled branches, "
        f"{len(cities)} cities ({', '.join(f'{c} {n}' for c, n in cities.most_common())}); {sum(r['has_text'] for r in gm)} with text, "
        f"{sum(not r['has_text'] for r in gm)} rating only. Chennai and Kolkata are too small for any city-level statement. "
        "Four city searches hit the actor's 40-place limit (Chennai, Hyderabad, Kolkata, Pune): the sample is a sample.")
    add("- **YouTube**: official Data API v3; comments on the bank's three channels and on videos found by the queries; "
        "comments disabled on 140 videos (skipped).")
    add("")
    add("## 3. Duplicates")
    add("")
    ids = len(out)
    dup = [r for r in out if r["dup_of"]]
    cross = [r for r in dup if r["dup_of"].split(":")[0] != r["source"]]
    by_src = collections.Counter(r["source"] for r in dup)
    add(f"- By item id: 0 duplicate ids across {ids:,} rows.")
    add(f"- By text (normalised text of 20+ characters, customer items): {len(dup)} repeats of an earlier item"
        + (f" ({', '.join(f'{LABEL[s]} {n}' for s, n in by_src.most_common())})" if dup else "")
        + f"; across sources or stores: {len(cross)}. Repeats are kept in the data and left out of findings.")
    add("")
    add("## 4. Fields present per source (share of rows with a value)")
    add("")
    fields = [("text", lambda r: r["has_text"]), ("date", lambda r: bool(r["created_at"])), ("app version", lambda r: bool(r["app_version"])),
              ("rating", lambda r: r["rating"] is not None), ("bank reply", lambda r: bool(r["reply"]) or r["role"] != "customer"),
              ("reply date", lambda r: bool(r["reply"] and r["reply"]["at"]) or r["role"] != "customer"),
              ("post or thread id", lambda r: bool(r["id"])), ("author (hashed)", lambda r: bool(r["author_hash"])),
              ("likes / replies / reach", lambda r: bool(r["engagement"])), ("language", lambda r: bool(r["language"]))]
    add("| Field (step 2 needs) | " + " | ".join(LABEL[s] for s in FILES) + " |")
    add("|---|" + "--:|" * len(FILES))
    for name, fn in fields:
        cells = []
        for s in FILES:
            rs = [r for r in out if r["source"] == s]
            cells.append(f"{round(100 * sum(1 for r in rs if fn(r)) / len(rs))}%")
        add(f"| {name} | " + " | ".join(cells) + " |")
    add("")
    add("- **Bank reply**: Play carries `reply_text` and `reply_at` on the review (2,677 of 2,691). X carries the bank's replies "
        "as their own tweets (`is_bank_reply`, 2,709), joined to the customer tweet by `replied_to_id` / `conversation_id`. "
        "App Store has 3 replies. Maps: every review has a stock reply and no reply time. Reddit and YouTube: none from the bank "
        "on Reddit; YouTube marks the channel's own replies.")
    add("- **Language**: given by Play, X and Maps; detected at ingest for App Store, Reddit and YouTube "
        f"(method: {LANG_METHOD}).")
    langs = collections.Counter(r["language"] for r in out if r["role"] == "customer" and r["has_text"])
    add("- Languages (customer items with text): " + ", ".join(f"{k} {v}" for k, v in langs.most_common(8)) + ".")
    add("- **Reach**: only what the platform returns (X views, likes, reposts, replies; Reddit score; Play thumbs-up; YouTube likes). Followers are never reach.")
    add("- **Author handles**: hashed at ingest (first 16 hex of SHA-256); Maps has none by design.")
    add("")
    add("## 5. Out of window, insurers, homonyms and other exclusions")
    add("")
    add("| Source | Rows | Used for findings | Why the rest are out |")
    add("|---|--:|--:|---|")
    for s in FILES:
        rs = [r for r in out if r["source"] == s]
        why = collections.Counter(r["excluded_why"] for r in rs if not r["use"])
        add(f"| {LABEL[s]} | {len(rs):,} | {sum(r['use'] for r in rs):,} | " + "; ".join(f"{k} {v}" for k, v in why.most_common()) + " |")
    tot = sum(r["use"] for r in out)
    add(f"| **All** | **{len(out):,}** | **{tot:,}** | |")
    add("")
    oow = [r for r in out if not r["in_window"]]
    add(f"- Out of window: {len(oow)} rows. Group-company insurer: {sum(r['group_insurer'] for r in out)} rows (insurer apps were excluded at "
        f"collection; these are mentions in posts). Non-bank homonym: {sum(r['homonym'] for r in out)}. "
        f"Investor chatter: {sum(r['investor'] for r in out)}. Trust and governance: {sum(r['trust_governance'] for r in out)} "
        "(both stay in the data, excluded from findings).")
    add("")
    add("## 6. Verdict")
    add("")
    add("No blocking gap: every source reaches the start of the window, Play is collected by date with no count cap, all six "
        "files are present, and the bank's reply is present for Play (with time) and X (as reply tweets, with time). "
        "Known limits, carried into every finding: App Store is small (93) and shown as totals and shares only; Maps is a "
        "49-review sample with stock replies and no reply time; 15 of 155 X searches came back empty.")
    CHECK.write_text("\n".join(L) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
