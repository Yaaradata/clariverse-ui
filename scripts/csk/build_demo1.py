"""Build data/out/csk/demo.json for the Demo 1 story screens (/csk-pulse-demo1).

python scripts/csk/build_demo1.py                     review copy, leads tagged "LEAD, NOT CHECKED"
python scripts/csk/build_demo1.py --ready <folder>    add 02_evidence*.json and 03_counts*.json from "2 Ready for Usha"
python scripts/csk/build_demo1.py --ready <folder> --final    meeting copy: only checked and approved items stay in the file
"""
import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
SEED = ROOT / "data/seed/csk/demo1"
OUT = ROOT / "data/out/csk/demo.json"
STEPS = ["expectation", "reaction", "emerging_opportunity", "communication", "competitive"]
TYPES = {"fan_or_unknown", "player", "coach", "former_player", "commentator", "journalist", "franchise", "league", "media_or_analyst"}
LABELS = {"supported", "early_signal", "editorial_idea"}
FIELDS = ["evidence_id", "item_id", "discovery_id", "step", "side", "speaker_type", "speaker_name", "card_text", "display_text",
          "is_paraphrase", "original_text", "translation_checked", "date_ist", "date_basis", "platform", "url", "original_checked", "approved_by"]
COUNT = ["comments", "people", "threads", "comments_without_largest", "people_without_largest", "threads_without_largest"]
HANDLE = re.compile(r"(?<!\w)@\w{2,}|(?<!\w)/?u/[\w-]{3,}|https?://|www\.", re.I)


def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def rows(folder, prefix):
    """All items of <prefix>*.json in the folder. Each file is a list, or holds one under items / evidence / counts."""
    out = []
    for f in sorted(Path(folder).glob(prefix + "*.json")):
        d = read(f)
        if isinstance(d, dict):
            d = next((d[k] for k in ("items", "evidence", "counts") if isinstance(d.get(k), list)), None)
        if not isinstance(d, list):
            raise SystemExit(f"{f.name}: expected a list of items")
        out += d
    return out


def problems(e):
    """Why an evidence item cannot be used. Empty when it can."""
    p = []
    if e.get("discovery_id") not in {"D1", "D2", "D3", "HOLD"}:
        p.append("unknown discovery_id")
    if e.get("step") not in ([*STEPS] if e.get("discovery_id") != "HOLD" else ["background"]):
        p.append("unknown step")
    if e.get("side") not in {"supports", "opposes"}:
        p.append("side must be supports or opposes")
    if e.get("speaker_type") not in TYPES:
        p.append("unknown speaker_type")
    if e.get("speaker_type") == "fan_or_unknown" and e.get("speaker_name"):
        p.append("a fan must not be named")
    if not str(e.get("display_text") or "").strip():
        p.append("no display_text")
    for k in ("card_text", "display_text", "original_text"):
        if HANDLE.search(str(e.get(k) or "")):
            p.append(f"{k} holds an account name or a link")
    u = urlsplit(str(e.get("url") or ""))
    if u.scheme != "https" or not u.netloc:
        p.append("url is not an https link")
    elif e.get("speaker_type") == "fan_or_unknown" and re.search(r"/(u|user)/|/@", u.path, re.I):
        p.append("url points to a profile")
    elif e.get("speaker_type") == "fan_or_unknown" and u.netloc.lower().endswith(("x.com", "twitter.com")) and not u.path.startswith("/i/"):
        p.append("x link holds an account name, use x.com/i/status/<id>")
    if e.get("date_ist") is not None and not re.fullmatch(r"20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])", str(e["date_ist"])):
        p.append("date_ist must be YYYY-MM-DD")
    return p


def cleared(e):
    """The display rule: checked at the original, approved, dated, and any translation read by a person."""
    return e.get("original_checked") is True and bool(str(e.get("approved_by") or "").strip()) and bool(e.get("date_ist")) \
        and e.get("translation_checked") is not False


def label_error(label, counts, checked, people=0):
    c = [x for x in counts if all(isinstance(x.get(k), int) for k in COUNT)]
    if label not in LABELS:
        return "unknown label"
    if label == "supported" and not (checked and any(
            x["people"] >= 5 and x["threads"] >= 3 and x["people_without_largest"] >= 5 and x["threads_without_largest"] >= 2 for x in c)):
        return "Supported needs 5 people in 3 threads, still true without the largest thread, and checks 1 or 2 done"
    if label == "early_signal" and people < 2 and not any(x["people"] >= 2 for x in c):
        return "Early signal needs at least 2 independent people in the counts"
    return None


def checked(items, checks):
    """Our own leads with the result of opening each source page. Approval is never set here."""
    out = []
    for e in items:
        c = checks.get(e.get("evidence_id"), {})
        ok = c.get("result") in {"matches", "corrected"}
        out.append({**e, **c.get("fix", {}), **({"original_checked": True} if ok else {})})
    return out


def approve(ev, approvals):
    """Approval counts only for an item checked at the source, in the wording that was approved."""
    for i, text in (approvals or {}).get("items", {}).items():
        if i in ev and ev[i]["original_checked"] is True and ev[i]["display_text"] == text:
            ev[i]["approved_by"] = approvals["approved_by"]


def adapt(rows_, rule):
    """Ranjith BK's evidence rows in the meaning, steps and dates the screens use. The files are not changed."""
    out = []
    for e in rows_:
        e = dict(e)
        if e.get("discovery_id") == "HOLD":
            e["step"] = "background"
        e["step"] = rule["step"].get(e.get("evidence_id"), e.get("step"))
        if [e.get("discovery_id"), e["step"]] in rule["turn_side"]:
            e["side"] = {"supports": "opposes", "opposes": "supports"}.get(e.get("side"), e.get("side"))
        # The date has its own line on the screen.
        t = re.sub(r" \(\d{1,2} \w{3}\)(?=[.:])", "", str(e.get("display_text") or ""))
        t = re.sub(r"^\((?:(Tamil), )?(?:Oct|Nov), outside window\) ", lambda m: f"({m[1]}) " if m[1] else "", t)
        e["display_text"] = re.sub(r" \(\d{1,2} \w{3}, outside window\)", "", t)
        if e.get("evidence_id") in rule["translated"]:
            e["translation_checked"] = e.get("translation_checked") or False
        if e.get("is_paraphrase") and e.get("speaker_type") == "fan_or_unknown":
            e["original_text"] = None  # a fan's own words stay in Drive
        out.append(e)
    return out


def count_rows(folder, places):
    """03_counts as rows. Q3 and Q4 are split at the auction when the file gives both halves."""
    out = []
    for f in sorted(Path(folder).glob("03_counts*.json")):
        d = read(f)
        if not isinstance(d, dict) or "questions" not in d:
            return rows(folder, "03_counts")
        for q, x in d["questions"].items():
            if q not in places:
                continue
            story, step = places[q]
            one = lambda c, s: {"question": q, "discovery_id": story, "step": s, "comments": c["relevant_comments"],
                                "people": c["different_people"], "threads": c["threads"],
                                **{f"{n}_without_largest": (c.get("without_largest_thread") or {}).get(k)
                                   for n, k in (("comments", "relevant_comments"), ("people", "different_people"), ("threads", "threads"))}}
            halves = x.get("before_and_after_auction")
            if halves:
                out += [one(halves["before_16_dec"], "expectation"), one(halves["from_16_dec"], "reaction")]
            else:
                out.append(one(x, step))
    return out


def build(starter, overlay, extra=(), counts=(), final=False, checks=None, approvals=None):
    log, ev = [], {}
    leave = set(overlay["leave_out"]["ids"])
    for e in [*checked([*starter["evidence"], *overlay["evidence"]], checks or {}), *extra]:
        i = str(e.get("evidence_id") or "")
        bad = ["no evidence_id"] if not i else problems(e)
        if i in leave:
            continue
        if bad:
            log.append(f"SKIPPED {i or '?'}: {'; '.join(bad)}")
            continue
        old = ev.get(i, {})
        new = {k: e.get(k) for k in FIELDS}
        # A resent lead with new words must not keep the old short text.
        same = old.get("display_text") == new["display_text"]
        new["card_text"] = new["card_text"] or overlay["card_text"].get(i) if (same or not old) else new["card_text"]
        new["card_text"] = overlay["short_text"].get(i, new["card_text"])
        ev[i] = new
    approve(ev, approvals)
    placed = {}
    for d, st in overlay["step_evidence"].items():
        for s, ids in st.items():
            placed[(d, s)] = [i for i in ids if i in ev]
    placed[("HOLD", "background")] = [i for i in overlay["hold"]["evidence_ids"] if i in ev]
    used = {i for ids in placed.values() for i in ids}
    for i, e in ev.items():
        if i not in used:
            placed.setdefault((e["discovery_id"], e["step"]), []).append(i)
    by_count = {}
    for c in counts:
        if (c.get("discovery_id"), c.get("step")) not in placed or not all(isinstance(c.get(k), int) for k in COUNT[:3]):
            log.append(f"SKIPPED count {c.get('question') or c}: needs discovery_id, step, comments, people, threads")
            continue
        by_count.setdefault(c["discovery_id"], []).append({"step": c["step"], **{k: c.get(k) for k in COUNT}})
    events = {x["event_id"]: x for x in starter["events"]}

    def show(ids):
        ids = [i for i in ids if not final or cleared(ev[i])]
        # Checked items first, otherwise in the order chosen.
        return sorted(ids, key=lambda i: not cleared(ev[i]))

    def facts(ids):
        keep = ("event_id", "event_date_ist", "statement", "context_limit", "official_check")
        return [{**{k: events[i][k] for k in keep}, "url": events[i]["source_urls"][0]} for i in ids
                if not final or events[i]["official_check"] is True]

    def left(event_ids, ids):
        # The same event is not listed twice when an evidence item in this step already tells it.
        return [x for x in event_ids if overlay["covered_events"].get(x) not in ids]

    stories = []
    for d in starter["discoveries"]:
        i = d["discovery_id"]
        o = overlay["stories"][i]
        steps = []
        for s in d["steps"]:
            k = s["capability"]
            ids = show(placed.get((i, k), []))
            # A sentence in overlay.json was given for this screen. One from the starter file needs evidence behind it.
            text = overlay["statements"].get(i, {}).get(k)
            if not text and not (final and not ids):
                text = s["statement"]
            if ids and not text and final:
                log.append(f"CHECK {i} {k}: approved evidence but no sentence. Add one to statements in overlay.json")
            steps.append({"key": k, "statement": text, "evidence": ids,
                          "facts": overlay["facts"].get(i, {}).get(k, []) + ([] if i in overlay["facts"] else facts(left(s["event_ids"], ids))), "against": facts(left(d["counter_event_ids"], ids)) if k == "emerging_opportunity" else [],
                          "counts": next((c for c in by_count.get(i, []) if c["step"] == k), None)})
        err = label_error(o["label"], by_count.get(i, []), o.get("checks_done"), o.get("people", 0))
        if err:
            raise SystemExit(f"{i}: {err}")
        stories.append({"id": i, "headline": d["headline"], "join_steps": d["join"]["steps"], **{k: o[k] for k in o if k not in {"checks_done", "people"}}, "steps": steps})
    h, t = overlay["hold"], overlay["thursday"]
    fx = []
    for f in t["fixtures"]:
        m = next(x for x in starter["thursday_test"]["fixtures"] if f["watch"] in x["watch"])
        fx.append({"match": f["show"], "player": f["player"], "venue": m["venue"], "start_ist": m["start_ist"]})
    hold = {k: h[k] for k in ("headline", "call", "line", "count_line", "changes_our_mind", "sides")}
    hold["evidence"] = show(placed[("HOLD", "background")])
    on = {i for s in stories for x in s["steps"] for i in x["evidence"]} | set(hold["evidence"])
    return {
        "reviewMode": not final, "opening": overlay["opening"], "footer": overlay["footer"],
        "meta": {"collection_window": starter["meta"]["collection_window"], **overlay["meta"], "as_of_ist": starter["as_of_ist"]},
        "stories": stories, "hold": hold, "close": overlay["close"],
        "thursday": {"title": t["title"], "table_title": t["table_title"], "rules": t["rules"], "date_ist": starter["thursday_test"]["date_ist"],
                     "recheck": bool(overlay["thursday"].get("rechecked_on") is None), "source_url": starter["thursday_test"]["source_url"], "fixtures": fx},
        "evidence": {i: ev[i] for i in ev if i in on},
    }, log


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    a = argparse.ArgumentParser()
    a.add_argument("--ready")
    a.add_argument("--final", action="store_true")
    a = a.parse_args()
    rule = read(SEED / "overlay.json")["ready"]
    extra = adapt(rows(a.ready, "02_evidence"), rule) if a.ready else []
    counts = count_rows(a.ready, rule["count_steps"]) if a.ready else []
    if a.ready and not extra:
        raise SystemExit("No 02_evidence*.json in that folder")
    demo, log = build(read(SEED / "starter_v5.json"), read(SEED / "overlay.json"), extra, counts, a.final, read(SEED / "source_checks.json")["items"], read(SEED / "approvals.json"))
    if a.final and demo["thursday"]["recheck"]:
        log.append("CHECK Thursday: fixtures not rechecked. Set thursday.rechecked_on in overlay.json")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(demo, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    seen = sum(e["original_checked"] is True for e in demo["evidence"].values())
    n = sum(cleared(e) for e in demo["evidence"].values())
    print("\n".join(log))
    print(f"{'FINAL' if a.final else 'REVIEW'}: {len(demo['evidence'])} evidence items, {seen} checked at the source, {n} checked and approved -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
