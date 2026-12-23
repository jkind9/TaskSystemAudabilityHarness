---
id: "165"
title: Round 2: try a separate reviewer on saved answers
usage_receipt: e38bb9e93ef9b889cb0b5a62466a10f34a239d673b6954ba13a7c2d4d8b81b06
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: r2-reviewer
files:
  - tools/discern/review.cjs
  - tools/discern/tests/review.test.cjs
  - docs/harness-investigation/next-version/r2-reviewer.md
created: 2026-12-23
---
# Round 2: try a separate reviewer on saved answers

## Goal

Learn whether a fresh reviewer spots weak answers. At most 2.5 million tokens.

Adopt if: It flags at least 7 of 12 weak answers and at most 2 of 12 good ones.

## Plan

1. Pick 12 weak and 12 good saved answers by a fixed seed, leaving out the disputed ones. 2. Give a fresh Luna the request, the data and the answer, without the reasoning, the score or the balance. Ask for one verdict and why. 3. Write docs/harness-investigation/next-version/r2-reviewer.md.

## Files

- docs/harness-investigation/next-version/r2-reviewer.md (+26 -0, 26 lines)
- tools/discern/review.cjs (+91 -0, 91 lines)
- tools/discern/tests/review.test.cjs (+23 -0, 23 lines)

## Checked

- `review.cjs trial 2.2 -> 5 of 12 weak answers flagged, 4 of 12 good answers flagged, 1.99M tokens`
- verdict: not-adopted (adopt if: It flags at least 7 of 12 weak answers and at most 2 of 12 good ones.); result docs/harness-investigation/next-version/r2-reviewer.md sha256 27bd9aa5dcdd; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/r2-reviewer.md with the work: an item that needs this result starts once it is committed
- cost: 15 min from begin to finish; Claude tokens priced as 184,080 input tokens (input ×1: 14; cache write ×1.25: 0, ×2: 11,576; cache read ×0.1: 1,438,744; output ×5: 3,408); 1 session
- tests the diff adds: tools/discern/tests/review.test.cjs::the pick is 12 weak and 12 good, spread over tasks, and the same every time, tools/discern/tests/review.test.cjs::the reviewer is not told the score, the balance or where the answer came from, tools/discern/tests/review.test.cjs::an answer with no verdict is counted as neither
- new duplicate blocks: 0
- complexity share (functions over 10): 0.38 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 447 words: bold-labels "3 items"
- repo structure, begin → now: code files 549 → 551; lines 72,278 → 72,392; median length 96 → 95; 90th percentile length 255 → 249; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935 → 940; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
