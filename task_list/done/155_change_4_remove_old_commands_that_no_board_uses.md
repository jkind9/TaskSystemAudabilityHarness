---
id: "155"
title: Change 4: remove old commands that no board uses
usage_receipt: b01f11fe1486a1f91db0d46fa08798347065709d269fd28338615db72e51b866
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-retire
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/next-version/next-retire.md
created: 2026-12-23
---
# Change 4: remove old commands that no board uses

## Goal

A smaller harness that is easier to check. No model.

Adopt if: No removed command is in use, the suite passes, and the task system without tests is under 4,668 lines. A command still in use stays, and the page says so.

## Plan

1. Read only: search every task_list on this PC, its journals, and the installed skills, hooks and docs for new, start, move, ready, verify, audit, renumber and lint. List each last use. 2. Treat a use in the last 14 days, or an instruction that still names a command, as in use. Known mentions: task_list/README.md in this repository names ready --next. 3. On branch next, remove the unused commands and the files only they need. Do not edit any other project. 4. Run the suite and count task-system lines without tests. Write docs/harness-investigation/next-version/next-retire.md. Revert if it misses.

## Files

- docs/harness-investigation/next-version/next-retire.md (+18 -0, 18 lines)

## Checked

- `read-only search of nine board journals, 258 session logs and the installed skills -> last board use 26 November, but night-shift names seven of the eight commands`
- verdict: not-adopted (adopt if: No removed command is in use, the suite passes, and the task system without tests is under 4,668 lines. A command still in use stays, and the page says so.); result docs/harness-investigation/next-version/next-retire.md sha256 6a069adca322; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-retire.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens priced as 109,215 input tokens (input ×1: 4; cache write ×1.25: 0, ×2: 9,582; cache read ×0.1: 754,323; output ×5: 2,923); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 318 words
- repo structure, begin → now: code files 548; lines 72,210; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner: is the night-shift skill still wanted? If not, the old commands can go with it.
