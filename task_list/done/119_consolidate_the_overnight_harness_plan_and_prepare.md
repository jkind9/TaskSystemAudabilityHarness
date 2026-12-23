---
id: "119"
title: Consolidate the overnight harness plan and prepare its isolated queue
status: done
session: 01a2713d-23b4-7ed2-a7d2-dac540cdddb1
files:
  - README.md
  - docs/harness-investigation/README.md
  - docs/harness-investigation/next-stage.md
  - docs/harness-investigation/reference-harnesses.md
  - private/overnight-119/docs/tasks/**
  - private/investigation-116/reference-harnesses-118.md
created: 2026-12-13
---
# Consolidate the overnight harness plan and prepare its isolated queue

## Goal

Give the owner one executable plan and a paused queue for verified delivery, plain language, efficient context, routing and independent reviews.

## Plan

1. Check both boards, the available CLI and T3 limits. 2. Prepare an isolated dev checkout and paused jobs. 3. Consolidate guidance and verify the start prompt, links and holds.

## Files

- README.md (+1 -1, 576 lines)
- docs/harness-investigation/README.md (+1 -1, 50 lines)
- docs/harness-investigation/next-stage.md (+232 -9, 351 lines)
- docs/harness-investigation/reference-harnesses.md (+0 -62, 0 lines)

## Checked

- `Python read-only audit -> 190 local references resolved, 15 cards match goals, gates, commands, rank and waits, 425 planned minutes. Git tree checks -> both frozen harnesses unchanged. Lab queue status --full -> 15 waiting, none taken, no lanes. git diff --check -> clean.`
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 6 in 2419 words: same-opening "the", same-opening "a", same-opening "the", bold-labels "7 items", bold-labels "7 items"
- repo structure, begin → now: code files 521; lines 69,276; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 884; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

The local queue is paused until the owner sends the prompt. No prototype, live benchmark, real routing, review call, commit or deployment ran. The offline study cannot establish live model quality or token savings.
