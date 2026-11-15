---
id: "23"
title: R1.3 A narrow exception for copies that must stay
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/task-system/lean.js
  - harness/task-system/lean-board.js
  - harness/checks/run.cjs
  - harness/checks/duplicates.cjs
  - harness/task-system/tests/test_copy_ok.js
  - harness/task-system/tests/scenarios/golden/S5_copy_exception.txt
  - FINDINGS.md
created: 2026-11-15
---
# R1.3 A narrow exception for copies that must stay

## Goal

files add --copy-ok "<reason>" <path> lets duplicate blocks in that file pass finish with the reason recorded; any other new duplicate still refuses every time

## Plan

1. test_copy_ok.js: a copy in a --copy-ok file passes and is listed with its reason; the same copy in ordinary files is refused twice; --copy-ok with no reason is refused. See them fail. 2. duplicates.cjs names every file a block appears in; run.cjs excuses blocks touching a copy-ok file. 3. lean.js: --copy-ok writes a copy-ok: block and a journal line; finish reports excused copies; the refusal names --copy-ok. 4. S5 named to change; review diff. 5. Suite, finish, commit, deploy.

## Files

- FINDINGS.md (+1 -0, 766 lines)
- harness/checks/duplicates.cjs (+10 -5, 45 lines)
- harness/checks/run.cjs (+9 -3, 106 lines)
- harness/task-system/lean-board.js (+7 -1, 69 lines)
- harness/task-system/lean.js (+29 -10, 262 lines)
- harness/task-system/tests/scenarios/golden/S5_copy_exception.txt (+45 -19, 218 lines)
- harness/task-system/tests/test_copy_ok.js (+88 -0, 88 lines)

## Checked

- `node --test task-system/tests/test_copy_ok.js test_lean_checks.js -> 15 pass (4 new failed before the change); test_scenarios.js -> only S5 differed, diff reviewed; full suite -> 238 tests, 236 pass, 0 fail, 2 skipped`
- cost: 4 min from begin to finish; Claude tokens 2,968,537 (fresh input 22,529, cache read 2,931,582, output 14,426; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.38 (was 0.3)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 667 words: same-opening "task"

## Left over

Next: R1.4 two sentences on when to close a task (no scenario named; instruction size test).
