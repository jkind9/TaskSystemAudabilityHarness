---
id: "225"
title: Identify the installed fixes the smaller build must keep
status: done
session: 01a2c6b4-bb20-7d43-b72f-a598427977eb
item: current-dev
files:
  - docs/harness-investigation/build/current-dev.md
created: 2026-12-30
---
# Identify the installed fixes the smaller build must keep

## Goal

Establish current development and installed baselines beside the original comparison.

Adopt if: Every relevant change has a repeatable test or a reason for exclusion. The historical baseline stays c423e6b.

## Plan

1. Run git log c423e6b..dev --oneline -- harness and git -C private/redesign-build rev-parse HEAD. 2. Identify the installed revision separately. Map fixes for Git LFS, Windows locks, shell writes, snapshots, test summaries and C++ to tests. 3. Record commits, profiles and differences without altering either baseline.

## Files

- docs/harness-investigation/build/current-dev.md (+55 -0, 55 lines)

## Checked

- `git log c423e6b..dev --oneline -- harness -> 18 commits mapped. git rev-parse dev:harness -> matched the installed tree.`
- verdict: adopted (adopt if: Every relevant change has a repeatable test or a reason for exclusion. The historical baseline stays c423e6b.); result docs/harness-investigation/build/current-dev.md sha256 c5207ce6b154; row in task_list/results.jsonl. Commit docs/harness-investigation/build/current-dev.md with the work: an item that needs this result starts once it is committed
- cost: 8 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 4 in 684 words: same-opening "the", same-opening "its", same-opening "the", same-opening "the"
- repo structure, begin → now: code files 313; lines 47,070; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 390; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- also changed, not this task's: 2 files (not judged)

## Left over

Replay the cases on scratch copies in board-integrity and core-parity.
