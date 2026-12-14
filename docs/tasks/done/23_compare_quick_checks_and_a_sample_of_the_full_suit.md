---
id: "23"
title: Compare quick checks and a sample of the full suite
status: done
session: 01a273f4-197f-7ba2-adc5-be0ef5655a8d
files:
  - Reports/progress-01.md
  - Reports/progress-01.txt
created: 2026-12-14
---
# Compare quick checks and a sample of the full suite

## In plain English

See whether the candidate preserves ordinary work and queue handovers and shortens the results we actually use.

18 passed per version. Additional suites passed 20 per version. Study tests passed 8 of 9, then 9 of 9 after restoring the scratch branch. All 14 saved records returned unchanged. No demonstrated token saving on this sample. Test ordinary text reports before a live comparison. Both live stages remain on hold.

## Goal

See whether the candidate preserves ordinary work and queue handovers and shortens the results we actually use.

## Plan

1. Verify both frozen revisions in clean disposable copies. 2. Run the quick checks and the same three extra suites on each. 3. Repeat the reader and handover tests and compare saved checks with their full records. Keep live work on hold.

## Files

- Reports/progress-01.md (+47 -0, 47 lines)
- Reports/progress-01.txt (+536 -0, 536 lines)

## Checked

- `node --test --test-concurrency=2 --test-reporter=spec task-system/tests/test_fast_scenarios.js task-system/tests/test_board_context.js -> 18 passed per version. Additional suites passed 20 per version. Study tests passed 8 of 9, then 9 of 9 after restoring the scratch branch. All 14 saved records returned unchanged.`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0 (no Python or JavaScript files touched)
- prose patterns: 1 in 3278 words: same-opening "the"
- repo structure, begin → now: code files 440; lines 57,769; median length 88; 90th percentile length 269; over 400 lines 25; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,785; internal imports 557; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported harness/task-system/tests/queue-fixture.js (by 28 files)

## Left over

No demonstrated token saving on this sample. Test ordinary text reports before a live comparison. Both live stages remain on hold.
