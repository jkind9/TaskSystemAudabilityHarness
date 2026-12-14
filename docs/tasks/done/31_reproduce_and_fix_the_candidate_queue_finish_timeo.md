---
id: "31"
title: Reproduce and fix the candidate queue finish timeout in Windows isolation
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
files:
  - harness/checks/bounded.cjs
  - harness/task-system/tests/test_lean_checks.js
  - study/quick-finish.cjs
  - Reports/quick-121-fix.md
  - harness/skills/experiment-queue/SKILL.md
  - Reports/quick-121-qualification.txt
created: 2026-12-14
---
# Reproduce and fix the candidate queue finish timeout in Windows isolation

## In plain English

Find which part of finishing a verified queue task stalled. Make the same task finish inside the offline Windows worker and keep the time limit and proof checks.

The worker now reuses its output files and finishes the archived task. The new example places the summary before the check command. The offline grader accepted the delivery. The live timeout stays on record. No new live benchmark. A worker can still put flags after --run and lose credit. A forced timeout in AppContainer still fails closed when Windows cannot confirm whole-tree cleanup. See Reports/quick-121-fix.md.

## Goal

Reproduce the Haiku timeout offline, fix the failing path and verify closure and evidence without a new paid run.

## Plan

1. Compare the original command inside and outside the worker. 2. Isolate the fault and test the smallest candidate fix. 3. Check evidence, cleanup on timeout and regressions. Preserve the live results.

## Files

- Reports/quick-121-fix.md (+50 -0, 50 lines)
- Reports/quick-121-qualification.txt (+687 -0, 687 lines)
- harness/checks/bounded.cjs (+11 -3, 51 lines)
- harness/skills/experiment-queue/SKILL.md (+1 -1, 74 lines)
- harness/task-system/tests/test_lean_checks.js (+20 -0, 229 lines)
- study/quick-finish.cjs (+107 -0, 107 lines)

## Checked

- `node study/quick-finish.cjs --control -> original task timed out after 20 seconds. node study/quick-finish.cjs --run-last -> finished in 1.611 seconds, seven checks passed, three defects caught, delivery accepted. node study/qualify.cjs 73c14afa99a1a155a0461319b16440887ee23fac quick-finish -> 431 tests and 21 validations passed.`
- cost: 11 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_checks.js::a Windows worker can verify a command with file-backed output and no new pipes
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 8145 words: same-opening "the"
- repo structure, begin → now: code files 447 → 448; lines 58,430 → 58,565; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,803; internal imports 575; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 32 files)

## Left over

No new live benchmark. A worker can still put flags after --run and lose credit. A forced timeout in AppContainer still fails closed when Windows cannot confirm whole-tree cleanup. See Reports/quick-121-fix.md.
