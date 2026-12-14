---
id: "08"
title: Fix the Windows check stall, refuse misplaced finish flags and requalify
status: done
session: 99136720-62fa-421b-8b25-5236405d61b1
files:
  - harness/checks/bounded.cjs
  - harness/task-system/lean.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_lean_checks.js
  - harness/task-system/tests/test_lean_flow.js
  - Reports/r08b.md
  - Reports/r08b-tests.txt
created: 2026-12-14
---
# Fix the Windows check stall, refuse misplaced finish flags and requalify

## Goal

A check started inside the isolated Windows benchmark worker finishes, and a summary placed after --run stops with a clear message. In plain English: the tested release hangs when the benchmark worker runs a check, and it quietly drops a summary written in the wrong place. Fix both, then repeat every release check on the new build before anyone deploys it.

## Plan

1. Add a failing test for a summary after --run, then the guard. 2. Bring in the stall fix and its test from the candidate clone. 3. Correct the queue guide example. 4. Repeat the r08 qualification on a product commit and record it in Reports/r08b.md.

## Files

- Reports/r08b-tests.txt (+670 -0, 670 lines)
- Reports/r08b.md (+66 -0, 66 lines)
- harness/checks/bounded.cjs (+11 -3, 51 lines)
- harness/skills/experiment-queue/SKILL.md (+1 -1, 72 lines)
- harness/task-system/lean.js (+7 -1, 424 lines)
- harness/task-system/tests/test_lean_checks.js (+20 -0, 229 lines)
- harness/task-system/tests/test_lean_flow.js (+18 -0, 587 lines)

## Checked

- `new guard test on the unchanged release -> failed, the misordered finish exited 0; with the guard test_lean_flow.js -> 39 passed`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_checks.js::a Windows worker can verify a command with file-backed output and no new pipes, harness/task-system/tests/test_lean_flow.js::a summary placed after --run stops the finish and changes nothing
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was 0.51)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 7871 words: same-opening "the"
- repo structure, begin → now: code files 403; lines 56,212 → 56,264; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 522; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

Deployment stays on hold. Deploy 167ecf8 (branch product/120b), not 88db08d. Reports/main-review.md still describes the earlier build. Rollback for the two commits was not rehearsed again. The stall is reproduced only inside the benchmark container.
