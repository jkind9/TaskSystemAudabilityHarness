---
id: "216"
title: Ask workers to group steps in one turn
usage_receipt: 9a32ede1ca4cf25d1611a6cbc77f093fa2bafab1b0dc3bb9e6c968825265cc62
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-group-turns
files:
  - docs/harness-investigation/build/fix-group-turns.md
created: 2026-12-27
---
# Ask workers to group steps in one turn

## Goal

Every turn rereads the whole conversation, so fewer turns cost fewer tokens. In the first look 25 turns in 9 sessions could have been joined to the turn before.

Adopt if: The working rules say it in at most two sentences. The step comparison and the full suite pass. The second look at token use reports the turns per session.

## Plan

1. Add one rule to core/AGENTS.md: send a script and the command that runs it together, and group independent commands. 2. Run the step comparison and the suite.

## Files

- none changed

## Checked

- `suite on bcadb77 -> 368 of 370 passed, 0 failed, 2 skipped; step comparison PASS` (no check named; accepted after one refusal)
- verdict: adopted (adopt if: The working rules say it in at most two sentences. The step comparison and the full suite pass. The second look at token use reports the turns per session.); result docs/harness-investigation/build/fix-group-turns.md sha256 fd1e6f9ad52f; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-group-turns.md with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens priced as 131,973 input tokens (input ×1: 4; cache write ×1.25: 0, ×2: 4,876; cache read ×0.1: 1,171,771; output ×5: 1,008); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 129 words
- repo structure, begin → now: code files 308; lines 46,653; median length 100; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,220; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

If scores fall in second-look, revert this rule first.
