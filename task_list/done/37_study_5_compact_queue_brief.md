---
id: "37"
title: Study 5: compact queue brief
status: done
session: f37ac1f5-564a-4401-b857-ceba954f01d9
files:
  - harness/task-system/queue.js
  - harness/task-system/tests/test_compact_briefs.js
created: 2026-11-25
---
# Study 5: compact queue brief

## Goal

next --brief says each thing once, with every requirement kept and every source still reachable

## Plan

1. Write test_compact_briefs.js against the real CLI. 2. Shorten brief() in queue.js: group repeated left notes with their sources, keep goal, steers, rules, plan, adopt rule, evidence, commands. 3. Focused and full suites. 4. finish.

## Files

- harness/task-system/queue.js (+25 -10, 597 lines)
- harness/task-system/tests/test_compact_briefs.js (+162 -0, 162 lines)

## Checked

- `node --test harness/task-system/tests/test_compact_briefs.js -> 6 passed; full suite node --test 'harness/task-system/tests/test_*.js' 'harness/scripts/hooks/tests/*.js' -> 309 tests, 307 passed, 0 failed, 2 skipped (history tests)`
- cost: 5 min from begin to finish; Claude tokens priced as 885,391 input tokens (input ×1: 40; cache write ×1.25: 0, ×2: 44,248; cache read ×0.1: 6,567,854; output ×5: 28,014); 1 session
- new duplicate blocks: 0
- complexity share (functions over 10): 0.38 (was 0.42)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 96 words
- repo structure, begin → now: code files 301 → 302; lines 44,558 → 44,735; median length 94; 90th percentile length 313; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,691; internal imports 303 → 305; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (52 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Brief timing at 1 to 500 rows and the model comparison (Study 5) are still to run
