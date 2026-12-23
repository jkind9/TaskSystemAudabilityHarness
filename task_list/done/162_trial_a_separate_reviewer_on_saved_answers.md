---
id: "162"
title: Trial: a separate reviewer on saved answers
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-reviewer
files:
  - docs/harness-investigation/next-version/next-reviewer.md
  - docs/harness-investigation/next-version/round-2-research.md
created: 2026-12-23
---
# Trial: a separate reviewer on saved answers

## Goal

Learn whether a fresh reviewer spots weak answers, before anyone builds one. Uses only what is left of the 40 million.

Adopt if: It flags at least 7 of the 12 weak answers and at most 2 of the 12 good ones. Adopted means worth building later. Otherwise drop the idea.

## Plan

1. Work out the tokens left. If under 1 million, close as inconclusive. 2. Pick 12 weak and 12 good saved answers by a fixed seed. Leave out the disputed ones in section 4 of review-2026-12-23.md. 3. Give a fresh Luna the request, the data and the answer, without the reasoning, the score or the balance of good and weak. Ask for one verdict: rely on it or not, and why. 4. Set the runner cap 0.5 million below what is left. Write docs/harness-investigation/next-version/next-reviewer.md. This does not change the frozen build.

## Files

- none changed

## Checked

- `token total from saved receipts -> 39.7M of 40M used, under the 1M the plan needs`
- verdict: inconclusive (adopt if: It flags at least 7 of the 12 weak answers and at most 2 of the 12 good ones. Adopted means worth building later. Otherwise drop the idea.); result docs/harness-investigation/next-version/next-reviewer.md sha256 59df6d9490a2; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-reviewer.md with the work: an item that needs this result starts once it is committed
- cost: 0 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 183 words
- repo structure, begin → now: code files 549; lines 72,262; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Run the reviewer trial in a second round with its own limit.
