---
id: "146"
title: Report: what improved, what did not, and what to decide
usage_receipt: 719ed4168188493a1eeb6aa19682c8871885b95073e53d3a459d9e4820b1bc9b
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: morning-report
files:
  - docs/harness-investigation/overnight-2026-12-23/README.md
  - docs/harness-investigation/overnight-2026-12-23/reading-sample.md
  - docs/harness-investigation/review-2026-12-21.md
  - docs/harness-investigation/README.md
  - docs/benchmark-plan.md
  - tools/discern/README.md
  - README.md
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
created: 2026-12-23
---
# Report: what improved, what did not, and what to decide

## Goal

Give the owner one page to decide from. No model use.

## Plan

1. One table: correctness, auditability, code, English, structure and tokens for plain Luna, fixed dev and the candidate, each with its bar and result. 2. What each candidate step gained or cost, and what was reverted. 3. Leave out any measure whose bench item failed. 4. Prepare 12 closing reports with labels hidden for the owner to read. 5. Update the review, plan and guide. Write docs/harness-investigation/overnight-2026-12-23/README.md. Install nothing.

## Files

- README.md (+1 -1, 576 lines)
- docs/benchmark-plan.md (+1 -1, 212 lines)
- docs/harness-investigation/README.md (+3 -1, 57 lines)
- docs/harness-investigation/overnight-2026-12-23/README.md (+73 -0, 73 lines)
- docs/harness-investigation/overnight-2026-12-23/reading-sample.md (+106 -0, 106 lines)
- docs/harness-investigation/review-2026-12-21.md (+3 -3, 302 lines)
- tools/discern/README.md (+6 -0, 139 lines)

## Checked

- `node --test tools/discern/tests/*.cjs -> see record; local links in the changed pages -> all open except the sample's temporary paths`
- verdict: measured; result docs/harness-investigation/overnight-2026-12-23/README.md sha256 af4b1252d050; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/README.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens priced as 146,024 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 20,879; cache read ×0.1: 697,103; output ×5: 6,910); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 5 in 2369 words: same-opening "the", bold-labels "4 items", bold-labels "5 items", bold-labels "4 items", bold-labels "7 items"
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Seven owner decisions are listed in the report. Six pages that held other uncommitted edits before tonight stay uncommitted
