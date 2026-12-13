---
id: "13"
title: Rehearse the combined workflow
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n14-integrate
files:
  - study/integrate.test.cjs
  - study/*.cjs
  - harness/task-system/*.js
  - harness/task-system/tests/*.js
  - harness/scripts/hooks/lean-session-note.js
  - harness/scripts/hooks/board-changes.js
  - harness/checks/*.cjs
  - harness/checks/complexity.py
created: 2026-12-13
---
# Rehearse the combined workflow

## Goal

Run isolated ordinary and queue regressions with fixed routing. Swap product labels, replay failures and compare components. Do not claim live quality.

Adopt if: Document full pass and fail counts, missing coverage and the smallest defensible subset.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n14-integrate. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_fast_scenarios.js plus the new regression. Record outcome and limits.

## Files

- harness/task-system/lean.js (+2 -1, 431 lines)
- harness/task-system/tests/test_lean_flow.js (+4 -1, 568 lines)
- study/integrate.test.cjs (+150 -0, 150 lines)

## Checked

- `node --test --test-timeout=120000 --test-concurrency=1 --test-reporter=spec harness/task-system/tests/test_fast_scenarios.js harness/task-system/tests/test_lean_flow.js harness/task-system/tests/test_lean_checks.js harness/task-system/tests/test_verified_check.js harness/task-system/tests/test_board_context.js harness/task-system/tests/test_queue_hold.js harness/task-system/tests/test_queue_claims.js harness/task-system/tests/test_queue_routing.js harness/task-system/tests/test_fresh_queue_session.js harness/task-system/tests/test_session_page_changes.js harness/task-system/tests/test_lean_owner.js harness/task-system/tests/test_lean_hooks.js harness/task-system/tests/test_live_queue_regressions.js harness/task-system/tests/test_queue_integrity.js harness/task-system/tests/test_finish_inputs.js harness/task-system/tests/test_close_checkpoint.js harness/task-system/tests/test_queue_flow.js harness/task-system/tests/test_queue_gate_recovery.js harness/task-system/tests/test_sequential_queue_sessions.js harness/task-system/tests/test_shared_queue_session.js study/frozen.cjs study/context.test.cjs study/grade.test.cjs study/meter.test.cjs study/publish.test.cjs study/reviews.test.cjs study/route.test.cjs study/stock.test.cjs study/style.test.cjs study/integrate.test.cjs -> exit 0`
- verdict: adopted (adopt if: Document full pass and fail counts, missing coverage and the smallest defensible subset.); result docs/tasks/checks/13.json sha256 b9b8fddba479; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/13.json with the work: an item that needs this result starts once it is committed
- cost: 15 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: study/integrate.test.cjs::two dev slots first, then label swaps and the frozen comparator, study/integrate.test.cjs::argument repair alone and one removal at a time, study/integrate.test.cjs::rerun the parser suite with actual committed line endings
- new duplicate blocks: 0
- complexity share (functions over 10): 0.5 (was 0.49)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 141 words
- repo structure, begin → now: code files 416 → 417; lines 56,631 → 56,785; median length 89; 90th percentile length 276; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 526 → 527; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 26 files)

## Left over

Fixed offline Node runner only. Start with the argument repair alone. No live quality comparison. See the morning report for coverage.
