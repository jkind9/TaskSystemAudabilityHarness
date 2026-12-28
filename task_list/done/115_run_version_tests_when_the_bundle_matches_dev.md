---
id: "115"
title: Run version tests when the bundle matches dev
status: done
session: 01a2bc21-1134-7100-915c-365f9b5893c7
files:
  - .github/workflows/harness.yml
created: 2026-12-28
---
# Run version tests when the bundle matches dev

## Goal

Keep the version test running when the deployed bundle already matches the checkout.

## Plan

1. Reproduce the clean-tree commit failure. 2. Fix the workflow and run the suite. 3. Scan, push dev and check CI.

## Files

- .github/workflows/harness.yml (+1 -1, 60 lines)

## Checked

- `git commit --allow-empty in a clean clone -> exit 0 and identical trees. node --test -> 454 passed, including both version tests.`
- cost: 2 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 72 words
- repo structure, begin → now: code files 428; lines 57,698; median length 89; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 7; lines in repeated 6-line blocks 3,846; internal imports 543; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (55 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

Check the new GitHub run. The last Mac job was waiting for a runner.
