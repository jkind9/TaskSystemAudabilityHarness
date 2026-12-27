---
id: "217"
title: Look again at token use after the fixes
usage_receipt: 2d992682ba350a4fe1e8fa4179ae38168c44d5a8cbac5d957d5468af41df6682
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: second-look
files:
  - docs/harness-investigation/build/second-look.md
created: 2026-12-27
---
# Look again at token use after the fixes

## Goal

Check that the fixes removed the refusals and that accuracy did not fall, before the large comparison.

Adopt if: All 18 runs are accounted for. The report gives tokens, scores, refusals and turns per session beside the first look. Nine tasks can warn but cannot prove a win.

## Plan

1. Run quick with dev and the new tip, cap 35 million. 2. Compare turns, refusals and scores with early-look. 3. If accuracy looks worse, find the change that caused it and revert it.

## Files

- docs/harness-investigation/build/second-look.md (+7 -0, 7 lines)
- tools/redesign/8-conductor/trial.cjs (+138 -0, 138 lines)

## Checked

- `node tools/discern/run.cjs quick --old c423e6b --new 2f06f5c -> exit 1, 4 of 18 sessions refused at the usage limit, none valid`
- verdict: inconclusive (adopt if: All 18 runs are accounted for. The report gives tokens, scores, refusals and turns per session beside the first look. Nine tasks can warn but cannot prove a win.); no results file; row in task_list/results.jsonl
- cost: 477 min from begin to finish; Claude tokens priced as 3,427,721 input tokens (input ×1: 54; cache write ×1.25: 0, ×2: 751,408; cache read ×0.1: 16,374,205; output ×5: 57,486); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.26 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 201 words
- repo structure, begin → now: code files 308 → 313; lines 46,653 → 47,070; median length 100; 90th percentile length 309 → 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,220 → 1,227; internal imports 378 → 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

second-look-2 repeats it with the same build and predictions.
