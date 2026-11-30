---
id: "94"
title: Commit each worker result without absorbing a peer ledger row
status: done
session: candidate-owner-controls
files:
  - harness/task-system/finish-commit.js
  - harness/task-system/commit-ledger.js
  - harness/task-system/tests/test_owner_controls.js
  - harness/task-system/queue-claim.js
  - harness/task-system/lean.js
created: 2026-11-30
---
# Commit each worker result without absorbing a peer ledger row

## Goal

Let independent jobs each publish one Git handoff even when the first worker must retry a rejected commit.

## Plan

1. Reproduce a rejected first worker followed by a successful peer. 2. Isolate the result row during Git publication and verify both commits and the working board across a retry.

## Files

- harness/task-system/commit-ledger.js (+96 -0, 96 lines)
- harness/task-system/finish-commit.js (+14 -34, 134 lines)
- harness/task-system/lean.js (+1 -0, 424 lines)
- harness/task-system/queue-claim.js (+19 -3, 127 lines)
- harness/task-system/tests/test_owner_controls.js (+117 -3, 430 lines)

## Checked

- `node --test for simultaneous commits, failed-then-retried handoff, outside Git changes, a pending merge and shared-index recovery -> 5 tests passed; the earlier focused Git sweep passed all 7 tests`
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_owner_controls.js::a peer can commit while another handoff awaits a hook retry, each with its own row and evidence, harness/task-system/tests/test_owner_controls.js::a pending user merge keeps its real index, HEAD and merge state, harness/task-system/tests/test_owner_controls.js::a real Git commit advancing HEAD during a job survives and the job retries onto it, harness/task-system/tests/test_owner_controls.js::overlapping handoffs wait out a live Git owner and commit only their own evidence
- new duplicate blocks: 0
- complexity share (functions over 10): 0.46 (was 0.38)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 103 words
- repo structure, last commit → now: code files 375 → 376; lines 52,697 → 52,904; median length 92; 90th percentile length 282; over 400 lines 25 → 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449 → 451; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

The full serial candidate suite runs at the committed revision.
