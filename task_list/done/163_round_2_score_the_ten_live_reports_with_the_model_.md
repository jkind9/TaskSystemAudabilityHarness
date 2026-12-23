---
id: "163"
title: Round 2: score the ten live reports with the model reader
usage_receipt: c1cfe9264d21aaf2a124b20f5d61cb9fe56f59db7c567b99ba9534a73fd6b969
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: r2-reader
files:
  - docs/harness-investigation/next-version/r2-reader.md
created: 2026-12-23
---
# Round 2: score the ten live reports with the model reader

## Goal

Finish the plain-English test. At most 0.5 million tokens.

Adopt if: After subtracting the control, 1c82b25 scores at least 30 points above fa2be3b.

## Plan

1. Run node tools/discern/reader-open.cjs private/discern/campaigns/next-final 2 0.5. 2. Write docs/harness-investigation/next-version/r2-reader.md. Leave out anything that tells the owner which of the six reports is which.

## Files

- docs/harness-investigation/next-version/r2-reader.md (+30 -0, 30 lines)

## Checked

- `reader-open.cjs on next-final, two readings -> 1c82b25 44% and fa2be3b 22% after the control, 22 points apart, 30 needed`
- verdict: not-adopted (adopt if: After subtracting the control, 1c82b25 scores at least 30 points above fa2be3b.); result docs/harness-investigation/next-version/r2-reader.md sha256 9b2ab72e9a80; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/r2-reader.md with the work: an item that needs this result starts once it is committed
- cost: 2 min from begin to finish; Claude tokens priced as 241,737 input tokens (input ×1: 16; cache write ×1.25: 0, ×2: 29,150; cache read ×0.1: 1,366,110; output ×5: 9,362); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 384 words
- repo structure, begin → now: code files 549; lines 72,262; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Fix the report wording and the empty-reply fault, then test again on saved sessions (r2-report).
