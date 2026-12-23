"""Tests for build_demo1.py. Made-up rows stay in memory; nothing is written."""
import copy
import json

import build_demo1 as b

S, O = b.read(b.SEED / "starter_v5.json"), b.read(b.SEED / "overlay.json")
bad = 0


def ok(name, cond):
    global bad
    bad += not cond
    print("ok  " if cond else "FAIL", name)


def item(**k):
    return {**copy.deepcopy(O["evidence"][0]), "evidence_id": "E21", "original_checked": True, "approved_by": "reviewer", **k}


def refused(**k):
    return "E21" not in b.build(S, O, [item(**k)])[0]["evidence"]


def stops(**k):
    o = copy.deepcopy(O)
    o["stories"]["D1"].update(k.pop("story"))
    try:
        b.build(S, o, **k)
    except SystemExit:
        return True
    return False


rev, log = b.build(S, O)
fin, _ = b.build(S, O, final=True)
ok("every shipped item is usable", not log)
ok("review copy holds all 20 starter leads", all(f"E{n:02}" in rev["evidence"] for n in range(1, 21) if f"E{n:02}" not in O["leave_out"]["ids"]))
ok("final copy of unapproved leads is empty", not fin["evidence"] and not fin["reviewMode"])
ok("final copy has only sentences and facts given in overlay.json", all(
    x["statement"] == O["statements"][s["id"]].get(x["key"]) and x["facts"] == O["facts"].get(s["id"], {}).get(x["key"], []) and not x["against"]
    for s in fin["stories"] for x in s["steps"]))
ok("no left-out item is on a screen", not set(O["leave_out"]["ids"]) & set(rev["evidence"]))
B = b.read(b.ROOT / "data/out/csk/bundle.json")
flat = json.dumps(B)
ok("numbers on the picking story and the hold screen are in the dashboard file", all(f": {n}" in flat for n in (10830, 5776, 4868)))
said = json.dumps(O, ensure_ascii=False)
ok("numbers Ranjith BK corrected on 23 Dec are the ones shown", all(x in said for x in ("270 of 1,580", "168 talked", "523 of the 601", "132 posts", "About 13 a day")) and not any(x in said for x in ("1,550", "171 of", "173 posts", "About 4 a day")))
ok("every step survives in the final copy", all([x["key"] for x in s["steps"]] == b.STEPS for s in fin["stories"]))
f2, _ = b.build(S, O, [item()], final=True)
ok("checked and approved item is shown", list(f2["evidence"]) == ["E21"] and "E21" in f2["stories"][0]["steps"][0]["evidence"])
for name, k in {"unchecked": {"original_checked": False}, "check given as text": {"original_checked": "true"}, "unapproved": {"approved_by": None}, "blank approval": {"approved_by": " "},
                "undated": {"date_ist": None}, "unread translation": {"translation_checked": False}}.items():
    ok(f"final leaves out: {name}", not b.build(S, O, [item(**k)], final=True)[0]["evidence"])
for name, k in {"named fan": {"speaker_name": "Someone"}, "handle in text": {"display_text": "says @someone"}, "reddit name in original": {"original_text": "u/someone_1 said"},
                "profile link": {"url": "https://www.reddit.com/user/someone/"}, "x link with a name": {"url": "https://x.com/someone/status/1"}, "http link": {"url": "http://a.b/c"},
                "bad side": {"side": "mixed"}, "bad step": {"step": "background"}, "bad date": {"date_ist": "16 Dec"}, "no text": {"display_text": ""}}.items():
    ok(f"refused: {name}", refused(**k))
r, _ = b.build(S, O, [item(evidence_id="E01", step="reaction", display_text="New words", card_text=None)])
ok("resent lead replaces the old one, in place", r["evidence"]["E01"]["display_text"] == "New words" and r["evidence"]["E01"]["card_text"] is None and r["stories"][0]["steps"][1]["evidence"][0] == "E01")
c = {"question": "Q4", "discovery_id": "D1", "step": "reaction", "comments": 12, "people": 6, "threads": 4, "comments_without_largest": 8, "people_without_largest": 5, "threads_without_largest": 3}
ok("counts reach their step", b.build(S, O, counts=[c])[0]["stories"][0]["steps"][1]["counts"]["people"] == 6)
ok("Supported refused without counts", stops(story={"label": "supported", "checks_done": True}))
ok("Supported refused without the check", stops(story={"label": "supported"}, counts=[c]))
ok("Supported refused if one thread carries it", stops(story={"label": "supported", "checks_done": True}, counts=[{**c, "people_without_largest": 2}]))
ok("Supported accepted when met", not stops(story={"label": "supported", "checks_done": True}, counts=[c]))
ok("Early signal refused without counts", stops(story={"label": "early_signal", "people": 0}))
K = b.read(b.SEED / "source_checks.json")["items"]
q, _ = b.build(S, O, checks=K)
ok("every shipped item has a source check", set(K) - set(O["leave_out"]["ids"]) == set(q["evidence"]))
ok("only matched or corrected items count as checked", all(e["original_checked"] is (K[i]["result"] in {"matches", "corrected"}) for i, e in q["evidence"].items()))
R = O["ready"]
bk = lambda **k: b.adapt([item(**k)], R)[0]
ok("ready: side turned round in Story 2 reactions", bk(discovery_id="D2", step="reaction", side="supports")["side"] == "opposes")
ok("ready: side kept elsewhere", bk(discovery_id="D1", step="reaction", side="supports")["side"] == "supports")
ok("ready: hold items land on the hold screen", bk(discovery_id="HOLD", step="reaction", side="opposes")["step"] == "background")
ok("ready: a fan's own words are dropped", bk(speaker_type="fan_or_unknown", speaker_name=None, is_paraphrase=True, original_text="x")["original_text"] is None)
ok("ready: a repeated date leaves the text", bk(display_text="Needs a finisher (10 Dec).")["display_text"] == "Needs a finisher.")
ok("ready: never checks or approves", bk(original_checked=False, approved_by=None)["original_checked"] is False and bk(approved_by=None)["approved_by"] is None)
ok("a source check never approves", not any(e["approved_by"] for e in q["evidence"].values()) and not b.build(S, O, final=True, checks=K)[0]["evidence"])
A = lambda i, t: {"approved_by": "reviewer", "items": {i: t}}
first = next(i for i, e in q["evidence"].items() if e["original_checked"])
words = q["evidence"][first]["display_text"]
unread = next(i for i, e in q["evidence"].items() if not e["original_checked"])
ok("approval shows a checked item", list(b.build(S, O, final=True, checks=K, approvals=A(first, words))[0]["evidence"]) == [first])
ok("approval lapses when the wording changes", not b.build(S, O, final=True, checks=K, approvals=A(first, words + " more"))[0]["evidence"])
ok("approval never covers an unchecked item", not b.build(S, O, final=True, checks=K, approvals=A(unread, q["evidence"][unread]["display_text"]))[0]["evidence"])
raise SystemExit(1 if bad else 0)
