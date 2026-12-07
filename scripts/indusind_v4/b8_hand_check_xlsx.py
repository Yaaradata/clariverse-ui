"""IND-B8 step 1: build qa/samples/hand_check.xlsx, the blind hand-check workbook, from qa/samples/*.md.

One "How to mark" sheet, then one sheet per sample (direction, F2, F3, F1, F5, business, journey, F6). The workbook never
carries the pre-scorer's marks, not even hidden: only id, source, date, text, gloss, the tag and fields in plain words,
the two mark columns (dropdowns) and a note. qa/samples/ is excluded from git; never commit the workbook.

Run:  python scripts/indusind_v4/b8_hand_check_xlsx.py   (refuses to overwrite a workbook that already holds marks)
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation

sys.path.insert(0, str(Path(__file__).resolve().parent))
from b8_findings import BLABEL, JLABEL, PART  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SAMPLES = ROOT / "qa" / "samples"
XLSX = SAMPLES / "hand_check.xlsx"
SEEN = ROOT / "data" / "raw" / "indusind" / "b8_tuning_seen.json"
ORDER = ["direction", "F2", "F3", "F1", "F5", "business", "journey", "F6"]
HEADER = ["row no", "id", "source", "date", "post text (redacted)", "English gloss", "what was tagged",
          "the fields shown", "Tag correct? (Y/N)", "Fields correct? (Y/N/–)", "Note", "read while tuning"]
FIRST = 4  # header on row 3, rows from 4; row 1 holds the "marked X of Y" counter
TAG_COL, FIELD_COL, NOTE_COL = 9, 10, 11  # 1-based columns of the two marks and the note

TAG_PLAIN = {
    "F1": "F1: passed around inside the bank, or had to explain again",
    "F2": "F2: the bank missed a promise, a bot stood in, or it didn't reply",
    "F3": "F3: closing or leaving (or added a product)",
    "F5": "F5: a new customer joining, and where it stalls",
    "F6": "F6: the bank worked for them",
}
DIRECTION_PLAIN = {"holds": "Holds: the bank worked for them", "breaks": "Breaks: the bank failed them",
                   "neutral": "Neutral: neither (a question, information, mixed)"}
KEY_PLAIN = {"from_part": "passed from", "to_part": "passed to", "passed": "passed between teams", "repeat": "had to repeat",
             "handled_by": "handled by", "says_no_reply": "says no reply", "missed_timeline": "promise missed",
             "waited_days": "days waited", "intent": "what they did", "stage": "stage", "reason": "reason",
             "journey_step": "journey step", "stalled": "stalled", "businesses": "business", "business": "business",
             "channel": "contact channel"}
VALUE_PLAIN = {"True": "yes", "False": "no", "added_product": "added a product", "closing": "closing",
               "switching": "moving to another bank", "joined_from_rival": "joined from another bank",
               "contact_centre": "contact centre", "relationship_manager": "relationship manager", "first_login": "first login",
               "first_funding": "first funding", "nobody": "nobody", "get_help": "get help"}

GUIDE = [
    ("direction", "Does the post say the bank worked for them (holds), failed them (breaks), or neither (neutral)? Is the tag right?",
     "Tagged 'Breaks' — \"Can't log in for three days, the app keeps failing.\"",
     "Tagged 'Holds' — \"Which card should I pick?\" (a question, so it should be neutral)",
     "No fields: mark Fields correct as –."),
    ("F2", "Does the customer say the bank missed a promised time, a bot stood in for a person, or the bank didn't reply after they got in touch?",
     "\"Raised it by email two weeks ago, they said 7 days, still no reply.\"",
     "\"The app is slow today.\" (a problem, but no promise, bot or contact)",
     "Fields: handled by (person / bot / nobody), says no reply, promise missed, days waited, contact channel, business. "
     "Y only if every field shown matches the post."),
    ("F3", "Does the poster say they themselves are closing, have closed or are thinking of closing an IndusInd account, card or loan, "
     "or moving to another bank (or that they added an IndusInd product)?",
     "\"Closing my IndusInd card next week because of the annual fee.\"",
     "\"Swapped my IndusInd card for another IndusInd card.\" (still a customer, not leaving) or \"Everyone should close their account.\" (advice)",
     "Fields: what they did, stage (considering / closing / closed), reason. Y only if every field shown matches the post."),
    ("F1", "Does the customer say they were sent from one part of the bank to another, or had to contact the bank and explain the same "
     "problem again and again?",
     "\"Branch sent me to customer care, customer care sent me back to the branch.\"",
     "\"Called once and it was sorted.\" (a single contact) or a post about recovery or sales calls",
     "Fields: passed between teams, had to repeat, passed from / passed to (only teams the post names). Y only if every field shown matches."),
    ("F5", "Is this a NEW IndusInd customer describing applying, verification, delivery, activation, first login or first funding?",
     "\"Applied for the card a month ago, video KYC done, card still not delivered.\"",
     "\"My replacement card hasn't arrived.\" (an existing customer, not new)",
     "Fields: journey step (apply / verification / delivery / activation / first login / first funding), stalled (yes / no). "
     "Y only if both match the post."),
    ("business", "Is the business shown the part of IndusInd the post is about?",
     "Tagged 'Cards' — \"My credit card bill shows a wrong charge.\"",
     "Tagged 'App and digital' — \"The branch manager was rude.\" (should be Deposits and branch)",
     "No fields: mark Fields correct as –."),
    ("journey", "Is the journey step shown the moment the post is about (join, use, get help, change or leave …)?",
     "Tagged 'Get help' — \"Called customer care three times about my refund.\"",
     "Tagged 'Use' — \"Applying for an account took a month.\" (should be Join)",
     "No fields: mark Fields correct as –."),
    ("F6", "Does the customer describe the bank working for them: an app that works, a request settled, a branch that helped?",
     "\"Branch staff sorted my KYC in ten minutes, very helpful.\"",
     "\"Good bank but my refund is still pending.\" (a failure, not working for them)",
     "Fields: business and journey step. Y only if both match the post."),
]


def plain_value(k: str, v: str) -> str:
    v = v.strip()
    if k in ("from_part", "to_part"):
        return PART.get(v, v)
    if k in ("business", "businesses"):
        codes = re.findall(r"[a-z_]+", v)
        return ", ".join(BLABEL.get(c, c) for c in codes) or v
    if k == "journey_step":
        return JLABEL.get(v, VALUE_PLAIN.get(v, v.replace("_", " ")))
    return VALUE_PLAIN.get(v, v.replace("_", " "))


def plain(tag: str, raw: str) -> tuple[str, str]:
    """(what was tagged, the fields shown) in plain words, from the md 'tag and fields' cell."""
    raw = raw.strip()
    if tag == "direction":
        return DIRECTION_PLAIN.get(raw.split(":", 1)[1].strip(), raw), "–"
    if tag in ("business", "journey"):
        code = raw.split(":", 1)[1].strip().split(" ")[0]
        return (BLABEL if tag == "business" else JLABEL).get(code, code), "–"
    parts = [p.split(":", 1) for p in raw.split(";") if ":" in p]
    fields = "; ".join(f"{KEY_PLAIN.get(k.strip(), k.strip().replace('_', ' '))}: {plain_value(k.strip(), v)}" for k, v in parts)
    return TAG_PLAIN[tag], fields or "–"


def rows_of(tag: str) -> list[dict]:
    out = []
    for line in (SAMPLES / f"{tag}.md").read_text(encoding="utf-8").splitlines():
        if not re.match(r"^\| \d+ \|", line):
            continue
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        src, _, date = c[4].partition(" · ")
        out.append({"no": int(c[0]), "id": c[1], "text": c[2], "gloss": c[3], "source": src, "date": date, "raw": c[5]})
    return out


def has_marks(path: Path) -> bool:
    if not path.exists():
        return False
    wb = load_workbook(path, read_only=True)
    for ws in wb.worksheets[1:]:
        for r in ws.iter_rows(min_row=FIRST, values_only=True):
            if len(r) >= NOTE_COL and any(str(x or "").strip() for x in r[TAG_COL - 1:NOTE_COL]):
                return True
    return False


def main():
    if has_marks(XLSX) and "--force" not in sys.argv:
        sys.exit(f"{XLSX} already holds marks; not overwritten (pass --force to rebuild it empty).")
    seen = json.loads(SEEN.read_text(encoding="utf-8")) if SEEN.exists() else {}
    wb = Workbook()
    g = wb.active
    g.title = "How to mark"
    g.append(["Hand-check: how to mark"])
    g["A1"].font = Font(bold=True, size=14)
    g.append(["Rule: mark every row yourself before looking at anything else (no pre-scores, no findings draft, no notes from others)."])
    g["A2"].font = Font(bold=True, color="C00000")
    g.append(["Each row: 'Tag correct?' Y or N. 'Fields correct?' Y or N for the fields shown, or – when the sheet has no fields or the tag is wrong. "
              "Note is optional. 'tuning' means the row was read while the rules were tuned. The examples below are illustrative, not real posts."])
    g.append([])
    g.append(["Sheet", "The question you answer", "Example of Y", "Example of N", "What 'fields' means here"])
    for c in g[5]:
        c.font = Font(bold=True)
    for row in GUIDE:
        g.append(list(row))
    for col, w in zip("ABCDE", (12, 60, 45, 50, 55)):
        g.column_dimensions[col].width = w
    for r in g.iter_rows(min_row=2):
        for c in r:
            c.alignment = Alignment(wrap_text=True, vertical="top")

    head_fill = PatternFill("solid", fgColor="DDE4EE")
    for tag in ORDER:
        rs = rows_of(tag)
        ws = wb.create_sheet(tag)
        last = FIRST + len(rs) - 1
        ws["A1"] = f'="marked "&COUNTA(I{FIRST}:I{last})&" of {len(rs)}"'
        ws["A1"].font = Font(bold=True, size=12)
        ws["E1"] = GUIDE[[x[0] for x in GUIDE].index(tag)][1]
        ws["E1"].alignment = Alignment(wrap_text=True, vertical="top")
        ws.row_dimensions[1].height = 45
        ws.append([])  # row 2 blank
        ws.append(HEADER)
        for c in ws[3]:
            c.font = Font(bold=True)
            c.fill = head_fill
            c.alignment = Alignment(wrap_text=True, vertical="top")
        for r in rs:
            what, flds = plain(tag, r["raw"])
            ws.append([r["no"], r["id"], r["source"], r["date"], r["text"], r["gloss"] if r["gloss"] not in ("", "—") else "",
                       what, flds, None, "–" if flds == "–" else None, None, "tuning" if r["id"] in seen else ""])
        tag_dv = DataValidation(type="list", formula1='"Y,N"', allow_blank=True)
        fld_dv = DataValidation(type="list", formula1='"Y,N,–"', allow_blank=True)
        ws.add_data_validation(tag_dv)
        ws.add_data_validation(fld_dv)
        tag_dv.add(f"I{FIRST}:I{last}")
        fld_dv.add(f"J{FIRST}:J{last}")
        ws.freeze_panes = f"A{FIRST}"
        for col, w in zip("ABCDEFGHIJKL", (7, 22, 11, 11, 80, 45, 30, 38, 12, 12, 30, 10)):
            ws.column_dimensions[col].width = w
        for row in ws.iter_rows(min_row=FIRST, max_row=last):
            for c in row:
                c.alignment = Alignment(wrap_text=True, vertical="top")
    wb.save(XLSX)
    print(f"wrote {XLSX} ({', '.join(f'{t} {len(rows_of(t))}' for t in ORDER)})")


if __name__ == "__main__":
    main()
