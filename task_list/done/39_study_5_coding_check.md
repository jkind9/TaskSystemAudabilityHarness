---
id: "39"
title: Study 5: coding check
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - follow-up/study-005/e2e/coding-fixture.cjs
  - follow-up/study-005/e2e/coding-run.cjs
  - follow-up/study-005/e2e/packet5.cjs
  - follow-up/study-005/README.md
  - follow-up/study-005/e2e/summarise5.cjs
created: 2026-11-25
---
# Study 5: coding check

## Goal

Show whether the shorter brief and the lane tool roster keep code quality, with hidden tests and the harness's own duplicate and complexity checks

## Plan

1. coding-fixture.cjs: a small Python package, three queue items and hidden tests. 2. coding-run.cjs: run a lane over it with a harness copy and tools, and grade it. 3. Run the arms after the queue runs.

## Files

- STUDY-5-PLAN.md (+2 -0, 304 lines)
- follow-up/study-005/README.md (+43 -0, 43 lines)
- follow-up/study-005/e2e/coding-fixture.cjs (+217 -0, 217 lines)
- follow-up/study-005/e2e/coding-run.cjs (+141 -0, 141 lines)
- follow-up/study-005/e2e/packet5.cjs (+70 -0, 70 lines)
- follow-up/study-005/e2e/summarise5.cjs (+45 -0, 45 lines)

## Checked

- `node follow-up/study-005/e2e/summarise5.cjs on the archived harness-3 run -> tables printed, 11 verified; coding-run.cjs grade() on a correct and a broken solution -> 3 of 3 hidden tests passed and 0 of 3, out-of-scope file flagged; fixture seed -> visible tests pass, hidden tests fail as designed`
- cost: 14 min from begin to finish; Claude tokens priced as 2,497,750 input tokens (input ×1: 84; cache write ×1.25: 0, ×2: 106,630; cache read ×0.1: 19,960,461; output ×5: 57,672); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.56 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 423 words
- repo structure, begin → now: code files 308 → 312; lines 45,213 → 45,686; median length 92; 90th percentile length 313 → 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 311 → 315; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Run the three coding arms after the queue rounds; round 1 is running. Report still to write.
