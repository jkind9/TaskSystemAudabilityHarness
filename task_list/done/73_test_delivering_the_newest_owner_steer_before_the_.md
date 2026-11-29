---
id: "73"
title: Test delivering the newest owner steer before the board cursor advances
status: done
session: 7addf138-5cbc-4f22-a442-2ef3fa590428
files:
  - follow-up/claude-newest-steer/README.md
  - follow-up/claude-newest-steer/variants.cjs
  - follow-up/claude-newest-steer/replay.cjs
  - follow-up/claude-newest-steer/replay.test.cjs
  - follow-up/claude-newest-steer/results.json
  - follow-up/claude-newest-steer/hook.cjs
  - follow-up/claude-newest-steer/probe.cjs
  - follow-up/claude-newest-steer/probe-results.json
created: 2026-11-29
---
# Test delivering the newest owner steer before the board cursor advances

## Goal

Measure whether newest-first delivery with undisplayed changes kept pending gets the newest steer to the worker within two tool boundaries, keeps unchanged boards at 0 bytes, and what it costs in bytes and ordering risk

## Plan

1. Copy board-context.js changes() into experiment variants without editing the harness. 2. Replay the study-008 burst and harder cases through the real hook for each variant. 3. Run a small Haiku probe on how the worker reads late older steers. 4. Research hook limits and delivery semantics on the web. 5. Write results and trade-offs.

## Files

- follow-up/claude-newest-steer/README.md (+161 -0, 161 lines)
- follow-up/claude-newest-steer/hook.cjs (+17 -0, 17 lines)
- follow-up/claude-newest-steer/probe-results.json (+1726 -0, 1726 lines)
- follow-up/claude-newest-steer/probe.cjs (+84 -0, 84 lines)
- follow-up/claude-newest-steer/replay.cjs (+107 -0, 107 lines)
- follow-up/claude-newest-steer/replay.test.cjs (+43 -0, 43 lines)
- follow-up/claude-newest-steer/results.json (+6064 -0, 6064 lines)
- follow-up/claude-newest-steer/variants.cjs (+133 -0, 133 lines)
- follow-up/turn-economics/treatments/short/AGENTS.md (+34 -0, 34 lines)

## Checked

- `node --test follow-up/claude-newest-steer/replay.test.cjs -> 8/8 pass; node follow-up/claude-newest-steer/replay.cjs twice -> 71/71 rows identical, deployed hook matches study-008 (1,024 bytes, 3/8 steers, newest never); probe.cjs 29 Haiku runs -> plan prompt followed the newest steer 4/14 plain header, 3/6 told header, 2,228,436 raw tokens`
- cost: 24 min from begin to finish; Claude tokens priced as 440,572 input tokens (input ×1: 54; cache write ×1.25: 143,650, ×2: 0; cache read ×0.1: 1,658,702; output ×5: 19,017); 1 session
- tests the diff adds: follow-up/claude-newest-steer/replay.test.cjs::the deployed changes() loses the newest steer of a burst, follow-up/claude-newest-steer/replay.test.cjs::newest-pending stays within 1,024 bytes; a steer arriving during the backlog is not held behind it
- new duplicate blocks: 0
- complexity share (functions over 10): 0.47 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 2184 words: bold-labels "3 items", bold-labels "5 items", bold-labels "5 items"
- repo structure, begin → now: code files 363 → 730; lines 51,600 → 138,680; median length 94 → 115; 90th percentile length 293 → 492; over 400 lines 25 → 105; over 800 lines 4 → 13; deepest folder level 6 → 13; lines in repeated 6-line blocks 3,703 → 58,141; internal imports 420 → 635; import cycles 2; largest experiments/contract-tests/pinned/etl_pipeline/tests/test_checkpoint_3.py (2,166 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Owner to choose one note per burst (wide, up to 4,096 bytes) or several (newest-pending, 1,024 cap) and whether to test the told header with about 20 more Haiku runs (about 1.6M raw tokens). No harness file changed; lifting means editing board-context.js changes(), test_board_context.js line 67 and adding the 8 replay tests.
