---
id: "214"
title: End a finished item in fewer turns
usage_receipt: 1ede71ea7a4d5861cf5dc4ec238674adc45737bcfaac7f75c0d0c8288bfee07e
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-finish-turns
files:
  - docs/harness-investigation/build/fix-finish-turns.md
created: 2026-12-27
---
# End a finished item in fewer turns

## Goal

Save the two or three turns that workers spend after finish on git status, git add and next.

Adopt if: When the last item closes, finish prints the end report itself. When the work is not committed it prints one command that commits everything. Tests show both. The step comparison and the full suite pass.

## Plan

1. When finish closes the last item without --next, print the report that next would print. 2. Without --commit, print one git command that names the work files and the board files. 3. Say in core/AGENTS.md that finish prints the end report. 4. Test both. 5. Run the step comparison and the suite.

## Files

- docs/harness-investigation/build/fix-finish-turns.md (+37 -0, 37 lines)
- docs/harness-investigation/build/fix-group-turns.md (+31 -0, 31 lines)

## Checked

- `suite on 627ac0a -> 368 of 370 passed, 0 failed, 2 skipped; test_fewer_steps.js -> 5 of 5; step comparison PASS`
- verdict: adopted (adopt if: When the last item closes, finish prints the end report itself. When the work is not committed it prints one command that commits everything. Tests show both. The step comparison and the full suite pass.); result docs/harness-investigation/build/fix-finish-turns.md sha256 50ce91f0c183; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-finish-turns.md with the work: an item that needs this result starts once it is committed
- cost: 11 min from begin to finish; Claude tokens priced as 1,160,877 input tokens (input ×1: 32; cache write ×1.25: 0, ×2: 58,326; cache read ×0.1: 8,843,026; output ×5: 31,978); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 457 words: one-line-closer "Logs are in  .", one-line-closer "Logs are in  ."
- repo structure, begin → now: code files 306 → 308; lines 46,514 → 46,653; median length 100; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214 → 1,220; internal imports 373 → 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

second-look must show that sessions really use fewer turns. The printed command also commits anything already staged.
