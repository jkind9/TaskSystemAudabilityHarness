---
id: "170"
title: Research redesign topic 3 code structure
status: done
session: 01a2a32d-4e93-7f73-8091-3b53f410e40d
files:
  - docs/harness-investigation/redesign/3-code-structure.md
  - docs/harness-investigation/redesign/README.md
  - tools/redesign/3-code/measure.cjs
  - kept-data/redesign/3-code/results.json
  - kept-data/MANIFEST.md
  - tools/redesign/3-code/measure.py
  - docs/harness-investigation/redesign/patches/3-scan.patch
  - private/lab-3-code/harness/task-system/file-size.js
created: 2026-12-23
---
# Research redesign topic 3 code structure

## Goal

Choose code checks and a layout for the smaller harness

## Plan

1. Read studies and earlier results. 2. Set rules and test in lab and saved changes. 3. Publish findings.

## Files

- docs/harness-investigation/redesign/3-code-structure.md (+65 -0, 65 lines)
- docs/harness-investigation/redesign/README.md (+2 -2, 44 lines)
- docs/harness-investigation/redesign/patches/3-scan.patch (+25 -0, 25 lines)
- docs/harness-investigation/redesign/patches/7-add-flow.patch (+17 -0, 17 lines)
- kept-data/MANIFEST.md (+4 -0, 872 lines)
- kept-data/redesign/3-code/results.json (+87 -0, 87 lines)
- tools/redesign/3-code/measure.cjs (+35 -0, 35 lines)
- tools/redesign/3-code/measure.py (+45 -0, 45 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `python tools/redesign/3-code/measure.py -> 21 of 24 deep functions missed by length. node --expose-internals tools/redesign/3-code/measure.cjs -> same paths, depth 4 to 2. git apply --cached --check -> clean. node tools/redesign/run-harness-tests.cjs private/lab-3-code -> 447 passed, 0 failed, 2 skips.`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 0 in 565 words
- repo structure, begin → now: code files 552 → 561; lines 72,460 → 73,048; median length 95 → 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 940 → 942; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

No live trials. Three pairs at prior cost exceed the budget. Later editing effort remains unknown.
