---
id: "277"
title: Repair the faults the first run found in the test
usage_receipt: 4561206f106e42d1a26c8e8fcd2c6c887c010ae1d829859237380ff0afbac566
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: run-repairs
files:
  - tools/discern/jobs/shared.cjs
  - tools/discern/judge.cjs
  - tools/discern/owner.cjs
  - tools/discern/handover.cjs
  - tools/discern/team.cjs
  - tools/discern/team-score.cjs
  - tools/discern/quiz.cjs
  - tools/discern/readers/proof.cjs
  - tools/discern/tests/handover.test.cjs
  - tools/discern/tests/quiz.test.cjs
  - tools/discern/tests/team-parts.test.cjs
  - tools/discern/tests/readers.test.cjs
  - docs/harness-investigation/build/run-repairs.md
  - tools/discern/jobs/clock.cjs
  - tools/discern/readers/settle.cjs
  - tools/discern/readers/saved.cjs
  - tools/discern/readers/english.cjs
  - tools/discern/readers/report.cjs
  - tools/discern/worker.cjs
  - tools/discern/meter.cjs
  - tools/discern/team-session.cjs
  - tools/discern/readers/session.cjs
  - tools/discern/team-check.cjs
  - tools/discern/client-plays.cjs
  - tools/discern/tests/stand-in.cjs
  - tools/discern/README.md
  - tools/discern/tests/limits.test.cjs
  - tools/discern/readers/log.cjs
  - tools/discern/tests/jobs.test.cjs
created: 2026-12-31
---
# Repair the faults the first run found in the test

## Goal

Repair the faults the first run found in the test

Adopt if: The cut comes on every side even when the program under test is slow. Each open fault in docs/harness-investigation/build/first-run.md has a test that fails before the repair. A fresh checker agrees. No model is used.

## Plan

1. Repair the faults the first run found in the test

## Files

- HANDOVER.md (+9 -6, 141 lines)
- docs/harness-investigation/build/run-repairs.md (+100 -0, 100 lines)
- tools/discern/README.md (+3 -1, 189 lines)
- tools/discern/handover.cjs (+7 -3, 157 lines)
- tools/discern/jobs/clock.cjs (+19 -0, 19 lines)
- tools/discern/jobs/shared.cjs (+30 -26, 191 lines)
- tools/discern/judge.cjs (+7 -5, 95 lines)
- tools/discern/meter.cjs (+1 -1, 235 lines)
- tools/discern/owner.cjs (+21 -15, 179 lines)
- tools/discern/quiz.cjs (+21 -9, 201 lines)
- tools/discern/readers/english.cjs (+3 -2, 98 lines)
- tools/discern/readers/log.cjs (+2 -1, 75 lines)
- tools/discern/readers/proof.cjs (+7 -5, 54 lines)
- tools/discern/readers/report.cjs (+3 -1, 125 lines)
- tools/discern/readers/saved.cjs (+1 -1, 109 lines)
- tools/discern/readers/session.cjs (+1 -1, 108 lines)
- tools/discern/readers/settle.cjs (+2 -1, 90 lines)
- tools/discern/team-check.cjs (+2 -2, 105 lines)
- tools/discern/team-score.cjs (+14 -7, 133 lines)
- tools/discern/team-session.cjs (+2 -1, 115 lines)
- tools/discern/team.cjs (+15 -8, 243 lines)
- tools/discern/tests/handover.test.cjs (+11 -2, 99 lines)
- tools/discern/tests/jobs.test.cjs (+2 -14, 311 lines)
- tools/discern/tests/limits.test.cjs (+62 -0, 62 lines)
- tools/discern/tests/quiz.test.cjs (+22 -0, 133 lines)
- tools/discern/tests/readers.test.cjs (+7 -1, 316 lines)
- tools/discern/tests/stand-in.cjs (+1 -1, 278 lines)
- tools/discern/tests/team-parts.test.cjs (+43 -0, 261 lines)
- tools/discern/worker.cjs (+11 -2, 541 lines)

## Checked

- `node --test on every discern test, in three parts -> 399 passed, 0 failed`
- verdict: measured (adopt if: The cut comes on every side even when the program under test is slow. Each open fault in docs/harness-investigation/build/first-run.md has a test that fails before the repair. A fresh checker agrees. No model is used.); result docs/harness-investigation/build/run-repairs.md sha256 bd68cfd13282; row in task_list/results.jsonl. Commit docs/harness-investigation/build/run-repairs.md with the work: an item that needs this result starts once it is committed
- cost: 60 min from begin to finish; Claude tokens priced as 3,573,721 input tokens (input ×1: 162; cache write ×1.25: 442,439, ×2: 0; cache read ×0.1: 23,719,551; output ×5: 129,711); 1 session
- tests the diff adds: tools/discern/tests/limits.test.cjs::the live check has the time that the final marking has, tools/discern/tests/limits.test.cjs::only work counts, so a program that a busy PC keeps waiting is not stopped, tools/discern/tests/limits.test.cjs::a program that is stopped has given no answer, and that is no wrong one, tools/discern/tests/limits.test.cjs::an answer that never came waits for a person, and is no fault and no lost work, tools/discern/tests/quiz.test.cjs::a piece has uncommitted work if the last commit comes out otherwise, tools/discern/tests/team-parts.test.cjs::a campaign runs under a name that says nothing, because a session can list the folders above its own, tools/discern/tests/team-parts.test.cjs::a slow hidden test holds up neither the copies nor the owner\
- new duplicate blocks: 0
- complexity share (functions over 10): 0.46 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 1671 words: bold-labels "3 items"
- repo structure, begin → now: code files 429 → 431; lines 50,417 → 50,625; median length 88; 90th percentile length 237 → 238; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 721 → 729; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- also changed, not this task's: 1 file (not judged)

## Left over

The fresh check that the adopt rule asks for has not been done, so this is not adopted yet. Known limits are in the report. Nothing is committed.
