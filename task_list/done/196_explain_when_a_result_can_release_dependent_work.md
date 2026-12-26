---
id: "196"
title: Explain when a result can release dependent work
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: fix-result-help
files:
  - docs/harness-investigation/build/fix-result-help.md
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/README.md
  - private/redesign-build/README.md
created: 2026-12-26
---
# Explain when a result can release dependent work

## Goal

Explain when a result can release dependent work

Adopt if: Help and README exclude failed and inconclusive verdicts. Ten queue cases pass three times. The final comparison with dev passes.

## Plan

1. Reproduce the wording fault. 2. Correct the queue help and README together. 3. Run dependency checks, parent gate, suite and the diagnostic final comparison. Revert on regression.

## Files

- docs/harness-investigation/build/fix-result-help.md (+128 -0, 128 lines)

## Checked

- `node tools/redesign/gate/gate.cjs c423e6b (git -C private/redesign-build rev-parse HEAD) --repo private/redesign-build --final -> PASS. All ten queues passed three times. Suite passed 361 of 363, two history skips.`
- verdict: adopted (adopt if: Help and README exclude failed and inconclusive verdicts. Ten queue cases pass three times. The final comparison with dev passes.); result docs/harness-investigation/build/fix-result-help.md sha256 717040a4e0f3; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-result-help.md with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 377 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

The comparison was diagnostic. Replay, timing, the inventory decision and spending remain held.
