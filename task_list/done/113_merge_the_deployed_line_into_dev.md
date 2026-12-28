---
id: "113"
title: Merge the deployed line into dev
status: done
session: 68e727a1-3920-4f15-ab61-95650b3b4325
files:
  - harness/**
  - README.md
  - PLAN.md
  - FINDINGS.md
  - docs/**
  - tools/**
  - harness-history.bundle
  - performance_notes
  - harness/task-system/tests/**
copy-ok:
  - harness/task-system/tests/**  # tests and scripted fixtures copied unchanged from the deployed line
created: 2026-12-28
---
# Merge the deployed line into dev

## Goal

dev holds everything the installed copy has, so the two can match

## Plan

1. Keep dev's version of each conflict. 2. Add --copy-ok, the commit reminder, the away notice and the session-start snapshot. 3. Run every test and get a review.

## Files

- FINDINGS.md (+13 -0, 888 lines)
- docs/field-report-2026-12-28.md (+6 -6, 52 lines)
- docs/release-1-plan.md (+455 -0, 455 lines)
- docs/release-1-review.md (+52 -0, 52 lines)
- docs/watchers.md (+235 -0, 235 lines)
- harness-history.bundle (+0 -0, 0 lines)
- harness/README.md (+13 -1, 642 lines)
- harness/checks/duplicates.cjs (+15 -15, 92 lines)
- harness/checks/run.cjs (+9 -3, 122 lines)
- harness/core/AGENTS.md (+2 -2, 69 lines)
- harness/core/policy.json (+20 -0, 110 lines)
- harness/scripts/hooks/away-stop.js (+20 -0, 20 lines)
- harness/scripts/hooks/docs-snapshot.js (+7 -15, 52 lines)
- harness/scripts/hooks/lean-session-note.js (+13 -1, 45 lines)
- harness/scripts/hooks/task-gate.js (+10 -5, 215 lines)
- harness/task-system/away-send.js (+48 -0, 48 lines)
- harness/task-system/away.js (+220 -0, 220 lines)
- harness/task-system/clock.js (+5 -0, 5 lines)
- harness/task-system/commit-note.js (+27 -0, 27 lines)
- harness/task-system/lean-board.js (+10 -3, 104 lines)
- harness/task-system/lean.js (+40 -12, 423 lines)
- harness/task-system/live.js (+35 -0, 35 lines)
- harness/task-system/session-snapshot.js (+31 -0, 31 lines)
- harness/task-system/tests/scenarios/S1_one_session.json (+14 -0, 14 lines)
- harness/task-system/tests/scenarios/S2_cross_task_copy.json (+14 -0, 14 lines)
- harness/task-system/tests/scenarios/S3_dirty_at_start.json (+13 -0, 13 lines)
- harness/task-system/tests/scenarios/S4_cjs_gate.json (+13 -0, 13 lines)
- harness/task-system/tests/scenarios/S5_copy_exception.json (+19 -0, 19 lines)
- harness/task-system/tests/scenarios/S6_stop_reminder.json (+20 -0, 20 lines)
- harness/task-system/tests/scenarios/S7_commit_reminder.json (+17 -0, 17 lines)
- harness/task-system/tests/scenarios/S8_three_part_system.json (+39 -0, 39 lines)
- harness/task-system/tests/scenarios/fixtures/s8/README.md (+9 -0, 9 lines)
- harness/task-system/tests/scenarios/fixtures/s8/api/server.py (+54 -0, 54 lines)
- harness/task-system/tests/scenarios/fixtures/s8/api/server_first.py (+46 -0, 46 lines)
- harness/task-system/tests/scenarios/fixtures/s8/check_system.py (+37 -0, 37 lines)
- harness/task-system/tests/scenarios/fixtures/s8/contract/predict.json (+11 -0, 11 lines)
- harness/task-system/tests/scenarios/fixtures/s8/docs/api.md (+10 -0, 10 lines)
- harness/task-system/tests/scenarios/fixtures/s8/docs/frontend.md (+7 -0, 7 lines)
- harness/task-system/tests/scenarios/fixtures/s8/docs/model-results.md (+12 -0, 12 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ml/data.csv (+25 -0, 25 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ml/predict.py (+23 -0, 23 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ml/train.py (+29 -0, 29 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ui/check_client.js (+3 -0, 3 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ui/client.js (+20 -0, 20 lines)
- harness/task-system/tests/scenarios/fixtures/s8/ui/index.html (+21 -0, 21 lines)
- harness/task-system/tests/scenarios/fixtures/validator.py (+20 -0, 20 lines)
- harness/task-system/tests/scenarios/golden/S1_one_session.txt (+125 -0, 125 lines)
- harness/task-system/tests/scenarios/golden/S2_cross_task_copy.txt (+198 -0, 198 lines)
- harness/task-system/tests/scenarios/golden/S3_dirty_at_start.txt (+96 -0, 96 lines)
- harness/task-system/tests/scenarios/golden/S4_cjs_gate.txt (+103 -0, 103 lines)
- harness/task-system/tests/scenarios/golden/S5_copy_exception.txt (+236 -0, 236 lines)
- harness/task-system/tests/scenarios/golden/S6_stop_reminder.txt (+258 -0, 258 lines)
- harness/task-system/tests/scenarios/golden/S7_commit_reminder.txt (+135 -0, 135 lines)
- harness/task-system/tests/scenarios/golden/S8_three_part_system.txt (+573 -0, 573 lines)
- harness/task-system/tests/scenarios/run.cjs (+155 -0, 155 lines)
- harness/task-system/tests/test_away.js (+194 -0, 194 lines)
- harness/task-system/tests/test_commit_note.js (+69 -0, 69 lines)
- harness/task-system/tests/test_copy_ok.js (+114 -0, 114 lines)
- harness/task-system/tests/test_fast_scenarios.js (+1 -1, 67 lines)
- harness/task-system/tests/test_harness_invariants.js (+3 -1, 242 lines)
- harness/task-system/tests/test_instruction_load.js (+13 -0, 73 lines)
- harness/task-system/tests/test_lean_hooks.js (+1 -1, 185 lines)
- harness/task-system/tests/test_lean_owner.js (+1 -1, 205 lines)
- harness/task-system/tests/test_own_files.js (+118 -0, 118 lines)
- harness/task-system/tests/test_scenarios.js (+16 -0, 16 lines)
- harness/task-system/usage.js (+2 -1, 219 lines)
- harness/tools/dispatch.cjs (+18 -6, 305 lines)
- harness/tools/validate.cjs (+1 -1, 194 lines)
- tools/deploy-harness.cjs (+1 -1, 97 lines)
- tools/replay-release-selftest.cjs (+63 -0, 63 lines)
- tools/replay-release.cjs (+82 -0, 82 lines)
- tools/token-report-selftest.cjs (+38 -0, 38 lines)
- tools/token-report.cjs (+110 -0, 110 lines)
- tools/weekly-check-selftest.cjs (+84 -0, 84 lines)
- tools/weekly-check.cjs (+176 -0, 176 lines)

## Checked

- `node --test over all harness tests -> 443 of 445 pass, 0 fail, 2 need the harness history`
- cost: 12 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- new duplicate blocks: 0; allowed copies: 6 (harness/task-system/tests/scenarios/fixtures/s8/api/server_first.py: tests and scripted fixtures copied unchanged from the deployed line; harness/task-system/tests/test_commit_note.js: tests and scripted fixtures copied unchanged from the deployed line; harness/task-system/tests/test_copy_ok.js: tests and scripted fixtures copied unchanged from the deployed line; harness/task-system/tests/test_own_files.js: tests and scripted fixtures copied unchanged from the deployed line; harness/task-system/tests/test_lean_hooks.js: tests and scripted fixtures copied unchanged from the deployed line)
- complexity share (functions over 10): 0.48 (was 0.45)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 71 in 17449 words: same-opening "the", same-opening "task", same-opening "task", same-opening "task", same-opening "task"

## Left over

Deploy dev so the installed copy matches. candidate does not have these changes.
