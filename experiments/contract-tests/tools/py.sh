#!/bin/sh
# Run the grader's Python 3.12 (WSL, read-only use of the pinned runner venv) without writing caches.
here=$(pwd -W | sed -E 's#^([A-Za-z]):#/mnt/\L\1#')
exec env MSYS_NO_PATHCONV=1 wsl.exe -d Ubuntu --cd "$here" --exec env PYTHONDONTWRITEBYTECODE=1 /tmp/harness-scbench-20261128/runner/.venv/bin/python "$@"
