---
id: "235"
title: Check and repair regressions against current development
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: core-parity
files:
  - docs/harness-investigation/build/core-parity.md
  - private/core-parity-build
  - private/core-parity-dev
  - private/core-parity-logs
created: 2026-12-30
---
# Check and repair regressions against current development

## Goal

Retain practical fixes needed by real projects before freezing the core.

Adopt if: All retained fixes pass on a named revision. The report accounts for skipped tests, unchanged large files and unrelated edits.

## Plan

1. Replay current-dev cases in disposable copies on both versions. 2. Fix demonstrated regressions one at a time under the build rules. 3. Run node tools/redesign/run-harness-tests.cjs private/redesign-build and the final comparison in PROJECT_PLAN.md. Record before and after evidence.

## Files

- docs/harness-investigation/build/core-parity.md (+103 -0, 103 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/redesign-build -> 408 passed, 2 skipped for installation history. node tools/redesign/gate/gate.cjs c423e6b 019c080 --repo private/redesign-build --final -> all 13 behaviours passed.`
- verdict: adopted (adopt if: All retained fixes pass on a named revision. The report accounts for skipped tests, unchanged large files and unrelated edits.); result docs/harness-investigation/build/core-parity.md sha256 9f31dae20950; row in task_list/results.jsonl. Commit docs/harness-investigation/build/core-parity.md with the work: an item that needs this result starts once it is committed
- cost: 29 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 3 in 1926 words: same-opening "s", same-opening "the", bold-labels "6 items"
- repo structure, begin → now: code files 320 → 321; lines 47,863 → 48,235; median length 99 → 100; 90th percentile length 296 → 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227 → 1,233; internal imports 407 → 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 12 files (not judged)

## Left over

Size remains a warning on the isolated build. Two installation checks need history and tags. Keep release approval separate.
