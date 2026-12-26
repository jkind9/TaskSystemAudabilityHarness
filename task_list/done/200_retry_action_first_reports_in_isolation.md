---
id: "200"
title: Retry action-first reports in isolation
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: retry-reports
files:
  - docs/harness-investigation/build/retry-reports.md
  - private/redesign-build/harness/core/AGENTS.md
  - private/redesign-build/harness/task-system/closing-report.js
  - private/redesign-build/harness/task-system/plain-english.js
  - private/redesign-build/harness/task-system/tests/test_closing_report.js
  - private/redesign-build/harness/task-system/tests/test_delivery.js
  - private/redesign-build/harness/task-system/tests/test_plain_english.js
  - private/redesign-build/harness/task-system/lean-board.js
created: 2026-12-26
---
# Retry action-first reports in isolation

## Goal

Retry action-first reports in isolation

Adopt if: The gate says PASS and the harness tests pass. The opening states the action and reason. Preserve limits, faults, evidence and uncertainty. Add no unsupported alarms.

## Plan

1. Review both failed attempts and check the previous hook failure in isolation. 2. Test under the original step 2 criteria. 3. Preserve each result. Revert any regression or unclear change. Leave timing to the owner.

## Files

- docs/harness-investigation/build/retry-reports.md (+221 -0, 221 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/redesign-build -> 364 passed, 0 failed, 2 history skips. The parent and dev comparisons passed.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. The opening states the action and reason. Preserve limits, faults, evidence and uncertainty. Add no unsupported alarms.); result docs/harness-investigation/build/retry-reports.md sha256 2ab29eb0f6bc; row in task_list/results.jsonl. Commit docs/harness-investigation/build/retry-reports.md with the work: an item that needs this result starts once it is committed
- cost: 13 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 793 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Keep the owner timing hold and the original failed decisions. Resolve both history skips on a tagged copy.
