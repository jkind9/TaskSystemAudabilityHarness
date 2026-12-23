---
id: "161"
title: Final: score the reports and prepare the owner's six
usage_receipt: 41703495b103d41b42a259a5dd0a0525889af4db84cf11ba6f3a164e52bfe49f
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: final-reader
files:
  - docs/harness-investigation/next-version/final-reader.md
  - docs/harness-investigation/next-version/owner-reading.md
created: 2026-12-23
---
# Final: score the reports and prepare the owner's six

## Goal

Measure plain English on live reports, by model and by a person. At most 0.5 million tokens.

Adopt if: After subtracting the control, next scores at least 30 points above fa2be3b with the open reader.

## Plan

1. Read the 12 final reports twice with the open reader. 2. Pick six at random with a fixed seed: two each from fixed dev, fa2be3b and next. Remove build names and paths. Mix the order. 3. For each result ask, in the owner's own words: what was found, would you use it, what is the main limit, what would you do next? Write the sheet to docs/harness-investigation/next-version/owner-reading.md. Keep the key in private/discern/next-reading-key.json and do not link to it. 4. Write docs/harness-investigation/next-version/final-reader.md without naming which report is which.

## Files

- docs/harness-investigation/next-version/final-reader.md (+14 -0, 14 lines)
- docs/harness-investigation/next-version/owner-reading.md (+99 -0, 99 lines)

## Checked

- `sheet script with a fixed seed -> six reports, two from each build, no path or build name found by grep; the model reader was not run`
- verdict: inconclusive (adopt if: After subtracting the control, next scores at least 30 points above fa2be3b with the open reader.); result docs/harness-investigation/next-version/final-reader.md sha256 cc95da5846d4; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/final-reader.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens priced as 84,892 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 9,580; cache read ×0.1: 465,412; output ×5: 3,837); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 977 words
- repo structure, begin → now: code files 549; lines 72,262; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 935; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Score the ten live reports with the model reader in a later round.
