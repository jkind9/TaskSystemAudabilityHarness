---
id: "127"
title: Build a quick and a long DISCERN run with isolated workers
usage_receipt: 1a13741f99fb2b7743607ae5d2056a8fd7415f0cf8383f2d00fefd86a912e874
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
files:
  - tools/discern/run.cjs
  - tools/discern/plan.cjs
  - tools/discern/worker.cjs
  - tools/discern/prepare.py
  - tools/discern/grade.py
  - tools/discern/tasks.json
  - tools/discern/README.md
  - tools/discern/tests/discern.test.cjs
  - docs/benchmark-plan.md
  - docs/testing-procedure.md
  - docs/harness-investigation/review-2026-12-21.md
  - tools/discern/codex.cjs
  - FOUND_BUGS_FROM_LIVE_SESSIONS.md
created: 2026-12-22
---
# Build a quick and a long DISCERN run with isolated workers

## Goal

A quick comparison in under 30 minutes and a long one that can decide, on DISCERN, with workers unable to reach the answers

## Plan

1. Download the practice subjects. 2. Rebuild the Windows container. 3. Prove isolation with no model. 4. Reproduce published grades. 5. Run quick with the same build twice. 6. Decide from its spread whether long is worth running. 7. Update the plan and review.

## Files

- FOUND_BUGS_FROM_LIVE_SESSIONS.md (+10 -0, 138 lines)
- docs/benchmark-plan.md (+1 -1, 212 lines)
- docs/harness-investigation/README.md (+1 -1, 55 lines)
- docs/harness-investigation/review-2026-12-21.md (+25 -9, 272 lines)
- docs/testing-procedure.md (+1 -1, 203 lines)
- tools/discern/README.md (+93 -0, 93 lines)
- tools/discern/codex.cjs (+114 -0, 114 lines)
- tools/discern/grade.py (+143 -0, 143 lines)
- tools/discern/plan.cjs (+104 -0, 104 lines)
- tools/discern/prepare.py (+128 -0, 128 lines)
- tools/discern/run.cjs (+136 -0, 136 lines)
- tools/discern/tasks.json (+15 -0, 15 lines)
- tools/discern/tests/discern.test.cjs (+126 -0, 126 lines)
- tools/discern/worker.cjs (+266 -0, 266 lines)

## Checked

- `run.cjs long, Luna, 167ecf8 against itself -> 64 of 64 runs, inconclusive (15 and 13 of 32 full marks)`
- cost: 137 min from begin to finish; Claude tokens priced as 3,282,591 input tokens (input ×1: 152; cache write ×1.25: 0, ×2: 252,062; cache read ×0.1: 22,778,103; output ×5: 100,101); 1 session
- tests the diff adds: tools/discern/tests/discern.test.cjs::both builds run every task once per pass and take turns going first, tools/discern/tests/discern.test.cjs::quick refuses an index that lacks one of its tasks, tools/discern/tests/discern.test.cjs::long leaves the held-back tasks out, tools/discern/tests/discern.test.cjs::identical results name no winner, tools/discern/tests/discern.test.cjs::a clear gain on faulty tasks with clean tasks unharmed is better, tools/discern/tests/discern.test.cjs::the same gain is not better when clean tasks get worse, tools/discern/tests/discern.test.cjs::the same gain is not better when each full mark costs over 10% more tokens, tools/discern/tests/discern.test.cjs::four lucky tasks are not enough to call a build better, and 8 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.32 (was n/a (no functions))
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 1 in 1353 words: same-opening "the"
- repo structure, begin → now: code files 528 → 535; lines 69,927 → 70,944; median length 94 → 96; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868 → 3,874; internal imports 899 → 907; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The comparison receipt is not built. No two different builds have been compared. Disputed grades still need a person. The queue refusal message fault is logged, not fixed. Changes are uncommitted.
