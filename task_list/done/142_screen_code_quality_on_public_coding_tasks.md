---
id: "142"
title: Screen: code quality on public coding tasks
usage_receipt: 58ad6c086b60b7f85081d244c26126b23b2f7ed2cf45d49469c86371fc3b079a
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: screen-coding
files:
  - docs/harness-investigation/overnight-2026-12-23/screen-coding.md
created: 2026-12-23
---
# Screen: code quality on public coding tasks

## Goal

Check that the chosen candidate writes code at least as well. About 15 million tokens and 60 minutes on Luna.

Adopt if: Checks passed are no more than 5 points below fixed dev, regressions do not rise, complexity share and duplicate lines do not rise, and tokens are lower.

## Plan

1. Three set-ups (stock, 167ecf8, chosen build), four problems, two checkpoints each in one session. 2. Grade with the official grader once all workers have stopped, to save memory. 3. Report checks passed, regressions at checkpoint 2, complexity share, duplicate lines, lines added and tokens. Write docs/harness-investigation/overnight-2026-12-23/screen-coding.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/screen-coding.md (+42 -0, 42 lines)

## Checked

- `node tools/discern/coding.cjs run and grade night-coding -> 11 of 12 programs graded; checks passed lean 179 of 226, fixed dev 176 of 226; tokens 9.5 and 4.9 million; complexity share 72% and 66%`
- verdict: not-adopted (adopt if: Checks passed are no more than 5 points below fixed dev, regressions do not rise, complexity share and duplicate lines do not rise, and tokens are lower.); result docs/harness-investigation/overnight-2026-12-23/screen-coding.md sha256 7e6370909458; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/screen-coding.md with the work: an item that needs this result starts once it is committed
- cost: 49 min from begin to finish; Claude tokens priced as 327,673 input tokens (input ×1: 30; cache write ×1.25: 0, ×2: 67,220; cache read ×0.1: 1,381,330; output ×5: 11,014); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 422 words: bold-labels "3 items"
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Repair both faults and run the same problems again before the final run; plain Luna's file_backup has no grade
