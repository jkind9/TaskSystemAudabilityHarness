---
id: "283"
title: Repair the runner faults found by the fresh check
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
files:
  - tools/discern/worker.cjs
  - tools/discern/team-score.cjs
  - tools/discern/verdict.cjs
  - tools/discern/handover.cjs
  - tools/discern/owner.cjs
  - tools/discern/outside.cjs
  - tools/discern/meter.cjs
  - tools/discern/team.cjs
  - tools/discern/readers/saved.cjs
  - tools/discern/README.md
  - docs/harness-investigation/build/real-use.md
  - tools/discern/tests/verdict.test.cjs
  - tools/discern/tests/outside.test.cjs
  - tools/discern/tests/team-parts.test.cjs
  - tools/discern/tests/limits.test.cjs
  - tools/discern/tests/team-late.test.cjs
  - tools/discern/tests/checked-faults.test.cjs
created: 2027-01-01
---
# Repair the runner faults found by the fresh check

## Goal

The benchmark runner counts, cuts and refuses as the written rule says, for the seven faults a fresh checker found.

## Plan

1. Write a failing test for each fault. 2. Repair each with the least code. 3. Correct the sentence in real-use.md. 4. Run every test in tools/discern/tests and commit on runner-fixes.

## Files

- docs/harness-investigation/build/real-use.md (+13 -1, 257 lines)
- tools/discern/README.md (+2 -2, 199 lines)
- tools/discern/handover.cjs (+20 -8, 169 lines)
- tools/discern/meter.cjs (+1 -1, 235 lines)
- tools/discern/outside.cjs (+22 -1, 94 lines)
- tools/discern/owner.cjs (+10 -6, 203 lines)
- tools/discern/readers/saved.cjs (+2 -0, 111 lines)
- tools/discern/team-score.cjs (+19 -8, 145 lines)
- tools/discern/team.cjs (+16 -8, 259 lines)
- tools/discern/tests/checked-faults.test.cjs (+134 -0, 134 lines)
- tools/discern/tests/handover.test.cjs (+13 -2, 110 lines)
- tools/discern/tests/outside.test.cjs (+33 -0, 159 lines)
- tools/discern/tests/stand-in.cjs (+5 -3, 280 lines)
- tools/discern/tests/team-late.test.cjs (+1 -1, 37 lines)
- tools/discern/tests/verdict.test.cjs (+49 -3, 172 lines)
- tools/discern/verdict.cjs (+38 -18, 142 lines)
- tools/discern/worker.cjs (+2 -1, 544 lines)

## Checked

- `node --test on each of the 33 files in tools/discern/tests -> 444 tests, 442 pass, 1 skipped, 1 fail. The failing one (team-readers, 'the orders stand under a heading of their own') also fails on the old code in a fresh Windows checkout, because findings.md has CRLF there. With LF all 3 in that file pass. The new tests fail on the old code.`
- cost: 24 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: tools/discern/tests/checked-faults.test.cjs::the message goes out at the latest when the cut's piece passes, and the ten calls count from it, tools/discern/tests/checked-faults.test.cjs::the limit in minutes still holds if the piece passed and the message cannot go out, tools/discern/tests/checked-faults.test.cjs::once the message is out, a lead gets its ten calls also after the limit in minutes, tools/discern/tests/checked-faults.test.cjs::a call that hangs does not hold up the cut once ten others have ended, tools/discern/tests/checked-faults.test.cjs::a session without a total from its client is compared by what its files show, and both numbers are kept, tools/discern/tests/checked-faults.test.cjs::the same holds for one session of a handover, also in a receipt from before this repair, tools/discern/tests/checked-faults.test.cjs::two sessions of a job never use or pay more than the job reserved, tools/discern/tests/checked-faults.test.cjs::a cut was due only if the calls were made after both the passing copy and the message, and 5 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.46 (was 0.46)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 1 in 638 words: bold-labels "4 items"
- repo structure, begin → now: code files 439 → 440; lines 51,709 → 52,014; median length 89; 90th percentile length 238 → 237; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 757 → 769; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)

## Left over

The lead merges the branch. Container checks were not run.
