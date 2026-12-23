---
id: "171"
title: Research redesign topic 4 long work
status: done
session: 01a2a32f-7768-7053-b198-b0b9b327adfd
files:
  - docs/harness-investigation/redesign/4-long-work.md
  - tools/redesign/4-long-work/check.cjs
  - kept-data/redesign/4-long-work/results.txt
created: 2026-12-23
---
# Research redesign topic 4 long work

## Goal

Find what a new session needs after an interruption.

## Plan

1. Check evidence. 2. Replay interruptions. 3. Publish decisions.

## Files

- docs/harness-investigation/redesign/4-long-work.md (+49 -0, 49 lines)
- docs/harness-investigation/redesign/patches/7-add-flow.patch (+17 -0, 17 lines)
- kept-data/redesign/4-long-work/results.txt (+63 -0, 63 lines)
- tools/redesign/4-long-work/check.cjs (+102 -0, 102 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/lab-4-long-work -> 447 passed, 2 skipped, 0 failed` (no check named; accepted after one refusal)
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 591 words: bold-labels "3 items"
- repo structure, begin → now: code files 557 → 562; lines 72,696 → 73,155; median length 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 942 → 945; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

No live cost estimate from tests. The comparison exceeds the budget.
