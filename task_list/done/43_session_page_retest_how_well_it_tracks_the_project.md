---
id: "43"
title: Session page retest: how well it tracks the project, and re-seeding a fresh session
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - follow-up/study-005/e2e/page-fidelity.cjs
  - follow-up/study-005/e2e/reseed-run.cjs
  - follow-up/study-005/README.md
  - harness/task-system/queue.js
  - follow-up/study-005/e2e/clean-run.cjs
  - follow-up/study-005/e2e/score5.cjs
  - follow-up/study-005/e2e/score5.test.cjs
  - follow-up/study-005/e2e/summarise5.cjs
  - follow-up/study-004/e2e/quality.cjs
  - follow-up/study-004/e2e/quality.test.cjs
  - follow-up/study-005/e2e/analysis5.cjs
  - follow-up/study-005/e2e/blind5.cjs
created: 2026-11-25
---
# Session page retest: how well it tracks the project, and re-seeding a fresh session

## Goal

Measure how faithfully SESSION.md tracked a lane, and whether the new session note re-seeds a fresh session as well as the old one, at what cost

## Plan

1. page-fidelity.cjs over run folders. 2. reseed-run.cjs: a mid-queue board, a fresh session, old note against new. 3. Run and report.

## Files

- STUDY-5-PLAN.md (+8 -0, 312 lines)
- follow-up/study-004/e2e/quality.cjs (+7 -5, 156 lines)
- follow-up/study-004/e2e/quality.test.cjs (+22 -1, 42 lines)
- follow-up/study-005/e2e/analysis5.cjs (+79 -0, 79 lines)
- follow-up/study-005/e2e/blind5.cjs (+34 -0, 34 lines)
- follow-up/study-005/e2e/clean-run.cjs (+10 -0, 10 lines)
- follow-up/study-005/e2e/page-fidelity.cjs (+65 -0, 65 lines)
- follow-up/study-005/e2e/reseed-run.cjs (+126 -0, 126 lines)
- follow-up/study-005/e2e/score5.cjs (+5 -2, 172 lines)
- follow-up/study-005/e2e/score5.test.cjs (+7 -0, 77 lines)
- follow-up/study-005/e2e/summarise5.cjs (+1 -1, 45 lines)
- harness/task-system/queue.js (+1 -1, 665 lines)

## Checked

- `node --test follow-up/study-005/e2e/score5.test.cjs follow-up/study-004/e2e/quality.test.cjs -> 7 and 3 passed; page-fidelity.cjs over 11 lanes -> done/now/next 0.86-1.0, steers 0.97-1.0; reseed-run.cjs 6 runs -> 6 of 6 right next item, none redid work`
- cost: 254 min from begin to finish; Claude tokens priced as 10,292,577 input tokens (input ×1: 222; cache write ×1.25: 198,507, ×2: 970,815; cache read ×0.1: 73,825,660; output ×5: 144,005); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.55 (was 0.56)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 162 words
- repo structure, begin → now: code files 314 → 319; lines 45,928 → 46,275; median length 92; 90th percentile length 309; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691 → 3,699; internal imports 317 → 320; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Rounds 5, coding repeats and the harness-against-no-harness lanes are still running; rescore every lane with the final graders; write STUDY-5-REPORT.md
