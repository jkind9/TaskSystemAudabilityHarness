---
id: "173"
title: Research redesign topic 5 checkable records
status: done
session: 01a2a32f-a2b3-7ff2-adc6-16bea08fad3f
files:
  - docs/harness-investigation/redesign/5-checkable-records.md
  - tools/redesign/5-records/check.cjs
  - kept-data/redesign/5-records/results.txt
  - docs/harness-investigation/redesign/patches/5-receipt.patch
  - tools/redesign/5-records/rules.md
  - private/lab-5-records/harness/task-system/evidence.js
  - private/lab-5-records/harness/task-system/tests/test_evidence.js
created: 2026-12-23
---
# Research redesign topic 5 checkable records

## Goal

Keep a short account that a stranger can check.

## Plan

1. Review evidence and set rules. 2. Plant faults and replay saved records. 3. Publish findings and any passing patch.

## Files

- docs/harness-investigation/redesign/5-checkable-records.md (+69 -0, 69 lines)
- docs/harness-investigation/redesign/patches/5-receipt.patch (+52 -0, 52 lines)
- docs/harness-investigation/redesign/patches/7-add-flow.patch (+17 -0, 17 lines)
- kept-data/redesign/5-records/results.txt (+103 -0, 103 lines)
- tools/redesign/5-records/check.cjs (+100 -0, 100 lines)
- tools/redesign/5-records/rules.md (+4 -0, 4 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/lab-5-records -> 448 passed, 2 skipped, 0 failed` (no check named; accepted after one refusal)
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 1335 words
- repo structure, begin → now: code files 557 → 562; lines 72,696 → 73,155; median length 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 942 → 945; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Time readers before adopting the draft. The patch stays in the lab.
