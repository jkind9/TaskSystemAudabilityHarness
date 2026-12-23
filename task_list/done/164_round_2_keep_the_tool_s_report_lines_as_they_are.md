---
id: "164"
title: Round 2: keep the tool's report lines as they are
usage_receipt: 280b545f12222e5bc836188891d7d8161fa5de861ca6b7c584501778de7f4d14
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: r2-report
files:
  - tools/discern/reader-open.cjs
  - tools/discern/tests/reader.test.cjs
  - docs/harness-investigation/next-version/r2-report.md
created: 2026-12-23
---
# Round 2: keep the tool's report lines as they are

## Goal

Stop workers dropping limits from the closing report. At most 0.8 million tokens.

Adopt if: After the control the tool's lines score at least as high as the messages as sent, and readers would build on no more weak results. A reading that fails twice makes it inconclusive.

## Plan

1. Change the closing instruction in the build. 2. Make an empty reader reply a failed reading that is asked once more. 3. Replay the three live queues of 1c82b25, four readings each, as sent against the tool's lines. 4. Write docs/harness-investigation/next-version/r2-report.md.

## Files

- docs/harness-investigation/next-version/r2-report.md (+26 -0, 26 lines)
- docs/harness-investigation/next-version/round-2-plan.md (+4 -0, 64 lines)
- tools/discern/reader-open.cjs (+8 -2, 95 lines)
- tools/discern/tests/reader.test.cjs (+10 -0, 66 lines)

## Checked

- `replay-reports.cjs on next-final, four readings each -> tool lines 54%, as sent 55% after the control; weak results built on 4 and 3 of 12`
- verdict: not-adopted (adopt if: After the control the tool's lines score at least as high as the messages as sent, and readers would build on no more weak results. A reading that fails twice makes it inconclusive.); result docs/harness-investigation/next-version/r2-report.md sha256 668a9e6b91d3; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/r2-report.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 298,098 input tokens (input ×1: 20; cache write ×1.25: 0, ×2: 21,118; cache read ×0.1: 2,041,173; output ×5: 10,345); 1 session
- tests the diff adds: tools/discern/tests/reader.test.cjs::an empty reply is asked once more, and a second one stops the run
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 441 words: bold-labels "3 items"
- repo structure, begin → now: code files 549; lines 72,262 → 72,278; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

One last reader test on all five live queues, four readings each, after r2-analysis.
