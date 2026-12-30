---
id: "264"
title: Check that the shorter instructions kept their meaning
usage_receipt: 57f10ff88b86a425e6f580fed9d9b1687e44e6dbbdca3a9a2d5f51a79df5b14e
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: rules-meaning
files:
  - docs/harness-investigation/build/rules-meaning.md
  - harness/core/AGENTS.md
created: 2026-12-30
---
# Check that the shorter instructions kept their meaning

## Goal

Check that the shorter instructions kept their meaning

Adopt if: Every rule in dev's standing instructions is listed as kept, changed on purpose or lost, with both texts. Each lost condition is restored or named with a reason before the freeze.

## Plan

1. Check that the shorter instructions kept their meaning

## Files

- docs/harness-investigation/build/rules-meaning.md (+199 -0, 199 lines)
- docs/harness-investigation/build/workers-ready.md (+0 -1, 136 lines)
- harness/core/AGENTS.md (+6 -6, 57 lines)
- harness/task-system/queue.js (+2 -2, 800 lines)
- harness/task-system/tests/test_lean_flow.js (+1 -1, 649 lines)

## Checked

- `git diff 82ca5f0 239d162 -- harness/core/AGENTS.md -> no difference; node tools/redesign/run-harness-tests.cjs . -> exit 0, 499 of 502 passed, 3 skipped`
- verdict: adopted (adopt if: Every rule in dev's standing instructions is listed as kept, changed on purpose or lost, with both texts. Each lost condition is restored or named with a reason before the freeze.); result docs/harness-investigation/build/rules-meaning.md sha256 e191bd44c873; row in task_list/results.jsonl. Commit docs/harness-investigation/build/rules-meaning.md with the work: an item that needs this result starts once it is committed
- cost: 93 min from begin to finish; Claude tokens priced as 13,170,664 input tokens (input ×1: 448; cache write ×1.25: 4,607,883, ×2: 0; cache read ×0.1: 54,925,223; output ×5: 383,568); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.55 (was 0.55)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 871 words: same-opening "r"
- repo structure, begin → now: code files 281 → 292; lines 38,576 → 40,749; median length 97 → 99; 90th percentile length 280; over 400 lines 16 → 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 887 → 900; internal imports 421 → 448; import cycles 0 → 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (58 code files); most imported harness/task-system/tests/queue-fixture.js (by 40 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 44 files (not judged)

## Left over

The owner must agree that growth past 800 lines only warns before the smaller build replaces dev. No model has tried the repaired text.
