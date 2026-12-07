"""IND-B8 step 1: import the human marks from qa/samples/hand_check.xlsx into qa/samples/*.md, then rerun the findings and map.

For each sample sheet, every row's "Tag correct? (Y/N)" and "Fields correct? (Y/N/–)" go into the "tag correct (Y/N)" and
"fields correct (Y/N)" columns of qa/samples/<sheet>.md, matched by id; the note is added to the md note column (a
"tuning" mark already there is kept). The older 9-column files (business, journey, F6) are widened to the 11-column
layout first; their single pre-score becomes "pre-score tag".

Refuses to run if the workbook is open in Excel (its lock file exists), or if any row is blank (it lists them).
Writes nothing unless every sheet is complete. Then runs b8_findings.py, which rebuilds the findings and Map 1.

Run:  python scripts/indusind_v4/b8_import_marks.py
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

from openpyxl import load_workbook

sys.path.insert(0, str(Path(__file__).resolve().parent))
from b8_hand_check_xlsx import FIRST, NOTE_COL, ORDER, TAG_COL, FIELD_COL, XLSX  # noqa: E402

HERE = Path(__file__).resolve().parent
SAMPLES = XLSX.parent
NEW_HEAD = ("| # | id | text (redacted) | English gloss | source · date | tag and fields | pre-score tag | pre-score fields "
            "| tag correct (Y/N) | fields correct (Y/N) | note |")
NO_FIELDS = ("direction", "business", "journey")  # sheets whose tag has no fields
NEW_SEP ="|--:|---|---|---|---|---|---|---|---|---|---|"


def norm(v, allowed: tuple[str, ...]) -> str | None:
    s = str(v if v is not None else "").strip().upper()
    s = "–" if s in ("-", "—") else s
    return s if s in allowed else None


def cell(s: str) -> str:
    return str(s).replace("|", "/").replace("\n", " ").replace("\r", " ").strip()


def read_marks() -> tuple[dict, list[str]]:
    wb = load_workbook(XLSX, data_only=True)
    marks, blanks = {}, []
    for tag in ORDER:
        if tag not in wb.sheetnames:
            blanks.append(f"{tag}: sheet missing")
            continue
        ws = wb[tag]
        m = {}
        for r in ws.iter_rows(min_row=FIRST, values_only=True):
            if r[0] is None and r[1] is None:
                continue
            no, rid = r[0], str(r[1]).strip()
            t = norm(r[TAG_COL - 1], ("Y", "N"))
            fraw = r[FIELD_COL - 1]
            if tag in NO_FIELDS and str(fraw if fraw is not None else "").strip() == "":
                fraw = "–"  # sheets with no fields: a blank "Fields correct?" means "–"; elsewhere a blank still blocks
            f = norm(fraw, ("Y", "N", "–"))
            missing = [name for name, val, raw in (("tag", t, r[TAG_COL - 1]), ("fields", f, r[FIELD_COL - 1])) if val is None]
            if missing:
                bad = [str(raw) for _, val, raw in (("tag", t, r[TAG_COL - 1]), ("fields", f, r[FIELD_COL - 1])) if val is None and raw not in (None, "")]
                blanks.append(f"{tag} row {no} ({rid}): {' and '.join(missing)} " + (f"not Y/N/– ({', '.join(bad)})" if bad else "blank"))
                continue
            m[rid] = (t, f, str(r[NOTE_COL - 1] or "").strip())
        marks[tag] = m
    return marks, blanks


def write_md(tag: str, m: dict) -> int:
    p = SAMPLES / f"{tag}.md"
    out, done = [], 0
    for line in p.read_text(encoding="utf-8").splitlines():
        if line.startswith("| # |"):
            out.append(NEW_HEAD)
            continue
        if re.match(r"^\|--:\|", line):
            out.append(NEW_SEP)
            continue
        if not re.match(r"^\| \d+ \|", line):
            out.append(line)
            continue
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        if len(c) == 9:  # older layout: # id text gloss source tag pre-score correct note
            c = c[:7] + [""] + ["", ""] + [c[8]]
        if c[1] not in m:
            sys.exit(f"{tag}.md row {c[0]} ({c[1]}) is not in the workbook; nothing written for {tag}.")
        t, f, note = m[c[1]]
        c[8], c[9] = t, f
        keep = c[10]
        c[10] = cell("; ".join(x for x in (keep, note) if x))
        out.append("| " + " | ".join(c) + " |")
        done += 1
    p.write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")
    return done


def main():
    lock = SAMPLES / f"~${XLSX.name}"
    if lock.exists():
        sys.exit(f"{XLSX.name} is still open in Excel ({lock.name} exists). Save and close it, then run again.")
    if not XLSX.exists():
        sys.exit(f"{XLSX} not found.")
    marks, blanks = read_marks()
    if blanks:
        print(f"Not imported: {len(blanks)} row(s) are blank or not Y/N/–. Nothing was written.")
        for b in blanks:
            print("  " + b)
        sys.exit(1)
    for tag in ORDER:
        rows_md = sum(1 for line in (SAMPLES / f"{tag}.md").read_text(encoding="utf-8").splitlines() if re.match(r"^\| \d+ \|", line))
        if rows_md != len(marks[tag]):
            sys.exit(f"{tag}: {len(marks[tag])} rows in the workbook, {rows_md} in {tag}.md. Nothing was written.")
    for tag in ORDER:
        n = write_md(tag, marks[tag])
        y = sum(1 for t, _, _ in marks[tag].values() if t == "Y")
        print(f"{tag:10} {n} rows imported; tag Y {y} of {n}")
    r = subprocess.run([sys.executable, str(HERE / "b8_findings.py")], cwd=HERE)
    sys.exit(r.returncode)


if __name__ == "__main__":
    main()
