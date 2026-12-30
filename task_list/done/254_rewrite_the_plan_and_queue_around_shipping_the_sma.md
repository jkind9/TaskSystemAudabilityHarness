---
id: "254"
title: Rewrite the plan and queue around shipping the smaller core
status: done
session: 91b5b0a9-96e0-4fc2-9830-0e3ceb8fbffb
files:
  - PROJECT_PLAN.md
  - HANDOVER.md
  - RESUME_ORCHESTRATION.md
  - ORCHESTRATOR.md
  - README.md
  - task_list/queue/**
created: 2026-12-30
---
# Rewrite the plan and queue around shipping the smaller core

## Goal

One objective, one ordered task list that can reach a release, and matching documents

## Plan

1. Reorder the queue and add repair items. 2. Point waits on failed checks at their repairs. 3. Park later studies behind one owner decision. 4. Update the plan, handover, lead guide and README. 5. Check every wait can be met.

## Files

- HANDOVER.md (+21 -37, 54 lines)
- ORCHESTRATOR.md (+2 -2, 57 lines)
- PROJECT_PLAN.md (+22 -22, 108 lines)
- README.md (+2 -2, 93 lines)
- RESUME_ORCHESTRATION.md (+5 -5, 13 lines)

## Checked

- `python waits.py over task_list/queue and results.jsonl -> 35 queued items, 0 waits that can never be met; link check over six documents -> 0 bad links. Correction to task 253: its tool tests were 142 passed, not 140`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 3 in 934 words: same-opening "the", bold-labels "5 items", bold-labels "3 items"
- repo structure, begin → now: code files 278; lines 37,816; median length 96; 90th percentile length 280; over 400 lines 16; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887; internal imports 417; import cycles 0; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (52 code files); most imported harness/task-system/tests/queue-fixture.js (by 35 files)

## Left over

Queue is paused for the owner to release and choose a lead. Push candidate and tags, then delete the retired branches. No model runs.
