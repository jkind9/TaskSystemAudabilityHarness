---
id: "203"
title: Bring in the Conductor Method and queue its trial for autonomous work
usage_receipt: 5a7f793910bdfbd4e771c71e7aa8bba464af76f47ad5682e680c7a2f71d5ade9
status: done
session: 29b0edf4-2108-437c-bd8f-9aa97040d8f5
files:
  - PROJECT_PLAN.md
  - docs/harness-investigation/redesign/plan.md
  - docs/harness-investigation/redesign/The-Conductor-Method-v2.0.md
  - docs/harness-investigation/redesign/README.md
  - docs/harness-investigation/redesign/orchestrator.md
  - docs/harness-investigation/redesign/conductor-trial.md
  - task_list/queue/RULES.md
created: 2026-12-27
---
# Bring in the Conductor Method and queue its trial for autonomous work

## Goal

Merge the remote planning update, fold it into the plan and queue, and leave work ready to claim without the owner

## Plan

1. Merge origin/candidate without touching harness/ or other uncommitted work. 2. Move the trial into the current plan. 3. Queue the trial steps with holds on spending. 4. Correct standing rules that block autonomous work. 5. Check links, waits and the next item offered.

## Files

- PROJECT_PLAN.md (+23 -5, 138 lines)
- docs/harness-investigation/redesign/README.md (+2 -0, 19 lines)
- docs/harness-investigation/redesign/The-Conductor-Method-v2.0.md (+106 -0, 106 lines)
- docs/harness-investigation/redesign/conductor-trial.md (+47 -0, 47 lines)
- docs/harness-investigation/redesign/orchestrator.md (+38 -10, 47 lines)

## Checked

- `gate.cjs c423e6b b7b0d04 --final (Node 22) -> PASS, 13 of 13 behaviours, 0 flagged phrases; link check on the four pages -> 51 links, 0 broken; rehearsal on a throwaway copy of the board -> two sessions claimed trial-gate and trial-cases, three held items refused, finishing trial-gate released trial-versions; git diff of merge 79b66cb -> 3 files, none under harness/`
- cost: 6 min from begin to finish; Claude tokens priced as 463,557 input tokens (input ×1: 22; cache write ×1.25: 0, ×2: 79,564; cache read ×0.1: 1,649,572; output ×5: 27,890); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 4 in 1736 words: same-opening "the", same-opening "the", same-opening "the", bold-labels "5 items"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Only the merge is committed. The plan, rules, start prompt, trial page and seven queue items are saved but uncommitted, with the 23 December clean-up they build on. The first PC cannot see them until they are committed and pushed. gate-text waits on build-reports-read, which can never start. Two finished records share number 176, one from each PC. No trial item has run.
