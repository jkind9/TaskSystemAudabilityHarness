---
id: "22"
title: R1.2 Judge only the task's own files
status: done
session: 2de9b7c8-83ae-4779-8174-edc0b2f7f55e
files:
  - harness/task-system/lean.js
  - harness/checks/run.cjs
  - harness/scripts/hooks/task-gate.js
  - harness/scripts/hooks/docs-snapshot.js
  - harness/task-system/session-snapshot.js
  - harness/task-system/tests/test_own_files.js
  - harness/task-system/tests/scenarios/golden/S2_cross_task_copy.txt
  - harness/task-system/tests/scenarios/golden/S3_dirty_at_start.txt
  - harness/task-system/tests/scenarios/golden/S4_cjs_gate.txt
  - FINDINGS.md
  - harness/task-system/tests/scenarios/golden/S7_commit_reminder.txt
created: 2026-11-15
---
# R1.2 Judge only the task's own files

## Goal

finish judges and lists only declared files; the free first file ignores files unchanged since session start; the task gate covers .cjs and .mjs

## Plan

1. test_own_files.js: cross-task finish passes with the same Files list whether or not the other task committed; dirty-at-start first file free, second needs a task; second .cjs refused without a task, allowed when listed. See them fail. 2. finish skips undeclared files and adds one 'also uncommitted' line. 3. session-snapshot.js shares the start hashes; task gate drops code files unchanged since start; gate pattern from checks/run.cjs. 4. Rerun scenarios: S2, S3, S4 named to change; review diffs. 5. Suite, finish, commit, deploy.

## Files

- FINDINGS.md (+1 -0, 765 lines)
- harness/checks/run.cjs (+2 -1, 100 lines)
- harness/scripts/hooks/docs-snapshot.js (+7 -15, 52 lines)
- harness/scripts/hooks/task-gate.js (+6 -2, 173 lines)
- harness/task-system/lean.js (+7 -4, 243 lines)
- harness/task-system/session-snapshot.js (+31 -0, 31 lines)
- harness/task-system/tests/scenarios/golden/S2_cross_task_copy.txt (+31 -10, 178 lines)
- harness/task-system/tests/scenarios/golden/S3_dirty_at_start.txt (+10 -7, 94 lines)
- harness/task-system/tests/scenarios/golden/S4_cjs_gate.txt (+14 -22, 100 lines)
- harness/task-system/tests/scenarios/golden/S7_commit_reminder.txt (+4 -4, 129 lines)
- harness/task-system/tests/test_own_files.js (+100 -0, 100 lines)

## Checked

- `node --test task-system/tests/test_own_files.js -> 5 pass (3 failed before the change); test_scenarios.js -> S2, S3, S4 differed as named, S7 differed unnamed (finish lists only src/a.py), all 4 diffs reviewed; full suite -> 234 tests, 232 pass, 0 fail, 2 skipped`
- cost: 5 min from begin to finish; Claude tokens 3,358,288 (fresh input 20,668, cache read 3,325,304, output 12,316; 1 session)
- new duplicate blocks: 0
- complexity share (functions over 10): 0.28 (was 0.32)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 741 words: same-opening "src"

## Left over

Owner to confirm the unnamed S7 golden change. Gate message quotes the id (open task "00"'s files): cosmetic, not changed. Next: R1.3 --copy-ok (S5 named).
