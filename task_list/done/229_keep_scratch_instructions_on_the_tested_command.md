---
id: "229"
title: Keep scratch instructions on the tested command
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: isolated-cli
files:
  - docs/harness-investigation/build/isolated-cli.md
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/task-system/lean.js
  - private/redesign-build/harness/task-system/tests/test_cli_location.js
  - private/redesign-build/harness/task-system/queue-routing.js
  - private/redesign-logs/isolated-cli/replay.ps1
  - private/redesign-logs/isolated-cli/work/harness/task-system/queue.js
  - private/redesign-logs/isolated-cli/work/harness/task-system/lean.js
  - private/redesign-logs/isolated-cli/work/harness/task-system/queue-routing.js
  - private/redesign-logs/isolated-cli/work/harness/task-system/tests/test_cli_location.js
  - private/redesign-build/harness/task-system/tests/test_fewer_steps.js
  - private/redesign-logs/isolated-cli/work/harness/task-system/tests/test_fewer_steps.js
created: 2026-12-30
---
# Keep scratch instructions on the tested command

## Goal

Does a printed command switch builds because of a fixed path or the launch profile? Test only disposable copies. No model calls.

Adopt if: Printed guidance selects the invoked build for claim and finish. A fresh scratch replay verifies the committed marker. No live changes.

## Plan

1. Reproduce the path from codex-lead-bug on 2f06f5c and compare both launch locations. 2. Replay printed commands under a path with spaces. Check the intended CLI handles the claim and finish without touching the live home. 3. If a fix is needed test one isolated change against its parent and run the suite. Retain failure evidence.

## Files

- docs/harness-investigation/build/isolated-cli.md (+104 -0, 104 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/redesign-logs/isolated-cli/final -> 370 passed, 0 failed, 2 skipped. Six committed marker checks passed. The step gate held all 13 behaviours.`
- verdict: adopted (adopt if: Printed guidance selects the invoked build for claim and finish. A fresh scratch replay verifies the committed marker. No live changes.); result docs/harness-investigation/build/isolated-cli.md sha256 e18b350e5dc0; row in task_list/results.jsonl. Commit docs/harness-investigation/build/isolated-cli.md with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 769 words: same-opening "the"
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Review the final build separately before freezing. The Windows shell startup issue remains open.
