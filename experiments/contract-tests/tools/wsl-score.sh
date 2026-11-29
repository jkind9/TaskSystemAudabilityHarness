#!/bin/sh
# Score suites from a copy on WSL's own disk (Python starts about 10x faster there than on /mnt/c),
# then copy each scores.json back. Usage: tools/wsl-score.sh <suite path relative to this folder>...
set -e
here=$(pwd -W | sed -E 's#^([A-Za-z]):#/mnt/\L\1#')
MSYS_NO_PATHCONV=1 wsl.exe -d Ubuntu --exec bash -c '
set -e
src="$1"; shift
work=/tmp/contract-tests-work
mkdir -p "$work"
for d in tools pinned snapshots faults derived trial; do
  [ -d "$src/$d" ] && rsync -a --delete --exclude scores.json "$src/$d/" "$work/$d/"
done
cd "$work"
PYTHONDONTWRITEBYTECODE=1 /tmp/harness-scbench-20261128/runner/.venv/bin/python tools/score_suites.py "$@"
for s in "$@"; do [ "$s" = --cp2-faults ] && continue; cp "$(dirname "$s")/scores.json" "$src/$(dirname "$s")/scores.json"; done
' sh "$here" "$@"
