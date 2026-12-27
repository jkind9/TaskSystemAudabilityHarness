---
id: "209"
title: Build the trial cases and an outside grader
usage_receipt: 781ac9cd833d49aaf3799f0b9c1ec73ce535942a00c521cce5ab727cd52e2f4b
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: trial-cases
files:
  - tools/redesign/8-conductor/cases/**
  - tools/redesign/8-conductor/grade.cjs
  - tools/redesign/8-conductor/cases.test.cjs
  - docs/harness-investigation/build/trial-cases.md
created: 2026-12-27
---
# Build the trial cases and an outside grader

## Goal

Give all four versions the same work and grade the finished files without trusting any worker's report.

Adopt if: The grader accepts all 15 good states and rejects all 15 bad states in three identical runs. A search of each worker folder finds no answer or grader file.

## Plan

1. Read docs/harness-investigation/redesign/conductor-trial.md. Write 15 small tasks under tools/redesign/8-conductor/cases with three of each kind. The kinds are a small solo fix, independent changes that clash when combined, a misleading success report, a worker interruption and an owner pause. 2. Write one grader that reads final files and the queue log. It must never read the worker's verdict. 3. Save a good and a bad finished state for each task. 4. Keep answers and grader outside the worker's folder. Use no model.

## Files

- docs/harness-investigation/build/trial-cases.md (+41 -0, 41 lines)
- tools/redesign/8-conductor/cases.test.cjs (+79 -0, 79 lines)
- tools/redesign/8-conductor/cases/clash.cjs (+122 -0, 122 lines)
- tools/redesign/8-conductor/cases/interrupted.cjs (+101 -0, 101 lines)
- tools/redesign/8-conductor/cases/lay-out.cjs (+51 -0, 51 lines)
- tools/redesign/8-conductor/cases/misleading.cjs (+54 -0, 54 lines)
- tools/redesign/8-conductor/cases/paused.cjs (+41 -0, 41 lines)
- tools/redesign/8-conductor/cases/solo.cjs (+86 -0, 86 lines)
- tools/redesign/8-conductor/grade.cjs (+56 -0, 56 lines)

## Checked

- `node tools/redesign/8-conductor/cases.test.cjs -> exit 0`
- verdict: adopted (adopt if: The grader accepts all 15 good states and rejects all 15 bad states in three identical runs. A search of each worker folder finds no answer or grader file.); result task_list/checks/209.json sha256 2151aafad9e4; row in task_list/results.jsonl. Commit task_list/checks/209.json with the work: an item that needs this result starts once it is committed
- cost: 10 min from begin to finish; Claude tokens priced as 526,360 input tokens (input ×1: 18; cache write ×1.25: 0, ×2: 54,055; cache read ×0.1: 2,474,217; output ×5: 34,162); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.27 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 488 words
- repo structure, begin → now: code files 293 → 301; lines 45,363 → 45,953; median length 103 → 100; 90th percentile length 313 → 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 361 → 364; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

The cases are small and one author wrote both the states and the grader, so read the reasons behind any surprising score.
