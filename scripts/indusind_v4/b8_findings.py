"""IND-B8 step 1 · Draft findings file (B8 §2 "Deliver first", B8a §5): out/public_findings_indusind.md.

Reads the tagged public items (data/raw/indusind/public_tagged.jsonl), the hand-check samples' pre-score column
(qa/samples/*.md) and our own paraphrased examples (data/raw/indusind/b8_examples.json, id → paraphrase; written by hand,
never copied from a post). Writes config/map_params.yaml (minimum items, baseline rule, state thresholds) and the
findings file. Everything here is public and real; nothing is illustrative.

out/ and qa/samples/ stay local while the repo is public (.git/info/exclude).
"""

from __future__ import annotations

import collections
import json
import re
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "indusind"
TAGGED = RAW / "public_tagged.jsonl"
EXAMPLES = RAW / "b8_examples.json"
SAMPLES = ROOT / "qa" / "samples"
OUT = ROOT / "out" / "public_findings_indusind.md"
PARAMS = ROOT / "config" / "map_params.yaml"

WINDOW = "1 Nov – 4 Dec 2026"
FREEZE = "4 Dec 2026 23:59:59 IST"
MIN_ITEMS = 15        # B8 §5B.3: minimum public items for a finding or a map cell
HANDCHECK_ALL = 50    # below this, every tagged item is hand-checked
PRECISION_BAR = 85
SOURCE = {"play": "Play Store", "appstore": "App Store", "x": "X", "youtube": "YouTube", "reddit": "Reddit", "gmaps": "Google Maps"}
BUSINESSES = ["deposits_branch", "cards", "vehicle_finance", "personal_loans", "home_loans", "micro_loans", "app_digital", "wealth"]
BLABEL = {"deposits_branch": "Deposits and branch", "cards": "Cards", "vehicle_finance": "Vehicle finance", "personal_loans": "Personal loans",
          "home_loans": "Home loans", "micro_loans": "Micro loans", "app_digital": "App and digital", "wealth": "Wealth"}
JOURNEY = ["join", "use", "get_help", "grow", "leave"]
JLABEL = {"join": "Join", "use": "Use", "get_help": "Get help", "grow": "Grow", "leave": "Leave"}
PART = {**BLABEL, "contact_centre": "Contact centre"}

FINDINGS = [
    ("F1", "Passed between businesses", "Known",
     "Customers say they are sent from one part of the bank to another, or have to explain the same problem again."),
    ("F2", "One standard or not", "One standard",
     "Customers say a promised timeline passed, a bot stood in for a person, or the bank did not reply."),
    ("F3", "Leaving or staying", "More (the outcome)",
     "Customers say they are closing an account or card, or moving to another bank, and why; a few say they added a product."),
    ("F4", "What is missing", "What is missing",
     "Customers ask for a feature, option or service they cannot find at IndusInd."),
    ("F5", "New customers", "New customers (Join)",
     "New customers describe applying, verifying, waiting for delivery or activating, and where it stalls."),
    ("F6", "Where it holds", "Where it holds",
     "Customers describe the bank working for them: an app that works, a request settled, a branch that helped."),
    ("F7", "Escalation", "What is at stake",
     "Customers name the RBI, the Ombudsman or a court about something the bank has not settled."),
    ("F8", "Opportunity signals", "More (the outcome)",
     "Customers state a need, a plan or a comparison the bank could serve."),
]


def prescore(tag: str):
    """Tag precision from the independent pre-score in qa/samples/<tag>.md (column 'pre-score tag'; the older
    9-column files use 'pre-score'). Field accuracy (column 'pre-score fields') is counted over rows whose tag is Y."""
    p = SAMPLES / f"{tag}.md"
    if not p.exists():
        return None, 0
    y = n = fy = fn = 0
    for line in p.read_text(encoding="utf-8").splitlines():
        if not re.match(r"^\| \d+ \|", line):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) < 9:
            continue
        mark = cols[6].upper()[:1]
        if mark in ("Y", "N"):
            n += 1
            y += mark == "Y"
        if len(cols) >= 11 and mark == "Y":
            fm = cols[7].upper()[:1]
            if fm in ("Y", "N"):
                fn += 1
                fy += fm == "Y"
    rows_in_file = sum(1 for line in p.read_text(encoding="utf-8").splitlines() if re.match(r"^\| \d+ \|", line))
    PRESCORE_Y[tag] = y
    FIELDS_ACC[tag] = (round(100 * fy / fn) if fn else None, fy, fn)
    return (round(100 * y / n) if n else None), (n or rows_in_file)


PRESCORE_Y: dict[str, int] = {}
FIELDS_ACC: dict[str, tuple] = {}
FIELD_BAR = 85  # a finding's fields are shown only when their own accuracy is 85% or more


def field_summary(rs: list[dict], fid: str) -> str:
    """Top values of each field of a finding, for the fields line (shown only above FIELD_BAR)."""
    keys = collections.Counter(k for r in rs for k, v in (r[fid] or {}).items() if v not in (None, [], "") and not isinstance(v, (list, dict)))
    out = []
    for k, _ in keys.most_common(4):
        vals = collections.Counter(str(r[fid][k]) for r in rs if (r[fid] or {}).get(k) not in (None, [], ""))
        if 1 < len(vals) <= 12:
            out.append(f"{k}: " + ", ".join(f"{v} {c}" for v, c in vals.most_common(3)))
    return "; ".join(out)
MIN_CORRECT = 15  # a finding stands only with at least 15 items confirmed correct and 85% precision


def mix(rs: list[dict]) -> tuple[str, bool]:
    c = collections.Counter(r["source"] for r in rs)
    tot = sum(c.values()) or 1
    top = c.most_common(1)[0] if c else (None, 0)
    flag = top[1] / tot > 0.6
    return ", ".join(f"{SOURCE[s]} {round(100 * n / tot)}%" for s, n in c.most_common()), flag


def reply_facts(rows: list[dict]) -> dict:
    """What the reply data can and cannot show (checked 7 Dec): Play reply templates and time; X reply linkage."""
    x = [r for r in rows if r["source"] == "x"]
    # the original pull only: parents fetched by id (IV-79) already have a reply and would make the linkage look complete
    cust = {r["id"].split(":", 1)[1]: r for r in x if r["role"] == "customer" and r.get("in_reply_rate", True)}
    own = {r["id"].split(":", 1)[1] for r in x if r["role"] != "customer"}
    bank = [r for r in x if r["role"] == "bank_reply"]
    tgt = [str(r.get("replied_to_id") or "") for r in bank]
    linked = sum(1 for t in tgt if t in cust)
    own_thread = sum(1 for t in tgt if t and t not in cust and t in own)
    play = [r for r in rows if r["source"] == "play"]
    replies = [r for r in play if r.get("reply")]
    openings = collections.Counter(re.sub(r"\W+", " ", (r["reply"]["text"] or "").lower())[:70] for r in replies)
    xh = [r["bank_reply"]["hours_to_reply"] for r in x if r["role"] == "customer" and r["bank_reply"].get("how") == "reply to the tweet"]
    return {
        "play_reviews": len(play), "play_replied": len(replies), "play_openings": len(openings),
        "play_top3": sum(n for _, n in openings.most_common(3)),
        "play_median": median([r["bank_reply"]["hours_to_reply"] for r in replies]),
        "x_bank_replies": len(bank), "x_linked": linked, "x_own_thread": own_thread, "x_missing": len(bank) - linked - own_thread,
        "x_median": median(xh),
    }


def pct(a, b):
    return round(100 * a / b) if b else 0


def median(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def hours(h):
    if h is None:
        return "—"
    return f"{round(h * 60)} minutes" if h < 1 else f"{h:.1f} hours" if h < 48 else f"{h / 24:.1f} days"


BREAKING_FINDINGS = ("F1", "F3", "F7")  # repeat, closure, escalation: the only findings that can make a cell Breaking
BREAKING_MIN_FLAGGED = 1


def hand_stands(tag: str):
    """Whether a finding stands on the human marks ('tag correct (Y/N)', column 9 of the 11-column sample):
    at least MIN_CORRECT items marked Y and Y/(Y+N) at or above PRECISION_BAR. None when no row is marked yet."""
    p = SAMPLES / f"{tag}.md"
    if not p.exists():
        return None, 0, 0
    y = n = 0
    for line in p.read_text(encoding="utf-8").splitlines():
        if not re.match(r"^\| \d+ \|", line):
            continue
        cols = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cols) >= 11:
            m = cols[8].upper()[:1]
            if m in ("Y", "N"):
                n += 1
                y += m == "Y"
    if not n:
        return None, 0, 0
    return (y >= MIN_CORRECT and 100 * y / n >= PRECISION_BAR), y, n


def hand_fields(tag: str):
    """Field accuracy on the human marks: 'fields correct' Y out of Y+N, over rows whose tag is marked Y ('–' not counted)."""
    p = SAMPLES / f"{tag}.md"
    fy = fn = 0
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            if re.match(r"^\| \d+ \|", line):
                cols = [c.strip() for c in line.strip().strip("|").split("|")]
                if len(cols) >= 11 and cols[8].upper()[:1] == "Y" and cols[9].upper()[:1] in ("Y", "N"):
                    fn += 1
                    fy += cols[9].upper()[:1] == "Y"
    return (round(100 * fy / fn) if fn else None), fy, fn


def map_states(use: list[dict], standing: set) -> tuple[dict, dict]:
    """Map 1 (B8 §5B.3): Holding · Under strain · Breaking · No signal, from public items only.
    Only items of findings in `standing` (those that stand on the human marks) count toward Breaking."""
    def flag(r):
        return (("F1" in standing and r["F1"]) or ("F7" in standing and r["F7"])
                or ("F3" in standing and r["F3"] and r["F3"]["intent"] != "added_product"))

    cells = {}
    for b in BUSINESSES:
        for j in JOURNEY:
            rs = [r for r in use if r["business"] == b and r["journey"] == j]
            n = len(rs)
            brk = sum(r["direction"] == "breaks" for r in rs)
            hold = sum(r["direction"] == "holds" for r in rs)
            flagged = sum(1 for r in rs if flag(r))
            cells[(b, j)] = {"n": n, "breaks": brk, "holds": hold, "share": round(100 * brk / n, 1) if n else None, "flagged": flagged,
                             **{f: sum(1 for r in rs if r[f] and (f != "F3" or r["F3"]["intent"] != "added_product")) for f in BREAKING_FINDINGS}}
    qualifying = [c["share"] for c in cells.values() if c["n"] >= MIN_ITEMS]
    map_median = round(median(qualifying), 1)
    baselines = {}
    for b in BUSINESSES:
        row = [cells[(b, j)]["share"] for j in JOURNEY if cells[(b, j)]["n"] >= MIN_ITEMS]
        baselines[b] = round(median(row), 1) if len(row) >= 2 else map_median  # a row with one qualifying cell uses the map median
    for (b, j), c in cells.items():
        if c["n"] < MIN_ITEMS:
            c["state"] = "No signal"
        elif c["share"] <= baselines[b] and c["holds"] > 0:
            c["state"] = "Holding"
        elif c["flagged"] >= BREAKING_MIN_FLAGGED:
            c["state"] = "Breaking"
        else:
            c["state"] = "Under strain"
        c["baseline"] = baselines[b]
    return cells, {"map_median": map_median, "baselines": baselines}


def on_line(c: dict) -> bool:
    """A qualifying cell whose breaks share equals its row baseline exactly."""
    return c["n"] >= MIN_ITEMS and c["share"] == c["baseline"]


def write_params(base: dict):
    lines = [
        "# IND-B8 promise map parameters (B8 §5B.3). Written by scripts/indusind_v4/b8_findings.py.",
        f"# Window {WINDOW}; freeze {FREEZE}.",
        "minimum_items:",
        f"  public: {MIN_ITEMS}        # below this a cell reads 'No signal'; never padded",
        "  illustrative: 30",
        "baseline:",
        "  rule: row_median        # median share of 'breaks' across the row's cells with at least the minimum",
        "  fallback: map_median    # a row with fewer than two qualifying cells uses the median of all qualifying cells",
        "  trailing_average: not_used   # the window (34 days) is too short for a trailing series",
        f"  map_median_breaks_share_pct: {base['map_median']}",
        "  row_baselines_breaks_share_pct:",
        *[f"    {b}: {base['baselines'][b]}" for b in BUSINESSES],
        "states:",
        "  holding: breaks share at or below the baseline, with at least one 'holds' item",
        "  under_strain: breaks share above the baseline",
        "  breaking: under strain, and at least breaking_min_flagged items with repeat (F1), escalation (F7) or closure (F3)",
        f"  breaking_min_flagged: {BREAKING_MIN_FLAGGED}",
        f"  breaking_counts_only_standing_findings: [{', '.join(BREAKING_FINDINGS)}]   # a finding counts only if it stands on the human marks",
        "  on_the_line: breaks share exactly equal to the row baseline; shown as a mark on the cell, not a separate state",
        "  fixed_threshold: not_used",
        "  rising_two_periods: not_used   # one 34-day window; no earlier period in this pull",
    ]
    PARAMS.parent.mkdir(parents=True, exist_ok=True)
    PARAMS.write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")


def main():
    from b8_ingest import assert_clean_scripts

    assert_clean_scripts()
    rows = [json.loads(line) for line in open(TAGGED, encoding="utf-8")]
    use = [r for r in rows if not r["excluded_from_findings"]]
    total = len(use)
    ex = json.loads(EXAMPLES.read_text(encoding="utf-8")) if EXAMPLES.exists() else {}
    byid = {r["id"]: r for r in rows}
    marks = {f: hand_stands(f) for f in BREAKING_FINDINGS}
    standing = {f for f, (ok, _, _) in marks.items() if ok}
    cells, base = map_states(use, standing)
    cells0, base0 = map_states([r for r in use if not r.get("fetched_by_id")], standing)  # the map before the X backfill
    write_params(base)
    L = []
    add = L.append
    add("# What IndusInd's customers say in public: findings, 1 Nov – 4 Dec 2026")
    add("")
    add(f"Draft for the hand-check. Public items only: Play Store, App Store, X, Reddit, YouTube and a Google Maps branch sample. "
        f"Window {WINDOW} (34 days); data frozen {FREEZE}. {total:,} public items about the bank, after removing the bank's own "
        "replies and posts, items not about the bank, duplicates, deal posts, investor chatter and governance items.")
    add("")
    add("Counts, not incidence. People who post are not all customers.")
    add("")
    # ---------------------------------------------------------------- findings
    add("## The findings, F1 to F8")
    add("")
    for fid, name, test, problem in FINDINGS:
        rs = [r for r in use if r[fid]]
        n = len(rs)
        pre, scored = prescore(fid)
        add(f"### {fid} · {name}")
        add("")
        add(f"{problem}")
        add("")
        rs0 = [r for r in rs if not r.get("fetched_by_id")]  # the 6 Dec pull alone, without the X parents fetched by id
        a0 = collections.Counter(r["author_hash"] for r in rs0 if r["author_hash"])
        t0 = a0.most_common(1)[0][1] if a0 else 0
        without = (f"- **Without the X parents fetched by id:** {len(rs0):,} posts from {len(a0):,} authors"
                   + (f"; one author wrote {t0} ({round(100 * t0 / len(rs0))}%), above 15%" if rs0 and t0 / len(rs0) > 0.15 else "")
                   + f". The backfill adds {n - len(rs0):,}.")
        if n < MIN_ITEMS:
            add(f"- **Too few public items in the window ({WINDOW}):** {n} tagged, below the minimum of {MIN_ITEMS}. Not reported as a finding.")
            add(without)
            add("")
            continue
        m, flag = mix(rs)
        authors = collections.Counter(r["author_hash"] for r in rs if r["author_hash"])
        top = authors.most_common(1)[0][1] if authors else 0
        add(f"- **Count:** {n:,} posts from {len(authors):,} different authors (Maps reviews carry no author), {100 * n / total:.1f}% of "
            f"{total:,} public items, {WINDOW}." + (f" **One author wrote {top} of the {n} ({round(100 * top / n)}%), above 15%:** read it as partly one voice." if n and top / n > 0.15 else ""))
        add(without)
        xs_all = sum(1 for r in rs if r["source"] == "x")
        if any(r.get("fetched_by_id") for r in rs):
            add(f"- **X share both ways:** {round(100 * xs_all / n)}% of this finding with the fetched-by-id rows, "
                f"{round(100 * sum(1 for r in rs0 if r['source'] == 'x') / len(rs0)) if rs0 else 0}% without. The fetched rows are tweets the bank "
                "replied to, so they lean toward problems raised with the bank; they are not a random sample of X.")
        if fid == "F4" or n < MIN_ITEMS + 5:
            add(f"- **Close to the minimum:** {n} items against a minimum of {MIN_ITEMS}; every item is hand-checked, and a few wrong tags would drop it below.")
        add(f"- **Source mix:** {m}." + (" **One source is above 60%:** read this finding as mostly that source's voice." if flag else ""))
        add(f"- **Test:** {test}.")
        add(f"- **Precision:** pending hand-check ({scored} rows in qa/samples/{fid}.md{'; every remaining item' if scored < HANDCHECK_ALL else ', random'})"
            + (f"; independent pre-score {pre}% of {scored} rows ({PRESCORE_Y.get(fid, 0)} correct)." if pre is not None else "; pre-score not yet run."))
        hok, hy, hn = hand_stands(fid)
        if hok is not None:
            add(f"- **Hand-check:** {hy} of {hn} rows carry the right tag ({round(100 * hy / hn)}%). "
                f"Stands only with at least {MIN_CORRECT} correct and {PRECISION_BAR}% or more: **{'stands' if hok else 'does not stand'}**.")
        elif n < HANDCHECK_ALL:
            ok = pre is not None and PRESCORE_Y.get(fid, 0) >= MIN_CORRECT and pre >= PRECISION_BAR
            add(f"- **Stands only if** at least {MIN_CORRECT} items carry the right tag and tag precision is {PRECISION_BAR}% or more on the hand-check. "
                + ("On the pre-score it would " + ("stand." if ok else "not stand.") if pre is not None else "Not yet checked."))
        hf = hand_fields(fid)
        facc, fy, fn = hf if hf[0] is not None else FIELDS_ACC.get(fid, (None, 0, 0))
        who = "hand-check" if hf[0] is not None else "pre-score"
        if facc is not None and facc >= FIELD_BAR and field_summary(rs, fid):
            add(f"- **Fields** ({who} accuracy {facc}%, {fy} of {fn}): {field_summary(rs, fid)}.")
        else:
            add("- **Fields:** not reliable from public text"
                + (f" ({who} accuracy {facc}%, {fy} of {fn}, below {FIELD_BAR}%)." if facc is not None else " (not yet checked)."))
        if fid == "F2":
            rp = reply_facts(rows)
            add("- **The bank's reply** (from the reply data, not from what customers say):")
            add(f"  - Play Store: {rp['play_replied']:,} of {rp['play_reviews']:,} reviews carry a reply; every reply opens with one of "
                f"{rp['play_openings']} stock openings (the top three cover {rp['play_top3']:,}). Median {hours(rp['play_median'])} after the review: "
                "an acknowledgement, not a resolution.")
            add(f"  - X: of the bank's {rp['x_bank_replies']:,} replies in the pull, {rp['x_linked']:,} ({pct(rp['x_linked'], rp['x_bank_replies'])}%) answer a customer post "
                f"we hold; {rp['x_own_thread']:,} continue the bank's own threads; about {rp['x_missing']:,} answer customer posts that are not in the pull. "
                f"So no X reply rate can be stated from this pull. Where we hold both, the median reply came after {hours(rp['x_median'])}.")
            add("  - App Store: 3 of 93 reviews carry a reply. Google Maps: 49 of 49 carry one of five stock replies, with no time; "
                "a stock reply is not counted as the promise kept. Reddit and YouTube: no reply from the bank in the data.")
        picks = [i for i in ex.get(fid, []) if i in byid and byid[i].get(fid) and not byid[i]["excluded_from_findings"]][:3]
        if picks:
            add("- **Examples** (paraphrased; no handle; nobody identifiable):")
            for i in picks:
                r = byid[i]
                add(f"  - {ex['_text'][i]} ({SOURCE[r['source']]}, {r['created_at'][:10]})")
        else:
            add("- **Examples:** to be written.")
        add("")
    # ---------------------------------------------------------------- what we found
    add("## What we found: the three lead candidates")
    add("")
    add("In the order of preference in IND-B8a §5. Each must pass the hand-check before it is shown.")
    add("")
    f1x = [r for r in use if r["F1"] and r["F1"].get("from_part") and r["F1"].get("to_part") and r["F1"]["from_part"] != r["F1"]["to_part"]]
    add("**1. A break that crosses businesses (Known): the customer explains again to another part of the bank.**")
    if len(f1x) >= MIN_ITEMS:
        add(f"{len(f1x)} items name a hand-off between two parts of the bank. See F1 and the seams below.")
    else:
        f1 = [r for r in use if r["F1"]]
        add(f"Public data cannot support this as a cross-business finding yet. {len(f1)} items describe being passed around or repeating "
            f"themselves (F1), but only {len(f1x)} name the two parts of the bank involved, below the minimum of {MIN_ITEMS}. "
            "Most posts say \"I have raised this again and again\" without saying which teams. Choose again, or read F1 as a repeat-contact finding.")
        add("The rule: an F1 post counts as crossing businesses only when it names two different parts of the bank (a card or loan team, "
            "the branch, customer care, the app, the relationship manager). That rule is not why the count is low: few posts name any team "
            "at all. It was not widened to reach the minimum.")
    add("")
    add("**2. A break in standard between businesses or channels (One standard).**")
    rp = reply_facts(rows)
    add(f"**Not supported from public data.** A comparison of reply rates by channel is not sound here. On X only {rp['x_linked']:,} of the bank's "
        f"{rp['x_bank_replies']:,} replies answer a customer post in the pull; most answer posts the search did not collect, so an X reply rate "
        f"would measure the pull, not the bank. Play replies are stock acknowledgements ({rp['play_openings']} openings), so a Play reply rate "
        "says nothing about resolution. Reply speed is similar where both are held (median "
        f"{hours(rp['play_median'])} on Play, {hours(rp['x_median'])} on X). The same request in two businesses or two channels "
        "has too few public items to compare.")
    add("")
    f4 = [r for r in use if r["F4"]]
    add("**3. An unmet need (What is missing).**")
    if len(f4) >= MIN_ITEMS:
        add(f"{len(f4)} items ask for something IndusInd does not offer or does not make easy. See F4.")
    else:
        add(f"Public data cannot support this yet: {len(f4)} items, below the minimum of {MIN_ITEMS}. Choose again.")
    add("")
    # ---------------------------------------------------------------- map 1
    add("## The promise map, public only (Map 1): businesses against journey steps")
    add("")
    st = collections.Counter(c["state"] for c in cells.values())
    lines_on = [k for k in cells if on_line(cells[k])]
    add(f"{st['Holding']} processes holding · {st['Under strain']} under strain · {st['Breaking']} breaking · {st['No signal']} with no signal."
        + (" " + ", ".join(f"{BLABEL[b]} · {JLABEL[j]}" for b, j in lines_on)
           + f" {'is' if len(lines_on) == 1 else 'are'} **on the line**: breaks share exactly at the row baseline "
           + f"({', '.join(str(cells[k]['share']) + '%' for k in lines_on)}), so it holds only on the \"at or below\" rule; one more break would tip it."
           if lines_on else ""))
    add("")
    add("| Business | " + " | ".join(JLABEL[j] for j in JOURNEY) + " |")
    add("|---|" + "---|" * len(JOURNEY))
    for b in BUSINESSES:
        add(f"| {BLABEL[b]} | " + " | ".join(
            f"{cells[(b, j)]['state']}{' (on the line)' if on_line(cells[(b, j)]) else ''}"
            + (f" ({'; '.join(f'{f}: {cells[(b, j)][f]}' for f in sorted(standing) if cells[(b, j)][f])})" if cells[(b, j)]["state"] == "Breaking" else "")
            + f" · {cells[(b, j)]['n']}"
            + (f" (before backfill: {cells0[(b, j)]['n']}" + (f", {cells0[(b, j)]['state']}" if cells0[(b, j)]['state'] != cells[(b, j)]['state'] else "") + ")"
               if cells0[(b, j)]["n"] != cells[(b, j)]["n"] else "")
            for j in JOURNEY) + " |")
    add("")
    add(f"Each cell: its state and its count of public items. A cell needs {MIN_ITEMS} items or it reads \"No signal\"; thin cells are "
        "never padded. Baseline: the median share of \"breaks\" across the row's cells with enough items (the map's median for a row "
        "with fewer than two such cells), rounded to one decimal. Holding: at or below the baseline, with holds present. Under strain: above it. "
        f"Breaking: above it, with at least {BREAKING_MIN_FLAGGED} item (breaking_min_flagged = {BREAKING_MIN_FLAGGED}) of customers repeating (F1), "
        "closing (F3) or escalating (F7), counted only from those findings that stand on the hand marks. "
        "Parameters in `config/map_params.yaml`.")
    add("")
    add("Row baselines (breaks share): " + "; ".join(f"{BLABEL[b]} {base['baselines'][b]:.1f}%" for b in BUSINESSES)
        + f"; map median {base['map_median']:.1f}%.")
    add("Findings that count toward Breaking: " + "; ".join(
        f"{f} " + (f"has {sum(1 for r in use if r[f])} items, below the minimum of {MIN_ITEMS}, so it cannot stand and is not counted"
                   if ok is None and sum(1 for r in use if r[f]) < MIN_ITEMS else
                   "not yet hand-marked, so not counted" if ok is None else
                   f"{'stands' if ok else 'does not stand'} on the hand marks ({y} of {n} correct, {round(100 * y / n)}%)"
                   + ("" if ok else ", so not counted"))
        for f, (ok, y, n) in marks.items()) + ". Cells above their baseline with only uncounted items show Under strain.")
    nob = sum(1 for r in use if not r["business"] or not r["journey"])
    add(f"{nob} items about the bank name no business or no journey step and sit outside the map.")
    fetched = [r for r in use if r.get("fetched_by_id")]
    on_map = [r for r in fetched if r["business"] and r["journey"]]
    changed = [(b, j) for (b, j) in cells if cells[(b, j)]["state"] != cells0[(b, j)]["state"]]
    where = collections.Counter((r["business"], r["journey"]) for r in on_map)
    top_cells = ", ".join(f"{BLABEL[b]} · {JLABEL[j]} {n}" for (b, j), n in where.most_common(4))
    add("")
    qual = [k for k in cells if cells[k]["n"] >= MIN_ITEMS and cells0[k]["n"] >= MIN_ITEMS]
    rose = sum(1 for k in qual if cells[k]["share"] > cells0[k]["share"])
    crossed = [k for k in cells if (cells[k]["n"] >= MIN_ITEMS) != (cells0[k]["n"] >= MIN_ITEMS)]
    edge = [k for k in qual if cells[k]["share"] == cells[k]["baseline"]]
    rows_shift = "; ".join(f"{BLABEL[b]} {base0['baselines'][b]:.1f}% → {base['baselines'][b]:.1f}%" for b in ("deposits_branch", "cards", "app_digital"))
    add(f"**The backfill on the map.** {len(fetched):,} X parents fetched by id are in the findings and went through the same tagging. "
        f"{len(on_map):,} name a business and a journey step and reach the map (most in {top_cells}); "
        f"{len(fetched) - len(on_map):,} name the bank only in general and sit outside it.")
    add("")
    add(("**States that changed:** " + ", ".join(f"{BLABEL[b]} · {JLABEL[j]} ({cells0[(b, j)]['state']} → {cells[(b, j)]['state']})" for b, j in changed) + ".")
        if changed else
        f"**Why no state changed.** The backfill raised the share of breaks in {rose} of the {len(qual)} cells with enough items: they are tweets the "
        "bank replied to, so they lean toward problems. But each row's baseline is that row's own median, so it rose with them "
        f"(breaks share baseline, before → after: {rows_shift}), and every cell stayed on the same side of its row's baseline. "
        + (f"No thin cell reached the minimum of {MIN_ITEMS}." if not crossed else f"Cells that crossed the minimum: {len(crossed)}.")
        + (" " + ", ".join(f"{BLABEL[b]} · {JLABEL[j]}" for b, j in edge) + " now sits exactly on its baseline, so it holds only on the "
           "\"at or below\" rule." if edge else ""))
    add("The row-median baseline (B8 §5B.3) compares a cell with the rest of its row, not with a fixed level; a backfill that adds problems "
        "everywhere moves the baseline too. No fixed threshold is used.")
    add("")
    # ---------------------------------------------------------------- map 2
    add("## The seams (Map 2): passed from one part of the bank to another")
    add("")
    seams = collections.Counter((r["F1"]["from_part"], r["F1"]["to_part"]) for r in f1x)
    if seams and max(seams.values()) >= MIN_ITEMS:
        add("| From → to | Items |")
        add("|---|--:|")
        for (a, b), n in seams.most_common():
            add(f"| {PART.get(a, a)} → {PART.get(b, b)} | {n} |")
    else:
        add(f"No hand-off reaches {MIN_ITEMS} items in the window ({len(f1x)} items name both parts), so Map 2 has no signal from public data.")
    add("")
    # ---------------------------------------------------------------- the four words
    add("## The four labels, in order")
    add("")
    holds = sum(1 for r in use if r["F6"])
    brk = sum(1 for r in use if r["direction"] == "breaks")
    add(f"- **Where it holds:** {holds:,} items describe the bank working (F6).")
    add(f"- **Where it breaks:** {brk:,} items describe something that failed.")
    add(f"- **What is missing:** {len(f4)} items (F4).")
    add(f"- **What is at stake:** public voice shows escalation only ({sum(1 for r in use if r['F7'])} items name the RBI, the Ombudsman or a court, F7). "
        "Balances and products at stake need the bank's data.")
    add("")
    add("Allegations in these items are public and unverified. Separate businesses are named as the customer names them. "
        "Counts, not incidence. People who post are not all customers.")
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(L) + "\n", encoding="utf-8", newline="\n")
    print(f"wrote {OUT.relative_to(ROOT)}; map {dict(st)}")


if __name__ == "__main__":
    main()
