---
id: "91"
title: Verify a handoff against a results ledger larger than one MiB
status: done
session: candidate-owner-controls
files:
  - harness/task-system/finish-commit.js
  - harness/task-system/tests/test_owner_controls.js
  - harness/task-system/result-citation.js
created: 2026-11-30
---
# Verify a handoff against a results ledger larger than one MiB

## Goal

Keep Git handoff verification working as a real queue ledger grows.

## Plan

1. Reproduce the stdout cap at the normal finish entry. 2. Read the full cited ledger and avoid searching history before a row exists.

## Files

- harness/task-system/finish-commit.js (+8 -5, 154 lines)
- harness/task-system/result-citation.js (+1 -1, 18 lines)
- harness/task-system/tests/test_owner_controls.js (+14 -0, 296 lines)

## Checked

- `node --test with the three receipt recovery and large-ledger cases in test_owner_controls.js -> 3 tests passed. The 1.2 MB ledger previously returned exit 1.`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_owner_controls.js::a new measured handoff and its dependent survive an existing ledger over one MiB
- new duplicate blocks: 0
- complexity share (functions over 10): 0.44 (was 0.44)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 83 words
- repo structure, last commit → now: code files 375; lines 52,650 → 52,667; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

None.
