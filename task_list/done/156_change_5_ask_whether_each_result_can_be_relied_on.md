---
id: "156"
title: Change 5: ask whether each result can be relied on
usage_receipt: 6f903d3e96aa4081066e5aff4c76a45c7815c2528b4ffaa08c987ed53ca2b4db
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-rely
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/next-version/next-rely.md
  - tools/discern/**
created: 2026-12-23
---
# Change 5: ask whether each result can be relied on

## Goal

Fewer weak answers closed as good, without making workers doubt sound ones.

Adopt if: At least 2 fewer weak answers closed as good, at most 1 more right answer marked no or unsure, tokens up by no more than 15 percent, and the suite passes. An unfinished run is inconclusive and the change is reverted.

## Plan

1. On branch next, have finish ask for yes, no or unsure with a reason, in place of the verdict measured. Old records must still read correctly. Rule for workers: if two ways of getting the main number disagree and you cannot show which is right, the answer is not yes. Show it in the report line. 2. Run the suite. 3. Run node tools/discern/run.cjs long --client codex --passes 1 --name next-rely --cap 5.5 --arms <commit before>,<commit after> --tasks calorimetry/equilibrium/1,nuclear_decay/decay_fit/1,nuclear_decay/decay_fit/2,bulk_rnaseq/de/1,calorimetry/equilibrium/0,nuclear_decay/decay_fit/0,cf_gwas/locus/2,cf_gwas/locus/12. The first four were weak in every candidate run of the final, the last four were right. 4. Before: closed as good means adopted or measured. After: it means yes. Also report the answer file's own usable flag for both, so relabelling alone is visible. 5. Write docs/harness-investigation/next-version/next-rely.md. Revert if it misses.

## Files

- docs/harness-investigation/next-version/next-rely.md (+26 -0, 26 lines)
- tools/discern/audit.cjs (+5 -3, 123 lines)
- tools/discern/tests/audit.test.cjs (+4 -1, 103 lines)
- tools/discern/worker.cjs (+2 -2, 345 lines)

## Checked

- `run.cjs long --name next-rely, 16 Luna sessions, then audit.cjs -> weak answers closed as good 4 of 8 with the question, 1 of 8 without`
- verdict: not-adopted (adopt if: At least 2 fewer weak answers closed as good, at most 1 more right answer marked no or unsure, tokens up by no more than 15 percent, and the suite passes. An unfinished run is inconclusive and the change is reverted.); result docs/harness-investigation/next-version/next-rely.md sha256 2e369de9dfc9; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-rely.md with the work: an item that needs this result starts once it is committed
- cost: 21 min from begin to finish; Claude tokens priced as 605,289 input tokens (input ×1: 24; cache write ×1.25: 0, ×2: 40,160; cache read ×0.1: 4,491,399; output ×5: 15,161); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.43 (was 0.42)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 500 words
- repo structure, begin → now: code files 548; lines 72,210 → 72,215; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Workers cannot judge their own answers. A later round needs doubt that comes from outside the worker.
