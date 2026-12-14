---
id: "07"
title: Test the complete release and prepare rollback
status: done
session: 01a273d4-21e6-7312-8801-9d140959a32e
item: r08-qualify
files:
  - Reports/r08.md
  - Reports/r08-tests.txt
  - FINDINGS.md
  - docs/maintenance.md
  - harness/checks/baseline.cjs
  - harness/checks/bounded.cjs
  - harness/checks/complexity.cjs
  - harness/checks/deadcode.cjs
  - harness/checks/gitread.cjs
  - harness/checks/python.cjs
  - harness/checks/run.cjs
  - harness/core/AGENTS.md
  - harness/core/task-template.md
  - harness/skills/experiment-queue/SKILL.md
  - harness/task-system/board-context.js
  - harness/task-system/lean.js
  - harness/task-system/plain-english.js
  - harness/task-system/queue-claim.js
  - harness/task-system/queue-routing.js
  - harness/task-system/queue.js
  - harness/task-system/tests/test_board_context.js
  - harness/task-system/tests/test_delivery.js
  - harness/task-system/tests/test_fast_scenarios.js
  - harness/task-system/tests/test_finish_inputs.js
  - harness/task-system/tests/test_followup_queue_reports.js
  - harness/task-system/tests/test_lean_checks.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/tests/test_live_queue_regressions.js
  - harness/task-system/tests/test_plain_english.js
  - harness/task-system/tests/test_queue_claims.js
  - harness/task-system/tests/test_queue_gate_recovery.js
  - harness/task-system/tests/test_queue_hold.js
  - harness/task-system/tests/test_queue_integrity.js
  - harness/task-system/tests/test_queue_routing.js
  - harness/task-system/tests/test_sequential_queue_sessions.js
  - harness/task-system/tests/test_shared_queue_session.js
  - harness/task-system/tests/test_verified_check.js
  - harness/task-system/verified-check.js
  - Reports/main-review.md
created: 2026-12-14
---
# Test the complete release and prepare rollback

## Goal

Qualify a clean product change against dev and freeze the exact release files.

Adopt if: Full results and limitations recorded. No unresolved release blocker or unrelated file. The exact proposed change and rollback are reproducible.

## Plan

1. Follow docs/maintenance.md in the isolated release copy. From harness run node tools/render.cjs, node --test task-system/tests/*.js scripts/hooks/tests/*.js and node tools/validate.cjs with clean homes. 2. Check both ordinary and queued work from a fresh reader. Compare failures with dev. 3. Save Reports/r08.md with product-only diff, tested tree, rollback rehearsal and decision.

## Files

- FINDINGS.md (+4 -0, 879 lines)
- Reports/main-review.md (+38 -0, 38 lines)
- Reports/r08-tests.txt (+532 -0, 532 lines)
- Reports/r08.md (+82 -0, 82 lines)

## Checked

- `node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 415 passed, 2 history skips passed separately. Validation passed 21 checks. Revert restored b274ab2.`
- verdict: adopted (adopt if: Full results and limitations recorded. No unresolved release blocker or unrelated file. The exact proposed change and rollback are reproducible.); result Reports/r08.md sha256 46c7aa68fffe; row in docs/tasks/results.jsonl. Commit Reports/r08.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 7681 words: same-opening "the"
- repo structure, begin → now: code files 403; lines 56,212; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 522; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 24 files)

## Left over

Deploy only between jobs. Review the earlier records and four evidence archives before main.
