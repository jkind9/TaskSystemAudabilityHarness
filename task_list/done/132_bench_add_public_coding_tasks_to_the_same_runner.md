---
id: "132"
title: Bench: add public coding tasks to the same runner
usage_receipt: ae3a832aa72fddde9d08592a5a774bebdeeb614d8f7da1ac189567f06360e602
status: done
session: 8c586c1e-ffd7-4921-bfd5-ca614ebb4d8a
item: bench-coding
files:
  - tools/discern/coding.cjs
  - tools/discern/run.cjs
  - tools/discern/worker.cjs
  - tools/discern/queue.cjs
  - tools/discern/tests/coding.test.cjs
  - tools/discern/README.md
  - docs/harness-investigation/overnight-2026-12-23/bench-coding.md
  - tools/discern/coding_grade.py
  - tools/discern/scbench-environment.yaml
created: 2026-12-22
---
# Bench: add public coding tasks to the same runner

## Goal

Measure code as well as analysis, using SlopCodeBench as published. No worker runs in this item.

Adopt if: The saved submission gets its recorded score, the empty one passes no more than the checks already known to accept an empty submission, and a rehearsal loads all eight checkpoints.

## Plan

1. Add checkpoints 1 and 2 of dag_execution, etl_pipeline, database_migration and file_backup as two-item queues, with their prompts unchanged. 2. Start Docker Desktop if it is installed; wait at most 3 minutes; stop it again after grading if this run started it. 3. Regrade one saved submission and one empty submission with the official grader. 4. Score code with checks/complexity.cjs, duplicate blocks and lines added. Write docs/harness-investigation/overnight-2026-12-23/bench-coding.md. If Docker will not start, close as inconclusive; screen-coding then reports code measures without correctness.

## Files

- docs/harness-investigation/overnight-2026-12-23/bench-coding.md (+18 -0, 18 lines)
- tools/discern/README.md (+14 -0, 133 lines)
- tools/discern/coding.cjs (+152 -0, 152 lines)
- tools/discern/coding_grade.py (+70 -0, 70 lines)
- tools/discern/queue.cjs (+25 -15, 85 lines)
- tools/discern/scbench-environment.yaml (+23 -0, 23 lines)
- tools/discern/tests/coding.test.cjs (+40 -0, 40 lines)
- tools/discern/worker.cjs (+14 -4, 341 lines)

## Checked

- `coding_grade.py grade control -> saved submission 17 of 33 with identical named outcomes, empty submissions 0, 0, 0 and 4; node --test tools/discern/tests/*.test.cjs -> 43 of 43 pass; coding.cjs check -> 8 of 8 ready`
- verdict: adopted (adopt if: The saved submission gets its recorded score, the empty one passes no more than the checks already known to accept an empty submission, and a rehearsal loads all eight checkpoints.); result docs/harness-investigation/overnight-2026-12-23/bench-coding.md sha256 96c57dccdabb; row in task_list/results.jsonl. Commit docs/harness-investigation/overnight-2026-12-23/bench-coding.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens priced as 505,185 input tokens (input ×1: 18; cache write ×1.25: 0, ×2: 43,499; cache read ×0.1: 3,225,993; output ×5: 19,114); 1 session
- tests the diff adds: tools/discern/tests/coding.test.cjs::only the program is measured, not its tests or the set-up, tools/discern/tests/coding.test.cjs::a tangled function and a copied block both show, tools/discern/tests/coding.test.cjs::checks of the first change are counted apart, tools/discern/tests/coding.test.cjs::coding queues give every set-up the same steps
- new duplicate blocks: 0
- complexity share (functions over 10): 0.19 (was 0.22)
- dead code on added lines: not checked (vulture not installed; knip not installed)
- prose patterns: 0 in 327 words
- repo structure, begin → now: code files 542 → 545; lines 71,696 → 71,978; median length 96; 90th percentile length 255; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,887 → 3,893; internal imports 917 → 924; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.

## Left over

Four programs per set-up can show only a large difference.
