---
id: "242"
title: Prepare only the two approved coding practice cases
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: practice-input-scope
files:
  - docs/harness-investigation/build/practice-input-scope.md
  - tools/discern/coding_grade.py
  - tools/discern/test_practice_render.py
created: 2026-12-30
---
# Prepare only the two approved coding practice cases

## Goal

Can the practice setup avoid opening all eight reserved problems? Preserve the original full render command for later gate setup. Offline synthetic checks only.

Adopt if: The tested preparation command selects only file_backup and etl_pipeline, leaves the full gate path intact and rejects invalid selection before reading a problem.

## Plan

1. Reproduce the all-problem selection with synthetic names and a fake renderer. 2. Expose a practice-only entry point limited to the two cases on the board. 3. Verify only those cases are addressed, full rendering remains available, and a wrong selector stops before opening a catalog. Use no live inputs or models.

## Files

- docs/harness-investigation/build/practice-input-scope.md (+24 -0, 24 lines)
- tools/discern/coding_grade.py (+15 -5, 173 lines)
- tools/discern/test_practice_render.py (+49 -0, 49 lines)

## Checked

- `python -B tools/discern/test_practice_render.py -v -> exit 0`
- verdict: adopted (adopt if: The tested preparation command selects only file_backup and etl_pipeline, leaves the full gate path intact and rejects invalid selection before reading a problem.); result task_list/checks/242.json sha256 d64f2b0d60e2; row in task_list/results.jsonl. Commit task_list/checks/242.json with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/test_practice_render.py::test_full_catalog, tools/discern/test_practice_render.py::test_practice_pair, tools/discern/test_practice_render.py::test_invalid_selection
- new duplicate blocks: 0
- complexity share (functions over 10): 0.52 (was 0.49)
- dead code on added lines: not checked (vulture not installed)
- prose patterns: 1 in 341 words: same-opening "the"
- repo structure, begin → now: code files 321 → 322; lines 48,235 → 48,294; median length 100; 90th percentile length 298; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,233; internal imports 412; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 1 file (not judged)

## Left over

Keep live work on hold pending isolated setup and spending checks.
