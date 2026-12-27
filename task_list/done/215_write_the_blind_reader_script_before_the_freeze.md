---
id: "215"
title: Write the blind reader script before the freeze
usage_receipt: 28ff4d25ee059ae6081a6ae761f42a0d14ad93a175546595d79f5feeaf565159
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: prep-readers
files:
  - tools/redesign/gate/readers.cjs
  - tools/redesign/gate/readers.test.cjs
  - tools/redesign/9-style/pilot.cjs
  - docs/harness-investigation/build/prep-readers.md
  - tools/redesign/gate/planted.json
created: 2026-12-27
---
# Write the blind reader script before the freeze

## Goal

Fix how models read the eight hidden pairs before any comparison result exists.

Adopt if: A test without a model shows that the choice follows the majority, that a tie is written when the two orders disagree, and that only Choice lines change on the page. The planted pairs are built from sealed cases. No comparison run exists yet.

## Plan

1. Write tools/redesign/gate/readers.cjs. It first reads 12 planted pairs with a known fault, then the page. 2. Each pair goes to fresh Haiku and Luna readers, 16 in all, half in each order. 3. Save every vote. 4. Test the counting and the page writing without a model.

## Files

- docs/harness-investigation/build/prep-readers.md (+31 -0, 31 lines)
- tools/redesign/9-style/pilot.cjs (+1 -1, 140 lines)
- tools/redesign/gate/planted.json (+74 -0, 74 lines)
- tools/redesign/gate/readers.cjs (+96 -0, 96 lines)
- tools/redesign/gate/readers.test.cjs (+43 -0, 43 lines)

## Checked

- `node --test tools/redesign/gate/readers.test.cjs tools/redesign/gate/gate.test.cjs -> exit 0`
- verdict: adopted (adopt if: A test without a model shows that the choice follows the majority, that a tie is written when the two orders disagree, and that only Choice lines change on the page. The planted pairs are built from sealed cases. No comparison run exists yet.); result task_list/checks/215.json sha256 5859012438fa; row in task_list/results.jsonl. Commit task_list/checks/215.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens priced as 195,974 input tokens (input ×1: 4; cache write ×1.25: 0, ×2: 15,398; cache read ×0.1: 1,137,136; output ×5: 10,292); 1 session
- tests the diff adds: tools/redesign/gate/readers.test.cjs::a report wins only when it leads in both orders, tools/redesign/gate/readers.test.cjs::a choice is turned back when the reports were swapped, and an unreadable reply is no vote, tools/redesign/gate/readers.test.cjs::readers who always pick the sound report fill the page, and only its Choice lines change
- new duplicate blocks: 0
- complexity share (functions over 10): 0.17 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 438 words
- repo structure, begin → now: code files 306 → 308; lines 46,514 → 46,653; median length 100; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214 → 1,220; internal imports 373 → 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The planted faults are larger than real differences are likely to be. The readers are models.
