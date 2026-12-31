---
id: "261"
title: Make the smaller build pass its tests on the Windows and macOS runners
usage_receipt: f08bf4933925bef714665becac0914009d991945f22aac614b4505238b6829d5
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: ci-suite
files:
  - harness/scripts/hooks/task-gate.js
  - harness/scripts/hooks/file-size-gate.js
  - harness/task-system/repository-file.js
  - harness/task-system/checkpoint.js
  - harness/optional/queue-flow.js
  - harness/task-system/tests/test_linked_folder.js
  - docs/harness-investigation/build/ci-suite.md
  - harness/tools/dispatch.cjs
  - tools/deploy-harness.cjs
  - .github/workflows/harness.yml
  - harness/task-system/tests/test_lean_nospawn.js
  - harness/task-system/tests/locked-folder.js
created: 2026-12-30
---
# Make the smaller build pass its tests on the Windows and macOS runners

## Goal

Why do the smaller build's own tests fail on the Windows and macOS runners when dev's pass on all three systems?

Adopt if: The cause is reproduced on this PC or shown in a CI log. A test for it fails before the fix and passes after. The full suite passes locally. The Harness tests step passes on Ubuntu, Windows and macOS for the pushed commit.

## Plan

1. GitHub run 52775752655 at 2265e7a failed the Harness tests step on Windows and macOS. Ubuntu passed it. Run 52763699655 at 019c080 failed the same way. Dev 90e0bd3 passed everywhere. 2. Test one explanation first: both runners reach their temp folder by an alias, a short 8.3 name on Windows and a link on macOS. Repeat the suite here with TEMP set to a short name or a junction, and in Linux with TMPDIR set to a link. If that does not fail, compare the other differences between the runner and this PC. 3. Decide whether the build or the test is wrong. Fix one cause at a time in its own copy. 4. Run the suite both ways. Merge, push and read the CI result.

## Files

- .github/workflows/harness.yml (+13 -1, 67 lines)
- docs/harness-investigation/build/ci-suite.md (+136 -0, 136 lines)
- harness/optional/queue-flow.js (+2 -1, 162 lines)
- harness/scripts/hooks/file-size-gate.js (+2 -10, 73 lines)
- harness/scripts/hooks/task-gate.js (+21 -23, 238 lines)
- harness/task-system/checkpoint.js (+3 -2, 134 lines)
- harness/task-system/repository-file.js (+46 -0, 46 lines)
- harness/task-system/tests/locked-folder.js (+20 -0, 20 lines)
- harness/task-system/tests/test_lean_nospawn.js (+44 -33, 179 lines)
- harness/task-system/tests/test_linked_folder.js (+131 -0, 131 lines)
- harness/tools/dispatch.cjs (+6 -9, 336 lines)
- tools/deploy-harness.cjs (+1 -1, 97 lines)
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
- tools/discern/jobs/shop/project/notes/2026-01-findings.md (+14 -0, 14 lines)
- tools/discern/jobs/shop/project/notes/discounts.md (+11 -0, 11 lines)
- tools/discern/jobs/shop/project/orders/2026-01.csv (+17 -0, 17 lines)
- tools/discern/jobs/shop/project/orders/2026-02.csv (+20 -0, 20 lines)
- tools/discern/jobs/shop/project/orders/2026-03.csv (+38 -0, 38 lines)
- tools/discern/jobs/shop/project/orders/2026-04.csv (+22 -0, 22 lines)
- tools/discern/jobs/shop/project/package.json (+8 -0, 8 lines)
- tools/discern/jobs/small/project/README.md (+16 -0, 16 lines)
- tools/discern/jobs/small/project/data/june.json (+31 -0, 31 lines)
- tools/discern/jobs/small/project/data/may.json (+33 -0, 33 lines)
- tools/discern/jobs/small/project/docs/opening-hours.md (+10 -0, 10 lines)
- tools/discern/jobs/small/project/package.json (+8 -0, 8 lines)

## Checked

- `full harness suite on e20cb62 on this PC -> 543 passed, 0 failed, 3 skipped`
- verdict: adopted (adopt if: The cause is reproduced on this PC or shown in a CI log. A test for it fails before the fix and passes after. The full suite passes locally. The Harness tests step passes on Ubuntu, Windows and macOS for the pushed commit.); result docs/harness-investigation/build/ci-suite.md sha256 2c01b4871a2d; row in task_list/results.jsonl. Commit docs/harness-investigation/build/ci-suite.md with the work: an item that needs this result starts once it is committed
- cost: 1173 min from begin to finish; Claude tokens priced as 91,812,671 input tokens (input ×1: 3,275; cache write ×1.25: 27,010,473, ×2: 0; cache read ×0.1: 430,467,499; output ×5: 2,999,911); 1 session
- tests the diff adds: harness/task-system/tests/test_lean_nospawn.js::a folder the sandbox will not let us read is skipped and reported, not fatal: , harness/task-system/tests/test_lean_nospawn.js::an unreadable folder stops begin and finish only when it hides a tracked or listed file: , harness/task-system/tests/test_linked_folder.js::a write through a link is refused when another session's task lists the file, harness/task-system/tests/test_linked_folder.js::a write through a link inside the repository is judged by the real file, harness/task-system/tests/test_linked_folder.js::through a link a session may write its listed file and new files, but not another file, harness/task-system/tests/test_linked_folder.js::every file of a patch counts when the folder is a link, harness/task-system/tests/test_linked_folder.js::one file named by two routes counts once in a patch, harness/task-system/tests/test_linked_folder.js::a patch counts a nested repository\, and 5 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.56 (was 0.57)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 2684 words: same-opening "the", one-line-closer "Run the checks with  ."
- repo structure, begin → now: code files 281 → 429; lines 38,440 → 50,417; median length 97 → 88; 90th percentile length 263 → 237; over 400 lines 16 → 18; over 800 lines 1; deepest folder level 4 → 7; lines in repeated 6-line blocks 887 → 1,008; internal imports 420 → 721; import cycles 0 → 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 211 files (not judged)

## Left over

none
