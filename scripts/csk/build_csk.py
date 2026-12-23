"""CSK auction brief: build data/out/csk/bundle.json from the sourced facts and, when it exists, the fan crawl.

    python scripts/csk/build_csk.py --sample                         made-up fan data, labelled on every screen (until the crawl is ready)
    python scripts/csk/build_csk.py                                  facts only; fan slots say "waiting"
    python scripts/csk/build_csk.py --crawl D:/csk_crawl --cutoff 2026-12-23T06:00 --review D:/csk_review.csv

The crawl folder holds the CSV or JSONL files of the crawl brief (section 16 fields). Keep it outside the repo.
Only counts and approved quotes reach the bundle: no names, no handles in links, nothing flagged as abusive.
Counts are posts and comments by CSK's own fan communities unless a block says otherwise.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
import tempfile
import unicodedata
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data" / "seed" / "csk"
OUT = ROOT / "data" / "out" / "csk" / "bundle.json"
IST = timezone(timedelta(hours=5, minutes=30))
START = date(2026, 12, 1)
MIN = 30  # below this many posts we give no share and no verdict (FB-016)
FAN_SPACES = ("team_community", "rival_community", "neutral")
NOT_FANS = {"official", "media", "regional_media", "sponsor", "league"}
FANS = {"", "fan", "fan_club", "fan_meme", "search"}
VOICES = {"player", "ex_player", "pundit", "creator", "influencer", "journalist"}  # named people, never counted as fans
CLEAN = {"", "0", "0.0", "false", "no", "n", "none", "null", "nan"}
SCORECARDS = {"bcci.tv", "iplt20.com", "icc-cricket.com", "nzc.nz", "cricket.com.au"}
REPORTS = {"espncricinfo.com", "espn.com", "cricbuzz.com", "crex.com", "thesportstak.com"}
STALE = timedelta(hours=6)
# Anything that can carry a fan's name: links with or without https, emails, @handles, u/names.
HANDLE = re.compile(r"(?:https?://|www\.)\S+|[\w.+-]*@[^\s@]+|(?<![\w.])(?:[a-z0-9-]+\.)+[a-z]{2,}/\S+|(?<!\w)/?u/[\w-]+", re.I)
TANGLISH = re.compile(r"\b(semma|vera level|enna|kandippa|pasanga|machi|machan|mokka|illa|nalla|thala|thalaiva|namma|da|dei|yaaru|yaru|eppo|epdi|eppadi|ippo|venum|vendam|irukku|iruku|panna|pannu\w*|adhu|idhu|romba|varuvan\w*|sollu\w*|theriyu\w*|ivlo|evlo|avan|ivan|mudiyala)\b", re.I)
TEAMS = ("csk", "rr", "mi", "kkr", "lsg", "pbks", "rcb")


NAMES = {"youtube": "YouTube", "x": "X"}


def named(channel: str) -> str:
    return NAMES.get(channel, channel.replace("_", " ").title())


def read(name: str) -> dict:
    return json.loads((SEED / name).read_text(encoding="utf-8"))


# What can still point to a person after tidy(). A quote with any of these is refused, never guessed at.
RISK = re.compile(r"@|#\w*\d|\b[\w-]+(?:\.(?:com|in|net|org|me|tv|gg|co|io|app)\b|\s?\.\s?\w+\s?/)|\b(?:insta|instagram|ig|telegram|tg|whatsapp|snapchat|facebook|fb)\b"
                  r"|\buser\s*/|\b(?:by)?u\s*/\s*\w|[\[(]\s*(?:at|dot)\s*[\])]|(?:\d[\s().+-]*){8,}")
TAMIL = re.compile("[\u0b80-\u0bff]")


def bare(text: str) -> str:
    """Without any invisible format characters, for checking."""
    return "".join(c for c in unicodedata.normalize("NFKC", text) if unicodedata.category(c) != "Cf")


def risky(text: str, author: str = "") -> str | None:
    """Why a quote cannot be shown, if anything in it may point to a person."""
    low = bare(text).lower()
    if m := RISK.search(low):
        return f"it may name an account ({m[0].strip()})"
    who = bare(author).strip().lstrip("@").lower()
    return "it holds its author's name" if len(who) >= 3 and who in low else None


def tidy(text: str) -> str:
    """A quote as shown: look-alike letters made plain, hidden characters, handles and links taken out."""
    keep = "\u200c\u200d" if TAMIL.search(text) else ""  # Tamil can need its joiners
    plain = "".join(c for c in unicodedata.normalize("NFKC", text) if c in keep or unicodedata.category(c) != "Cf")
    return re.sub(r"\s+", " ", HANDLE.sub("", plain)).strip()


def on(url: str, sites: set[str]) -> bool:
    """Whether a link is on one of these sites or their subdomains."""
    u = urlsplit(url)
    h = (u.hostname or "").lower()
    return u.scheme == "https" and "@" not in u.netloc and any(h == x or h.endswith("." + x) for x in sites)


def matcher(terms: list[str]) -> re.Pattern:
    """Whole words for Latin script; plain substring for Tamil, where word endings change."""
    parts = [re.escape(t) if re.search(r"[^\x00-\x7f]", t) else rf"(?<![\w.]){re.escape(t)}(?!\w)" for t in terms]
    return re.compile("|".join(parts), re.I)


def truthy(v) -> bool:
    return str(v).strip().lower() in {"1", "true", "yes", "y"}


def listed(v) -> list[str]:
    if isinstance(v, list):
        return [str(x).lower() for x in v]
    return [x for x in re.split(r"[^a-z]+", str(v or "").lower()) if x]


def when(v) -> datetime | None:
    """Timestamps are UTC in the crawl brief; a value without an offset is read as UTC."""
    try:
        s = str(v).strip()
        d = datetime.fromtimestamp(float(s), timezone.utc) if re.fullmatch(r"\d{10}(\.\d+)?", s) else datetime.fromisoformat(s.replace("Z", "+00:00"))
    except (ValueError, TypeError):
        return None
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(IST)


def period(d: date) -> str:
    if d <= date(2026, 12, 15):
        return "pre"
    if d == date(2026, 12, 16):
        return "auction_day"
    return "reaction" if d <= date(2026, 12, 18) else "latest"


def language(text: str, given: str) -> str:
    if re.search(r"[\u0B80-\u0BFF]", text):
        return "Tamil"
    if re.search(r"[\u0900-\u097F]", text) or given == "hi":
        return "Hindi"
    if given == "ta" or TANGLISH.search(text):
        return "Tanglish"
    return "English" if given in ("", "en", "und") else "Other"


def rows(folder: Path):
    csv.field_size_limit(10**9)
    files = sorted(p for p in folder.rglob("*") if p.suffix.lower() in {".csv", ".jsonl"})
    if not files:
        sys.exit(f"No CSV or JSONL files in {folder}")
    for p in files:
        if p.stem in {"player_form", "trends", "news", "appreviews"}:
            continue
        n = 0
        with open(p, encoding="utf-8-sig", newline="") as fh:
            for r in csv.DictReader(fh) if p.suffix.lower() == ".csv" else (json.loads(x) for x in fh if x.strip()):
                n += 1
                yield p.stem, r
        print(f"  {p.name}: {n:,} rows")
        if not n:
            sys.exit(f"{p.name} is empty")


def player_form(folder: Path, facts: dict, cutoff: datetime) -> int:
    """The hand-made scorecard file. Each row with a link and a figure becomes that player's latest form."""
    n = 0
    for p in folder.rglob("player_form.*"):
        with open(p, encoding="utf-8-sig", newline="") as fh:
            for raw in csv.DictReader(fh) if p.suffix.lower() == ".csv" else (json.loads(x) for x in fh if x.strip()):
                r = {re.sub(r"\W+", "_", str(k).strip().lower()): str(v or "").strip() for k, v in raw.items() if k}
                r.setdefault("conceded", r.get("runs_conceded", ""))
                who = next((x for x in facts["players"] if x["name"].lower() == r.get("player", "").lower()), None)
                try:
                    d = datetime.fromisoformat(r.get("date", "")).date()
                except ValueError:
                    d = None
                url = r.get("url") or r.get("scorecard_url") or ""
                live = "progress" in (r.get("status", "") + r.get("result", "")).lower()
                bowl = f"{r['wickets']}/{r['conceded']}" if r.get("wickets") and r.get("conceded") else ""
                bat = r.get("runs", "") + ("*" if truthy(r.get("not_out")) and "*" not in r.get("runs", "") else "") + (f" off {r['balls']}" if r.get("balls") else "")
                if not who or not d or d < date(2026, 12, 16) or d > cutoff.date() or not on(url, SCORECARDS | REPORTS) or not (bat or bowl):
                    print(f"  player_form row skipped: {r.get('player')} {r.get('date')} (needs a known player, a date from 16 Dec to the cutoff, a link to a known scorecard site and a figure)")
                    continue
                key = f"form{n}"
                stamp = f"{d.day} {d:%b %Y}"
                facts["sources"][key] = {"label": f"Scorecard: {who['name']}, {stamp}", "kind": "scorecard" if on(url, SCORECARDS) else "reported", "url": url}
                note = "In progress" if live else f"{r['overs']} overs" if bowl and r.get("overs") else ""
                who["form"] = [m for m in who["form"] if m["date"] != stamp]
                who["form"].append({"date": stamp, "vs": r.get("opponent") or r.get("match") or "opponent to confirm", "figure": " and ".join(x for x in (bat, bowl) if x), "note": note, "src": key, "live": live})
                who["form"].sort(key=lambda m: datetime.strptime(m["date"], "%d %b %Y"), reverse=True)
                who["team"] = who["team"] or r.get("team") or None
                n += 1
    return n


def first_line(text: str) -> str:
    """The opening of one of CSK's own posts, without emoji, hashtags or decorative letters."""
    t = re.sub(r"[#@]\S+", "", unicodedata.normalize("NFKC", text))
    t = "".join(c for c in t if unicodedata.category(c)[0] in "LNMPZ" or c in "\n+=").replace("\ufe0f", "").replace("\u20e3", "")
    t = next((x.strip() for x in re.split(r"[!.?\n]", t) if len(re.findall(r"\w", x)) > 2), "")
    t = re.sub(r"\s+", " ", t).strip(" -–:|")
    return (t.split(",")[0] if len(t) > 50 else t).removesuffix(",")


def middle(xs: list):
    xs = sorted(xs)
    return 0 if not xs else (xs[(len(xs) - 1) // 2] + xs[len(xs) // 2]) / 2


class Slice:
    """Running counts for one topic."""

    def __init__(self):
        self.posts, self.people, self.threads = 0, set(), Counter()
        self.sources, self.langs, self.days, self.spaces = Counter(), Counter(), Counter(), Counter()

    def add(self, r):
        self.spaces[r["space"]] += 1
        if r["space"] != "team_community":
            return
        self.posts += 1
        self.people.add(r["who"])
        self.threads[r["key"]] += 1
        self.sources[r["channel"]] += 1
        self.langs[r["lang"]] += 1
        self.days[r["day"]] += 1


def open_link(url: str) -> str | None:
    """The original post, rebuilt from its id alone, so nothing else in the address can carry someone's name."""
    if m := re.search(r"(?:twitter|x)\.com/\w+/status/(\d+)", url, re.I):
        return f"https://x.com/i/status/{m[1]}"
    if m := re.search(r"(?:youtube\.com/watch\?(?:\S*&)?v=|youtu\.be/|youtube\.com/shorts/)([\w-]{6,})", url, re.I):
        return f"https://www.youtube.com/watch?v={m[1]}"
    if m := re.search(r"instagram\.com/(p|reel)/([\w-]+)", url, re.I):
        return f"https://www.instagram.com/{m[1].lower()}/{m[2]}/"
    if m := re.search(r"reddit\.com/r/(?!u_)(\w+)/comments/(\w+)(?:/[^/?#]*/(\w+))?", url, re.I):
        return f"https://www.reddit.com/r/{m[1]}/comments/{m[2]}/" + (f"_/{m[3]}/" if m[3] else "")
    return None


def primary_of(r: dict, teams: list[str]) -> str:
    return str(r.get("team_primary") or (teams[0] if len(teams) == 1 else "several" if teams else "none")).upper()


def root_of(key, parents):
    seen = set()
    while key in parents and parents[key] and key not in seen:
        seen.add(key)
        key = parents[key]
    return key


def crawl(folder: Path, cutoff: datetime, spec: dict, facts: dict, dec: dict, review: Path | None) -> dict:
    sig = {s["id"]: matcher(s["terms"]) for s in spec["signals"]}
    theme = {k: matcher(v) for k, v in spec["themes"].items()}
    ppl = {p["id"]: matcher(p["terms"]) for p in facts["players"]}
    want = {}
    for q in dec["quotes"]:
        k = (str(q["channel"]).lower(), str(q["id"]))
        if k in want:
            sys.exit(f"Quote {k} is listed twice in decisions.json. Use each post once")
        want[k] = q
    for k, q in want.items():
        if q.get("signal") not in sig or q.get("side") not in ("asks", "opposite"):
            sys.exit(f"Quote {k}: signal must be one of {sorted(sig)} and side must be asks or opposite")
    S, P = defaultdict(Slice), defaultdict(Slice)
    items = defaultdict(list)  # signal -> (time, thread, goes beyond price) for posts in CSK communities
    topic = {k: matcher(v) for k, v in spec["topics"].items()}
    phase = {k: matcher(v) for k, v in spec["phases"].items()}
    former = matcher(spec["former"])
    about = defaultdict(Counter)  # player -> what the posts since the auction are about
    phases = defaultdict(Counter)  # team -> posts that name a phase of play, from 16 Dec, in its own communities
    wish = spec["wish"]
    named_before = {x["name"]: (re.compile(x["pattern"], re.I), set()) for x in wish["names"]}
    wish_from, wish_to, wish_all = datetime.fromisoformat(wish["from"]), datetime.fromisoformat(wish["to"]), set()
    notes = {s["id"]: (s["note"], set(), [(x["label"], re.compile(x["pattern"], re.I), set()) for x in s["note"]["items"]]) for s in spec["signals"] if s.get("note")}
    own_who = {k: re.compile(v, re.I) for k, v in spec["own"]["players"].items()}
    names = {k: re.compile(v, re.I) for k, v in spec["lineups"]["names"].items()}
    least, most = spec["lineups"]["size"]
    built, moved, own_posts = {}, defaultdict(lambda: defaultdict(set)), []  # line-ups by person; people by period; CSK's own Instagram posts
    talk_items, cover, rr_former, rr_about = [], defaultdict(Counter), 0, Counter()
    covered = set()  # teams whose own communities are in the crawl
    talk = defaultdict(Counter)  # team -> role / money posts from 16 Dec, in that team's own communities
    official, quotes, short = defaultdict(list), [], []
    parents, seen, skipped, total = {}, set(), Counter(), 0
    copies, blank, held, refs, odd = set(), Counter(), Counter(), Counter(), Counter()
    newest = datetime(2026, 1, 1, tzinfo=IST)
    print(f"  Scorecard rows used: {player_form(folder, facts, cutoff)}")

    def drop(key, why: str):
        """Leave a post out. An approved quote never disappears without a message."""
        if key in want:
            sys.exit(f"Quote {key} cannot be shown: {why}. Remove it from decisions.json")
        skipped[why] += 1

    for stem, raw in rows(folder):
        r = {str(k).strip().lower(): v for k, v in raw.items() if k}
        channel, rid = str(r.get("channel") or stem).lower(), str(r.get("id") or "")
        text = f"{r.get('title') or ''} {r.get('text') or ''}".strip()
        at = when(r.get("created_at"))
        key = (channel, rid)
        if not rid or not text or not at:
            skipped["no id, text or time"] += 1
            continue
        if key in seen:
            skipped["duplicate"] += 1
            continue
        seen.add(key)
        parents[key] = (channel, str(r["parent_id"])) if r.get("parent_id") else None
        if at.date() < START or at > cutoff:
            drop(key, "outside the dates")
            continue
        newest = max(newest, at)
        blank.update(k for k in ("author", "url", "parent_id", "teams", "team_primary", "audience", "language", "account_group", "toxicity_flag") if k not in r)
        refs[str(r.get("ref_code") or "").upper()] += 1
        copy_of = re.sub(r"\W+", " ", text).strip().lower()
        if len(copy_of) >= 80:  # the same long text again is a repost; short replies can match by chance
            if (channel, copy_of) in copies:
                drop(key, "copied text")
                continue
            copies.add((channel, copy_of))
        teams = listed(r.get("teams")) or [t for t in TEAMS if stem.lower().startswith(t + "_")]
        where = re.sub(r"[\s-]+", "_", str(r.get("audience") or "").strip().lower())
        hits = [i for i, m in sig.items() if m.search(text)]
        side = {k for k, m in names.items() if m.search(text)}
        if least <= len(side) <= most:
            hits += [s["id"] for s in spec["signals"] if s.get("rule") == "lineup"]
        else:
            side = set()
            hits = [i for i in hits if i not in {s["id"] for s in spec["signals"] if s.get("rule") == "lineup"}]
        if truthy(r.get("is_official")) or truthy(r.get("is_csk_reply")) or where == "official":
            if "csk" in teams and at.date() >= date(2026, 12, 16):
                for i in hits:
                    official[i].append((at.date().isoformat(), channel))
            if primary_of(r, teams) == "CSK" and channel == "instagram" and str(r.get("account") or "") == spec["own"]["account"]:
                own_posts.append((at, int(float(r.get("likes") or 0)), int(float(r.get("comments") or 0)), unicodedata.normalize("NFKC", text), str(r.get("url") or "")))
            if key in want:
                drop(key, "an official post")
            continue
        kind = re.sub(r"[^a-z0-9]+", "_", str(r.get("account_group") or "").lower()).strip("_")
        kind = kind if kind in NOT_FANS | VOICES | FANS else kind.replace("former", "ex").removesuffix("s")
        if kind not in FANS:
            if kind not in NOT_FANS | VOICES:
                odd[f"account_group {kind}"] += 1
            drop(key, "press or sponsor" if kind in NOT_FANS else "player, pundit or creator" if kind in VOICES else "an account type we do not know")
            continue
        if "toxicity_flag" not in r:
            sys.exit(f"{stem} has no toxicity_flag column. Without it we cannot keep abusive posts off the screens")
        flag = str(r.get("toxicity_flag") or "").strip().lower()
        if flag not in CLEAN:
            if not truthy(flag):
                odd[f"toxicity_flag {flag}"] += 1
            drop(key, "flagged as abusive")
            continue
        total += 1
        held[f"{primary_of(r, teams)} · {named(channel)} · {period(at.date())}"] += 1
        space = where if where in FAN_SPACES else "unknown"
        primary = str(r.get("team_primary") or (teams[0] if len(teams) == 1 else "")).lower()
        row = {"key": key, "channel": channel, "space": space, "day": at.date(), "lang": language(text, str(r.get("language") or "").lower()[:3].strip()),
               "who": hashlib.sha256(f"{channel}|{r.get('author') or rid}".encode()).hexdigest()[:16]}
        if space == "team_community" and not primary and len(teams) > 1:
            space = row["space"] = "unknown"  # several teams and no main one: not a CSK community
        own = space == "team_community"
        role, money = bool(theme["role"].search(text)), bool(theme["money"].search(text))
        if own and primary in TEAMS and at.date() >= date(2026, 12, 16):
            covered.add(primary)
            phases[primary]["posts"] += 1
            talk[primary]["any"] += role or money
            talk[primary]["role"] += role
            talk[primary]["money"] += money
            if primary == "csk" and (role or money):
                talk_items.append((key, role))
            named_phases = [k for k, m in phase.items() if m.search(text)]
            phases[primary]["any"] += bool(named_phases)
            phases[primary].update(named_phases)
            if primary == "rr" and former.search(text):
                rr_former += 1
                rr_about.update(k for k, t in topic.items() if t.search(text))
        if "csk" not in teams:
            if key in want:
                drop(key, "not about CSK")
            continue
        # A CSK community is one whose own team is CSK; another team's space counts as a rival space.
        if own and primary and primary != "csk":
            row["space"] = "rival_community"
        cover["groups"][row["space"]] += 1
        if row["space"] == "team_community":
            cover["sources"][channel] += 1
            cover["langs"][row["lang"]] += 1
            cover["days"][at.date()] += 1
            if at.date() < date(2026, 12, 16):
                cover["before"].update({"role": role, "money": money, "any": role or money})
            cover["periods"][period(at.date())] += 1
            for k, yes in (("all", True), ("role", "missing-role" in hits), ("money", "purse-again" in hits), ("lineup", bool(side))):
                if yes:
                    moved[period(at.date())][k].add(row["who"])
            if side and at.date() >= date(2026, 12, 16) and (row["who"] not in built or built[row["who"]][0] <= at):
                built[row["who"]] = (at, side)  # a person's latest line-up only
            cover["tamil"][channel] += row["lang"] in ("Tamil", "Tanglish")
        if row["space"] == "team_community":
            if wish_from <= at < wish_to:
                wish_all.add(row["who"])
                for m, who in named_before.values():
                    if m.search(text):
                        who.add(row["who"])
            for note, everyone, parts in notes.values():
                if at.date().isoformat() >= note.get("from", "") and ("in" not in note or str(r.get("parent_id")) in note["in"]):
                    everyone.add(row["who"])
                    for _, m, who in parts:
                        if m.search(text):
                            who.add(row["who"])
        for i in hits:
            S[i].add(row)
            if row["space"] == "team_community":
                items[i].append((at, key, not theme["price"].search(text)))
            if row["space"] == "team_community" and at.date() >= date(2026, 12, 16):
                if review and 20 <= len(text) <= 160:
                    short.append((i, channel, rid, row["lang"], at.date().isoformat(), int(float(r.get("likes") or 0)), text))
        for i, m in ppl.items():
            if m.search(text):
                P[i].add(row)
                if row["space"] == "team_community" and at.date() >= date(2026, 12, 16):
                    about[i].update(k for k, t in topic.items() if t.search(text))
        if key in want:
            q = want[key]
            if not str(q.get("checkedBy") or "").strip():
                sys.exit(f"Quote {key} needs checkedBy in decisions.json: a person reads every quote before it is shown")
            clean, gloss, lang = tidy(text), tidy(str(q.get("gloss") or "")), q.get("lang") or row["lang"]
            if not clean:
                sys.exit(f"Quote {key} has no words left once links and handles are taken out")
            why = risky(clean, str(r.get("author") or "")) or risky(gloss)
            if why:
                sys.exit(f"Quote {key} cannot be shown: {why}. Choose another")
            if (lang != "English" or TAMIL.search(clean)) and not gloss:
                sys.exit(f"Quote {key} is not all in English. Add its English meaning as gloss in decisions.json")
            if lang == "English" and not q.get("lang"):
                print(f"  Quote {key} is read as English. If it is not, set lang and gloss")
            if q["signal"] not in hits:
                print(f"  Check quote {key}: it does not use the words tracked for {q['signal']}")
            quotes.append({"signal": q["signal"], "side": q["side"], "text": clean, "gloss": gloss or None, "lang": lang, "space": row["space"], "source": named(channel), "date": f"{at.day} {at:%b %Y}", "url": open_link(str(r.get("url") or ""))})

    if not total:
        sys.exit("The crawl has no usable fan posts")
    if cutoff - newest > STALE:
        sys.exit(f"The newest post is from {newest:%d %b %H:%M} IST, long before the cutoff of {cutoff:%d %b %H:%M}. Set --cutoff to when the crawl really ended")
    missing = set(want) - seen
    if missing:
        sys.exit(f"Approved quotes not in the crawl: {sorted(missing)}")
    days = [START + timedelta(n) for n in range((cutoff.date() - START).days + 1)]

    full = [d for d in days if d < cutoff.date() or cutoff.hour >= 23]  # an unfinished last day is not judged
    usual = sorted(cover["days"][d] for d in full if d >= date(2026, 12, 16))
    usual = usual[len(usual) // 2] if usual else 0
    gaps = [d for d in full if not cover["days"][d] or (d >= date(2026, 12, 16) and cover["days"][d] < usual / 5)]

    def fan(s: Slice) -> dict:
        threads = Counter()
        for k, n in s.threads.items():
            threads[root_of(k, parents)] += n
        by = Counter()
        for d, n in s.days.items():
            by[period(d)] += n
        return {"posts": s.posts, "people": len(s.people), "threads": len(threads), "biggest": max(threads.values(), default=0),
                "sources": [{"name": named(k), "n": n} for k, n in s.sources.most_common()], "langs": [{"name": k, "n": n} for k, n in s.langs.most_common()],
                "days": [s.days[d] for d in days], "periods": {k: by[k] for k in ("pre", "auction_day", "reaction", "latest")},
                "spaces": {k: s.spaces[k] for k in (*FAN_SPACES, "unknown")}}

    def judge(s: dict, posts: list, talked: list) -> tuple[str, str]:
        """The signal's own test on the posts given."""
        t = s["test"]
        since = [x for x in posts if x[0].date() >= date(2026, 12, 16)]
        if t["type"] == "role_share":
            a, b = len(talked), sum(x[1] for x in talked)
            if a < MIN:
                return "few", f"{a} posts on role or money. We need at least {MIN}"
            return "yes" if b / a >= t["min"] else "no", f"{b:,} of {a:,} posts on role or money mention the role · {b / a:.0%}"
        if t["type"] == "rise":
            if cutoff.date() <= date(2026, 12, 21):
                return "few", "20 and 21 Dec are not complete yet"
            gone = [d.day for d in gaps if 18 <= d.day <= 21]
            if gone:
                return "few", f"Few or no posts were collected on {' or '.join(map(str, gone))} Dec, so we cannot say"
            a, b = (sum(x <= p[0].day <= x + 1 for p in posts) / 2 for x in (18, 20))
            return "yes" if b >= t["min"] * max(a, 1) else "no", f"{b:,.0f} posts a day on 20 and 21 Dec, {a:,.0f} a day on the two days before"
        if t["type"] == "beyond_price":
            a, b = len(since), sum(x[2] for x in since)
            if a < MIN:
                return "few", f"{a} fan posts since the auction. We need at least {MIN}"
            return "yes" if b / a >= t["min"] else "no", ("Enough of the talk since the auction is about his cricket" if s["id"] == "veer" else f"{b:,} of {a:,} posts since the auction are about more than his fee") if b / a >= t["min"] else "Too little of the talk since the auction is about his cricket"
        return ("yes" if len(posts) >= t["min"] else "few"), f"{len(posts):,} fan posts in CSK communities"

    def without_biggest(xs: list, at: int) -> list:
        roots = [root_of(x[at], parents) for x in xs]
        big = Counter(roots).most_common(1)[0][0] if roots else None
        return [x for x, k in zip(xs, roots) if k != big]

    def verdict(s: dict, f: dict) -> dict:
        posts = items[s["id"]]
        rest = without_biggest(posts, 1)
        if len(posts) < MIN:
            return {"result": "few", "detail": f"{len(posts)} fan posts. We need at least {MIN}", "holds": False}
        if len(rest) < MIN:
            return {"result": "few", "detail": f"One thread holds {f['biggest']} of {f['posts']} posts", "holds": False}
        full, detail = judge(s, posts, talk_items)
        kept, _ = judge(s, rest, without_biggest(talk_items, 0))
        if full == "yes" and kept != "yes":
            return {"result": "no", "detail": f"{detail}. It rests on one thread", "holds": False}
        return {"result": full, "detail": detail, "holds": kept == full}

    def confidence(f: dict, v: dict) -> dict:
        """How far to trust the reading: plain checks, not a model score. A part-collected crawl is never "High"."""
        checks = [(f["posts"] >= 100, "100 posts or more"), (f["threads"] >= 20, "20 threads or more"), (len(f["sources"]) >= 3, "Three sources or more"),
                  (any(x["name"] in ("Tamil", "Tanglish") for x in f["langs"]), "Tamil or Tanglish posts"), (v["holds"], "Still true without the busiest thread")]
        if dec.get("partial"):
            checks.append((False, "Every post was collected"))
        got = sum(c for c, _ in checks)
        return {"level": "Too few posts" if v["result"] == "few" else "High" if got == len(checks) else "Medium" if got >= 3 else "Low", "met": [t for c, t in checks if c], "missing": [t for c, t in checks if not c]}

    def around(s: dict) -> dict | None:
        """Equal 24-hour windows either side of a dated moment."""
        if not s.get("moment"):
            return None
        at = datetime.fromisoformat(s["moment"]["at"])
        day = timedelta(days=1)
        if at + day > cutoff:
            return None  # an unfinished window is not compared
        got = [x[0] for x in items[s["id"]]]
        return {"what": s["moment"]["what"], "when": s["moment"]["when"], "before": sum(at - day <= t < at for t in got), "after": sum(at <= t < at + day for t in got)}

    def player(i: str) -> dict:
        f = fan(P[i])
        since = sum(f["periods"][k] for k in ("auction_day", "reaction", "latest"))
        form = next(p["form"] for p in facts["players"] if p["id"] == i)
        a = about[i]
        top = max(("cricket", "price", "welcome"), key=lambda k: a[k])
        if since < MIN:
            says, match = "few", "few"
        else:
            says = top if a[top] else "other"
            match = "none" if not form else "yes" if says == "cricket" else "no"
        return {"posts": f["posts"], "since": since, "cricket": a["cricket"], "price": a["price"], "says": says, "match": match, "best": (own_of(i) or [None])[0]}

    def post(x) -> dict:
        return {"date": f"{x[0].day} Dec", "line": first_line(x[3]), "likes": x[1], "comments": x[2], "url": x[4]}

    def own_of(i: str) -> list[dict]:
        """CSK's own Instagram posts about one player since the auction, best liked first. A post naming several is no one's."""
        mine = [x for x in own_posts if x[0].date() >= date(2026, 12, 16) and [k for k, m in own_who.items() if m.search(x[3])] == [i]]
        return [post(x) for x in sorted(mine, key=lambda x: -x[1])]

    def own() -> dict | None:
        """What CSK's own Instagram posts showed. None when the crawl holds too few to say what is usual."""
        if len(own_posts) < MIN:
            return None
        chosen = []
        for c in spec["own"]["choose"]:
            got = [x for x in own_posts if x[0].date().isoformat() == c["date"] and c["match"].lower() in x[3].lower()]
            if len(got) != 1:
                sys.exit(f"signals.json own.choose: {c['match']} on {c['date']} matches {len(got)} posts")
            chosen.append((c["label"], got[0]))
        rest = [x for x in own_posts if x not in [x for _, x in chosen]]
        after = [x for x in own_posts if x[0].date() >= date(2026, 12, 16)]
        top = max(after, key=lambda x: x[1]) if after else None
        best = [{"id": p["id"], "name": p["name"], **own_of(p["id"])[0]} for p in facts["players"] if p["group"] == "buy" and own_of(p["id"])]
        return {"posts": len(own_posts), "usual": {"likes": round(middle([x[1] for x in rest])), "comments": round(middle([x[2] for x in rest]))},
                "best": sorted(best, key=lambda x: -x["likes"]), "top": post(top) if top else None,
                "choose": {"comments": round(middle([x[2] for _, x in chosen])), "items": sorted(({**post(x), "label": k} for k, x in chosen), key=lambda x: -x["comments"])}}

    buyers = {k: next((p["id"] for p in facts["players"] if p["group"] == "buy" and p["name"] == k), None) for k in names}
    lineups = {"people": len(built), "names": sorted(({"name": k, "n": sum(k in x for _, x in built.values()), "buy": buyers[k]} for k in names), key=lambda x: -x["n"])}
    shown = own()
    chosen = [{k: v for k, v in x.items() if k != "label"} for x in shown["choose"]["items"]] if shown else []
    signals = {}
    for s in spec["signals"]:
        f = fan(S[s["id"]])
        offs = Counter(official[s["id"]])
        v = verdict(s, f)
        signals[s["id"]] = {**f, "verdict": v, "confidence": confidence(f, v), "around": around(s), "since": sum(f["periods"][k] for k in ("auction_day", "reaction", "latest")), "own": own_of(s["player"])[:3] if s.get("player") else chosen[:3] if s.get("rule") == "lineup" else [], "official": [{"date": d, "channel": named(c), "n": n} for (d, c), n in sorted(offs.items())[:6]]}
        if s["id"] in notes and len(notes[s["id"]][1]) >= MIN:
            note, everyone, parts = notes[s["id"]]
            signals[s["id"]]["note"] = {"title": note["title"], "people": len(everyone), "items": [{"name": k, "n": len(who)} for k, _, who in parts], "where": note["where"], "say": note["say"]}
    buy = {x["name"]: x.get("buy") for x in wish["names"]}
    ranked = sorted(({"name": k, "n": len(who), "buy": buy[k]} for k, (_, who) in named_before.items()), key=lambda x: -x["n"])
    if review:
        with open(review, "w", encoding="utf-8-sig", newline="") as fh:
            w = csv.writer(fh)
            w.writerow(["signal", "channel", "id", "language", "date", "likes", "text"])
            for i in sig:
                w.writerows(sorted((x for x in short if x[0] == i), key=lambda x: -x[5])[:60])
        print(f"  Quotes to review: {review}")
    print("  Rows by team, source and period:")
    for k, n in sorted(held.items()):
        print(f"    {k}: {n:,}")
    if blank:
        print(f"  Fields missing in the files: {dict(blank)}")
    if not skipped["flagged as abusive"]:
        print("  No post is flagged as abusive. Check that the abuse filter was run")
    if odd:
        print(f"  Values we do not know, left out: {dict(odd)}")
    if any(refs):
        print(f"  Rows by ref_code: { {k: n for k, n in refs.items() if k} }")
    print(f"  Fan posts used: {total:,}. Left out: {dict(skipped)}")
    return {"cutoff": f"{cutoff.day} {cutoff:%b %Y}, {cutoff:%H:%M} IST", "total": total, "days": [f"{d.day} Dec" for d in days], "lastDays": round(max(0.0, (cutoff - datetime(2026, 12, 19, tzinfo=IST)).total_seconds() / 86400), 2), "hasTamil": cover["langs"]["Tamil"] > 0,
            "coverage": {"posts": sum(cover["langs"].values()), "sources": [{"name": named(k), "n": n} for k, n in cover["sources"].most_common()], "langs": [{"name": k, "n": n} for k, n in cover["langs"].most_common()],
                         "groups": {k: cover["groups"][k] for k in (*FAN_SPACES, "unknown")}, "periods": {k: cover["periods"][k] for k in ("pre", "auction_day", "reaction", "latest")},
                         "emptyDays": [f"{d.day} Dec" for d in gaps], "before": {k: cover["before"][k] for k in ("any", "role", "money")},
                         "abusive": skipped["flagged as abusive"], "tamilSocial": sum(cover["tamil"][c] for c in ("youtube", "instagram", "x")) >= MIN, "partDay": f"{cutoff:%H:%M}" if cutoff.hour < 23 else None, "partial": dec.get("partial")},
            "phases": [{"team": t, "any": phases[t]["any"], "by": [{"name": k, "n": phases[t][k]} for k in phase]} for t in ("csk", "rr") if phases[t]["any"] >= MIN],
            "phasesThin": [{"team": t, "any": phases[t]["any"], "of": phases[t]["posts"]} for t in ("csk", "rr") if t in covered and phases[t]["any"] < MIN], "former": {"n": rr_former, "about": max(topic, key=lambda k: rr_about[k]) if rr_former >= MIN and rr_about else None},
            "wish": {"people": len(wish_all), "names": ranked} if len(wish_all) >= MIN else None,
            "own": shown, "lineups": lineups if len(built) >= MIN else None,
            "moved": [{"id": k, **{t: len(moved[k][t]) for t in ("all", "role", "money", "lineup")}} for k in ("auction_day", "reaction", "latest")],
            "signals": signals, "players": {i: player(i) for i in ppl},
            "talk": [{"team": t, "any": talk[t]["any"], "role": talk[t]["role"], "money": talk[t]["money"]} for t in TEAMS if talk[t]["any"] >= MIN], "thin": [t for t in ("rr", "lsg", "pbks") if t in covered and talk[t]["any"] < MIN], "read": [t for t in TEAMS if t in covered], "quotes": quotes}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--crawl", type=Path)
    ap.add_argument("--cutoff", help="when the crawl ended, IST, such as 2026-12-23T06:00")
    ap.add_argument("--review", type=Path, help="where to write the quotes for a person to review (outside the repo)")
    ap.add_argument("--out", type=Path, default=OUT)
    ap.add_argument("--sample", action="store_true", help="fill the fan slots with labelled made-up data until the crawl is ready")
    ap.add_argument("--test", action="store_true", help="mark the bundle as test data")
    a = ap.parse_args()
    facts, spec, dec = read("facts.json"), read("signals.json"), read("decisions.json")
    if a.test:  # made-up rows never meet the real decisions
        dec = {**dec, "confirmed": {}, "answered": {}, "quotes": [], "partial": None}
    fan = None
    if a.sample:
        if a.crawl:
            sys.exit("Use --sample or --crawl, not both: made-up and real posts are never mixed")
        import make_sample

        with tempfile.TemporaryDirectory() as tmp:
            dec = make_sample.make(Path(tmp))
            fan = crawl(Path(tmp), datetime.fromisoformat(make_sample.CUTOFF).replace(tzinfo=IST), spec, facts, dec, None)
    elif a.crawl:
        if not a.cutoff:
            sys.exit("--cutoff is needed with --crawl")
        for p in (a.crawl, a.review):
            if p and ROOT in p.resolve().parents:
                sys.exit(f"{p} is inside the repo. Keep fan posts outside it")
        fan = crawl(a.crawl, datetime.fromisoformat(a.cutoff).replace(tzinfo=IST), spec, facts, dec, a.review)
    leads = dec.get("leads") or [s["id"] for s in spec["signals"] if s["main"]]
    signals = [{k: v for k, v in s.items() if k not in ("terms", "moment", "note", "rule", "player")} | {"confirmed": dec["confirmed"].get(s["id"]), "main": s["id"] in leads, "answered": dec.get("answered", {}).get(s["id"], s["answered"])} for s in spec["signals"]]
    for s in signals:
        if fan and s["confirmed"] and fan["signals"][s["id"]]["verdict"]["result"] != "yes":
            sys.exit(f"decisions.json confirms {s['id']}, but its own test does not pass: {fan['signals'][s['id']]['verdict']['detail']}")
    if not fan and any(s["confirmed"] is not None for s in signals):
        sys.exit("decisions.json confirms a signal, but there is no crawl behind it")
    for n, e in enumerate(facts["events"], 1):  # unknown times stay blank until a person records them
        e.update({"id": f"{e['stage']}-{n}", "observed": e.get("observed"), "updated": e.get("updated")})
    for x in facts["sources"].values():
        day = re.search(r"\d+ (?:Nov|Dec) 2026", x["label"]) if x["kind"] != "scorecard" else None
        x.update({"published": x.get("published") or (day[0] if day else None), "updated": x.get("updated"), "observed": x.get("observed")})
    players = [{k: v for k, v in p.items() if k != "terms"} for p in facts["players"]]
    bundle = {"state": "sample" if a.sample else "test" if a.test else "loaded" if fan else "waiting", "facts": {**facts, "players": players}, "signals": signals, "fan": fan}
    a.out.parent.mkdir(parents=True, exist_ok=True)
    a.out.write_text(json.dumps(bundle, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Wrote {a.out} ({bundle['state']})")


if __name__ == "__main__":
    main()
