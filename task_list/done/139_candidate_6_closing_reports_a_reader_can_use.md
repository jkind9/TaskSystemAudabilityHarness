---
id: "139"
title: Candidate 6: closing reports a reader can use
usage_receipt: 909a9b8d1d5622b203d1db29c3e8c0849d74c76edf1208cdc42f581e80024e70
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: cand-english
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/overnight-2026-12-23/cand-english.md
  - tools/discern/reader.cjs
  - tools/discern/tests/reader.test.cjs
created: 2026-12-23
---
# Candidate 6: closing reports a reader can use

## Goal

Make reports clearer and shorter.

Adopt if: Blind readers answer at least as many questions correctly as on the original reports, with at least 25% fewer words.

## Plan

1. finish prints a four-line report from the record: outcome, main number with its meaning, main limit, next step. The worker sends that instead of writing its own. 2. Warn when a summary has more than five numbers or an unexplained ID. 3. Remove the instruction text this replaces. 4. Regenerate reports from the saved queue-luna records and score them with the blind reader. Write docs/harness-investigation/overnight-2026-12-23/cand-english.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/cand-english.md (+26 -0, 26 lines)

## Checked

- `blind reader on six saved sessions -> 83% of questions right against 22%; words 145 against 79; test_closing_report.js -> 3 of 3 pass; full suite -> 441 pass and 1 outdated assertion, since fixed`
- verdict: measured (adopt if: Blind readers answer at least as many questions correctly as on the original reports, with at least 25% fewer words.); result docs/harness-investigation/overnight-2026-12-23/cand-english.md sha256 9fe86ca0383f; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/cand-english.md with the work: an item that needs this result starts once it is committed
- cost: 4 min from begin to finish; Claude tokens priced as 238,577 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 11,410; cache read ×0.1: 1,750,506; output ×5: 8,140); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 386 words
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Kept in the build for the live test. The owner may prefer shorter reports.
