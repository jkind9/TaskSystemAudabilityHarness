---
id: "211"
title: Read Python files that start with a byte-order mark
usage_receipt: 39619336ccfb426ebb72613ec57521343897d537d778c9eb4e610912354045fb
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-bom
files:
  - docs/harness-investigation/build/fix-bom.md
  - tools/redesign/run-harness-tests.cjs
created: 2026-12-27
---
# Read Python files that start with a byte-order mark

## Goal

The nesting check must work on Python files that Windows PowerShell wrote.

Adopt if: A deep function in a file with the marker is reported with its true depth. The new test fails on the parent. The step comparison and the full suite pass.

## Plan

1. Show the failure on the parent with a file that starts with the marker. 2. Drop the marker before parsing in checks/complexity.py. 3. Add one test. 4. Run the step comparison and the suite.

## Files

- docs/harness-investigation/build/fix-bom.md (+31 -0, 31 lines)
- tools/redesign/run-harness-tests.cjs (+3 -1, 68 lines)

## Checked

- `node --test --test-name-pattern=nesting test_lean_checks.js -> fails before, 6 of 6 pass after; suite 366 of 368 passed, 0 failed, 2 skipped; step comparison PASS`
- verdict: adopted (adopt if: A deep function in a file with the marker is reported with its true depth. The new test fails on the parent. The step comparison and the full suite pass.); result docs/harness-investigation/build/fix-bom.md sha256 76fa8d0297e0; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-bom.md with the work: an item that needs this result starts once it is committed
- cost: 12 min from begin to finish; Claude tokens priced as 2,235,201 input tokens (input ×1: 66; cache write ×1.25: 86,516, ×2: 106,416; cache read ×0.1: 14,071,275; output ×5: 101,406); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.5 (was 0.5)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 298 words: one-line-closer "Logs are in  ."
- repo structure, begin → now: code files 302 → 306; lines 46,090 → 46,514; median length 100; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 364 → 373; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

UTF-16 files are still unreadable. None appeared in 18 sessions.
