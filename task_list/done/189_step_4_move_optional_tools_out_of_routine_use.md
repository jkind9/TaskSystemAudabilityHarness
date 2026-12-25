---
id: "189"
title: Step 4: move optional tools out of routine use
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-cut-extras
files:
  - docs/harness-investigation/build/build-cut-extras.md
  - private/redesign-build/harness/optional/**
  - private/redesign-build/harness/task-system/queue-flow*
  - private/redesign-build/harness/task-system/tests/test_queue_flow.js
  - private/redesign-build/harness/task-system/lean.js
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/README.md
  - private/redesign-build/harness/task-system/report.js
  - private/redesign-build/harness/task-system/usage-total.js
  - private/redesign-build/harness/task-system/tests/test_report.js
  - private/redesign-build/harness/task-system/tests/test_usage_totals.js
  - private/redesign-build/harness/task-system/usage-receipt.js
  - private/redesign-build/harness/task-system/tests/test_lean_flow.js
  - private/redesign-build/harness/task-system/task.js
  - private/redesign-build/harness/task-system/usage.js
  - private/redesign-build/harness/tools/dispatch.cjs
  - private/redesign-build/harness/checks/structure.cjs
  - private/redesign-build/harness/checks/run.cjs
  - private/redesign-build/harness/task-system/tests/test_structure.js
  - private/redesign-build/harness/task-system/tests/test_live_queue_regressions.js
  - private/redesign-build/harness/scripts/worktree-fleet.js
  - private/redesign-build/harness/scripts/orchestrate-worktrees.js
  - private/redesign-build/harness/scripts/lib/tmux-worktree-orchestrator.js
  - private/redesign-build/harness/scripts/hooks/tests/test_worktree_fleet.js
  - private/redesign-build/harness/checks/prose.cjs
  - private/redesign-build/harness/checks/deadcode.cjs
  - private/redesign-build/harness/task-system/tests/test_lean_checks.js
  - private/redesign-build/harness/tools/validate.cjs
  - private/redesign-build/harness/tools/propagation.cjs
  - private/redesign-build/harness/tools/propagation-recovery-test.cjs
  - private/redesign-build/harness/tools/live-probe.cjs
  - private/redesign-build/harness/tools/native-check.cjs
  - private/redesign-build/harness/task-system/tests/test_review_regressions.js
created: 2026-12-25
---
# Step 4: move optional tools out of routine use

## Goal

Step 4: move optional tools out of routine use

Adopt if: The gate says PASS and the harness tests pass.

## Plan

1. Move diagrams, usage totals, project checks, worktree tools, prose and dead-code scans, release tools and benchmarks, one per commit. 2. Move their tests with them.

## Files

- docs/harness-investigation/build/build-cut-extras.md (+207 -0, 207 lines)

## Checked

- `node tools/redesign/gate/gate.cjs and run-harness-tests.cjs -> PASS, 428/430 with two history skips. All 28 optional checks passed three times. All 30 disposable upgrades tested both clients.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass.); result docs/harness-investigation/build/build-cut-extras.md sha256 ca0d2e397664; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-cut-extras.md with the work: an item that needs this result starts once it is committed
- cost: 33 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 880 words: same-opening "the"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

One project check failed and was reverted before a corrected retry. Model probes remain untested. The hold after unclear results still needs work.
