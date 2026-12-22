---
id: "129"
title: Bench: compare three set-ups in one long run, under a token cap
usage_receipt: 7c756d29eb2277b7246b4851ec85b31629d122f8939d37074d2d460c21d6338a
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: bench-arms
files:
  - tools/discern/run.cjs
  - tools/discern/plan.cjs
  - tools/discern/worker.cjs
  - tools/discern/queue.cjs
  - tools/discern/README.md
  - tools/discern/tests/discern.test.cjs
  - tools/discern/tests/queue.test.cjs
  - docs/harness-investigation/overnight-2026-12-23/bench-arms.md
created: 2026-12-22
---
# Bench: compare three set-ups in one long run, under a token cap

## Goal

Put plain Luna, fixed dev and the candidate side by side in one long run, so the final result needs no second campaign. No model use.

Adopt if: All tests pass, a dry run lists 288 runs for three arms, and regenerating the saved two-arm reports gives the same numbers.

## Plan

1. Start a temporary keep-awake process (SetThreadExecutionState); change no power setting. 2. Let run.cjs long take --arms with three names, keep the old/new form, and add --cap <million tokens> that starts no new run once reached and resumes cleanly. 3. Add private/candidate-overnight to the build list. 4. Tests for three arms, the cap and resume. 5. node --test tools/discern/tests/*.test.cjs; run.cjs check codex. Write docs/harness-investigation/overnight-2026-12-23/bench-arms.md.

## Files

- docs/harness-investigation/overnight-2026-12-23/bench-arms.md (+13 -0, 13 lines)
- tools/discern/README.md (+2 -0, 109 lines)
- tools/discern/plan.cjs (+19 -1, 123 lines)
- tools/discern/run.cjs (+32 -21, 178 lines)
- tools/discern/tests/discern.test.cjs (+25 -1, 150 lines)
- tools/discern/worker.cjs (+1 -1, 331 lines)

## Checked

- `node --test tools/discern/tests/*.test.cjs -> 26 of 26 pass; dry run -> 288 runs; three saved reports regenerated -> same numbers`
- verdict: adopted (adopt if: All tests pass, a dry run lists 288 runs for three arms, and regenerating the saved two-arm reports gives the same numbers.); result docs/harness-investigation/overnight-2026-12-23/bench-arms.md sha256 2faf4cf7f96e; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/bench-arms.md with the work: an item that needs this result starts once it is committed
- cost: 1 min from begin to finish; Claude tokens priced as 142,917 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 12,491; cache read ×0.1: 860,691; output ×5: 6,372); 1 session
- tests the diff adds: tools/discern/tests/discern.test.cjs::a token cap starts nothing new, and a resumed campaign counts what it already spent, tools/discern/tests/discern.test.cjs::a run the service refuses stops the rest, tools/discern/tests/discern.test.cjs::three set-ups run every long task once per pass
- new duplicate blocks: 0
- complexity share (functions over 10): 0.3 (was 0.31)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 301 words
- repo structure, begin → now: code files 538; lines 71,312 → 71,365; median length 96; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,881; internal imports 912; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
