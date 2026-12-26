---
id: "202"
title: Classify failures from the old tests
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: audit-old-suite
files:
  - docs/harness-investigation/build/audit-old-suite.md
  - private/redesign-logs/audit-old-suite/**
created: 2026-12-26
---
# Classify failures from the old tests

## Goal

Classify failures from the old tests

Adopt if: Full diagnostics account for the old failure count. Trace changed expectations to decisions and retained tests. Hold unexplained failures for review.

## Plan

1. Use a disposable copy of 8c2176d with the original tests. 2. Preserve diagnostics without the display cutoff. 3. Classify failures and check retained safeguards. Do not amend any frozen comparison inputs.

## Files

- docs/harness-investigation/build/audit-old-suite.md (+138 -0, 138 lines)

## Checked

- `node --test private/redesign-build/harness/task-system/tests/test_board_scope.js private/redesign-build/harness/task-system/tests/test_overnight_calls.js private/redesign-build/harness/task-system/tests/test_live_queue_regressions.js private/redesign-build/harness/task-system/tests/test_lean_nospawn.js private/redesign-build/harness/task-system/tests/test_size_gate_scope.js private/redesign-build/harness/task-system/tests/test_transition_guards.js private/redesign-build/harness/optional/tests/test_structure.js -> 43 of 43 passed three times. The old suite returned 301 passes, 112 failures and two skips.`
- verdict: adopted (adopt if: Full diagnostics account for the old failure count. Trace changed expectations to decisions and retained tests. Hold unexplained failures for review.); result docs/harness-investigation/build/audit-old-suite.md sha256 b3a56abb1557; row in task_list/results.jsonl. Commit docs/harness-investigation/build/audit-old-suite.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 408 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Decide whether the removed features are acceptable. The old suite alone cannot establish compatibility.
