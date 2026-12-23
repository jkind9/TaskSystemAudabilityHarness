---
id: "159"
title: Final: three queues of unseen analysis, four set-ups
usage_receipt: dbafa07a4218781c7db9f2a7ae523251b252f6aaa48bd1556662f8ba29fa3e96
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: final-analysis
files:
  - docs/harness-investigation/next-version/final-analysis.md
created: 2026-12-23
---
# Final: three queues of unseen analysis, four set-ups

## Goal

See whether next reports better and does no harm on live queues. At most 22 million tokens.

Adopt if: Against fa2be3b: no more weak answers closed as good, full marks at most 2 of 9 lower, live tokens at most 15 percent higher, and every report line leads to a commit and a matching file or says why not. An unfinished run is inconclusive.

## Plan

1. Add up tokens used so far. 2. Run node tools/discern/run.cjs queue --client codex --passes 1 --width 3 --cap 18 --name next-final --arms stock,167ecf8,fa2be3b,<frozen commit> with the held-back list. 3. Run node tools/discern/audit.cjs private/discern/campaigns/next-final. 4. Read the result once, when it is complete. Compare next with fa2be3b using the final-test table in the plan. Give ranges. Write docs/harness-investigation/next-version/final-analysis.md.

## Files

- docs/harness-investigation/next-version/final-analysis.md (+51 -0, 51 lines)

## Checked

- `run.cjs queue --name next-final, then audit.cjs, then each scored answer compared with the commit its report line names -> 10 of 12 sessions finished; new build and fa2be3b complete on 9 tasks: weak closed as good 2 and 2, full marks 6 and 7, tokens 1.14 times, 9 of 9 lines hold`
- verdict: inconclusive (adopt if: Against fa2be3b: no more weak answers closed as good, full marks at most 2 of 9 lower, live tokens at most 15 percent higher, and every report line leads to a commit and a matching file or says why not. An unfinished run is inconclusive.); result docs/harness-investigation/next-version/final-analysis.md sha256 4486f9027219; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/final-analysis.md with the work: an item that needs this result starts once it is committed
- cost: 71 min from begin to finish; Claude tokens priced as 392,819 input tokens (input ×1: 24; cache write ×1.25: 0, ×2: 88,215; cache read ×0.1: 1,675,802; output ×5: 9,757); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 600 words: same-opening "the"
- repo structure, begin → now: code files 549; lines 72,262; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The run used 25.6M tokens against 22M allowed; queue total 33.7M of 40M. Plain Luna and fixed dev on queue 3 were not run, because they would go further over the limit and cannot change the comparison. The audit misses a check when the record adds words after the command.
