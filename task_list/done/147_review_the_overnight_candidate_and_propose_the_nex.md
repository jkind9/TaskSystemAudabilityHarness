---
id: "147"
title: Review the overnight candidate and propose the next version
usage_receipt: 442387439ede2ee0139bfe80f91da191d0b189ef1153cc2f00a22e0c80924f8c
status: done
session: f1ee5a3c-b35a-4e15-8a0e-c3f770763b99
files:
  - docs/harness-investigation/review-2026-12-23.md
  - docs/harness-investigation/README.md
created: 2026-12-23
---
# Review the overnight candidate and propose the next version

## Goal

One dated review page with findings, research, a ranked shortlist and a test queue for the owner to approve

## Plan

1. Read pages, code and raw runs. 2. Research primary sources. 3. Size the tests. 4. Write the page and update the index. No runs, installs or merges.

## Files

- docs/harness-investigation/README.md (+3 -0, 60 lines)
- docs/harness-investigation/review-2026-12-23.md (+270 -0, 270 lines)

## Checked

- `python private/review-2026-12-23/{tokens,false,more}.py over the saved night-lean, night-full, night-final and queue-luna runs -> 43/43/43 full-mark and token totals reproduced; 56 false successes sorted; 10 of 85 single results changed after closing; every local link on the page resolves`
- cost: 9 min from begin to finish; Claude tokens priced as 2,239,853 input tokens (input ×1: 90; cache write ×1.25: 523,153, ×2: 232,462; cache read ×0.1: 6,236,329; output ×5: 99,453); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 10 in 1352 words: bold-labels "3 items", bold-labels "5 items", bold-labels "3 items", bold-labels "4 items", bold-labels "6 items"
- repo structure, begin → now: code files 545; lines 71,994; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,893; internal imports 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner approval of changes 1 to 4, the reviewer trial and the 40M token cap. Nothing built. Sources marked with a dagger were read once through a page-reading tool. Task 148 in another session wrote a parallel review of the same brief.
