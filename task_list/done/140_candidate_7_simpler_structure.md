---
id: "140"
title: Candidate 7: simpler structure
usage_receipt: d9cac4f9130696fff692b60650603e5b908163fc84ecaebbd6fc3443774900da
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-structure
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-structure.md
created: 2026-12-23
---
# Candidate 7: simpler structure

## Goal

Pay for the new features by removing code, so the harness does not grow. No model use.

Adopt if: Task-system production lines are no higher than at 167ecf8 with the new features in, complexity share and import cycles do not rise, and the full suite and rehearsal output are unchanged.

## Plan

1. Measure task-system lines, functions over complexity 10, repeated blocks and import cycles at 167ecf8 and now. 2. Merge duplicates, remove unused code and break import cycles, one change at a time with the full suite after each. 3. No change in behaviour: replay the rehearsals and compare output. Write docs/harness-investigation/overnight-2026-12-23/cand-structure.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-structure.md (+17 -0, 17 lines)

## Checked

- `structure count -> 4,934 lines against 4,668, complexity share 47.6% against 49.0%, no import cycles; scripted queue before and after -> identical 5 calls and 4,804 bytes; full suite -> 442 pass, 0 fail, 2 skipped`
- verdict: not-adopted (adopt if: Task-system production lines are no higher than at 167ecf8 with the new features in, complexity share and import cycles do not rise, and the full suite and rehearsal output are unchanged.); result docs/harness-investigation/overnight-2026-12-23/cand-structure.md sha256 eca61c72db2b; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-structure.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 430,643 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 18,764; cache read ×0.1: 3,609,931; output ×5: 6,422); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 278 words
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Removing the retired task commands would meet the bar. That needs the owner's yes, because other boards may use them.
