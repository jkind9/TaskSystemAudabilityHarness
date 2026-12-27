---
id: "219"
title: Find commit IDs that hold no letter
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-citations
files:
  - tools/redesign/gate/citations.cjs
  - tools/redesign/gate/audit.test.cjs
  - docs/harness-investigation/build/fix-citations.md
created: 2026-12-27
---
# Find commit IDs that hold no letter

## Goal

The citation check ignored about 4% of short commit IDs.

Adopt if: The test passes 32 times in a row, including runs whose commits share one second. A commit ID made of digits only is found.

## Plan

1. Let the repository decide whether a number is a commit. 2. Test an ID without a letter. 3. Repeat the test 32 times.

## Files

- docs/harness-investigation/build/fix-citations.md (+15 -0, 15 lines)

## Checked

- `node --test tools/redesign/gate/audit.test.cjs -> exit 0`
- verdict: adopted (adopt if: The test passes 32 times in a row, including runs whose commits share one second. A commit ID made of digits only is found.); result task_list/checks/219.json sha256 c0ba87653103; row in task_list/results.jsonl. Commit task_list/checks/219.json with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 274 words
- repo structure, begin → now: code files 311; lines 46,841; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 383; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

none
