---
id: "138"
title: Candidate 5: a receipt for comparisons
usage_receipt: 0d50b9f5da4bade47dd316fa5c7aea3ee9be8a2a11e0a76189428aacb4c80898
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-receipt
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-receipt.md
created: 2026-12-23
---
# Candidate 5: a receipt for comparisons

## Goal

Make a comparison traceable, and only when an item compares two runs. No model use.

Adopt if: Tests catch a changed input, a changed setting, a dropped item and an ignored file; ordinary items gain no command and no output.

## Plan

1. An item that names two sides records for each: input files and hashes, settings, dropped items, command and exit code. 2. finish lists undeclared differences and will not mark the result adopted while one is open. 3. It records which field each headline number came from and warns about missing ones. 4. It refuses a result file Git ignores unless kept-data lists its hash. 5. Reuse verified-check.js and the result row. Write docs/harness-investigation/overnight-2026-12-23/cand-receipt.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-receipt.md (+19 -0, 19 lines)

## Checked

- `node --test tests/test_comparison.js -> 7 of 7 pass; full suite -> 439 pass, 0 fail, 2 skipped`
- verdict: adopted (adopt if: Tests catch a changed input, a changed setting, a dropped item and an ignored file; ordinary items gain no command and no output.); result docs/harness-investigation/overnight-2026-12-23/cand-receipt.md sha256 b4b396f7c4cb; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-receipt.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 80,283 input tokens (input ×1: 2; cache write ×1.25: 0, ×2: 8,024; cache read ×0.1: 571,628; output ×5: 1,414); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 273 words
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

No live test tonight: the benchmark has no task that compares two runs.
