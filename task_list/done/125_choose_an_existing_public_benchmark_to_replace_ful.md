---
id: "125"
title: Choose an existing public benchmark to replace FULL and try it briefly
usage_receipt: 6a35b7c6db83b067911bcf6305a474743bb571dc256f9fcfa47e220555b5fbac
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
files:
  - docs/harness-investigation/review-2026-12-21.md
  - docs/harness-investigation/README.md
  - docs/harness-investigation/new-candidate.md
  - docs/harness-investigation/evaluation.md
  - docs/testing-procedure.md
  - docs/benchmark-plan.md
  - README.md
  - PLAN.md
created: 2026-12-21
---
# Choose an existing public benchmark to replace FULL and try it briefly

## Goal

Name a published benchmark that fits queue research work, with evidence from a short local trial

## Plan

1. Search. 2. Shortlist by fit, licence, size and local running. 3. Try the best offline, then a few Haiku or Luna calls. 4. Update the review and the plan.

## Files

- README.md (+1 -1, 576 lines)
- docs/benchmark-dashboard.md (+1 -1, 56 lines)
- docs/benchmark-plan.md (+2 -0, 212 lines)
- docs/harness-investigation/README.md (+1 -1, 55 lines)
- docs/harness-investigation/evaluation.md (+1 -1, 87 lines)
- docs/harness-investigation/new-candidate.md (+1 -1, 156 lines)
- docs/harness-investigation/review-2026-12-21.md (+70 -31, 256 lines)
- docs/testing-procedure.md (+1 -1, 203 lines)
- tools/benchmark-viewer/screens/charts.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/decision.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/evidence.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/history.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/mobile.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/overview.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/pairs.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/past-runs.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/playground.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/status.png (+0 -0, 0 lines)
- tools/benchmark-viewer/screens/timeline.png (+0 -0, 0 lines)

## Checked

- `18 live trial runs graded with DISCERN's graders -> 2 of 12 analysis runs and 5 of 6 data checks at full marks; three planted-answer controls scored as expected; Vendor Onboarding verify -> 29 of 29 passed; link check -> no broken links`
- cost: 24 min from begin to finish; Claude tokens priced as 1,512,963 input tokens (input ×1: 52; cache write ×1.25: 0, ×2: 175,750; cache read ×0.1: 9,555,809; output ×5: 41,166); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 3 in 1050 words: same-opening "the", bold-labels "3 items", bold-labels "4 items"
- repo structure, begin → now: code files 526 → 528; lines 69,612 → 69,927; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 894 → 899; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

Owner to approve DISCERN and stages A and B. Safe runner not built. Vendor Onboarding not run with a model. Changes uncommitted. Benchmark viewer files changed by another session were left alone.
