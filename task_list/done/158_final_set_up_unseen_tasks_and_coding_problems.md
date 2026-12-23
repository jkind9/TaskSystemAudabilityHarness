---
id: "158"
title: Final set-up: unseen tasks and coding problems
usage_receipt: 108ca2be33bd4cdbf3ee0add5b5490a23865b44a8dc137c68f2f3a0e7ec4adf1
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: final-setup
files:
  - docs/harness-investigation/next-version/final-setup.md
  - tools/discern/**
created: 2026-12-23
---
# Final set-up: unseen tasks and coding problems

## Goal

The final can run on work that no build was tuned on. No model.

Adopt if: All nine tasks and both problems load for every set-up, the answers are out of reach, and the choice was saved before any run.

## Plan

1. Prepare the held-back pool: C:/tmp/h6/discern/python/python.exe -X utf8 tools/discern/prepare.py private/discern practice held-back. Keep practice in the command, because it rewrites the index. Check that the published answers regrade. 2. Write a script that picks nine held-back tasks with a fixed seed, in three queues, with at least two clean tasks. Save the list in tools/discern/tasks.json. Do not read the tasks. 3. Add an option to run.cjs so queue mode can use that list. 4. Pick two unused SlopCodeBench problems with the same seed, among those with at least two steps that the grader image supports. Add them to coding.cjs and coding_grade.py. 5. Run the no-model checks for every set-up. 6. If the held-back tasks cannot be loaded here, use practice tasks outside the quick nine and label the final as seen. Write docs/harness-investigation/next-version/final-setup.md.

## Files

- docs/harness-investigation/next-version/final-setup.md (+35 -0, 35 lines)
- tools/discern/README.md (+5 -3, 145 lines)
- tools/discern/coding.cjs (+1 -1, 152 lines)
- tools/discern/coding_grade.py (+1 -1, 70 lines)
- tools/discern/pick.cjs (+35 -0, 35 lines)
- tools/discern/run.cjs (+4 -3, 180 lines)
- tools/discern/tasks.json (+2 -1, 26 lines)
- tools/discern/tests/discern.test.cjs (+11 -0, 167 lines)

## Checked

- `run.cjs check codex -> 67 of 67 tasks load and answers are blocked; coding.cjs check -> both problems ready for three set-ups; 49 benchmark tests pass`
- verdict: adopted (adopt if: All nine tasks and both problems load for every set-up, the answers are out of reach, and the choice was saved before any run.); result docs/harness-investigation/next-version/final-setup.md sha256 dd23c300e3b3; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/final-setup.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens priced as 454,957 input tokens (input ×1: 16; cache write ×1.25: 0, ×2: 18,648; cache read ×0.1: 3,582,753; output ×5: 11,874); 1 session
- tests the diff adds: tools/discern/tests/discern.test.cjs::the pick is fixed by its seed, keeps two clean tasks and repeats none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.28 (was 0.27)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 0 in 474 words
- repo structure, begin → now: code files 548 → 549; lines 72,215 → 72,262; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934 → 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

CRISPR tasks stay sealed. Six of the nine analysis tasks are single-cell.
