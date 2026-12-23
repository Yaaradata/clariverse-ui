"""Checks for the CSK auction brief. Exit 1 on any failure.  python scripts/csk/check_csk.py [bundle.json] [--live]

--live also fails while sample data is loaded. Run it before showing the screens to CSK.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from build_csk import HANDLE, TAMIL, open_link, risky, tidy

ROOT = Path(__file__).resolve().parents[2]
LIVE = "--live" in sys.argv
args = [a for a in sys.argv[1:] if a != "--live"]
FILE = Path(args[0]) if args else ROOT / "data" / "out" / "csk" / "bundle.json"
b = json.loads(FILE.read_text(encoding="utf-8"))
f, bad, n = b["facts"], [], 0


def ok(cond, msg):
    global n
    n += 1
    if not cond:
        bad.append(msg)


near = lambda a, c: abs(a - c) < 0.005
p, buys = f["purse"], [x for x in f["players"] if x["group"] == "buy"]
ok(near(p["start"] + p["returned"], p["entered"]), "purse: start + returned = entered")
ok(near(p["entered"] - p["spent"], p["left"]), "purse: entered - spent = left")
ok(near(sum(x["price"] for x in buys), p["spent"]), "buys add up to the spend")
ok(len(buys) == 7, "seven buys")
csk = next(t for t in f["teams"] if t["id"] == "csk")
ok(near(csk["left"], p["left"]) and csk["overseas"] == p["overseas"], "CSK is the same on the teams screen")
ok(near(csk["lost"]["returned"], p["returned"]), "Livingstone's fee is the same on both screens")
ids = set(f["sources"])
used = set(p["src"]) | {m["src"] for x in f["players"] for m in x["form"]} | {t["lost"]["src"] for t in f["teams"] if t["lost"]} | {c["src"] for c in f["contrasts"] if c["src"]} | {q["src"] for s in b["signals"] for q in s["published"]} | {i for s in b["signals"] for i in s["src"]} | {x["src"] for k in ("voices", "events") for x in f[k]} | {x["src"] for x in f["overs"]["sides"]}
ok(used <= ids, f"unknown sources {used - ids}")
ok(all(e["claim"] in ("fact", "opinion", "question", "rumour") for k in ("voices", "events") for e in f[k]), "every voice and event says what kind of claim it is")
kinds = [s["kind"] for s in b["signals"] if s["main"]]
ok(sorted(kinds) == ["explain", "hold", "make"], "the three lead signals are one explain, one make, one hold")

# Copy rules: the screens' own text and the bundle's
copy = re.sub(r"https?://[^\"]+", "", json.dumps({**b, "fan": None}, ensure_ascii=False))
code = "\n".join(x.read_text(encoding="utf-8") for d in ("components/csk", "app/csk-pulse", "lib/csk") for x in (ROOT / "frontend" / d).rglob("*.ts*"))
banned = ["Rangu", "Radhakrishnan", "Ranjith", "Usha", "Rupa", "ChatGPT", "Claude", "hypothesis", "playoff", "14.2", "very ordinary", "yellow army", "at risk", "CSK fans think", "sentiment", "overlooked", "captaincy", "Pakistan"]
for w in banned:
    ok(not re.search(rf"\b{re.escape(w)}\b", copy + code, re.I), f"banned on screen: {w}")
ok("!" not in re.sub(r"https?://[^\"]+", "", copy), "no exclamation marks in the copy")
if FILE.resolve().is_relative_to(ROOT):
    ok(b["state"] != "test", "test data must not be in the repo")
if LIVE:
    ok(b["state"] == "loaded", "live: the screens still hold sample data or no data")
    if b["fan"]:
        ok(all(b["fan"]["coverage"]["periods"].values()), "live: a period has no posts at all")
        gone = [d for d in b["fan"]["coverage"]["emptyDays"] if int(d.split()[0]) >= 16]
        ok(not gone, f"live: few or no posts were collected on {gone}")
        ok(b["fan"]["coverage"]["tamilSocial"], "live: fewer than 30 Tamil or Tanglish posts on YouTube, Instagram and X")
        for s in (x for x in b["signals"] if x["main"]):
            ok(b["fan"]["signals"][s["id"]]["verdict"]["result"] != "few", f"live: {s['id']} is a lead with too few posts. Choose another in decisions.json")
            ok(s["confirmed"] is not None, f"live: nobody has confirmed or refused {s['id']} in decisions.json")
            sides = {q["side"] for q in b["fan"]["quotes"] if q["signal"] == s["id"]}
            ok(sides == {"asks", "opposite"}, f"live: {s['id']} needs a checked quote and an opposite view")
for s in b["signals"]:
    empty = [k for k in ("type", "lens", "answered", "open", "against", "stands", "again", "dropIf", "onlyUs", "call", "owner", "approval", "deadline") if not s.get(k)]
    ok(not empty, f"{s['id']}: missing {empty}")
ok(b["state"] != "sample" or not any(q.get("url") for q in b["fan"]["quotes"]), "sample posts carry no link")
if b["state"] == "waiting":
    ok(b["fan"] is None and all(s["confirmed"] is None for s in b["signals"]), "no fan figures or verdicts without a crawl")
else:
    fan = b["fan"]
    for i, s in fan["signals"].items():
        ok(sum(s["days"]) == s["posts"] == sum(s["periods"].values()), f"{i}: days and periods add up")
        ok(sum(x["n"] for x in s["sources"]) == s["posts"] == sum(x["n"] for x in s["langs"]), f"{i}: sources and languages add up")
        ok(s["spaces"]["team_community"] == s["posts"] and s["biggest"] <= s["posts"], f"{i}: CSK community count")
        if t := s.get("note"):
            ok(t["people"] >= 30 and all(0 <= x["n"] <= t["people"] for x in t["items"]), f"{i}: people in the note add up")
    if w := fan["wish"]:
        got = [x["n"] for x in w["names"]]
        ok(got == sorted(got, reverse=True) and 0 < got[0] <= w["people"], "players named before the auction: order and size")
        ok({x["buy"] for x in w["names"] if x["buy"]} == {x["id"] for x in buys}, "players named before the auction: the seven buys are marked")
        ok(all(x["name"] == next(q["name"] for q in buys if q["id"] == x["buy"]) for x in w["names"] if x["buy"]), "players named before the auction: names match the buys")
    for i, s in fan["signals"].items():
        ok(s["since"] == s["posts"] - s["periods"]["pre"] and all(x["line"] and x["url"].startswith("https://www.instagram.com/") for x in s["own"]), f"{i}: posts since the auction, and CSK's own posts have a line and a link")
    if w := fan["own"]:
        ok([x["likes"] for x in w["best"]] == sorted((x["likes"] for x in w["best"]), reverse=True) and {x["id"] for x in w["best"]} <= {x["id"] for x in buys}, "own posts: best welcomes are the buys, in order")
        ok(all(x["likes"] <= w["top"]["likes"] for x in w["best"]), "own posts: nothing beats the most-liked post")
        ok(w["best"][0]["id"] == "rana" and w["top"]["url"] == w["best"][0]["url"], "the Rana page says his welcome is the most-liked post since the auction")
        ok(w["choose"]["comments"] >= 2 * w["usual"]["comments"] > 0 and all(x["likes"] < 1.05 * w["usual"]["likes"] for x in w["choose"]["items"]), "own posts: asking fans to choose gets more comments at about usual likes")
    if w := fan["lineups"]:
        got = [x["n"] for x in w["names"]]
        ok(w["people"] >= 30 and got == sorted(got, reverse=True) and got[0] <= w["people"] and sum(got) <= 14 * w["people"], "fans' own sides: size and order")
        ok({x["buy"] for x in w["names"] if x["buy"]} == {x["id"] for x in buys}, "fans' own sides: the seven buys are marked")
    ok(all(max(m["role"], m["money"], m["lineup"]) <= m["all"] for m in fan["moved"]), "people raising a topic are part of everyone commenting")
    for t in fan["talk"]:
        ok(max(t["role"], t["money"]) <= t["any"] <= t["role"] + t["money"] and t["any"] >= 30, f"{t['team']}: role and money posts")
    ok(all(t["any"] < 30 and t["any"] <= t["of"] and t["team"] not in {x["team"] for x in fan["phases"]} for t in fan["phasesThin"]), "teams with too few phase posts")
    ok(all(not HANDLE.search(t) and not risky(t) and tidy(t) == t for q in fan["quotes"] for t in (q["text"], q["gloss"] or "")), "no handles or links in quotes")
    ok(all(q["gloss"] or (q["lang"] == "English" and not TAMIL.search(q["text"])) for q in fan["quotes"]), "every quote not in English has its meaning")
    c = fan["coverage"]
    ok(sum(x["n"] for x in c["sources"]) == c["posts"] == sum(x["n"] for x in c["langs"]) == sum(c["periods"].values()) == c["groups"]["team_community"], "coverage adds up")
    ok(all(open_link(q["url"]) == q["url"] or q["url"].startswith("https://x.com/i/status/") for q in fan["quotes"] if q.get("url")), "quote links carry nothing but the post's id")
    ok(b["state"] in ("test", "sample") or fan["hasTamil"], "no Tamil posts: the brief says do not present this as what CSK fans say")
for m in bad:
    print("FAIL", m)
print(f"CSK checks: {n - len(bad)}/{n} passed ({b['state']})")
sys.exit(bool(bad))
