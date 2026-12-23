---
id: "172"
title: Research redesign topic 6 changing the queue
status: done
session: 01a2a32f-cb44-78a3-b435-8c2fb626c954
files:
  - tools/redesign/6-changing-queue/check.cjs
  - docs/harness-investigation/redesign/6-changing-queue.md
  - kept-data/redesign/6-changing-queue/results.json
  - docs/harness-investigation/redesign/patches/6-hold.patch
  - private/lab-6-changing-queue/harness/task-system/queue.js
created: 2026-12-23
---
# Research redesign topic 6 changing the queue

## Goal

Stop dependent work after unclear results

## Plan

1. Review evidence and set rules. 2. Test on lab boards and publish findings.

## Files

- docs/harness-investigation/redesign/6-changing-queue.md (+81 -0, 81 lines)
- docs/harness-investigation/redesign/patches/6-hold.patch (+37 -0, 37 lines)
- kept-data/redesign/6-changing-queue/results.json (+299 -0, 299 lines)
- tools/redesign/6-changing-queue/check.cjs (+72 -0, 72 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/lab-6-changing-queue -> 447 passed, 2 skipped, 0 failed` (no check named; accepted after one refusal)
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.75 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 693 words
- repo structure, begin → now: code files 557 → 563; lines 72,696 → 73,175; median length 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 942 → 945; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Measured conflicts still pass. One follow-up is advice only.
