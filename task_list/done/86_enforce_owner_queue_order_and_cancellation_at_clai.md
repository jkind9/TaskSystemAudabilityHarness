---
id: "86"
title: Enforce owner queue order and cancellation at claim and publication
status: done
session: candidate-owner-controls
files:
  - harness/task-system/queue.js
  - harness/task-system/lean.js
  - harness/task-system/queue-order.js
  - harness/task-system/tests/test_owner_controls.js
  - harness/task-system/tests/test_harness_invariants.js
  - harness/task-system/finish-commit.js
  - harness/task-system/tests/test_variant_savings.js
created: 2026-11-30
---
# Enforce owner queue order and cancellation at claim and publication

## Goal

Keep owner priorities and cancellation effective across workers and verify the native scope gate in both flows.

## Plan

1. Test sibling ranks, direct claims, cancellation races and hook behavior. 2. Enforce them at atomic state changes, verify and record.

## Files

- harness/task-system/finish-commit.js (+129 -15, 151 lines)
- harness/task-system/lean.js (+54 -39, 423 lines)
- harness/task-system/queue-order.js (+44 -0, 44 lines)
- harness/task-system/queue.js (+40 -23, 796 lines)
- harness/task-system/tests/test_harness_invariants.js (+9 -6, 243 lines)
- harness/task-system/tests/test_owner_controls.js (+282 -0, 282 lines)
- harness/task-system/tests/test_variant_savings.js (+1 -1, 188 lines)

## Checked

- `node --test --test-concurrency=1 five focused suites -> 22 checks passed; owner controls plus invariant suite -> 14 passed, including 35 direct hook and CLI probes`
- cost: 23 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_owner_controls.js::owner order guards the named job, both sides of a sibling rank, direct claims and implicit finishes, harness/task-system/tests/test_owner_controls.js::a later instruction from the same owner can change a legacy rank after restart, harness/task-system/tests/test_owner_controls.js::route and dependency eligibility let other workers run independent work, harness/task-system/tests/test_owner_controls.js::cancelled research cannot publish a measurement or Git proof, and closes with its reason, harness/task-system/tests/test_owner_controls.js::a row published before interruption survives a later skip and finish retry, harness/task-system/tests/test_owner_controls.js::finish preserves the checked handoff and exact paths after , harness/task-system/tests/test_owner_controls.js::a manual split of the original work and receipt cannot become a successful handoff on retry, harness/task-system/tests/test_owner_controls.js::a cancellation during a real coding check wins before its passing proof is saved, and 3 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.53 (was 0.48)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 107 words
- repo structure, last commit → now: code files 372 → 375; lines 52,092 → 52,636; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 439 → 448; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

The full native test suite is running serially. The comparison of four GPT profiles belongs to the benchmark task.
