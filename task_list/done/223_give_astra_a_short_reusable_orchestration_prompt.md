---
id: "223"
title: Give Astra a short reusable orchestration prompt
status: done
session: 01a2c691-4ef9-7743-9f94-37168a6b7476
files:
  - AGENTS.md
  - ORCHESTRATOR.md
  - HANDOVER.md
  - README.md
  - docs/harness-investigation/redesign/orchestrator.md
created: 2026-12-30
---
# Give Astra a short reusable orchestration prompt

## Goal

Keep common project instructions short and give the lead one guide to reread after a restart.

## Plan

1. Separate project roles from queue leadership. 2. Link the root guide and retire the duplicate. 3. Check startup instructions, links and live queue state.

## Files

- AGENTS.md (+9 -0, 9 lines)
- HANDOVER.md (+1 -1, 37 lines)
- ORCHESTRATOR.md (+57 -0, 57 lines)
- README.md (+2 -0, 91 lines)
- docs/harness-investigation/redesign/orchestrator.md (+2 -17, 3 lines)

## Checked

- `git diff --check -> passed. PowerShell checked 47 local links across five files and 88 prerequisites across 37 queue items. node task.js queue status --full -> use-cases ready and no active item.`
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 923 words: bold-labels "3 items"
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Start a new Astra High session with the root prompt when ready. No queue items started. No live delegation tested.
