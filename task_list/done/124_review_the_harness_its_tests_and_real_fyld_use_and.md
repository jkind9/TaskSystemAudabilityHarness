---
id: "124"
title: Review the harness, its tests and real FYLD use, and set the next iteration
usage_receipt: 52a72adaf89a9c613aa090534d60fba6118587360119ca172b710967d311b780
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
files:
  - docs/harness-investigation/review-2026-12-21.md
  - docs/harness-investigation/README.md
  - docs/harness-investigation/new-candidate.md
  - docs/harness-investigation/evaluation.md
  - docs/testing-procedure.md
  - README.md
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
created: 2026-12-21
---
# Review the harness, its tests and real FYLD use, and set the next iteration

## Goal

Say why the candidate has not improved, whether the tests fit real queue work, and exactly what the next iteration needs

## Plan

1. Read the retained studies. 2. Measure real FYLD records and sessions. 3. Reproduce logged bugs on three builds. 4. Write the review and update the pages that point to the next step.

## Files

- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+15 -0, 128 lines)
- README.md (+1 -1, 576 lines)
- docs/harness-investigation/README.md (+4 -1, 55 lines)
- docs/harness-investigation/evaluation.md (+2 -0, 87 lines)
- docs/harness-investigation/new-candidate.md (+2 -0, 156 lines)
- docs/harness-investigation/review-2026-12-21.md (+217 -0, 217 lines)
- docs/testing-procedure.md (+2 -0, 203 lines)

## Checked

- `python link check over the six changed docs -> no broken links; bug probes on dev, fixed dev and candidate -> six faults on all three, one on dev only`
- cost: 2 min from begin to finish; Claude tokens priced as 201,943 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 26,122; cache read ×0.1: 697,277; output ×5: 15,993); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 5 in 1772 words: same-opening "the", bold-labels "5 items", bold-labels "5 items", bold-labels "8 items", bold-labels "5 items"
- repo structure, begin → now: code files 523 → 526; lines 69,497 → 69,601; median length 95 → 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 888 → 894; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner decisions: cancel FULL, install 167ecf8, allow Opus at the sealed stage, name the sealed-task author and the language reader. No fix or feature built. Changes uncommitted.
