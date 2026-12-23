"""Importer test on made-up rows. Writes only to the folder given.  python scripts/csk/test_csk.py <empty folder outside the repo>"""
from __future__ import annotations

import csv
import json
import random
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path

HERE, work = Path(__file__).parent, Path(sys.argv[1])
(work / "crawl").mkdir(parents=True, exist_ok=True)
random.seed(22)
TEXT = {"role": "TEST who is the finisher now that Livingstone left", "money": "TEST why is the purse unspent", "jak": "TEST Samant Jakhar hits it long", "jakp": "TEST Jakhar for 5.2 crore",
        "ta": "TEST வெளிநாட்டு வீரர் ஏலம்", "kam": "TEST Kamboj bowled well", "veer": "TEST Veer 30 lakh price", "desh": "TEST welcome back Deshpande", "path": "TEST Pathirana gone"}
rows = []


def add(kind, day, team="csk", space="team_community", parent="", **kw):
    at = datetime(2026, 12, day, 6) + timedelta(minutes=random.randrange(600))
    rows.append({"channel": random.choice(["youtube", "instagram", "x", "reddit"]) if not parent else "reddit", "id": str(len(rows)), "created_at": at.isoformat() + "Z", "text": TEXT[kind], "author": f"a{random.randrange(400)}",
                 "parent_id": parent, "teams": json.dumps([team]), "team_primary": team, "audience": space, "language": "", "is_official": "", "toxicity_flag": "", "likes": random.randrange(50), "account_group": "", **kw})


for day in range(1, 23):
    for kind, k in (("role", 9), ("money", 14 if day in (16, 17, 20, 21) else 6), ("jak", 8 * (day > 15)), ("jakp", 3 * (day > 15)), ("ta", 3), ("kam", 2 * (day > 18)), ("veer", 5 * (day > 15)), ("desh", 5 * (day > 15)), ("path", 5)):
        for _ in range(k):
            add(kind, day)
    for team in ("lsg", "pbks", "rr", "mi"):
        for kind in ("role", "money", "money"):
            add(kind, day, team)
fans = len(rows)
add("role", 20, toxicity_flag="true")
add("jak", 17, is_official="true")
add("role", 20, account_group="media")
rows.append(dict(rows[0]))  # duplicate
add("money", 17, "csk", "neutral")
with open(work / "crawl" / "csk_all.csv", "w", encoding="utf-8", newline="") as fh:
    w = csv.DictWriter(fh, rows[0])
    w.writeheader()
    w.writerows(rows)
out = work / "bundle.json"
run = lambda *a: subprocess.run([sys.executable, *map(str, a)], capture_output=True, text=True, encoding="utf-8", errors="replace")
r = run(HERE / "build_csk.py", "--crawl", work / "crawl", "--cutoff", "2026-12-22T23:59", "--review", work / "review.csv", "--out", out, "--test")
print(r.stdout, r.stderr)
fan = json.loads(out.read_text(encoding="utf-8"))["fan"]
s = fan["signals"]
assert fan["total"] == fans + 1, (fan["total"], fans)
assert s["missing-role"]["posts"] == 22 * 12, "role posts, Tamil included; abuse, press and duplicates left out"
assert s["purse-again"]["spaces"]["neutral"] == 1 and s["purse-again"]["posts"] == 18 * 6 + 4 * 14, "neutral posts kept apart"
assert s["purse-again"]["verdict"]["result"] == "yes" and s["missing-role"]["verdict"]["result"] == "yes"
assert s["veer"]["verdict"]["result"] == "no", "price-only talk fails the test"
assert s["kamboj"]["verdict"]["result"] == "few", "eight posts give no verdict"
assert s["jakhar"]["official"] == [{"date": "2026-12-17", "channel": s["jakhar"]["official"][0]["channel"], "n": 1}]
early = {(r["channel"], r["author"]) for r in rows if r["text"] == TEXT["path"] and r["team_primary"] == "csk" and r["audience"] == "team_community" and r["created_at"] < "2026-12-16T05:30"}
named = {x["name"]: x["n"] for x in fan["wish"]["names"]}
assert named["Matheesha Pathirana"] == len(early) < 5 * 16, "each person once, and only before the auction began"
assert named["Tushar Deshpande"] == 0 and fan["wish"]["names"][0]["n"] == max(named.values()), "names from after the auction do not count"
since = [r for r in rows[:fans] if r["team_primary"] == "csk" and r["created_at"][:10] >= "2026-12-16"]
note = s["missing-role"]["note"]
assert note["people"] == len({(r["channel"], r["author"]) for r in since}) and note["items"][1]["n"] == len({(r["channel"], r["author"]) for r in since if r["text"] == TEXT["role"]}), "people in a note"

import build_csk as _B  # noqa: E402

# Own posts and fans' own sides
assert fan["own"] is None and s["jakhar"]["own"] == [], "too few own posts to say what is usual"
assert _B.first_line("Love the vibe, Nitish! \U0001f929 #WhistlePodu") == "Love the vibe, Nitish" and _B.first_line("3\ufe0f\u20e3/3\ufe0f\u20e3 Wins for Skipper") == "3/3 Wins for Skipper"
assert _B.middle([3, 1]) == 2 and _B.middle([5, 1, 3]) == 3 and _B.middle([]) == 0
assert "note" not in s["jakhar"], "no note when nobody commented under that post"
assert run(HERE / "check_csk.py", out).returncode == 0, run(HERE / "check_csk.py", out).stdout
print("CSK importer: all tests passed")

# A crawl with gaps: nothing before 16 Dec, thin rival teams, a scorecard, and posts that need care.
sys.path.insert(0, str(HERE))
import build_csk as B  # noqa: E402

gap = work / "gap"
gap.mkdir(exist_ok=True)
late = [r for r in rows if r["created_at"] >= "2026-12-16" and r["team_primary"] != "rr" and not r["toxicity_flag"]]
base = {**rows[0], "created_at": "2026-12-20T06:00:00Z", "parent_id": "", "is_official": "", "audience": "team_community", "toxicity_flag": "", "account_group": ""}
late += [{**base, "id": "h1", "channel": "reddit", "text": "TEST I agree with u/some_fan99 and @other on the finisher", "url": "https://www.reddit.com/r/csk/comments/1/x/"},
         {**base, "id": "m1", "text": "TEST Kamboj", "teams": '["rr","csk"]', "team_primary": ""}, {**base, "id": "o1", "text": "TEST Kamboj", "is_csk_reply": "true"},
         *({**base, "id": f"c{i}", "text": "TEST the finisher " + "long copied text " * 8} for i in range(2))]
fields = list(dict.fromkeys(k for r in late for k in r))
for name, data, cols in (("csk_all", late, fields), ("player_form", [{"player": "Nitish Rana", "date": "2026-12-21", "opponent": "Test XI", "runs": "40", "balls": "31", "wickets": "2", "runs conceded": "18", "overs": "4", "scorecard url": "https://www.bcci.tv/x"}, {"player": "Nobody", "date": "2026-12-21"}], ["player", "date", "opponent", "runs", "balls", "wickets", "runs conceded", "overs", "scorecard url"])):
    with open(gap / f"{name}.csv", "w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, cols)
        w.writeheader()
        w.writerows(data)
facts, spec = B.read("facts.json"), B.read("signals.json")
dec = {"confirmed": {}, "quotes": [{"channel": "reddit", "id": "h1", "signal": "missing-role", "side": "asks", "checkedBy": "test"}]}
fan = B.crawl(gap, datetime(2026, 12, 22, 18, tzinfo=B.IST), spec, facts, dec, None)
q = fan["quotes"][0]
assert "some_fan99" not in q["text"] and "other" not in q["text"] and q["url"], q
assert fan["coverage"]["periods"]["pre"] == 0 and "rr" not in fan["read"] and fan["coverage"]["partDay"] == "18:00"
assert fan["signals"]["kamboj"]["spaces"]["unknown"] == 1 and len(fan["signals"]["kamboj"]["official"]) == 1
rana = next(p for p in facts["players"] if p["id"] == "rana")["form"]
assert rana[0]["figure"] == "40 off 31 and 2/18", rana
assert B.open_link("https://x.com/someone/status/12") == "https://x.com/i/status/12" and B.open_link("https://www.reddit.com/r/u_someone/comments/1") is None
assert B.on("https://www.espn.com/x", B.REPORTS) and B.on("https://www.cricket.com.au/x", B.SCORECARDS) and B.on("https://bcci.tv", B.SCORECARDS)
for bad in ("https://cskden.in/x", "https://bcci.tv.fake.in/x", "https://bob@bcci.tv/x", "http://bcci.tv/x", "https://notbcci.tv/x"):
    assert not B.on(bad, B.SCORECARDS | B.REPORTS), bad
for raw in ("U/Some_Fan", "/u/fan", "instagram.com/some.handle", "t.me/bobfan", "www.x.com/bob", "\uff20bobfan", "@bob", "@\u200bbob", "bob@mail.com", "https://x.com/bob"):
    left = B.tidy(f"Who finishes {raw} now")
    assert left == "Who finishes now", (raw, left)
assert B.tidy("He made 3/30 and 1.5 a ball. Good.In form") == "He made 3/30 and 1.5 a ball. Good.In form"
assert B.open_link("https://www.youtube.com/watch?v=abcdefghijk&ab_channel=BobTheFan") == "https://www.youtube.com/watch?v=abcdefghijk"
assert B.open_link("https://www.reddit.com/r/csk/comments/ab1/by_bob/cd2/?utm=bob") == "https://www.reddit.com/r/csk/comments/ab1/_/cd2/"


import re  # noqa: E402

for who, yes, no in (("Deepak Chahar", ("chahar bring him back", "Dipak"), ("Rahul Chahar", "Deepak Hooda")), ("Shai Hope", ("shai hope",), ("I hope so",)), ("Trent Boult", ("bolt", "Trent"), ("revolt",)), ("Sonny Baker", ("sony", "Baker"), ("bakery",)), ("Avesh Khan", ("aavesh",), ("wavesh",))):
    m = re.compile(next(x["pattern"] for x in spec["wish"]["names"] if x["name"] == who), re.I)
    assert all(m.search(t) for t in yes) and not any(m.search(t) for t in no), who


def stops(extra, quote=None, cutoff=datetime(2026, 12, 22, 18, tzinfo=B.IST), drop_days=()):
    """The build must stop, and say why, for this data."""
    with open(gap / "csk_all.csv", "w", encoding="utf-8", newline="") as fh:
        w = csv.DictWriter(fh, fields)
        w.writeheader()
        w.writerows([r for r in late if r["created_at"][:10] not in drop_days] + extra)
    d = {**dec, "quotes": [{**dec["quotes"][0], **quote}] if quote else []}
    try:
        return B.crawl(gap, cutoff, spec, facts, d, None)
    except SystemExit as e:
        return str(e)


ask = {**base, "id": "q9", "text": "TEST who is the finisher"}
q9 = {"channel": ask["channel"], "id": "q9"}
for flag in ("abuse", "toxic", "slur", "0.93", "1", "TRUE"):
    assert "abusive" in str(stops([{**ask, "toxicity_flag": flag}], q9)), flag
for flag in ("", "0", "false", "None"):
    assert isinstance(stops([{**ask, "toxicity_flag": flag}], q9), dict), flag
assert "outside the dates" in stops([{**ask, "created_at": "2026-11-01T00:00:00Z"}], q9)
assert "official" in stops([{**ask, "is_official": "true"}], q9)
assert "not about CSK" in stops([{**ask, "teams": '["rr"]', "team_primary": "rr"}], q9)
assert "pundit" in stops([{**ask, "account_group": "pundit"}], q9)
assert "side must be" in stops([ask], {**q9, "side": "ask"}) and "signal must be" in stops([ask], {**q9, "signal": "nope"})
assert "English meaning" in stops([{**ask, "text": "TEST finisher enna illa"}], q9)
assert "newest post" in stops([], cutoff=datetime(2026, 12, 24, 6, tzinfo=B.IST))
assert stops([{**ask, "audience": "Team Community"}])["signals"]["missing-role"]["posts"] == stops([ask])["signals"]["missing-role"]["posts"]
for raw in ("insta: bobfan99", "@ bobfan99", "reddit user/bob", "u / bob", "byu/bob", "instagram . com/bob", "bobfan.com", "bobfan#1234", "bob[at]gmail.com", "98400 12345", "TestAuthor"):
    assert "cannot be shown" in str(stops([{**ask, "author": "testauthor", "text": f"TEST who is the finisher {raw}"}], q9)), raw
for raw in ("@\u200dbobfan", "@bob-fan99", "@\u0bb0\u0b9a\u0bbf\u0b95\u0bb0\u0bcd\u0baa\u0bbe\u0baa\u0bc1"):
    assert B.tidy(f"TEST finisher {raw} now") == "TEST finisher now", raw
for fine in ("3/30 off 9.4 overs, 29* off 13", "19.35 crore left", "He is good. In form too", "Big hitter in the 20th over"):
    assert not B.risky(fine), fine
assert "needs checkedBy" in stops([ask], {**q9, "checkedBy": " "})
assert "English meaning" in stops([{**ask, "text": "TEST finisher \u0baf\u0bbe\u0bb0\u0bcd"}], {**q9, "lang": "English"})
assert "English meaning" in stops([{**ask, "text": "TEST finisher yaaru varuvanga da"}], q9)
for kind in ("ex-player", "former player", "Pundits", "expert", "news", "csk_official"):
    assert "cannot be shown" in str(stops([{**ask, "account_group": kind}], q9)), kind
for kind in ("fan_club", "Fan Club", "fans", "search"):
    assert isinstance(stops([{**ask, "account_group": kind}], q9), dict), kind
try:
    B.crawl(gap, datetime(2026, 12, 22, 18, tzinfo=B.IST), spec, facts, {**dec, "quotes": [{**dec["quotes"][0], **q9}] * 2}, None)
    raise AssertionError("one post was accepted twice")
except SystemExit as e:
    assert "twice" in str(e)
one = [{**ask, "id": f"o{d}", "created_at": f"2026-12-{d}T06:00:00Z"} for d in (20, 21)]
assert stops(one, drop_days=("2026-12-20", "2026-12-21"))["signals"]["purse-again"]["verdict"]["result"] == "few"
silent = stops([{**ask, "id": "z", "created_at": "2026-12-22T11:00:00Z"}], drop_days=("2026-12-19", "2026-12-20", "2026-12-21"))
assert "20 Dec" in silent["coverage"]["emptyDays"] and silent["signals"]["purse-again"]["verdict"]["result"] == "few", silent["signals"]["purse-again"]["verdict"]
fields.remove("toxicity_flag")
for x in late + [ask]:
    x.pop("toxicity_flag")
assert "no toxicity_flag column" in stops([])
fields.append("toxicity_flag")
for x in late + [ask]:
    x["toxicity_flag"] = ""
stops([])

try:
    B.crawl(gap, datetime(2026, 12, 22, 18, tzinfo=B.IST), spec, facts, {**dec, "quotes": [{**dec["quotes"][0], "checkedBy": ""}]}, None)
    raise AssertionError("an unchecked quote was accepted")
except SystemExit:
    pass
print("CSK gaps and safety: all tests passed")

# The converter: whose page a comment sits on, who counts as a fan, and what the abuse list may and may not catch.
import convert_crawl as C  # noqa: E402

post = {"source": "youtube", "item_id": "v1", "post_id": "v1", "record_type": "post", "source_account": "Chennai Super Kings", "created_at": "2026-12-20T10:00:00+05:30", "text": "TEST video", "teams": ["csk"]}
said = {**post, "item_id": "c1", "record_type": "comment", "source_account": None, "parent_id": "v1", "text": "TEST he sat on the bench"}
raw = {r["item_id"]: r for r in (post, said, {**post, "item_id": "v2", "post_id": "v2", "source_account": "Some Creator"}, {**said, "item_id": "c2", "post_id": "v2"}, {**said, "item_id": "c3", "parent_id": "lost"},
                                 {**said, "item_id": "c4", "is_spam": True}, {**said, "item_id": "c5", "post_id": "gone"})}
got = {r["id"]: r for r in C.convert(raw)[0]}
assert got["v1"]["is_official"] and got["v2"]["account_group"] == "creator" and "c4" not in got
assert [got[k]["audience"] for k in ("c1", "c2", "c5")] == ["team_community", "neutral", "neutral"] and got["c3"]["parent_id"] == "v1"
for clean in ("benched again", "bench strength", "Been Chahar", "Gandhi", "niggle", "class act", "Chutney", "Kuthira"):
    assert not C.ABUSE.search(clean), clean
for foul in ("wtf fuck this", "bhenchod", "chutiya", "thevdiya", "ஓத்தா"):
    assert C.ABUSE.search(foul), foul
part = B.crawl(gap, datetime(2026, 12, 22, 18, tzinfo=B.IST), spec, facts, {**dec, "quotes": [], "partial": "TEST part"}, None)
assert all(x["confidence"]["level"] != "High" for x in part["signals"].values()) and part["coverage"]["partial"] and "csk" in part["read"] and "rr" not in part["read"] and "rr" not in part["thin"]
nine = "TEST Ruturaj Samson Mhatre Brevis Dube Overton Noor Kamboj "
xi = [{**base, "id": f"l{i}", "author": f"l{i}", "created_at": "2026-12-20T10:00:00Z", "text": nine + "Avesh"} for i in range(31)]
xi += [{**xi[0], "id": "l0b", "created_at": "2026-12-21T10:00:00Z", "text": nine + "Rana"}, {**xi[0], "id": "short", "author": "s", "text": "TEST Avesh and Rana"}]
fan = stops(xi)
who = {x["name"]: x["n"] for x in fan["lineups"]["names"]}
assert fan["lineups"]["people"] == 31 and who["Avesh Khan"] == 30 and who["Nitish Rana"] == 1 and fan["signals"]["fan-side"]["posts"] == 32, "each person's latest side only, and two names are not a side"
few = [{**base, "id": f"r{i}", "teams": '["rr"]', "team_primary": "rr", "text": t} for i, t in enumerate(("TEST yorker please", "TEST hello", "TEST good luck"))]
fan = stops(few)
assert [x for x in fan["phasesThin"] if x["team"] == "rr"] == [{"team": "rr", "any": 1, "of": 3}] and all(x["team"] != "rr" for x in fan["phases"]), fan["phasesThin"]
print("CSK converter: all tests passed")

# The sample goes through the same importer, is marked as sample, and cannot pass as live or mix with a crawl.
smp = work / "sample.json"
assert run(HERE / "build_csk.py", "--sample", "--out", smp).returncode == 0
assert json.loads(smp.read_text(encoding="utf-8"))["state"] == "sample"
assert run(HERE / "check_csk.py", smp).returncode == 0, run(HERE / "check_csk.py", smp).stdout
assert run(HERE / "check_csk.py", smp, "--live").returncode == 1, "sample data must fail the live check"
assert run(HERE / "build_csk.py", "--sample", "--crawl", work / "crawl", "--out", smp).returncode == 1, "sample and crawl never mix"
print("CSK sample: all tests passed")
