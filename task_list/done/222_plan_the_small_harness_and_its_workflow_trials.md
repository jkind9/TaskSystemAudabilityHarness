---
id: "222"
title: Plan the small harness and its workflow trials
status: done
session: 01a2c691-4ef9-7743-9f94-37168a6b7476
files:
  - README.md
  - PROJECT_PLAN.md
  - HANDOVER.md
  - docs/maintenance.md
  - docs/workflow.md
  - docs/evaluation.md
  - docs/harness-investigation/redesign/README.md
  - docs/harness-investigation/redesign/orchestrator.md
  - docs/harness-investigation/redesign/conductor-trial.md
  - tools/discern/README.md
  - tools/redesign/gate/README.md
  - task_list/queue/RULES.md
  - task_list/SESSION.md
  - task_list/queue/use-cases.md
  - task_list/queue/current-dev.md
  - task_list/queue/board-integrity.md
  - task_list/queue/core-parity.md
  - task_list/queue/workflow-spec.md
  - task_list/queue/route-plan.md
  - task_list/queue/benchmark-plan.md
  - task_list/queue/grader-proof.md
  - task_list/queue/language-test.md
  - task_list/queue/coding-test.md
  - task_list/queue/dialogue-test.md
  - task_list/queue/workflow-build.md
  - task_list/queue/specialist-test.md
  - task_list/queue/routing-test.md
  - task_list/queue/long-run.md
  - task_list/queue/replay-audit.md
  - task_list/queue/release-decision.md
  - task_list/queue/release-package.md
  - task_list/queue/release-review.md
  - task_list/queue/codex-lead-bug.md
  - task_list/queue/trial-plan.md
  - task_list/queue/practice-again.md
  - task_list/queue/second-look-2.md
  - task_list/queue/freeze-check.md
  - task_list/queue/build-boards.md
  - task_list/queue/cross-routing.md
  - task_list/queue/gate-coding.md
  - task_list/queue/trial-decision.md
  - task_list/queue/gate-decision.md
  - task_list/queue/STEERS
created: 2026-12-30
---
# Plan the small harness and its workflow trials

## Goal

Describe the shared workflow and queue tests that measure each part through a release decision.

## Plan

1. Reconcile the current plan and queue. 2. Write the workflow and evaluation guides. 3. Check the links, order and holds.

## Files

- HANDOVER.md (+25 -78, 37 lines)
- PROJECT_PLAN.md (+50 -104, 99 lines)
- README.md (+14 -2, 89 lines)
- docs/evaluation.md (+56 -0, 56 lines)
- docs/harness-investigation/redesign/README.md (+2 -0, 21 lines)
- docs/harness-investigation/redesign/conductor-trial.md (+4 -2, 51 lines)
- docs/harness-investigation/redesign/orchestrator.md (+12 -39, 18 lines)
- docs/maintenance.md (+9 -7, 108 lines)
- docs/workflow.md (+63 -0, 63 lines)
- tools/discern/README.md (+2 -0, 153 lines)
- tools/redesign/gate/README.md (+6 -2, 124 lines)

## Checked

- `git diff --check -> passed. PowerShell link and dependency checks -> 111 local links in 11 guides, 37 items and 88 prerequisites verified, no cycles. node task.js queue status --full -> only use-cases ready, none running. git diff --exit-code -- tools/redesign/gate/rules.json harness -> unchanged.`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 5 in 3898 words: word-list "honestly", bold-labels "3 items", bold-labels "3 items", bold-labels "7 items", bold-labels "7 items"
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Planning complete. Run the saved queue from use-cases when requested. No model campaigns, implementation or live changes in this task.
