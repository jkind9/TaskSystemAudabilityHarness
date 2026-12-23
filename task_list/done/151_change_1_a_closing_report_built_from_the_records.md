---
id: "151"
title: Change 1: a closing report built from the records
usage_receipt: 37072e0e80b9daa161b85a7cfffc5e391d3c65eb2ac2aaa6379812bd8bf6b6d8
status: done
session: c5624bcd-7707-444d-99ee-e1f6bb7476bf
item: next-report
files:
  - private/candidate-overnight/harness/**
  - docs/harness-investigation/next-version/next-report.md
  - tools/discern/replay-reports.cjs
created: 2026-12-23
---
# Change 1: a closing report built from the records

## Goal

The owner can read what was found, the main limit and the commit for each item.

Adopt if: After subtracting the mismatched-report control, readers get at least 30 points more right than on the reports as sent. They are told to rely on no more weak results. Reports average 150 words or fewer. The suite passes.

## Plan

1. In private/candidate-overnight: git switch -c next fa2be3b. 2. Bring over only the closing report from 9dd832c: closing-report.js, its call when a queue ends, the Found line, the summary wording and its three tests. Leave out the second check, comparison receipt and shared helpers. Add the commit to each line. 3. Run the suite: cd harness && env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js. 4. From the 12 saved lean sessions (b05f3ad in night-lean and night-full), take each report as sent and build the new report from the same records. 5. Read all 24 twice with the open reader, at most 1.0 million tokens. 6. Write docs/harness-investigation/next-version/next-report.md. Revert the commit if it misses.

## Files

- docs/harness-investigation/next-version/next-report.md (+27 -0, 27 lines)
- tools/discern/replay-reports.cjs (+26 -0, 26 lines)

## Checked

- `node tools/discern/replay-reports.cjs, 24 reports, 0.47 million tokens -> net 62% against 16%, weak results built on 6 of 14 against 0`
- verdict: not-adopted (adopt if: After subtracting the mismatched-report control, readers get at least 30 points more right than on the reports as sent. They are told to rely on no more weak results. Reports average 150 words or fewer. The suite passes.); result docs/harness-investigation/next-version/next-report.md sha256 579236544d69; row in task_list/results.jsonl. Commit docs/harness-investigation/next-version/next-report.md with the work: an item that needs this result starts once it is committed
- cost: 9 min from begin to finish; Claude tokens priced as 536,372 input tokens (input ×1: 24; cache write ×1.25: 0, ×2: 48,416; cache read ×0.1: 3,311,711; output ×5: 21,669); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 460 words
- repo structure, begin → now: code files 546 → 547; lines 72,149 → 72,175; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 930 → 934; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Attempt 2 stops presenting the worker's own usable claim as a fact.
