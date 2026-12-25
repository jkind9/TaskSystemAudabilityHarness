---
id: "184"
title: Step 3: simplify the file scan
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-scan
files:
  - docs/harness-investigation/build/build-scan.md
  - private/redesign-build/harness/task-system/file-size.js
created: 2026-12-25
---
# Step 3: simplify the file scan

## Goal

Step 3: simplify the file scan

Adopt if: The gate says PASS and the harness tests pass. The same two oversized files are found among eight, and nesting falls from four levels to two.

## Plan

1. Apply 3-scan.patch. 2. Run node --expose-internals tools/redesign/3-code/measure.cjs private/redesign-build.

## Files

- docs/harness-investigation/build/build-scan.md (+55 -0, 55 lines)

## Checked

- `node --expose-internals tools/redesign/3-code/measure.cjs private/redesign-build -> 3 of 3 passed. Parent comparison passed. Full suite 448 of 450 passed, 0 failures.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. The same two oversized files are found among eight, and nesting falls from four levels to two.); result docs/harness-investigation/build/build-scan.md sha256 e0822a24f98b; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-scan.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 241 words: same-opening "the"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Two history tests unavailable. The separate replay and report holds remain.
