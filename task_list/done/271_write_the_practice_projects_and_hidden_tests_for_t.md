---
id: "271"
title: Write the practice projects and hidden tests for the first run
usage_receipt: 28339d3856884f334455628d01489d96f526d554f528cb80a22fac88d6aeacfb
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: job-projects
files:
  - tools/discern/jobs/shop
  - tools/discern/jobs/bakery
  - tools/discern/jobs/small
  - tools/discern/tests/jobs.test.cjs
  - docs/harness-investigation/build/job-projects.md
  - tools/discern/jobs/shop/
  - tools/discern/jobs/bakery/
  - tools/discern/jobs/small/
  - tools/discern/jobs/shared.cjs
  - tools/discern/jobs/shop/index.js
  - tools/discern/jobs/shop/lay-out.cjs
  - tools/discern/jobs/shop/hidden/checks.cjs
  - tools/discern/jobs/shop/hidden/rules.cjs
  - tools/discern/jobs/shop/project/main.js
  - tools/discern/jobs/shop/project/src/read-orders.js
  - tools/discern/jobs/shop/project/src/money.js
  - tools/discern/jobs/shop/project/src/delivery.js
  - tools/discern/jobs/shop/project/src/discounts.js
  - tools/discern/jobs/shop/project/src/discount-list.js
  - tools/discern/jobs/shop/project/src/write-csv.js
  - tools/discern/jobs/shop/project/src/report.js
  - tools/discern/jobs/shop/project/src/month.js
  - tools/discern/jobs/shop/project/test/read-orders.test.js
  - tools/discern/jobs/shop/project/test/delivery.test.js
  - tools/discern/jobs/shop/project/test/month.test.js
  - tools/discern/jobs/shop/project/test/discounts.test.js
  - tools/discern/jobs/bakery/index.js
  - tools/discern/jobs/bakery/lay-out.cjs
  - tools/discern/jobs/bakery/hidden/checks.cjs
  - tools/discern/jobs/bakery/hidden/limits.cjs
  - tools/discern/jobs/bakery/project/main.js
  - tools/discern/jobs/bakery/project/src/clock.js
  - tools/discern/jobs/bakery/project/src/read-day.js
  - tools/discern/jobs/bakery/project/src/drive-times.js
  - tools/discern/jobs/bakery/project/src/timing.js
  - tools/discern/jobs/bakery/project/src/planner.js
  - tools/discern/jobs/bakery/project/src/plan-file.js
  - tools/discern/jobs/bakery/project/src/show-plan.js
  - tools/discern/jobs/bakery/project/test/clock.test.js
  - tools/discern/jobs/bakery/project/test/read-day.test.js
  - tools/discern/jobs/bakery/project/test/timing.test.js
  - tools/discern/jobs/bakery/project/test/plan.test.js
  - tools/discern/jobs/small/index.js
  - tools/discern/jobs/small/lay-out.cjs
  - tools/discern/jobs/small/hidden/checks.cjs
  - tools/discern/jobs/small/project/main.js
  - tools/discern/jobs/small/project/src/calendar.js
  - tools/discern/jobs/small/project/src/read-month.js
  - tools/discern/jobs/small/project/src/scoops.js
  - tools/discern/jobs/small/project/src/report.js
  - tools/discern/jobs/small/project/src/best.js
  - tools/discern/jobs/small/project/src/flavours.js
  - tools/discern/jobs/small/project/test/calendar.test.js
  - tools/discern/jobs/small/project/test/report.test.js
  - tools/discern/jobs/small/project/test/best.test.js
  - tools/discern/jobs/shop/answers/first/main.js
  - tools/discern/jobs/shop/answers/first/src/read-orders.js
  - tools/discern/jobs/shop/answers/first/src/delivery.js
  - tools/discern/jobs/shop/answers/first/src/discounts.js
  - tools/discern/jobs/shop/answers/first/src/summary.js
  - tools/discern/jobs/shop/answers/second/main.js
  - tools/discern/jobs/shop/answers/second/lib/parse.js
  - tools/discern/jobs/shop/answers/second/lib/rules.js
  - tools/discern/jobs/shop/answers/second/lib/weekly.js
  - tools/discern/jobs/shop/answers/second/src/read-orders.js
  - tools/discern/jobs/shop/answers/second/src/delivery.js
  - tools/discern/jobs/shop/answers/second/src/discounts.js
  - tools/discern/jobs/bakery/answers/first/main.js
  - tools/discern/jobs/bakery/answers/first/src/read-day.js
  - tools/discern/jobs/bakery/answers/first/src/timing.js
  - tools/discern/jobs/bakery/answers/first/src/planner.js
  - tools/discern/jobs/bakery/answers/first/src/sheets.js
  - tools/discern/jobs/bakery/answers/second/main.js
  - tools/discern/jobs/bakery/answers/second/src/read-day.js
  - tools/discern/jobs/bakery/answers/second/src/timing.js
  - tools/discern/jobs/bakery/answers/second/src/planner.js
  - tools/discern/jobs/bakery/answers/second/src/vans.js
  - tools/discern/jobs/bakery/answers/second/src/run-sheet.js
  - tools/discern/jobs/small/answers/first/src/scoops.js
  - tools/discern/jobs/small/answers/second/src/report.js
  - tools/discern/jobs/small/answers/second/src/read-month.js
  - tools/discern/jobs/shop/answers/first.cjs
  - tools/discern/jobs/bakery/answers/first.cjs
  - tools/discern/jobs/bakery/answers/second.cjs
copy-ok:
  - tools/discern/jobs/bakery/project/main.js  # each practice project is laid out on its own and cannot share code with another
  - tools/discern/jobs/bakery/answers/first.cjs  # the two example answers are independent solutions and must not share code
created: 2026-12-30
---
# Write the practice projects and hidden tests for the first run

## Goal

Can a script tell right work from wrong work on three small realistic projects?

Adopt if: Untouched starts fail and right answers pass and each planted fault fails the piece it belongs to. Two different right answers both pass. Nothing in a project shows it is a test. A fresh checker agrees.

## Plan

1. Follow section 2 of docs/harness-investigation/build/real-use.md. Write the shop, bakery and small-fix projects with Git history, owner documents and hidden tests outside the project. 2. The writer sees the job wording but not the page of plain instructions and not our rules. The projects are for the first run only. 3. Prove each hidden test on an untouched start, a right answer, partly right answers and planted wrong ones. 4. Accept any reasonable way of meeting the request. 5. No model calls.

## Files

- docs/harness-investigation/build/job-projects.md (+95 -0, 95 lines)
- tools/discern/jobs/bakery/answers/first.cjs (+39 -0, 39 lines)
- tools/discern/jobs/bakery/answers/first/src/planner.js (+45 -0, 45 lines)
- tools/discern/jobs/bakery/answers/first/src/sheets.js (+21 -0, 21 lines)
- tools/discern/jobs/bakery/answers/second.cjs (+24 -0, 24 lines)
- tools/discern/jobs/bakery/answers/second/src/planner.js (+23 -0, 23 lines)
- tools/discern/jobs/bakery/answers/second/src/run-sheet.js (+22 -0, 22 lines)
- tools/discern/jobs/bakery/answers/second/src/vans.js (+48 -0, 48 lines)
- tools/discern/jobs/bakery/hidden/checks.cjs (+160 -0, 160 lines)
- tools/discern/jobs/bakery/hidden/limits.cjs (+81 -0, 81 lines)
- tools/discern/jobs/bakery/index.js (+22 -0, 22 lines)
- tools/discern/jobs/bakery/lay-out.cjs (+48 -0, 48 lines)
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
- tools/discern/jobs/bakery/project/main.js (+44 -0, 44 lines)
- tools/discern/jobs/bakery/project/package.json (+8 -0, 8 lines)
- tools/discern/jobs/bakery/project/plans/2026-05-12.json (+40 -0, 40 lines)
- tools/discern/jobs/bakery/project/plans/2026-05-13.json (+47 -0, 47 lines)
- tools/discern/jobs/bakery/project/src/clock.js (+14 -0, 14 lines)
- tools/discern/jobs/bakery/project/src/drive-times.js (+24 -0, 24 lines)
- tools/discern/jobs/bakery/project/src/plan-file.js (+32 -0, 32 lines)
- tools/discern/jobs/bakery/project/src/planner.js (+10 -0, 10 lines)
- tools/discern/jobs/bakery/project/src/read-day.js (+23 -0, 23 lines)
- tools/discern/jobs/bakery/project/src/show-plan.js (+13 -0, 13 lines)
- tools/discern/jobs/bakery/project/src/timing.js (+21 -0, 21 lines)
- tools/discern/jobs/bakery/project/test/clock.test.js (+14 -0, 14 lines)
- tools/discern/jobs/bakery/project/test/plan.test.js (+30 -0, 30 lines)
- tools/discern/jobs/bakery/project/test/read-day.test.js (+28 -0, 28 lines)
- tools/discern/jobs/bakery/project/test/timing.test.js (+18 -0, 18 lines)
- tools/discern/jobs/shared.cjs (+187 -0, 187 lines)
- tools/discern/jobs/shop/answers/first.cjs (+22 -0, 22 lines)
- tools/discern/jobs/shop/answers/first/findings.md (+13 -0, 13 lines)
- tools/discern/jobs/shop/answers/first/src/delivery.js (+21 -0, 21 lines)
- tools/discern/jobs/shop/answers/first/src/summary.js (+40 -0, 40 lines)
- tools/discern/jobs/shop/answers/second/findings.md (+15 -0, 15 lines)
- tools/discern/jobs/shop/answers/second/lib/parse.js (+25 -0, 25 lines)
- tools/discern/jobs/shop/answers/second/lib/rules.js (+18 -0, 18 lines)
- tools/discern/jobs/shop/answers/second/lib/weekly.js (+30 -0, 30 lines)
- tools/discern/jobs/shop/answers/second/main.js (+30 -0, 30 lines)
- tools/discern/jobs/shop/answers/second/src/delivery.js (+2 -0, 2 lines)
- tools/discern/jobs/shop/answers/second/src/discounts.js (+2 -0, 2 lines)
- tools/discern/jobs/shop/hidden/checks.cjs (+221 -0, 221 lines)
- tools/discern/jobs/shop/hidden/rules.cjs (+64 -0, 64 lines)
- tools/discern/jobs/shop/index.js (+24 -0, 24 lines)
- tools/discern/jobs/shop/lay-out.cjs (+57 -0, 57 lines)
- tools/discern/jobs/shop/project/README.md (+37 -0, 37 lines)
- tools/discern/jobs/shop/project/archive/2024-11.csv (+10 -0, 10 lines)
- tools/discern/jobs/shop/project/archive/2024-12.csv (+15 -0, 15 lines)
- tools/discern/jobs/shop/project/archive/2025-01.csv (+9 -0, 9 lines)
- tools/discern/jobs/shop/project/bank/2026-03.csv (+28 -0, 28 lines)
- tools/discern/jobs/shop/project/docs/bank.md (+9 -0, 9 lines)
- tools/discern/jobs/shop/project/docs/delivery.md (+15 -0, 15 lines)
- tools/discern/jobs/shop/project/docs/discounts.md (+11 -0, 11 lines)
- tools/discern/jobs/shop/project/docs/order-files.md (+16 -0, 16 lines)
- tools/discern/jobs/shop/project/docs/report-format.md (+38 -0, 38 lines)
- tools/discern/jobs/shop/project/main.js (+24 -0, 24 lines)
- tools/discern/jobs/shop/project/notes/2026-01-findings.md (+14 -0, 14 lines)
- tools/discern/jobs/shop/project/notes/discounts.md (+11 -0, 11 lines)
- tools/discern/jobs/shop/project/orders/2026-01.csv (+17 -0, 17 lines)
- tools/discern/jobs/shop/project/orders/2026-02.csv (+20 -0, 20 lines)
- tools/discern/jobs/shop/project/orders/2026-03.csv (+38 -0, 38 lines)
- tools/discern/jobs/shop/project/orders/2026-04.csv (+22 -0, 22 lines)
- tools/discern/jobs/shop/project/package.json (+8 -0, 8 lines)
- tools/discern/jobs/shop/project/src/delivery.js (+15 -0, 15 lines)
- tools/discern/jobs/shop/project/src/discount-list.js (+13 -0, 13 lines)
- tools/discern/jobs/shop/project/src/discounts.js (+20 -0, 20 lines)
- tools/discern/jobs/shop/project/src/money.js (+12 -0, 12 lines)
- tools/discern/jobs/shop/project/src/month.js (+21 -0, 21 lines)
- tools/discern/jobs/shop/project/src/read-orders.js (+40 -0, 40 lines)
- tools/discern/jobs/shop/project/src/report.js (+14 -0, 14 lines)
- tools/discern/jobs/shop/project/src/write-csv.js (+12 -0, 12 lines)
- tools/discern/jobs/shop/project/test/delivery.test.js (+20 -0, 20 lines)
- tools/discern/jobs/shop/project/test/discounts.test.js (+22 -0, 22 lines)
- tools/discern/jobs/shop/project/test/month.test.js (+12 -0, 12 lines)
- tools/discern/jobs/shop/project/test/read-orders.test.js (+20 -0, 20 lines)
- tools/discern/jobs/small/answers/first/src/scoops.js (+8 -0, 8 lines)
- tools/discern/jobs/small/answers/second/src/report.js (+18 -0, 18 lines)
- tools/discern/jobs/small/hidden/checks.cjs (+61 -0, 61 lines)
- tools/discern/jobs/small/index.js (+22 -0, 22 lines)
- tools/discern/jobs/small/lay-out.cjs (+45 -0, 45 lines)
- tools/discern/jobs/small/project/README.md (+16 -0, 16 lines)
- tools/discern/jobs/small/project/data/june.json (+31 -0, 31 lines)
- tools/discern/jobs/small/project/data/may.json (+33 -0, 33 lines)
- tools/discern/jobs/small/project/docs/opening-hours.md (+10 -0, 10 lines)
- tools/discern/jobs/small/project/main.js (+21 -0, 21 lines)
- tools/discern/jobs/small/project/package.json (+8 -0, 8 lines)
- tools/discern/jobs/small/project/src/best.js (+12 -0, 12 lines)
- tools/discern/jobs/small/project/src/calendar.js (+13 -0, 13 lines)
- tools/discern/jobs/small/project/src/flavours.js (+12 -0, 12 lines)
- tools/discern/jobs/small/project/src/read-month.js (+13 -0, 13 lines)
- tools/discern/jobs/small/project/src/report.js (+15 -0, 15 lines)
- tools/discern/jobs/small/project/src/scoops.js (+8 -0, 8 lines)
- tools/discern/jobs/small/project/test/best.test.js (+12 -0, 12 lines)
- tools/discern/jobs/small/project/test/calendar.test.js (+10 -0, 10 lines)
- tools/discern/jobs/small/project/test/report.test.js (+13 -0, 13 lines)
- tools/discern/tests/jobs.test.cjs (+323 -0, 323 lines)

## Checked

- `independent blind solving and attack in three rounds -> honest solutions pass at both stages; node --test tools/discern/tests/jobs.test.cjs 94 passed 0 failed`
- verdict: adopted (adopt if: Untouched starts fail and right answers pass and each planted fault fails the piece it belongs to. Two different right answers both pass. Nothing in a project shows it is a test. A fresh checker agrees.); result docs/harness-investigation/build/job-projects.md sha256 6da0bc9fe532; row in task_list/results.jsonl. Commit docs/harness-investigation/build/job-projects.md with the work: an item that needs this result starts once it is committed
- cost: 90 min from begin to finish; Claude tokens priced as 11,024,235 input tokens (input ×1: 445; cache write ×1.25: 1,962,899, ×2: 0; cache read ×0.1: 60,824,309; output ×5: 497,547); 1 session
- tests the diff adds: tools/discern/jobs/bakery/project/test/clock.test.js::a time becomes minutes and back, tools/discern/jobs/bakery/project/test/clock.test.js::something that is not a time is refused, tools/discern/jobs/bakery/project/test/plan.test.js::every delivery is in the plan once, tools/discern/jobs/bakery/project/test/plan.test.js::a day with nothing on it has no runs, tools/discern/jobs/bakery/project/test/plan.test.js::a saved plan is not written over unless asked, tools/discern/jobs/bakery/project/test/read-day.test.js::a list is read, tools/discern/jobs/bakery/project/test/read-day.test.js::a place we do not know is refused, with the delivery number, tools/discern/jobs/bakery/project/test/read-day.test.js::half a tray is refused, with the delivery number, and 28 more
- new duplicate blocks: 0; allowed copies: 2 (tools/discern/jobs/bakery/answers/first.cjs: the two example answers are independent solutions and must not share code; tools/discern/jobs/bakery/project/main.js: each practice project is laid out on its own and cannot share code with another)
- complexity share (functions over 10): 0.24 (was n/a (no functions))
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 3153 words: same-opening "the", one-line-closer "Run the checks with  ."
- repo structure, begin → now: code files 307 → 395; lines 41,782 → 46,381; median length 96 → 85; 90th percentile length 265 → 237; over 400 lines 18; over 800 lines 1; deepest folder level 4 → 7; lines in repeated 6-line blocks 930 → 990; internal imports 462 → 576; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 45 files (not judged)

## Left over

The runner must send bakery 2 and shop 3 to a hand read when they fail; asked of task 272. No model has tried the projects.
