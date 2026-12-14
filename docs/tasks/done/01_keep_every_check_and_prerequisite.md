---
id: "01"
title: Keep every check and prerequisite
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r02-arguments
files:
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_queue_gate_recovery.js
created: 2026-12-14
---
# Keep every check and prerequisite

## Goal

Repair repeated options in the task command.

Adopt if: Neither order releases early. No partial change. The existing owner example survives.

## Plan

1. Reproduce both orders, quoted commas, conflicting goals, empty waits and child flags. Use Overnight 119 at 59f7f31 as evidence. 2. Apply only the parser repair in task-system/lean.js. 3. Run node --test harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_gate_recovery.js and inspect saved records.

## Files

- harness/task-system/lean.js (+7 -1, 401 lines)
- harness/task-system/tests/test_lean_flow.js (+42 -0, 569 lines)

## Checked

- `node --test harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_queue_gate_recovery.js -> exit 0`
- verdict: adopted (adopt if: Neither order releases early. No partial change. The existing owner example survives.); result docs/tasks/checks/01.json sha256 2150d1607b95; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/01.json with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::repeated options preserve checks in order and reject conflicting goals before begin
- new duplicate blocks: 0
- complexity share (functions over 10): 0.43 (was 0.32)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 127 words
- repo structure, begin → now: code files 399; lines 55,532 → 55,580; median length 92; 90th percentile length 282; over 400 lines 24 → 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

A comma inside a quoted owner reason can still create a false wait. Check that hold during recovery.
