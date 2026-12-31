---
id: "276"
title: First small run of the four sides
usage_receipt: 6bf05eb05d961ef9853de73c6c62a09f226cbbdb930d986ee9295ea7df6fad69
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: first-run
files:
  - docs/harness-investigation/build/first-run.md
  - tools/discern/container.cjs
  - tools/discern/container/one-process-tests.cjs
  - tools/discern/tests/container.test.cjs
  - tools/discern/container-check.cjs
  - tools/discern/worker.cjs
  - tools/discern/container/probe.cjs
  - tools/discern/container/probe.ps1
  - tools/discern/tests/team-kit.cjs
  - tools/discern/readers/log.cjs
  - tools/discern/tests/readers.test.cjs
  - HANDOVER.md
  - PROJECT_PLAN.md
created: 2026-12-31
---
# First small run of the four sides

## Goal

Does the test itself work with real models and what does each job cost?

Adopt if: Every session is accounted for. Helper tokens match the client's total. The message and the cut arrive as designed on all four sides. A hand check of the marks agrees. The overnight size and cap come from measured figures.

## Plan

1. Follow docs/harness-investigation/build/real-use.md section 7. It names no winner. Its projects are not used again. 2. It may use e20cb62 before the freeze, because it tests the test. 3. Fewer sessions than the design: leave the readers out, because they can read the saved folders later. That takes the estimate from 88 to 79 million tokens. 4. The owner opens /usage within 30 minutes before the start. 5. Run dev once on each kind of job and inspect it. Then the rest. 6. Check helper tokens against the client's total, the partway message, the cut, the marking and the closing lines on every side. 7. Decide whether Haiku or Sonnet leads the overnight run. 8. Set the overnight size and cap from what was measured.

## Files

- HANDOVER.md (+11 -14, 138 lines)
- PROJECT_PLAN.md (+2 -1, 126 lines)
- docs/harness-investigation/build/first-run.md (+93 -0, 93 lines)
- tools/discern/container.cjs (+4 -2, 39 lines)
- tools/discern/container/one-process-tests.cjs (+7 -0, 7 lines)
- tools/discern/container/probe.cjs (+1 -0, 38 lines)
- tools/discern/container/probe.ps1 (+1 -0, 31 lines)
- tools/discern/readers/log.cjs (+3 -2, 74 lines)
- tools/discern/tests/container.test.cjs (+14 -0, 52 lines)
- tools/discern/tests/readers.test.cjs (+12 -0, 310 lines)
- tools/discern/tests/team-kit.cjs (+1 -1, 76 lines)
- tools/discern/worker.cjs (+2 -1, 532 lines)

## Checked

- `node --test tools/discern/tests/*.test.cjs in three parts -> 393 of 395 passed; the handover rehearsal failed on a busy PC and passed alone, 8 of 8`
- verdict: inconclusive (adopt if: Every session is accounted for. Helper tokens match the client's total. The message and the cut arrive as designed on all four sides. A hand check of the marks agrees. The overnight size and cap come from measured figures.); result docs/harness-investigation/build/first-run.md sha256 5e21b9d4b1c5; row in task_list/results.jsonl. Commit docs/harness-investigation/build/first-run.md with the work: an item that needs this result starts once it is committed
- cost: 83 min from begin to finish; Claude tokens priced as 1,154,888 input tokens (input ×1: 60; cache write ×1.25: 334,443, ×2: 0; cache read ×0.1: 5,197,392; output ×5: 43,407); 1 session
- tests the diff adds: tools/discern/tests/container.test.cjs::node --test runs every file in one program, keeps its arguments and reports a failure, tools/discern/tests/readers.test.cjs::the counts of the test runner decide, not an error from another command in the same call
- new duplicate blocks: 0
- complexity share (functions over 10): 0.53 (was 0.52); not checked (.ps1)
- dead code on added lines: not checked (knip not installed); not checked (.ps1)
- prose patterns: 2 in 1208 words: same-opening "needs", bold-labels "3 items"
- repo structure, begin → now: code files 428 → 429; lines 50,378 → 50,417; median length 88; 90th percentile length 237; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,020 → 1,008; internal imports 721; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)

## Left over

run-repairs, bigger-jobs and second-run. Owner questions: may plain Claude write the bigger projects, may second-run use up to 76 million tokens, and push candidate. I read the owner's yes as covering the first run only.
