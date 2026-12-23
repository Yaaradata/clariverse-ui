"""Turn the raw crawl files (JSONL, as delivered on 22 Dec) into the fields build_csk.py reads.

    python scripts/csk/convert_crawl.py D:/office/CSK-crawl/raw D:/office/CSK-crawl/converted

What it decides, and how:
- audience: a comment belongs to a team's own community only if it sits on that team's own channel, page or subreddit.
  Comments under other people's videos are neutral, even when the video is about CSK.
- account_group: posts by a team are official; videos and posts by anyone else are a creator's. Comments and Reddit posts are fans'.
- parent_id: always the original post, because many replies came without the comment they answer. So a thread is one post or video.
- toxicity_flag: the crawl has none. A word list marks abusive posts. It is a rough screen, not a model, so read every quote.
- spam, as marked by the crawl, is left out. Live chat, news and search trends are not fan posts and are not read.
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OWN = {  # (platform, account) -> the team whose own space it is
    ("youtube", "chennai super kings"): "csk", ("instagram", "chennaiipl"): "csk", ("instagram", "superkingsacad"): "csk", ("instagram", "superkingsacademy_dubai"): "csk",
    ("facebook", "chennai super kings"): "csk", ("x", "chennaiipl"): "csk", ("reddit", "csk"): "csk",
    ("youtube", "rajasthanroyals"): "rr", ("reddit", "rajasthanroyals"): "rr", ("youtube", "mumbai indians"): "mi",
    ("youtube", "kolkata knight riders"): "kkr", ("reddit", "kolkataknightriders"): "kkr",
}
ABUSE = re.compile(
    r"(?<![a-z])(?:f+u+c+k\w*|f\*+k\w*|fck\w*|motherf\w*|bitch\w*|bastard\w*|asshole\w*|dickhead\w*|cunt\w*|whore\w*|slut\w*|retard\w*|rape\w*|rapist\w*|nigg(?:a|er)\w*|faggot\w*|kill yourself|kys"
    r"|madar\s?ch\w*|m[ae]d[ae]rch\w*|b[eh]+a?n\s?cho\w*|bhosd\w*|bhosad\w*|bsdk|chut\w{0,4}ya\w*|chutiy\w*|chu+tiy\w*|gaa?nd(?:u|oo|iya)?|laund\w*|lavd\w*|lawd\w*|loda|lode|randi(?:ya|yo|khana|ans?)?|harami\w*|kamin[aeiy]\w*|bkl|mkc|bkc"
    r"|thevd?iya\w*|thevid\w*|otha|ootha|oththa|punda\w*|pundai\w*|sunni|koothi\w*|kuthi|baadu|badu|mayiru|mairu|thayoli\w*|myir\w*|poolu|sootha?)(?![a-z])"
    r"|தேவடியா|ஓத்தா|புண்ட|கூதி|சுன்னி|மயிரு|मादरचोद|बहनचोद|भोसड|चूतिय|गांड|रंडी|हरामी|लौड़", re.I)


def load(folder: Path):
    """Every row once. The same item can be in two files."""
    seen = {}
    for p in sorted(folder.rglob("*.jsonl")):
        for line in p.read_text(encoding="utf-8").splitlines():
            if line.strip():
                r = json.loads(line)
                seen.setdefault(r["item_id"], r)
    return seen


def convert(rows: dict) -> tuple[list[dict], Counter]:
    out, note = [], Counter()
    for r in rows.values():
        if r.get("is_spam"):
            note["spam, left out"] += 1
            continue
        src, post = r["source"], r["record_type"] == "post"
        holder = r if post else rows.get(r["post_id"]) or {}
        account = str(r.get("subreddit") if src == "reddit" else holder.get("source_account") or "").strip().lower()
        home = OWN.get((src, account))
        if not post and not account:
            note["page not known, counted as neutral"] += 1
        teams = list(dict.fromkeys([*([home] if home else []), *(r.get("teams") or [])]))
        ours = post and src != "reddit"
        text = str(r.get("text") or "")
        title = str(r.get("post_title") or "") if post and src == "reddit" else ""
        flag = bool(ABUSE.search(f"{title} {text}"))
        note["marked as abusive"] += flag
        out.append({
            "channel": src, "id": r["item_id"], "created_at": r["created_at"], "title": "" if title and text.startswith(title) else title, "text": text,
            "author": r.get("author_key") or "", "parent_id": None if post else r["post_id"], "url": r.get("url") or "", "teams": teams,
            "team_primary": home or "", "audience": "official" if ours and home else "team_community" if home else "neutral",
            "language": str(r.get("language") or "").split("-")[0], "is_official": bool(ours and home), "toxicity_flag": "true" if flag else "",
            "likes": r.get("score") or 0, "comments": r.get("num_comments") or 0 if ours and home else 0, "account": account if ours and home else "", "account_group": "creator" if ours and not home else ""})
    return out, note


def main():
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    if ROOT in dst.resolve().parents:
        sys.exit("Keep fan posts outside the repo")
    rows = load(src)
    out, note = convert(rows)
    dst.mkdir(parents=True, exist_ok=True)
    with open(dst / "crawl.jsonl", "w", encoding="utf-8", newline="\n") as fh:
        fh.writelines(json.dumps(r, ensure_ascii=False) + "\n" for r in out)
    print(f"{len(rows):,} different items read, {len(out):,} written. {dict(note)}")
    print("Newest:", max(r["created_at"] for r in out))
    for k, n in sorted(Counter((r["team_primary"] or "-", r["channel"], r["audience"]) for r in out).items()):
        print("  ", *k, f"{n:,}")


if __name__ == "__main__":
    main()
