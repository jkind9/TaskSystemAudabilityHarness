---
id: "149"
title: Combine the two reviews into one plan and build the next queue
usage_receipt: c7d4bec5fc61afebbbd959c95fe8e9ec1d747a43c7dc04fd7a59d7ad068b2f1a
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
files:
  - docs/harness-investigation/next-version-plan.md
  - docs/harness-investigation/README.md
  - docs/harness-investigation/review-2026-12-23.md
  - docs/harness-investigation/review-2026-12-23-candidate-next.md
  - docs/harness-investigation/overnight-2026-12-23/README.md
  - docs/benchmark-plan.md
  - README.md
  - task_list/queue/RULES.md
created: 2026-12-23
---
# Combine the two reviews into one plan and build the next queue

## Goal

One agreed direction and plan, project pages pointing at it, and a queue on the board ready to run

## Plan

1. Settle where the reviews differ and recheck the budget. 2. Write the plan page. 3. Update the project pages. 4. Set the queue goal, rules and items. 5. Check links, order and caps. No build or run.

## Files

- README.md (+1 -1, 576 lines)
- docs/benchmark-plan.md (+1 -1, 212 lines)
- docs/harness-investigation/README.md (+4 -2, 62 lines)
- docs/harness-investigation/next-version-plan.md (+132 -0, 132 lines)
- docs/harness-investigation/overnight-2026-12-23/README.md (+2 -0, 75 lines)
- docs/harness-investigation/review-2026-12-23-candidate-next.md (+2 -0, 148 lines)
- docs/harness-investigation/review-2026-12-23.md (+3 -1, 272 lines)

## Checked

- `node script over the 7 changed pages and task.js queue -> no broken links from this change, run caps add up to 40.0 million, 14 items queued in order with next-bench ready and nothing started`
- cost: 2 min from begin to finish; Claude tokens priced as 270,905 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 39,051; cache read ×0.1: 1,021,463; output ×5: 18,129); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 5 in 1399 words: same-opening "the", bold-labels "4 items", bold-labels "4 items", bold-labels "3 items", bold-labels "4 items"
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The queue waits for the owner's word to start. README.md links to screens/performance.png, which other uncommitted dashboard work deleted. Nothing is committed.
