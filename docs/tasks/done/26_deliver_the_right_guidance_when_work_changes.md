---
id: "26"
title: Deliver the right guidance when work changes
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
item: i03-context
files:
  - harness/task-system/task-context.js
  - harness/task-system/board-context.js
  - harness/scripts/hooks/board-changes.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/task-system/tests/test_candidate_context.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_fast_scenarios.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/lean-board.js
  - harness/task-system/tests/queue-fixture.js
created: 2026-12-14
---
# Deliver the right guidance when work changes

## In plain English

After a restart the worker may miss the reason for a change. Load only the active task and the current instructions. Repeat the check after a correction or interruption.

The first ordinary reminder used 188 bytes and the next used zero. The hook restored the task purpose and the exact owner request after compaction. A lost write retried and another session received nothing. The hook confirms a completed write only. Client delivery and token costs remain unmeasured.

## Goal

Make the existing hooks deliver task-specific coding guidance and recover the latest decision.

Adopt if: No repeat on unchanged tool calls. Show relevant purpose, verification and current limits after recovery. No leak to another worker.

## Plan

1. Compare first read, unchanged repeat, failed write, owner change and compaction. Check isolation, caps, holds and opt-out.
2. Run `node --test harness/task-system/tests/test_candidate_context.js harness/task-system/tests/test_board_context.js harness/task-system/tests/test_fast_scenarios.js` and related checks. Compare against the unchanged baseline.
3. Save the evidence and commit locally.

## Files

- harness/scripts/hooks/board-changes.js (+15 -6, 26 lines)
- harness/scripts/hooks/lean-session-note.js (+8 -2, 39 lines)
- harness/task-system/board-context.js (+6 -0, 189 lines)
- harness/task-system/task-context.js (+57 -0, 57 lines)
- harness/task-system/tests/test_candidate_context.js (+71 -0, 71 lines)

## Checked

- `node --test --test-concurrency=3 --test-reporter=spec harness/task-system/tests/test_candidate_context.js harness/task-system/tests/test_board_context.js harness/task-system/tests/test_fast_scenarios.js harness/task-system/tests/test_lean_hooks.js -> exit 0`
- verdict: adopted (adopt if: No repeat on unchanged tool calls. Show relevant purpose, verification and current limits after recovery. No leak to another worker.); result docs/tasks/checks/26.json sha256 b59a35352bd8; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/26.json with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_candidate_context.js::ordinary coding gets one relevant reminder, with recovery and no cross-session disclosure, harness/task-system/tests/test_candidate_context.js::recovery shows the actual owner request and restrictions even after delivery, harness/task-system/tests/test_candidate_context.js::a lost write retries the task guidance and a long purpose points to the whole record
- new duplicate blocks: 0
- complexity share (functions over 10): 0.71 (was 0.74)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 183 words
- repo structure, begin → now: code files 442 → 444; lines 57,954 → 58,103; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,791; internal imports 563 → 568; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 31 files)

## Left over

The hook confirms a completed write only. Client delivery and token costs remain unmeasured.
