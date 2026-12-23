---
id: "174"
title: Research redesign topic 7 ready-made flows
status: done
session: 01a2a32f-fddd-7ce0-bf08-17a302a2750f
files:
  - docs/harness-investigation/redesign/7-ready-made-flows.md
  - tools/redesign/7-flows/check.cjs
  - tools/redesign/7-flows/plan.md
  - kept-data/redesign/7-flows/results.txt
  - private/lab-7-flows/harness/task-system/add-flow.js
  - tools/redesign/7-flows/review.json
  - tools/redesign/7-flows/research.json
  - tools/redesign/7-flows/build.json
  - tools/redesign/7-flows/live.cjs
  - docs/harness-investigation/redesign/README.md
  - kept-data/MANIFEST.md
  - docs/harness-investigation/redesign/patches/7-add-flow.patch
  - kept-data/redesign/7-flows/live.txt
  - tools/redesign/7-flows/score.cjs
created: 2026-12-23
---
# Research redesign topic 7 ready-made flows

## Goal

Find the smallest way to run reviews and act on their results.

## Plan

1. Read prior work and studies. 2. Test on the lab copy. 3. Save and push findings.

## Files

- docs/harness-investigation/redesign/7-ready-made-flows.md (+62 -0, 62 lines)
- docs/harness-investigation/redesign/README.md (+7 -7, 44 lines)
- docs/harness-investigation/redesign/patches/7-add-flow.patch (+17 -0, 17 lines)
- kept-data/MANIFEST.md (+11 -0, 879 lines)
- kept-data/redesign/7-flows/live.txt (+36 -0, 36 lines)
- kept-data/redesign/7-flows/results.txt (+25 -0, 25 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)
- tools/redesign/7-flows/build.json (+4 -0, 4 lines)
- tools/redesign/7-flows/check.cjs (+83 -0, 83 lines)
- tools/redesign/7-flows/live.cjs (+88 -0, 88 lines)
- tools/redesign/7-flows/plan.md (+5 -0, 5 lines)
- tools/redesign/7-flows/research.json (+4 -0, 4 lines)
- tools/redesign/7-flows/review.json (+7 -0, 7 lines)
- tools/redesign/7-flows/score.cjs (+20 -0, 20 lines)

## Checked

- `node tools/redesign/7-flows/check.cjs -> 4 passed`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.46 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1199 words: bold-labels "3 items"
- repo structure, begin → now: code files 557 → 563; lines 72,703 → 73,175; median length 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 942 → 945; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

One document only. The stand-ins simulated fixes. Test restart and model-written summaries before automating.
