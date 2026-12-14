---
id: "29"
title: Compare stock, deployed and candidate on QUICK and check the viewer
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
files:
  - Reports/quick-121.md
  - Reports/quick-121.png
  - Reports/quick-121-monitor.png
created: 2026-12-14
---
# Compare stock, deployed and candidate on QUICK and check the viewer

## In plain English

Check what the benchmark screen tells us about all three builds and compare it with the saved evidence.

The screen tracked all 12 simulated cases. One green heading hid an inconclusive comparison. The simulation cannot rank the builds. Separate spending approval is pending for 12 live cases with a total reservation of 1.68 USD including 0.48 USD for Luna. No live results for these builds. See Reports/quick-121.md for the viewer gaps.

## Goal

Run the approved QUICK cases in isolation and check what the viewer gets right and misses.

## Plan

1. Verify the three builds and spending limits. 2. Watch QUICK in the browser and check the saved results. 3. Report coverage, outcomes, costs and gaps.

## Files

- Reports/quick-121-monitor.png (+0 -0, 0 lines)
- Reports/quick-121.md (+54 -0, 54 lines)
- Reports/quick-121.png (+0 -0, 0 lines)

## Checked

- `node tools/benchmark-viewer/tests/quick-three.cjs -> 12 simulated cases tracked and all eight pairs checked in Chromium. node follow-up/unification/matched/compare.cjs quick --stock -> both smoke scenarios passed on each build. All six offline client setups passed.`
- cost: 10 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0 (no Python or JavaScript files touched)
- prose patterns: 1 in 651 words: same-opening "the"
- repo structure, begin → now: code files 447; lines 58,430; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,803; internal imports 575; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 32 files)

## Left over

Separate spending approval is pending for 12 live cases with a total reservation of 1.68 USD including 0.48 USD for Luna. No live results for these builds. See Reports/quick-121.md for the viewer gaps.
