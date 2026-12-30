---
id: "266"
title: Bring the project documents up to date
usage_receipt: e139360ce1f97bd83afc90328f514aecf2ba48e742d09799c5dd0a46a2cad72c
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
files:
  - README.md
  - PROJECT_PLAN.md
  - HANDOVER.md
  - ORCHESTRATOR.md
  - RESUME_ORCHESTRATION.md
  - AGENTS.md
  - docs/workflow.md
  - docs/evaluation.md
  - docs/maintenance.md
  - docs/harness-investigation/build/offline-scorecard.md
  - task_list/queue/RULES.md
created: 2026-12-30
---
# Bring the project documents up to date

## Goal

A new lead who reads only these files can carry on correctly before the overnight run

## Plan

1. Check facts in the reports, board and steers. 2. Correct what is out of date and shorten. 3. Check links and commits. 4. Read four documents as if new and fix what they cannot answer. 5. Finish and commit without pushing.

## Files

- HANDOVER.md (+101 -29, 126 lines)
- ORCHESTRATOR.md (+17 -7, 67 lines)
- PROJECT_PLAN.md (+31 -25, 114 lines)
- README.md (+2 -2, 93 lines)
- RESUME_ORCHESTRATION.md (+7 -5, 15 lines)
- docs/evaluation.md (+3 -1, 58 lines)
- docs/harness-investigation/build/offline-scorecard.md (+9 -0, 165 lines)
- docs/maintenance.md (+3 -1, 119 lines)

## Checked

- `link and commit check over the project documents -> 0 bad links and every cited commit exists except 0a32cfc, which the scorecard already named; node tools/redesign/gate/gate.cjs c423e6b 239d162 --final -> exit 1, STOP, text to read is 61% of dev's, above 60%; read README, HANDOVER, ORCHESTRATOR and PROJECT_PLAN alone and answered five questions -> one gap, what is approved, now fixed`
- cost: 5 min from begin to finish; Claude tokens priced as 1,118,105 input tokens (input ×1: 54; cache write ×1.25: 373,122, ×2: 0; cache read ×0.1: 4,727,683; output ×5: 35,776); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 4 in 2187 words: bold-labels "5 items", bold-labels "6 items", bold-labels "3 items", bold-labels "3 items"
- repo structure, begin → now: code files 292 → 293; lines 40,749 → 40,780; median length 99; 90th percentile length 280; over 400 lines 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 900; internal imports 448; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (59 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- also changed, not this task's: 3 files (not judged)

## Left over

core-freeze is blocked until the build loses at least 49 tokens of text or the owner decides otherwise. The four documents were tested by their author, not by a fresh reader. AGENTS.md and docs/workflow.md needed no change. docs/maintenance.md links ci-suite.md, which task 261 still has to commit.
