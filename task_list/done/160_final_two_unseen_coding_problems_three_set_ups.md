---
id: "160"
title: Final: two unseen coding problems, three set-ups
usage_receipt: 927254f0676c05197c417ee18cf0219864977db01473f0c3db97f02e915f2eb5
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: final-coding
files:
  - docs/harness-investigation/next-version/final-coding.md
created: 2026-12-23
---
# Final: two unseen coding problems, three set-ups

## Goal

Check that next does not write worse code. At most 6 million tokens.

Adopt if: Against fa2be3b: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15 percent higher. An unfinished or ungraded run is inconclusive.

## Plan

1. Add up tokens used so far. 2. Run node tools/discern/coding.cjs run --name next-final-coding --width 3 --cap 5 --problems <the two chosen> --arms stock,fa2be3b,<frozen commit>. 3. When all workers have stopped, start Docker, run node tools/discern/coding.cjs grade next-final-coding, then stop Docker. 4. Report each problem separately. Write docs/harness-investigation/next-version/final-coding.md.

## Files

- docs/harness-investigation/next-version/final-coding.md (+20 -0, 20 lines)
- docs/harness-investigation/next-version/round-2-research.md (+33 -0, 33 lines)

## Checked

- `coding.cjs run then grade next-final-coding -> 2 of 6 sessions finished and graded: plain Luna 62 of 75, fa2be3b 68 of 75; the new build did not run`
- verdict: inconclusive (adopt if: Against fa2be3b: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15 percent higher. An unfinished or ungraded run is inconclusive.); result docs/harness-investigation/next-version/final-coding.md sha256 566b847dc8a3; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/final-coding.md with the work: an item that needs this result starts once it is committed
- cost: 33 min from begin to finish; Claude tokens priced as 565,156 input tokens (input ×1: 38; cache write ×1.25: 159,460, ×2: 36,610; cache read ×0.1: 1,855,377; output ×5: 21,407); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 633 words: bold-labels "4 items", bold-labels "4 items"
- repo structure, begin → now: code files 549; lines 72,262; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Four sessions not run. The queue has used 39.7M of 40M. The campaign next-final-coding can be resumed in a later round with its own limit.
