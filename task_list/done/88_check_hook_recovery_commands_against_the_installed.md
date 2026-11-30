---
id: "88"
title: Check hook recovery commands against the installed task path
status: done
session: 01a22c43-d26b-7553-b4a3-9046cda8b950
files:
  - harness/task-system/tests/test_lean_hooks.js
created: 2026-11-30
---
# Check hook recovery commands against the installed task path

## Goal

Make all three recovery tests verify the real task command.

## Plan

1. Compare each printed command with the fixture's absolute task path. 2. Run the lean hook suite.

## Files

- harness/task-system/tests/test_lean_hooks.js (+4 -3, 186 lines)

## Checked

- `node --test harness/task-system/tests/test_lean_hooks.js -> 12 passed, including the three printed executable paths.`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 72 words
- repo structure, last commit → now: code files 371 → 373; lines 52,042 → 52,282; median length 92; 90th percentile length 282; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,739; internal imports 438 → 442; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

none
