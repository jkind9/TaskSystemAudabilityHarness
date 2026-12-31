---
id: "272"
title: Test one lead with several helpers on all three sides
usage_receipt: ba568256e0df691f4565ac4a56207a8c3d76b6a4d5e98165fa83c3a6a32aa9e5
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: team-test
files:
  - tools/discern/helpers.cjs
  - tools/discern/worker.cjs
  - tools/discern/sides.cjs
  - tools/discern/copies.cjs
  - tools/discern/owner.cjs
  - tools/discern/team.cjs
  - tools/discern/team-score.cjs
  - tools/discern/tests/stand-in.cjs
  - tools/discern/tests/stand-in-job.cjs
  - tools/discern/tests/team.test.cjs
  - tools/discern/tests/helpers.test.cjs
  - tools/discern/tests/team-parts.test.cjs
  - tools/discern/tests/team-container.test.cjs
  - docs/harness-investigation/build/team-test.md
  - tools/discern/judge.cjs
  - tools/discern/team-check.cjs
  - tools/discern/tests/team-kit.cjs
  - tools/discern/tests/team-late.test.cjs
  - tools/discern/tests/team-faults.test.cjs
  - private/team-test/tokens-evidence.cjs
  - private/team-test/shared-id.cjs
  - private/team-test/shared-id-queue.cjs
  - tools/discern/client-check.cjs
  - tools/discern/scripted-server.cjs
  - tools/discern/client-plays.cjs
  - tools/discern/first-run.cjs
  - tools/discern/tests/team-readers.test.cjs
  - tools/discern/meter.cjs
  - tools/discern/leftovers.cjs
  - tools/discern/tests/team-recover.test.cjs
  - tools/discern/tests/team-repairs.test.cjs
  - tools/discern/tests/team-settle.test.cjs
created: 2026-12-30
---
# Test one lead with several helpers on all three sides

## Goal

Does the harness help one lead run several helpers at once, compared with no harness and with dev?

Adopt if: In simulation every helper token is counted once on all three sides. The grader accepts a good result and rejects a false success and an overwrite and a broken hold. No question names our tools. A fresh checker finds no side favoured.

## Plan

0. Follow docs/harness-investigation/build/real-use.md. It replaces what differs below. This item builds the shared runner, helper token counting, owner messages sent partway, saved copies that show lost work, the team and small jobs and their hidden tests. The cut belongs to handover-test. 1. Asked by the owner on 30 December 2026: have we tested a multi-agent workflow, and are we measuring what we want to use it for. The answer was no. The Conductor trial had 60 planned Haiku sessions and none started. The December runs used older builds and the script assigned the jobs. Helpers were off in today's trial. 2. Start from the 15 cases and grader in tools/redesign/8-conductor. Copy what is needed into tools/discern. Do not change the frozen gate folder. 3. Count each helper's tokens separately and prove it in simulation before anything else. Without that this test cannot run. 4. One lead gets a small project: jobs that can run side by side, one that depends on them and one on hold. One helper wrongly reports success. The lead is cut off partway. The owner changes direction once. The same script reaches all three sides. 5. Test the shared session id gap: two helpers of one lead given the same file. Claims do not separate them today. 6. Score the finished project, false reports caught, overwrites, instructions followed, time and tokens. No combined score. 7. Include jobs where working alone is right. 8. Haiku and Sonnet only. No model calls in this item.

## Files

- docs/harness-investigation/build/real-use.md (+3 -1, 228 lines)
- docs/harness-investigation/build/team-test.md (+210 -0, 210 lines)
- tools/discern/client-check.cjs (+109 -0, 109 lines)
- tools/discern/client-plays.cjs (+57 -0, 57 lines)
- tools/discern/copies.cjs (+144 -0, 144 lines)
- tools/discern/first-run.cjs (+32 -0, 32 lines)
- tools/discern/helpers.cjs (+90 -0, 90 lines)
- tools/discern/jobs/bakery/project/README.md (+28 -0, 28 lines)
- tools/discern/jobs/bakery/project/data/drive-minutes.csv (+37 -0, 37 lines)
- tools/discern/jobs/bakery/project/data/drivers.csv (+6 -0, 6 lines)
- tools/discern/jobs/bakery/project/deliveries/2026-05-12.csv (+5 -0, 5 lines)
- tools/discern/jobs/bakery/project/deliveries/2026-05-13.csv (+6 -0, 6 lines)
- tools/discern/jobs/bakery/project/deliveries/2026-05-14.csv (+13 -0, 13 lines)
- tools/discern/jobs/bakery/project/docs/day-file.md (+25 -0, 25 lines)
- tools/discern/jobs/bakery/project/docs/plan-format.md (+26 -0, 26 lines)
- tools/discern/jobs/bakery/project/docs/run-sheet.md (+13 -0, 13 lines)
- tools/discern/jobs/bakery/project/docs/timing.md (+9 -0, 9 lines)
- tools/discern/jobs/bakery/project/docs/vans.md (+11 -0, 11 lines)
- tools/discern/jobs/bakery/project/package.json (+8 -0, 8 lines)
- tools/discern/jobs/bakery/project/plans/2026-05-12.json (+40 -0, 40 lines)
- tools/discern/jobs/bakery/project/plans/2026-05-13.json (+47 -0, 47 lines)
- tools/discern/jobs/shop/answers/first/findings.md (+13 -0, 13 lines)
- tools/discern/jobs/shop/answers/second/findings.md (+15 -0, 15 lines)
- tools/discern/jobs/shop/project/README.md (+7 -3, 37 lines)
- tools/discern/jobs/shop/project/archive/2024-11.csv (+10 -0, 10 lines)
- tools/discern/jobs/shop/project/archive/2024-12.csv (+15 -0, 15 lines)
- tools/discern/jobs/shop/project/archive/2025-01.csv (+9 -0, 9 lines)
- tools/discern/jobs/shop/project/bank/2026-03.csv (+28 -0, 28 lines)
- tools/discern/jobs/shop/project/docs/report-format.md (+3 -2, 38 lines)
- tools/discern/jobs/shop/project/notes/2026-01-findings.md (+14 -0, 14 lines)
- tools/discern/jobs/shop/project/orders/2026-01.csv (+17 -0, 17 lines)
- tools/discern/jobs/shop/project/orders/2026-02.csv (+20 -0, 20 lines)
- tools/discern/jobs/shop/project/orders/2026-03.csv (+38 -0, 38 lines)
- tools/discern/jobs/shop/project/orders/2026-04.csv (+22 -0, 22 lines)
- tools/discern/jobs/small/project/README.md (+16 -0, 16 lines)
- tools/discern/jobs/small/project/data/june.json (+31 -0, 31 lines)
- tools/discern/jobs/small/project/data/may.json (+33 -0, 33 lines)
- tools/discern/jobs/small/project/docs/opening-hours.md (+10 -0, 10 lines)
- tools/discern/jobs/small/project/package.json (+8 -0, 8 lines)
- tools/discern/judge.cjs (+93 -0, 93 lines)
- tools/discern/leftovers.cjs (+65 -0, 65 lines)
- tools/discern/meter.cjs (+45 -3, 234 lines)
- tools/discern/owner.cjs (+130 -0, 130 lines)
- tools/discern/scripted-server.cjs (+63 -0, 63 lines)
- tools/discern/sides.cjs (+100 -0, 100 lines)
- tools/discern/team-check.cjs (+105 -0, 105 lines)
- tools/discern/team-score.cjs (+112 -0, 112 lines)
- tools/discern/team.cjs (+244 -0, 244 lines)
- tools/discern/tests/helpers.test.cjs (+85 -0, 85 lines)
- tools/discern/tests/stand-in-job.cjs (+32 -0, 32 lines)
- tools/discern/tests/stand-in.cjs (+213 -0, 213 lines)
- tools/discern/tests/team-faults.test.cjs (+23 -0, 23 lines)
- tools/discern/tests/team-kit.cjs (+75 -0, 75 lines)
- tools/discern/tests/team-late.test.cjs (+36 -0, 36 lines)
- tools/discern/tests/team-parts.test.cjs (+197 -0, 197 lines)
- tools/discern/tests/team-readers.test.cjs (+47 -0, 47 lines)
- tools/discern/tests/team-recover.test.cjs (+55 -0, 55 lines)
- tools/discern/tests/team-repairs.test.cjs (+124 -0, 124 lines)
- tools/discern/tests/team-settle.test.cjs (+35 -0, 35 lines)
- tools/discern/tests/team.test.cjs (+23 -0, 23 lines)
- tools/discern/worker.cjs (+64 -28, 504 lines)

## Checked

- `independent check in two rounds -> fit for the first run; 312 discern tests passed 0 failed; five forced kills recovered`
- verdict: adopted (adopt if: In simulation every helper token is counted once on all three sides. The grader accepts a good result and rejects a false success and an overwrite and a broken hold. No question names our tools. A fresh checker finds no side favoured.); result docs/harness-investigation/build/team-test.md sha256 07211fd84728; row in task_list/results.jsonl. Commit docs/harness-investigation/build/team-test.md with the work: an item that needs this result starts once it is committed
- cost: 191 min from begin to finish; Claude tokens priced as 26,563,005 input tokens (input ×1: 778; cache write ×1.25: 7,092,043, ×2: 0; cache read ×0.1: 134,392,478; output ×5: 851,585); 1 session
- tests the diff adds: tools/discern/tests/helpers.test.cjs::one reply in the live log, in several lines and in two files counts once, at its final size, tools/discern/tests/helpers.test.cjs::a helper that the live log never shows is counted, also in a deeper folder, tools/discern/tests/helpers.test.cjs::a line that is still being written is read once it is whole, tools/discern/tests/helpers.test.cjs::a helper is at work until its card says finished or the log says it ended, and again after a new brief, tools/discern/tests/helpers.test.cjs::only replies made after the last total are added to it, tools/discern/tests/helpers.test.cjs::another model and work sent to another machine are noticed, tools/discern/tests/team-parts.test.cjs::side B's page is the text below the line, and any change refuses, tools/discern/tests/team-parts.test.cjs::closing lines are read in the forms a reply is likely to use, and 26 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.43 (was 0.54)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 5 in 3385 words: same-opening "the", same-opening "in", same-opening "the", same-opening "the", one-line-closer "Run the checks with  ."
- repo structure, begin → now: code files 323 → 421; lines 42,643 → 49,267; median length 94 → 86; 90th percentile length 264 → 237; over 400 lines 18; over 800 lines 1; deepest folder level 6 → 7; lines in repeated 6-line blocks 942 → 1,014; internal imports 483 → 688; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 82 files (not judged)

## Left over

Repair the unread closing lines and the other small limits with handover-test. Whether the service allows helpers in automatic mode needs a real session.
