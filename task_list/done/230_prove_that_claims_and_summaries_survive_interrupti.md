---
id: "230"
title: Prove that claims and summaries survive interruptions
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: board-integrity
files:
  - docs/harness-investigation/build/board-integrity.md
  - private/board-integrity-230-fix/harness/checks/baseline.cjs
  - private/board-integrity-230-fix/harness/task-system/lean.js
  - private/board-integrity-230-fix/harness/task-system/queue.js
  - private/board-integrity-230-fix/harness/task-system/board-page.js
  - private/board-integrity-230-fix/harness/task-system/session-page.js
  - private/board-integrity-230-fix/harness/task-system/tests/test_lean_checks.js
  - private/board-integrity-230-fix/harness/task-system/tests/test_lean_flow.js
  - private/board-integrity-230-fix/harness/task-system/tests/test_board_integrity.js
  - private/redesign-build/harness/checks/baseline.cjs
  - private/redesign-build/harness/task-system/board-page.js
  - private/redesign-build/harness/task-system/lean.js
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/task-system/session-page.js
  - private/redesign-build/harness/task-system/tests/test_board_integrity.js
  - private/redesign-build/harness/task-system/tests/test_lean_checks.js
  - private/redesign-build/harness/task-system/tests/test_lean_flow.js
created: 2026-12-30
---
# Prove that claims and summaries survive interruptions

## Goal

Reproduce stale indexes and permission failures on a disposable board.

Adopt if: No work disappears or changes owner. A stale summary is detected and rebuilt. Refused writes leave an actionable reason.

## Plan

1. Run node tools/redesign/4-long-work/check.cjs private/redesign-build. 2. Interrupt a refresh, deny Git metadata writes and finish two unrelated tasks. Compare queue status --full, the README, SESSION.md, claims and files before and after recovery. 3. Add regression tests and verify the scoped correction in isolation.

## Files

- docs/harness-investigation/build/board-integrity.md (+68 -0, 68 lines)

## Checked

- `node --test private/redesign-build/harness/task-system/tests/test_board_integrity.js -> 7 passed, 0 failed`
- verdict: adopted (adopt if: No work disappears or changes owner. A stale summary is detected and rebuilt. Refused writes leave an actionable reason.); result docs/harness-investigation/build/board-integrity.md sha256 36c0130e2986; row in task_list/results.jsonl. Commit docs/harness-investigation/build/board-integrity.md with the work: an item that needs this result starts once it is committed
- cost: 29 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 1387 words: same-opening "a", same-opening "the"
- repo structure, begin → now: code files 313 → 319; lines 47,070 → 47,793; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390 → 403; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 12 files (not judged)

## Left over

Check current development parity before freeze. Refresh status after checkout or manual commit.
