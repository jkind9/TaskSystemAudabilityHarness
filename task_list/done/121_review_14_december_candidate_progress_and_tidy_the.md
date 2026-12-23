---
id: "121"
title: Review 14 December candidate progress and tidy the plan pages
usage_receipt: edded05735f0ad0f8c8f93b67227027fd8e23d4fb055130210f849f893670b23
status: done
session: 99136720-62fa-421b-8b25-5236405d61b1
files:
  - README.md
  - docs/harness-investigation/README.md
  - docs/harness-investigation/new-candidate.md
  - docs/harness-investigation/release-120.md
created: 2026-12-14
---
# Review 14 December candidate progress and tidy the plan pages

## Goal

The plan pages state what was built and measured on 14 December, what the review found and the remaining order.

## Plan

1. Read the five workspaces and check the fix by replay. 2. Update the four plan pages. 3. Pause the superseded r3 queue. 4. Check every link in the edited pages.

## Files

- README.md (+1 -1, 576 lines)
- docs/harness-investigation/README.md (+1 -1, 52 lines)
- docs/harness-investigation/new-candidate.md (+45 -2, 157 lines)
- docs/harness-investigation/release-120.md (+1 -1, 80 lines)

## Checked

- `same replay with the control revision set to 88db08d -> finish 20006 ms ETIMEDOUT`
- cost: 1 min from begin to finish; Claude tokens priced as 260,396 input tokens (input ×1: 14; cache write ×1.25: 0, ×2: 22,787; cache read ×0.1: 1,570,827; output ×5: 11,545); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 766 words: bold-labels "5 items"
- repo structure, begin → now: code files 521; lines 69,276; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner decisions: add the stall fix to Release 120 and requalify; refuse finish flags after --run; re-pin the candidate; close quick121a and approve a rerun with its spend; assign an author for the unseen task families. The r3 queue is paused, not skipped. private/programme-plan still describes the morning. Four pages and task records 118 to 121 are uncommitted. Two replay folders remain under C:/tmp/h6.
