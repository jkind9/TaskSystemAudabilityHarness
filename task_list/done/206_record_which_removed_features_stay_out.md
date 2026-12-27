---
id: "206"
title: Record which removed features stay out
usage_receipt: bc7559129f978039375dbaf3f1f6f62bc60c46b65158abb0b5964f49197157ef
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: keep-list
files:
  - docs/harness-investigation/build/keep-list.md
  - tools/redesign/9-add-back/check.cjs
created: 2026-12-27
---
# Record which removed features stay out

## Goal

Settle the inventory as the owner delegated on 27 December.

Adopt if: The decision names all four groups with counts 239, 50, 83 and 1. The add-back instruction works for both clients in a throwaway home.

## Plan

1. Read docs/harness-investigation/build/review-inventory.md. 2. Keep the small installation. Restore no skill, agent or command folder. 3. Leave the plain-language style and the writing example to style-pilot. 4. Say how a person adds one back by hand and check the instruction works in a throwaway home.

## Files

- docs/harness-investigation/build/keep-list.md (+46 -0, 46 lines)
- tools/redesign/9-add-back/check.cjs (+68 -0, 68 lines)

## Checked

- `node tools/redesign/9-add-back/check.cjs b7b0d04 -> exit 0`
- verdict: adopted (adopt if: The decision names all four groups with counts 239, 50, 83 and 1. The add-back instruction works for both clients in a throwaway home.); result task_list/checks/206.json sha256 5d70c6ed21ec; row in task_list/results.jsonl. Commit task_list/checks/206.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 306,779 input tokens (input ×1: 22; cache write ×1.25: 0, ×2: 43,444; cache read ×0.1: 1,493,688; output ×5: 14,100); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 392 words
- repo structure, begin → now: code files 291 → 292; lines 45,142 → 45,210; median length 103 → 101; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 359 → 360; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Only that each item is found was tested, not that all 239 skills still work without the harness files they may call. The style decision belongs to style-pilot.
