---
id: "205"
title: Take a cheap first look at real token use
usage_receipt: 673dc32ff6261fdffd2d9941c586b02f65a1bcd9a4a3054474d464be5783d581
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: early-look
files:
  - docs/harness-investigation/build/early-look.md
  - tools/discern/turns.cjs
  - tools/discern/audit.cjs
created: 2026-12-27
---
# Take a cheap first look at real token use

## Goal

Find out early whether the candidate really uses fewer tokens than dev, before the comparison that costs 192 million.

Adopt if: All 18 runs are accounted for. The report gives tokens and scores per pair and names the cause of any extra use from the logs. Nine tasks can warn but cannot prove a win.

## Plan

1. Run: node tools/discern/run.cjs quick --old c423e6b --new b7b0d04 --client claude --cap 35 --name early-look. It is 18 runs, about 28 minutes and 27 million tokens. 2. Compare tokens and scores pair by pair. One earlier pair, smoke-pair, had the candidate at 1.19 times dev's tokens and scoring 1 against 2. 3. If the candidate uses more, read the event logs and find what the extra tokens go on, such as repeated reads, refused commands or longer answers. 4. Queue one general fix at a time for the redesign branch. Never fix a single task's answer.

## Files

- docs/harness-investigation/build/early-look.md (+68 -0, 68 lines)
- tools/discern/audit.cjs (+2 -2, 123 lines)
- tools/discern/turns.cjs (+66 -0, 66 lines)

## Checked

- `node tools/discern/run.cjs quick --old c423e6b --new b7b0d04 -> 18 of 18 runs, mean score 2.44 against 2.11; 0.87 times dev's tokens over 8 complete pairs, cheaper in 4 of 8`
- verdict: measured (adopt if: All 18 runs are accounted for. The report gives tokens and scores per pair and names the cause of any extra use from the logs. Nine tasks can warn but cannot prove a win.); result docs/harness-investigation/build/early-look.md sha256 f683fae153eb; row in task_list/results.jsonl. Commit docs/harness-investigation/build/early-look.md with the work: an item that needs this result starts once it is committed
- cost: 44 min from begin to finish; Claude tokens priced as 4,926,723 input tokens (input ×1: 192; cache write ×1.25: 86,516, ×2: 411,068; cache read ×0.1: 29,593,403; output ×5: 207,382); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.51 (was 0.61)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 531 words
- repo structure, begin → now: code files 291 → 306; lines 45,142 → 46,514; median length 103 → 100; 90th percentile length 313 → 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 359 → 373; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Nine tasks cannot settle tokens or accuracy. Repeat after the fixes.
