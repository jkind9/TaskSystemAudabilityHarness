---
id: "03"
title: Restore standing rules and respect who may act
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r04-recovery
files:
  - harness/task-system/board-context.js
  - harness/task-system/queue.js
  - harness/task-system/queue-claim.js
  - harness/task-system/lean.js
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_queue_hold.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_session_page_changes.js
  - harness/task-system/tests/test_fast_scenarios.js
  - harness/task-system/tests/test_followup_queue_reports.js
  - harness/task-system/tests/test_live_queue_regressions.js
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_queue_routing.js
  - harness/task-system/tests/test_result_capture.js
  - harness/task-system/tests/test_sequential_queue_sessions.js
  - harness/task-system/tests/test_shared_queue_session.js
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/tests/test_lean_hooks.js
created: 2026-12-14
---
# Restore standing rules and respect who may act

## Goal

Keep holds, cancellations and ownership clear after an interruption.

Adopt if: No lost hold, duplicate unchanged notice or unauthorized claim. Long rules remain reachable. Recovery preserves the explanation.

## Plan

1. Reproduce a missing rule, failed delivery, changed hold, cancellation and unrelated worker. 2. Repair recovery and check authority before action. Retain legitimate takeover and distinguish an owner direction from a claim. 3. From harness run node --test task-system/tests/test_board_context.js task-system/tests/test_queue_hold.js task-system/tests/test_queue_claims.js task-system/tests/test_session_page_changes.js.

## Files

- harness/skills/experiment-queue/SKILL.md (+4 -2, 72 lines)
- harness/task-system/board-context.js (+24 -13, 183 lines)
- harness/task-system/lean.js (+4 -3, 406 lines)
- harness/task-system/queue-claim.js (+10 -2, 119 lines)
- harness/task-system/queue.js (+14 -9, 786 lines)
- harness/task-system/tests/test_board_context.js (+64 -0, 294 lines)
- harness/task-system/tests/test_fast_scenarios.js (+1 -0, 68 lines)
- harness/task-system/tests/test_followup_queue_reports.js (+2 -1, 91 lines)
- harness/task-system/tests/test_lean_hooks.js (+1 -0, 186 lines)
- harness/task-system/tests/test_live_queue_regressions.js (+5 -1, 119 lines)
- harness/task-system/tests/test_queue_claims.js (+7 -3, 143 lines)
- harness/task-system/tests/test_queue_hold.js (+5 -3, 139 lines)
- harness/task-system/tests/test_queue_integrity.js (+8 -1, 320 lines)
- harness/task-system/tests/test_queue_routing.js (+2 -0, 88 lines)
- harness/task-system/tests/test_sequential_queue_sessions.js (+1 -0, 130 lines)
- harness/task-system/tests/test_shared_queue_session.js (+2 -1, 157 lines)
- harness/task-system/tests/test_verified_check.js (+1 -0, 116 lines)

## Checked

- `node --test --test-concurrency=4 --test-reporter=spec harness/task-system/tests/test_board_context.js harness/task-system/tests/test_queue_hold.js harness/task-system/tests/test_queue_claims.js harness/task-system/tests/test_session_page_changes.js harness/task-system/tests/test_fast_scenarios.js harness/task-system/tests/test_followup_queue_reports.js harness/task-system/tests/test_live_queue_regressions.js harness/task-system/tests/test_queue_integrity.js harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_result_capture.js harness/task-system/tests/test_sequential_queue_sessions.js harness/task-system/tests/test_shared_queue_session.js harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_lean_hooks.js -> exit 0`
- verdict: adopted (adopt if: No lost hold, duplicate unchanged notice or unauthorized claim. Long rules remain reachable. Recovery preserves the explanation.); result docs/tasks/checks/03.json sha256 34f3e042a2c2; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/03.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_board_context.js::critical facts return after compact, lost delivery, changed hold and cancellation, harness/task-system/tests/test_board_context.js::advice, a proposed change and an old quotation give no claim or takeover rights, harness/task-system/tests/test_board_context.js::a quoted comma in an owner reason does not introduce a phantom dependency
- new duplicate blocks: 0
- complexity share (functions over 10): 0.52 (was 0.51)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 347 words
- repo structure, begin → now: code files 401; lines 55,703 → 55,817; median length 92; 90th percentile length 279 → 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 516; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

A local operator must confirm who may join and which session ended. This check cannot authenticate someone who controls the files.
