---
id: "40"
title: Notes file on the queue page
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - harness/task-system/queue.js
  - harness/task-system/tests/test_queue_integrity.js
  - harness/skills/experiment-queue/SKILL.md
created: 2026-11-25
---
# Notes file on the queue page

## Goal

task_list/queue/NOTES.md (where we stand, timings, run order, problems) shows on SESSION.md and is never taken for a queue item

## Plan

1. Read NOTES.md on the page. 2. Exclude it from the items and name it among the board files finish commits. 3. Say where it goes in the skill. 4. One test.

## Files

- harness/skills/experiment-queue/SKILL.md (+1 -0, 66 lines)
- harness/task-system/queue.js (+8 -3, 602 lines)
- harness/task-system/tests/test_queue_integrity.js (+15 -0, 328 lines)

## Checked

- `node --test --test-name-pattern='NOTES.md shows' harness/task-system/tests/test_queue_integrity.js -> 1 passed; the rest of the suite not rerun, at the owner's request. Before the change, a NOTES.md in task_list/queue/ was listed as a ready item and offered by next (scratch board).`
- cost: 2 min from begin to finish; Claude tokens priced as 552,109 input tokens (input ×1: 16; cache write ×1.25: 0, ×2: 22,850; cache read ×0.1: 4,479,383; output ×5: 11,691); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.4 (was 0.4)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 146 words
- repo structure, begin → now: code files 312; lines 45,686 → 45,706; median length 92; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 315; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Not merged or live: it is on branch study-5-harness-plan. Owner to decide whether to merge it.
