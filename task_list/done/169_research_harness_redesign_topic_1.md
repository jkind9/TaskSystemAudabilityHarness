---
id: "169"
title: Research harness redesign topic 1
status: done
session: 01a2a32d-2158-7380-9466-d77a1fc033c6
files:
  - docs/harness-investigation/redesign/1-change-or-luck.md
  - docs/harness-investigation/redesign/README.md
  - tools/redesign/1-change-or-luck/analyze.cjs
  - kept-data/redesign/1-change-or-luck/results.json
  - kept-data/MANIFEST.md
  - tools/redesign/1-change-or-luck/compare.cjs
created: 2026-12-23
---
# Research harness redesign topic 1

## Goal

Produce and verify the topic 1 research page and test recipe.

## Plan

1. Read prior investigation material and inspect saved campaigns. 2. Run reproducible simulations and write the recipe. 3. Update the page status, verify, commit, and push.

## Files

- docs/harness-investigation/redesign/1-change-or-luck.md (+61 -0, 61 lines)
- kept-data/MANIFEST.md (+4 -0, 872 lines)
- kept-data/redesign/1-change-or-luck/results.json (+1 -0, 1 lines)
- tools/redesign/1-change-or-luck/analyze.cjs (+94 -0, 94 lines)
- tools/redesign/1-change-or-luck/compare.cjs (+32 -0, 32 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `node tools/redesign/1-change-or-luck/analyze.cjs --extract -> matched saved simulation and passed comparison assertions. Three evidence replays caught 225 of 225 planted faults each.`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.36 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 826 words
- repo structure, begin → now: code files 552 → 558; lines 72,460 → 72,799; median length 95 → 94; 90th percentile length 249; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 940 → 942; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Fresh reader agreement and owner preferences remain unmeasured. Shared redesign index edits limited to row 1.
