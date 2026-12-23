---
verdict: not-adopted
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
task: 155
id: next-retire
title: Change 4: remove old commands that no board uses
status: done
rank: 5
waits_on: next-steps
adopt_if: No removed command is in use, the suite passes, and the task system without tests is under 4,668 lines. A command still in use stays, and the page says so.
changed_by: c5624bcd-7707-444d-99ee-e1f6bb7476bf
---
# Change 4: remove old commands that no board uses

## Goal

A smaller harness that is easier to check. No model.

## Plan

1. Read only: search every task_list on this PC, its journals, and the installed skills, hooks and docs for new, start, move, ready, verify, audit, renumber and lint. List each last use. 2. Treat a use in the last 14 days, or an instruction that still names a command, as in use. Known mentions: task_list/README.md in this repository names ready --next. 3. On branch next, remove the unused commands and the files only they need. Do not edit any other project. 4. Run the suite and count task-system lines without tests. Write docs/harness-investigation/next-version/next-retire.md. Revert if it misses.
