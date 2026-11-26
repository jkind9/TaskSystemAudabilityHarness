---
id: "47"
title: Plan step 1: serial queue fixes and the Study 5 regrade
status: done
session: 5f3ebb3b-a890-4afa-a72f-087b7b7d0e98
files:
  - harness/task-system/lean.js
  - harness/task-system/queue.js
  - harness/task-system/queue-page.js
  - harness/task-system/tests/*.js
  - harness/skills/experiment-queue/SKILL.md
  - follow-up/study-005/e2e/*.cjs
  - follow-up/study-004/e2e/quality.cjs
  - follow-up/study-004/e2e/quality.test.cjs
  - follow-up/study-005/results/**
  - follow-up/study-005/README.md
  - docs/study-5.md
created: 2026-11-26
---
# Plan step 1: serial queue fixes and the Study 5 regrade

## Goal

Known bad results fail the Study 5 grader, and one queue item works from claim to publication with committed evidence, the owner's hold and the newest steers intact

## Plan

1. queue --help. 2. Dependents wait for the committed item, row and record (and artifact for :result/:adopted); ignored files checked on disk. 3. Measured verdicts need a check that ran, every time. 4. Remove the wording-only finish retry. 5. Brief lists every adopted decision with its evidence. 6. Steers ordered by time, multi-line kept, newest in the handover. 7. Release test: a legacy paused board. 8. Scorer and page-grader fixes, labelled regrade, report update (helper agent). 9. Full suite; FYLD copy check; replay FYLD's 54 finishes.

## Files

- docs/study-5.md (+90 -17, 323 lines)
- follow-up/study-004/e2e/quality.cjs (+26 -4, 178 lines)
- follow-up/study-004/e2e/quality.test.cjs (+32 -1, 73 lines)
- follow-up/study-005/README.md (+1 -0, 50 lines)
- follow-up/study-005/e2e/regrade5.cjs (+89 -0, 89 lines)
- follow-up/study-005/e2e/score5.cjs (+81 -33, 220 lines)
- follow-up/study-005/e2e/score5.test.cjs (+121 -17, 181 lines)
- follow-up/study-005/results/regrade/extras/goal-1.json (+171 -0, 171 lines)
- follow-up/study-005/results/regrade/extras/goal-2.json (+162 -0, 162 lines)
- follow-up/study-005/results/regrade/extras/goal-3.json (+155 -0, 155 lines)
- follow-up/study-005/results/regrade/extras/harness-A1.json (+172 -0, 172 lines)
- follow-up/study-005/results/regrade/extras/harness-A2.json (+166 -0, 166 lines)
- follow-up/study-005/results/regrade/extras/harness-A3.json (+163 -0, 163 lines)
- follow-up/study-005/results/regrade/extras/harness-E1.json (+165 -0, 165 lines)
- follow-up/study-005/results/regrade/extras/harness-E2.json (+163 -0, 163 lines)
- follow-up/study-005/results/regrade/extras/harness-E3.json (+164 -0, 164 lines)
- follow-up/study-005/results/regrade/r01-A.json (+205 -0, 205 lines)
- follow-up/study-005/results/regrade/r01-B.json (+207 -0, 207 lines)
- follow-up/study-005/results/regrade/r01-C.json (+197 -0, 197 lines)
- follow-up/study-005/results/regrade/r02-A.json (+207 -0, 207 lines)
- follow-up/study-005/results/regrade/r02-B.json (+202 -0, 202 lines)
- follow-up/study-005/results/regrade/r02-C.json (+209 -0, 209 lines)
- follow-up/study-005/results/regrade/r03-A.json (+201 -0, 201 lines)
- follow-up/study-005/results/regrade/r03-B.json (+210 -0, 210 lines)
- follow-up/study-005/results/regrade/r03-C.json (+198 -0, 198 lines)
- follow-up/study-005/results/regrade/r04-A.json (+206 -0, 206 lines)
- follow-up/study-005/results/regrade/r04-B.json (+200 -0, 200 lines)
- follow-up/study-005/results/regrade/r04-C.json (+202 -0, 202 lines)
- follow-up/study-005/results/regrade/r05-A.json (+203 -0, 203 lines)
- follow-up/study-005/results/regrade/r05-B.json (+211 -0, 211 lines)
- follow-up/study-005/results/regrade/r05-C.json (+204 -0, 204 lines)
- follow-up/study-005/results/regrade/summary.md (+153 -0, 153 lines)
- harness/skills/experiment-queue/SKILL.md (+2 -2, 69 lines)
- harness/task-system/lean.js (+13 -14, 344 lines)
- harness/task-system/queue-page.js (+28 -2, 120 lines)
- harness/task-system/queue.js (+62 -11, 669 lines)
- harness/task-system/tests/test_compact_briefs.js (+30 -3, 189 lines)
- harness/task-system/tests/test_lean_flow.js (+16 -5, 534 lines)
- harness/task-system/tests/test_lean_hooks.js (+1 -1, 181 lines)
- harness/task-system/tests/test_published_dependencies.js (+100 -0, 100 lines)
- harness/task-system/tests/test_queue_integrity.js (+19 -1, 347 lines)
- harness/task-system/tests/test_session_page.js (+31 -6, 164 lines)

## Checked

- `harness suite without session variables -> 330 tests, 328 pass, 2 skipped, 0 fail; node --test score5.test.cjs quality.test.cjs -> 17 pass; FYLD 54 finishes replayed -> 54 first-call; FYLD copy -> hold kept, brief and claim refused, 17 open records unchanged, newest steer first`
- cost: 28 min from begin to finish; Claude tokens priced as 5,579,920 input tokens (input ×1: 270; cache write ×1.25: 301,961, ×2: 131,610; cache read ×0.1: 39,173,886; output ×5: 204,318); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was 0.43)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 5 in 1854 words: bold-labels "3 items", bold-labels "3 items", bold-labels "3 items", bold-labels "3 items", bold-labels "3 items"
- repo structure, begin → now: code files 321 → 323; lines 46,472 → 47,023; median length 92 → 94; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,699; internal imports 328 → 330; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Nothing is committed; the owner decides when; Not live: release only between FYLD items, with queue plan run on FYLD's board first; PLAN.md still quotes this branch's page currency as 92%, and the stricter grader gives 83% from the same cause (experiment committed before finish); analysis5.cjs prints undefined adherence if pointed at regrade/, so regrade5.cjs builds those tables; Plan step 2, the six-tool comparison, is not run; complete briefs per claim were 27% for C against 77% for A; test_harness_invariants 10a fails only when ECC_TASK_FLOW=lean leaks into the test, as before this task
