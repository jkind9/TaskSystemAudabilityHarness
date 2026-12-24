---
id: "182"
title: Step 1: repair commit links
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-links
files:
  - docs/harness-investigation/build/build-links.md
  - private/redesign-build/harness/task-system/evidence.js
  - private/redesign-build/harness/task-system/tests/test_evidence.js
created: 2026-12-24
---
# Step 1: repair commit links

## Goal

Step 1: repair commit links

Adopt if: The gate says PASS and the harness tests pass. The evidence tests in the patch pass.

## Plan

1. Apply 5-receipt.patch. 2. Check that a link still opens the original after the file is replaced and after it is deleted.

## Files

- docs/harness-investigation/build/build-links.md (+52 -0, 52 lines)

## Checked

- `node --test private/redesign-build/harness/task-system/tests/test_evidence.js -> 5 of 5 passed. Parent comparison passed. Full suite 448 of 450 passed and 0 failed.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. The evidence tests in the patch pass.); result docs/harness-investigation/build/build-links.md sha256 2e552313e873; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-links.md with the work: an item that needs this result starts once it is committed
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 266 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Private replay exited 2. The first PC must verify all 85 records. Two history tests remain unavailable.
