---
id: "167"
title: Prepare the harness redesign research
usage_receipt: 3237c63db5215fb6e8cab2764f333865c24692b9134f82ba62960739a73105ea
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
files:
  - tools/discern/worker.cjs
  - tools/discern/tests/discern.test.cjs
  - tools/redesign/run-harness-tests.cjs
  - docs/harness-investigation/redesign/README.md
  - docs/harness-investigation/redesign/research-prompts.md
created: 2026-12-23
---
# Prepare the harness redesign research

## Goal

Sessions can pick up a research prompt, test on their own copy, and save and push one page each.

## Plan

1. Move the prompts into docs/harness-investigation/redesign and update them. 2. Let the test runner find private/lab-* copies. 3. Make seven clean copies of 1c82b25 and test them. 4. Commit and push.

## Files

- docs/harness-investigation/next-version/research-prompts.md (+0 -192, 0 lines)
- docs/harness-investigation/redesign/README.md (+44 -0, 44 lines)
- docs/harness-investigation/redesign/research-prompts.md (+206 -0, 206 lines)
- tools/discern/worker.cjs (+3 -1, 347 lines)
- tools/redesign/run-harness-tests.cjs (+66 -0, 66 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/lab-1-luck -> 447 passed, 0 failed, 2 skipped; node --test tools/discern/tests/*.test.cjs -> 53 passed, 0 failed`
- cost: 3 min from begin to finish; Claude tokens priced as 230,727 input tokens (input ×1: 10; cache write ×1.25: 0, ×2: 16,683; cache read ×0.1: 1,475,212; output ×5: 9,966); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.33 (was 0.3)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 562 words: bold-labels "5 items", bold-labels "5 items"
- repo structure, begin → now: code files 551 → 552; lines 72,392 → 72,460; median length 95; 90th percentile length 249; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 940; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The seven copies in private/ are on this PC only. private/model-turn is held by the coding run of task 166 and is removed when that ends.
