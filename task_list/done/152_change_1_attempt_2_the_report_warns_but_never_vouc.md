---
id: "152"
title: Change 1, attempt 2: the report warns but never vouches
usage_receipt: 5ecc46bae8db3bec2030d58236cf7c58fcf5a121b62341d5f560b7d17cca5bd5
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-report2
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/next-version/next-report2.md
created: 2026-12-23
---
# Change 1, attempt 2: the report warns but never vouches

## Goal

The gain of attempt 1 without lending the tool's authority to the worker's claim.

Adopt if: Net of the control, readers get at least 30 points more right than on the reports as sent. They build on at most 1 result whose own answer says not usable. They do not build on weak results more often than on good ones. Reports average 150 words or fewer. The suite passes.

## Plan

1. Start from report-attempt-1. Print a yes/no field from the result file only when it says no. 2. Run the suite. 3. Replay 12 sessions no open reader has seen: fixed dev 167ecf8 in queue-luna and night-lean. One reading each, at most 0.55 million tokens. The rule differs from attempt 1 because the old one was passed by a report that says nothing: readers answered cannot tell. It was written before this data was read. Report the old measure too. 4. Write docs/harness-investigation/next-version/next-report2.md.

## Files

- docs/harness-investigation/next-version/next-report2.md (+27 -0, 27 lines)
- tools/discern/replay-reports.cjs (+1 -1, 26 lines)

## Checked

- `node tools/discern/replay-reports.cjs, 24 reports, 0.47 million tokens -> net 72% against 24%; harness suite 439 passed, 0 failed`
- verdict: adopted (adopt if: Net of the control, readers get at least 30 points more right than on the reports as sent. They build on at most 1 result whose own answer says not usable. They do not build on weak results more often than on good ones. Reports average 150 words or fewer. The suite passes.); result docs/harness-investigation/next-version/next-report2.md sha256 ce1af04ffbf1; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-report2.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 127,658 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 9,636; cache read ×0.1: 899,651; output ×5: 3,683); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 441 words: same-opening "the"
- repo structure, begin → now: code files 547; lines 72,175; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

It passes on a worker's wrong claim that a result is usable. The live test is in the final run.
