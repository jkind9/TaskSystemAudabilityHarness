---
id: "166"
title: Round 2: finish the four coding sessions
usage_receipt: 0ad1a2a2ec02376ec6823583f47da108f87f22881bc5c3d7e81f606ee929911e
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: r2-coding
files:
  - docs/harness-investigation/next-version/r2-coding.md
created: 2026-12-23
---
# Round 2: finish the four coding sessions

## Goal

Check that the new build does not write worse code. At most 10 million tokens.

Adopt if: Against fa2be3b: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15 percent higher. An unfinished or ungraded run is inconclusive.

## Plan

1. Resume next-final-coding with a higher cap, one session at a time. 2. Grade with Docker, then stop Docker. 3. Report each problem separately in docs/harness-investigation/next-version/r2-coding.md.

## Files

- README.md (+2 -0, 578 lines)
- docs/continue-on-another-pc.md (+81 -0, 81 lines)
- docs/harness-investigation/next-version/r2-coding.md (+27 -0, 27 lines)
- tools/redesign/6-changing-queue/rules.md (+6 -0, 6 lines)

## Checked

- `node tools/discern/coding.cjs grade next-final-coding, run twice -> 5 of 6 sessions graded; the new build's sith program hit the six-minute limit both times`
- verdict: inconclusive (adopt if: Against fa2be3b: checks passed at most 5 points lower, repeated lines and tangled code no higher, tokens at most 15 percent higher. An unfinished or ungraded run is inconclusive.); result docs/harness-investigation/next-version/r2-coding.md sha256 226c87f7885d; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/r2-coding.md with the work: an item that needs this result starts once it is committed
- cost: 51 min from begin to finish; Claude tokens priced as 1,720,479 input tokens (input ×1: 84; cache write ×1.25: 0, ×2: 119,830; cache read ×0.1: 12,239,495; output ×5: 51,357); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 827 words: one-line-closer "Look for  , then restart the assistant.", bold-labels "4 items"
- repo structure, begin → now: code files 551 → 563; lines 72,392 → 73,175; median length 95 → 94; 90th percentile length 249 → 244; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 940 → 945; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

No more runs: the owner moved the work to the redesign and the queue is paused. Whether the sith program really hangs was not confirmed.
