---
id: "00"
title: Verify the private dev checkout
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n01-isolate
files:
  - Reports/n01-isolate.md
  - harness/task-system/tests/test_board_context.js
created: 2026-12-13
---
# Verify the private dev checkout

## Goal

Check branch, board, tree, active paths and clean temporary homes. Record UTC cutoff and a baseline smoke test. Stop before editing if isolation fails.

Adopt if: Pinned dev and lab board confirmed. No link to installed files.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n01-isolate. Allow 15 minutes. 2. Work offline here only and add the discriminating control. 3. Check with git rev-parse HEAD:harness plus the new regression. Record outcome and limits.

## Files

- Reports/n01-isolate.md (+10 -0, 10 lines)

## Checked

- `git rev-parse HEAD:harness and node --test harness/task-system/tests/test_board_context.js -> pinned dev tree and 13 passes`
- verdict: measured (adopt if: Pinned dev and lab board confirmed. No link to installed files.); result Reports/n01-isolate.md sha256 90b1df199418; row in docs/tasks/results.jsonl. Commit Reports/n01-isolate.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 350 words
- repo structure, begin → now: code files 399; lines 55,532; median length 92; 90th percentile length 282; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 510; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

Host delivery is untested.
