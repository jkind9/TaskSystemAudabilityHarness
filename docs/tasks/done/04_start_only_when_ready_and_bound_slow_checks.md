---
id: "04"
title: Start only when ready and bound slow checks
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r05-closure
files:
  - harness/task-system/lean.js
  - harness/checks/baseline.cjs
  - harness/checks/complexity.cjs
  - harness/checks/deadcode.cjs
  - harness/checks/python.cjs
  - harness/checks/bounded.cjs
  - harness/checks/run.cjs
  - harness/task-system/tests/test_lean_checks.js
  - harness/task-system/tests/test_finish_inputs.js
  - harness/task-system/tests/test_verified_check.js
created: 2026-12-14
---
# Start only when ready and bound slow checks

## Goal

Wait for the initial file snapshot and make interrupted checks safe to retry.

Adopt if: No premature start, orphan or false success. A retry preserves work and can recover a genuinely published receipt.

## Plan

1. Inject slow or missing capture and a stalled analyzer with a child process in a disposable project. 2. Bound execution and cleanup. Save the cause, preserve passed checks and reject incomplete required checks. 3. From harness run node --test task-system/tests/test_lean_checks.js task-system/tests/test_finish_inputs.js task-system/tests/test_verified_check.js.

## Files

- harness/checks/baseline.cjs (+3 -1, 58 lines)
- harness/checks/bounded.cjs (+43 -0, 43 lines)
- harness/checks/complexity.cjs (+4 -2, 146 lines)
- harness/checks/deadcode.cjs (+13 -2, 56 lines)
- harness/checks/python.cjs (+6 -2, 22 lines)
- harness/checks/run.cjs (+2 -2, 114 lines)
- harness/task-system/lean.js (+12 -6, 412 lines)
- harness/task-system/tests/test_finish_inputs.js (+1 -1, 92 lines)
- harness/task-system/tests/test_lean_checks.js (+80 -0, 209 lines)

## Checked

- `node --test --test-concurrency=4 --test-reporter=spec harness/task-system/tests/test_lean_checks.js harness/task-system/tests/test_finish_inputs.js harness/task-system/tests/test_verified_check.js -> exit 0`
- verdict: adopted (adopt if: No premature start, orphan or false success. A retry preserves work and can recover a genuinely published receipt.); result docs/tasks/checks/04.json sha256 11ab8ee6efe2; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/04.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_checks.js::closure timing reports begin only after a delayed baseline, harness/task-system/tests/test_lean_checks.js::closure timing refuses adoption without a baseline and leaves the claim for retry, harness/task-system/tests/test_lean_checks.js::unavailable dead code checks cannot report zero findings, harness/task-system/tests/test_lean_checks.js::a missing capture reports the cause without announcing a start, harness/task-system/tests/test_lean_checks.js::a timed out analyzer and its child exit before the next score
- new duplicate blocks: 0
- complexity share (functions over 10): 0.42 (was 0.44)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 177 words
- repo structure, begin → now: code files 401 → 402; lines 55,817 → 55,965; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 516 → 521; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

Optional tools can be missing. Checks report those gaps. The child cleanup test covers a running parent on this PC.
