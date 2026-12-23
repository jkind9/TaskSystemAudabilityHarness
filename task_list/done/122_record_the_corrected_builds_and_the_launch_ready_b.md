---
id: "122"
title: Record the corrected builds and the launch-ready benchmark on the plan pages
usage_receipt: a871642097089c5bc5eef6320b0c1b7f76966ad016cbc33616ab8bf3ee0d0622
status: done
session: 99136720-62fa-421b-8b25-5236405d61b1
files:
  - docs/harness-investigation/new-candidate.md
  - docs/harness-investigation/release-120.md
  - docs/harness-investigation/README.md
created: 2026-12-14
---
# Record the corrected builds and the launch-ready benchmark on the plan pages

## Goal

The plan pages name the corrected Release 120 build, the replayed candidate and what is ready to launch.

## Plan

1. Update the status and remaining order on the candidate page. 2. Update the release page's status line. 3. Check links.

## Files

- docs/harness-investigation/README.md (+1 -1, 52 lines)
- docs/harness-investigation/new-candidate.md (+23 -26, 154 lines)
- docs/harness-investigation/release-120.md (+1 -1, 80 lines)

## Checked

- `node follow-up/unification/matched/compare.cjs full from PowerShell in private/quick121 -> exit 0, 153 controller tests, 152 passed, 1 skipped` (no check named; accepted after one refusal)
- cost: 41 min from begin to finish; Claude tokens priced as 5,426,063 input tokens (input ×1: 212; cache write ×1.25: 277,348, ×2: 133,311; cache read ×0.1: 37,714,542; output ×5: 208,218); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 715 words: bold-labels "5 items"
- repo structure, begin → now: code files 521; lines 69,276; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

QUICK quick121b and FULL wait for the owner's approval and caps. Release 120 deployment stays on hold; deploy 167ecf8. Card 24 is not prepared. private/programme-plan still describes the morning. The plan pages and records 118 to 122 are uncommitted on candidate. The r3 queue is paused, not skipped.
