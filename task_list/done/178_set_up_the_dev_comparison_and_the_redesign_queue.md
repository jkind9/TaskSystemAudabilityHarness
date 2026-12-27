---
id: "178"
title: Set up the dev comparison and the redesign queue
usage_receipt: 0353d491a09757ea70eab3d329f22349b5bfbcf38b5aafa7e1c6f0ec279c50b6
status: done
session: 37a3a83d-4ef6-4831-b89b-66890df56f4c
files:
  - tools/redesign/gate/rules.json
  - tools/redesign/gate/depth.cjs
  - tools/redesign/gate/depth.py
  - tools/redesign/gate/scenario.cjs
  - tools/redesign/gate/measure.cjs
  - tools/redesign/gate/gate.cjs
  - tools/redesign/gate/judge.cjs
  - tools/redesign/gate/gate.test.cjs
  - tools/redesign/gate/README.md
  - tools/discern/worker.cjs
  - tools/discern/coding_grade.py
  - PROJECT_PLAN.md
  - task_list/queue/RULES.md
created: 2026-12-23
---
# Set up the dev comparison and the redesign queue

## Goal

A queue for the eight build steps, and a test that says whether the new build reads better, costs less and answers as well as dev

## Plan

1. Compare builds without a model. 2. Judge finished model runs by a rule set beforehand. 3. Let the benchmark find the redesign copy. 4. Write the queue and leave it paused for the owner.

## Files

- PROJECT_PLAN.md (+24 -6, 116 lines)
- tools/discern/coding_grade.py (+2 -1, 71 lines)
- tools/discern/worker.cjs (+1 -1, 347 lines)
- tools/redesign/gate/README.md (+60 -0, 60 lines)
- tools/redesign/gate/depth.cjs (+33 -0, 33 lines)
- tools/redesign/gate/depth.py (+27 -0, 27 lines)
- tools/redesign/gate/gate.cjs (+83 -0, 83 lines)
- tools/redesign/gate/gate.test.cjs (+123 -0, 123 lines)
- tools/redesign/gate/judge.cjs (+119 -0, 119 lines)
- tools/redesign/gate/measure.cjs (+64 -0, 64 lines)
- tools/redesign/gate/rules.json (+10 -0, 10 lines)
- tools/redesign/gate/scenario.cjs (+90 -0, 90 lines)

## Checked

- `node --test tools/redesign/gate/gate.test.cjs -> 10 passed`
- cost: 4 min from begin to finish; Claude tokens priced as 354,321 input tokens (input ×1: 12; cache write ×1.25: 0, ×2: 42,003; cache read ×0.1: 1,506,484; output ×5: 23,931); 1 session
- tests the diff adds: tools/redesign/gate/gate.test.cjs::nesting counts four levels, and else-if and early returns stay flat, tools/redesign/gate/gate.test.cjs::a step stops on a lost behaviour or worse code, and passes when nothing got worse, tools/redesign/gate/gate.test.cjs::the final build must hold every behaviour and beat dev on text, wording and code, tools/redesign/gate/gate.test.cjs::equal answers at 20 percent fewer tokens meet both rules, tools/redesign/gate/gate.test.cjs::a cheaper build that answers worse is missed, and a short run is unclear, tools/redesign/gate/gate.test.cjs::a small saving is unclear, a dearer build is missed, and unmetered runs are not free, tools/redesign/gate/gate.test.cjs::a hung program scores zero, and any other grading fault leaves the result unclear, tools/redesign/gate/gate.test.cjs::the owner has to answer all eight pairs and pick the new build in seven, and 2 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.23 (was 0.35)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 1 in 810 words: bold-labels "4 items"
- repo structure, begin → now: code files 349 → 356; lines 61,881 → 62,421; median length 114; 90th percentile length 433 → 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,264 → 9,271; internal imports 363 → 372; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

The owner must read the order, settle the four old items and release the queue. The model runs need the first PC's benchmark set-up and about 102 million Luna tokens. The harness tests were not rerun after this task because harness/ did not change. Benchmark tool tests: 59 passed, 1 skipped. Nothing is committed or installed.
