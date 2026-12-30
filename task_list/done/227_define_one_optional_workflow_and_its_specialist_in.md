---
id: "227"
title: Define one optional workflow and its specialist inputs
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: workflow-spec
files:
  - docs/harness-investigation/build/workflow-spec.md
created: 2026-12-30
---
# Define one optional workflow and its specialist inputs

## Goal

Keep the board as the only owner of claims and history.

Adopt if: Both examples use one workflow, preserve unaffected approvals and recover missing evidence without rebuilding. A solo edit needs no helper.

## Plan

1. Trace docs/workflow.md through one export fix and one game change. 2. Map each step to existing task commands, worker briefs and evidence. 3. Use task.js queue --help to distinguish supported behaviour from proposed changes. Record where approval or check evidence expires.

## Files

- docs/harness-investigation/build/workflow-spec.md (+56 -0, 56 lines)

## Checked

- `git diff --check -- docs/harness-investigation/build/workflow-spec.md -> passed. Test-Path resolved all 11 links. Independent scratch board check held both joins until release and preserved result waits.`
- verdict: adopted (adopt if: Both examples use one workflow, preserve unaffected approvals and recover missing evidence without rebuilding. A solo edit needs no helper.); result docs/harness-investigation/build/workflow-spec.md sha256 c7f045e7d4e6; row in task_list/results.jsonl. Commit docs/harness-investigation/build/workflow-spec.md with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 889 words
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Run the specialist checks on isolated applications. Usage and cost are unknown.
