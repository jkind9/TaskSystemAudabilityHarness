---
id: "183"
title: Step 2: put the next action first in reports
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-reports
files:
  - docs/harness-investigation/build/build-reports.md
  - private/redesign-build/harness/task-system/closing-report.js
  - private/redesign-build/harness/task-system/plain-english.js
  - private/redesign-build/harness/core/AGENTS.md
  - private/redesign-build/harness/task-system/tests/test_closing_report.js
  - private/redesign-build/harness/task-system/tests/test_plain_english.js
  - private/redesign-build/harness/task-system/tests/test_delivery.js
created: 2026-12-24
---
# Step 2: put the next action first in reports

## Goal

Step 2: put the next action first in reports

Adopt if: The gate says PASS and the harness tests pass. The opening states the action and reason. Preserve limits, faults, evidence and uncertainty. Add no unsupported alarms.

## Plan

1. Open closing reports and records with the next action, why, and what could change it. 2. Let the worker edit that opening. 3. Save one before and after pair from the same scenario. Check that both link to the same evidence.

## Files

- docs/harness-investigation/build/build-reports.md (+106 -0, 106 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/redesign-build -> retry 447 of 450 passed, 1 failed. Revert 448 of 450 passed, 0 failed. The parent comparison passed.`
- verdict: inconclusive (adopt if: The gate says PASS and the harness tests pass. The opening states the action and reason. Preserve limits, faults, evidence and uncertainty. Add no unsupported alarms.); result docs/harness-investigation/build/build-reports.md sha256 509e6ac72114; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-reports.md with the work: an item that needs this result starts once it is committed
- cost: 989 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 563 words: same-opening "both"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

The hook failure remains unexplained. Owner timing and freeze remain on hold. Two history tests unavailable.
