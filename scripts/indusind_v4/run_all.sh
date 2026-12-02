#!/usr/bin/env bash
# IndusInd pulse V4: V3's data with the 2 Dec UX wording. Inputs are V3's (run scripts/indusind_v3/run_all.sh first);
# this writes only data/out/indusind_v4/periods.json, then checks it.
set -euo pipefail
cd "$(dirname "$0")"
PY="${PYTHON:-$(command -v python3 >/dev/null 2>&1 && echo python3 || echo python)}"
export PYTHONIOENCODING=utf-8
"$PY" periods_v3.py
"$PY" check_reconcile_v3.py
