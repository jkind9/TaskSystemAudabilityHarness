---
id: "72"
title: Build the isolated coding and queue benchmark candidate
status: done
session: 01a22794-d70b-7aa1-aa1e-cde56bd0b831
files:
  - harness/task-system/board-context.js
  - harness/task-system/queue.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_queue_gate_recovery.js
  - harness/task-system/result-capture.js
  - harness/scripts/hooks/result-capture.js
  - harness/scripts/hooks/tests/test_result_capture.js
  - harness/hooks/profile.json
  - harness/instructions/**
  - harness/core/AGENTS.md
  - harness/core/policy.json
  - harness/task-system/result-shapes.js
  - harness/task-system/queue-gates.js
  - harness/task-system/tests/test_result_capture.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/tools/validate.cjs
created: 2026-11-29
---
# Build the isolated coding and queue benchmark candidate

## Goal

Carry owner changes and off-queue result evidence with fewer administrative turns in an isolated candidate

## Plan

1. Port tested delivery and result recording, and make invalid owner gates recoverable. 2. Use observed Superpowers behaviors for a small coding path. 3. Run the harness tests and verify the candidate tree and profile.

## Files

- harness/core/AGENTS.md (+5 -0, 64 lines)
- harness/core/policy.json (+10 -0, 90 lines)
- harness/scripts/hooks/result-capture.js (+20 -0, 20 lines)
- harness/task-system/board-context.js (+44 -13, 170 lines)
- harness/task-system/lean.js (+1 -1, 362 lines)
- harness/task-system/queue.js (+35 -17, 747 lines)
- harness/task-system/result-capture.js (+107 -0, 107 lines)
- harness/task-system/result-shapes.js (+112 -0, 112 lines)
- harness/task-system/tests/test_board_context.js (+73 -6, 214 lines)
- harness/task-system/tests/test_lean_flow.js (+2 -2, 527 lines)
- harness/task-system/tests/test_queue_gate_recovery.js (+55 -0, 55 lines)
- harness/task-system/tests/test_result_capture.js (+219 -0, 219 lines)
- harness/tools/validate.cjs (+1 -1, 194 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 367 passed, 2 history-only skips. node --test harness/task-system/tests/test_result_capture.js -> 12 passed after digest check. node tools/validate.cjs -> 21 passed`
- cost: 32 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_board_context.js::change notes keep whole pending facts within 4,096 bytes and recovery keeps queue priority, harness/task-system/tests/test_board_context.js::an eight-steer burst arrives whole in one note in the order the owner gave it, harness/task-system/tests/test_board_context.js::a twenty-steer overflow stays pending and is delivered whole without repeats, harness/task-system/tests/test_board_context.js::holds and a running-item cancellation precede a burst of steers, harness/task-system/tests/test_board_context.js::long owner words retain their distinct endings and a clipped note names the full record, harness/task-system/tests/test_queue_gate_recovery.js::an unquoted or empty owner condition fails before creating an item, harness/task-system/tests/test_queue_gate_recovery.js::moving a repeat shows its blocker; an explicit removal preserves every other wait, harness/task-system/tests/test_queue_gate_recovery.js::a lane can repair an existing empty owner gate without releasing other items, and 12 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.54 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 264 words
- repo structure, begin → now: code files 341 → 346; lines 48,422 → 49,051; median length 92; 90th percentile length 289; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,703 → 3,709; internal imports 359 → 368; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Four-way comparison belongs to task 78 on the benchmark branch.
