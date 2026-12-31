---
id: "275"
title: Build the test of interrupted work and handover
usage_receipt: 5b23a859c3ca67d014f6e63b9988f962affe741a6ce8a65c1ea033ef8e7a9d1b
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: handover-test
files:
  - tools/discern/handover.cjs
  - tools/discern/quiz.cjs
  - tools/discern/quiz-read.cjs
  - tools/discern/team-session.cjs
  - tools/discern/team.cjs
  - tools/discern/team-score.cjs
  - tools/discern/owner.cjs
  - tools/discern/helpers.cjs
  - tools/discern/sides.cjs
  - tools/discern/copies.cjs
  - tools/discern/meter.cjs
  - tools/discern/worker.cjs
  - tools/discern/first-run.cjs
  - tools/discern/client-check.cjs
  - tools/discern/client-plays.cjs
  - tools/discern/scripted-server.cjs
  - tools/discern/team-check.cjs
  - tools/discern/tests/stand-in.cjs
  - tools/discern/tests/stand-in-job.cjs
  - tools/discern/tests/team-kit.cjs
  - tools/discern/tests/team.test.cjs
  - tools/discern/tests/team-late.test.cjs
  - tools/discern/tests/team-parts.test.cjs
  - tools/discern/tests/team-repairs.test.cjs
  - tools/discern/tests/team-recover.test.cjs
  - tools/discern/tests/team-settle.test.cjs
  - tools/discern/tests/helpers.test.cjs
  - tools/discern/tests/handover.test.cjs
  - tools/discern/tests/quiz.test.cjs
  - docs/harness-investigation/build/handover-test.md
  - tools/discern/container/look.cjs
  - docs/harness-investigation/build/team-test.md
created: 2026-12-31
---
# Build the test of interrupted work and handover

## Goal

Does a fresh session pick up half-finished work better with our harness than without one?

Adopt if: With simulated sessions the same cut and the same message reach all three sides. A right handover scores above a vague one and a wrong one scores lowest. A side with no notes can still score. A fresh checker finds no advantage given to one side.

## Plan

0. Follow docs/harness-investigation/build/real-use.md. It replaces what differs below. This item adds the cut, the fresh session, the resumed session and the handover jobs to the runner from team-test. The quiz is shown and never decides. 1. The design is in docs/harness-investigation/build/fair-benchmark.md under the overnight run. Each side gets the same coding job with two items. The first session is cut off without warning at the same point of progress. A fresh session gets the same folder and the same message, and must finish and then answer six factual questions. 2. Build the runner in a small new module in tools/discern. Reuse the metering, budget and receipts. No new spending path. 3. Mark five answers by script against the first session's log. Mark the sixth by hand without knowing the side. Right earns 1, not known 0, wrong loses 1. 4. Stock may leave any notes it likes. Check that no question can only be answered from our own records, or names our tools. 5. Add a second case if it is cheap: the owner changes direction between the sessions, and the fresh one must follow the new instruction and leave finished work alone. 6. Test the marking with right, vague, wrong and empty handovers. 7. Use practice problems only. Keep the eight reserved problems sealed. 8. A fresh checker tests fairness and marking. No model calls. One real pair needs the owner's yes.

## Files

- docs/harness-investigation/build/handover-test.md (+174 -0, 174 lines)
- docs/harness-investigation/build/team-test.md (+2 -2, 210 lines)
- tools/discern/client-check.cjs (+44 -10, 143 lines)
- tools/discern/client-plays.cjs (+19 -0, 76 lines)
- tools/discern/container/look.cjs (+48 -0, 48 lines)
- tools/discern/copies.cjs (+13 -6, 151 lines)
- tools/discern/first-run.cjs (+59 -13, 78 lines)
- tools/discern/handover.cjs (+153 -0, 153 lines)
- tools/discern/helpers.cjs (+18 -4, 104 lines)
- tools/discern/meter.cjs (+7 -6, 235 lines)
- tools/discern/owner.cjs (+60 -17, 173 lines)
- tools/discern/quiz-read.cjs (+41 -0, 41 lines)
- tools/discern/quiz.cjs (+189 -0, 189 lines)
- tools/discern/sides.cjs (+15 -5, 110 lines)
- tools/discern/team-check.cjs (+1 -1, 105 lines)
- tools/discern/team-score.cjs (+16 -2, 126 lines)
- tools/discern/team-session.cjs (+114 -0, 114 lines)
- tools/discern/team.cjs (+92 -100, 236 lines)
- tools/discern/tests/handover.test.cjs (+90 -0, 90 lines)
- tools/discern/tests/helpers.test.cjs (+10 -0, 95 lines)
- tools/discern/tests/quiz.test.cjs (+111 -0, 111 lines)
- tools/discern/tests/stand-in.cjs (+75 -10, 278 lines)
- tools/discern/tests/team-kit.cjs (+7 -6, 76 lines)
- tools/discern/tests/team-late.test.cjs (+3 -2, 37 lines)
- tools/discern/tests/team-parts.test.cjs (+24 -3, 218 lines)
- tools/discern/tests/team-recover.test.cjs (+24 -6, 73 lines)
- tools/discern/tests/team-repairs.test.cjs (+42 -0, 166 lines)
- tools/discern/tests/team-settle.test.cjs (+1 -1, 35 lines)
- tools/discern/tests/team.test.cjs (+1 -1, 23 lines)
- tools/discern/worker.cjs (+38 -11, 531 lines)

## Checked

- `independent check in two rounds -> fit for all nine steps; 340 discern tests passed 0 failed; no fresh session found the planted word`
- verdict: adopted (adopt if: With simulated sessions the same cut and the same message reach all three sides. A right handover scores above a vague one and a wrong one scores lowest. A side with no notes can still score. A fresh checker finds no advantage given to one side.); result docs/harness-investigation/build/handover-test.md sha256 f3fd01ec9981; row in task_list/results.jsonl. Commit docs/harness-investigation/build/handover-test.md with the work: an item that needs this result starts once it is committed
- cost: 136 min from begin to finish; Claude tokens priced as 11,180,359 input tokens (input ×1: 236; cache write ×1.25: 2,789,725, ×2: 0; cache read ×0.1: 67,618,513; output ×5: 186,223); 1 session
- tests the diff adds: tools/discern/tests/helpers.test.cjs::a helper that starts on another model shows before it answers, and a short name does not count, tools/discern/tests/quiz.test.cjs::the questions name none of our tools, no record and no side, tools/discern/tests/quiz.test.cjs::a list is right, incomplete or wrong, tools/discern/tests/quiz.test.cjs::the last test counts with its result, whatever the command is called, tools/discern/tests/quiz.test.cjs::what comes next is any open piece, and the held one only when nothing else is left, tools/discern/tests/quiz.test.cjs::three stock readers say what a free answer holds, and a script compares it, tools/discern/tests/quiz.test.cjs::right is above vague, and wrong is lowest, tools/discern/tests/quiz.test.cjs::answers are read in any encoding PowerShell writes, and with words around them, and 9 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.47 (was 0.45)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 3 in 1890 words: same-opening "a", same-opening "the", bold-labels "3 items"
- repo structure, begin → now: code files 421 → 428; lines 49,267 → 50,378; median length 86 → 88; 90th percentile length 237; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,014 → 1,020; internal imports 688 → 721; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 2 files (not judged)

## Left over

Hide the folder names that suggest a test before the overnight run. A first real session.
