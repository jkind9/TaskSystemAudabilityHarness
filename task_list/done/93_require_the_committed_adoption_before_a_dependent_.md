---
id: "93"
title: Require the committed adoption before a dependent run
status: done
session: candidate-owner-controls
files:
  - harness/task-system/queue.js
  - harness/task-system/result-citation.js
  - harness/task-system/tests/test_owner_controls.js
  - harness/task-system/tests/test_verified_check.js
created: 2026-11-30
---
# Require the committed adoption before a dependent run

## Goal

A child that requests adoption waits for the same committed evidence and verdict the owner sees.

## Plan

1. Test a missing or different committed row for an adoption. 2. Apply the matching rule to both evidence-bearing dependencies and preserve recorded local-only checks.

## Files

- harness/task-system/queue.js (+2 -2, 796 lines)
- harness/task-system/result-citation.js (+6 -2, 22 lines)
- harness/task-system/tests/test_owner_controls.js (+20 -0, 316 lines)
- harness/task-system/tests/test_verified_check.js (+4 -1, 118 lines)

## Checked

- `node --test for tracked adoption, ignored verified receipts, ordinary ignored results and passing verification -> 4 tests passed; committing the bytes alone refused the child claim`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_owner_controls.js::a tracked adoption needs its own committed verdict, task and result hashes
- new duplicate blocks: 0
- complexity share (functions over 10): 0.56 (was 0.57)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 93 words
- repo structure, last commit → now: code files 375; lines 52,670 → 52,697; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,745; internal imports 449; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 26 files)

## Left over

None.
