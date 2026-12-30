---
id: "269"
title: Find out why the checks named in records do not match commands that ran
usage_receipt: b7f4be0e6bb84ff2ff962e1c5f69365a29f1e43488aa4b397f88195bf70d8bb4
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: record-check
files:
  - tools/discern/audit.cjs
  - tools/discern/tests/audit.test.cjs
  - docs/harness-investigation/build/record-check.md
  - harness/task-system/verified-check.js
  - harness/task-system/queue-routing.js
  - harness/task-system/tests/test_verified_check.js
  - private/redesign-logs/record-check/commit-form.cjs
  - harness/task-system/queue.js
  - harness/task-system/tests/test_run_commit.js
created: 2026-12-30
---
# Find out why the checks named in records do not match commands that ran

## Goal

When our record says a check passed, did that check really run?

Adopt if: For each closed item in the trial it is settled whether the named check ran after the last change. The fault is placed in the records or in the audit script with evidence. A fault in the build is repaired and checked before the freeze.

## Plan

1. Run node tools/discern/audit.cjs private/discern/campaigns/trial-haiku and the same for trial-sonnet. On Haiku no named check matched a command that ran after the last change: 0 of 3 for dev and 0 of 2 for the candidate. On Sonnet it was 1 of 1 for both. 2. Read the --checked text of each item beside its event log. A first look suggests that Haiku names several scripts in one phrase, such as "python s1_structure.py to python s7_verify.py", or a check in words, which the script cannot match. That is a guess. 3. Settle each item by hand: did the named check run, and after the last change? 4. If the audit script is too strict, repair it and test it with true and false examples. If the records claim checks that did not run, repair the build with the smallest change and test it. The candidate already offers finish --run, which runs the check itself. 5. This matters because records you can trust are what the harness is for.

## Files

- docs/harness-investigation/build/record-check.md (+163 -0, 163 lines)
- harness/task-system/queue-routing.js (+1 -1, 39 lines)
- harness/task-system/queue.js (+2 -4, 798 lines)
- harness/task-system/tests/test_run_commit.js (+103 -0, 103 lines)
- harness/task-system/tests/test_verified_check.js (+65 -1, 276 lines)
- harness/task-system/verified-check.js (+27 -10, 193 lines)
- tools/discern/audit.cjs (+119 -30, 212 lines)
- tools/discern/tests/audit.test.cjs (+101 -18, 186 lines)

## Checked

- `independent check of e20cb62 and of audit.cjs -> no blocker; 0 of 90 bad logs passed as good; 154 discern tests passed`
- verdict: adopted (adopt if: For each closed item in the trial it is settled whether the named check ran after the last change. The fault is placed in the records or in the audit script with evidence. A fault in the build is repaired and checked before the freeze.); result docs/harness-investigation/build/record-check.md sha256 b54b6e4a5e9f; row in task_list/results.jsonl. Commit docs/harness-investigation/build/record-check.md with the work: an item that needs this result starts once it is committed
- cost: 82 min from begin to finish; Claude tokens priced as 16,927,491 input tokens (input ×1: 695; cache write ×1.25: 4,237,742, ×2: 0; cache read ×0.1: 79,910,981; output ×5: 727,704); 1 session
- tests the diff adds: harness/task-system/tests/test_run_commit.js::the form begin prints closes the item, commits the result and shows the next item, harness/task-system/tests/test_run_commit.js::the form next --brief prints closes the item, and its printed commit names the result, harness/task-system/tests/test_run_commit.js::a failing check leaves the item open and commits nothing, harness/task-system/tests/test_run_commit.js::a check that changes a listed file closes and commits nothing, harness/task-system/tests/test_run_commit.js::a file the commit cannot save is named, and the result is still saved, harness/task-system/tests/test_run_commit.js::a result the record does not list is saved too, and one git ignores is refused, harness/task-system/tests/test_run_commit.js::a commit that cannot work is refused before the check runs, harness/task-system/tests/test_verified_check.js::a measured item closes on a check finish ran, and keeps its own result file, and 12 more
- new duplicate blocks: 0
- complexity share (functions over 10): 0.55 (was 0.52)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 1669 words: same-opening "it", same-opening "the"
- repo structure, begin → now: code files 293 → 310; lines 40,780 → 42,398; median length 99 → 96; 90th percentile length 280 → 265; over 400 lines 18; over 800 lines 1; deepest folder level 4; lines in repeated 6-line blocks 900 → 942; internal imports 448 → 466; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- repo repetition counts matching lines across the checkout. The duplicate check needs 6 meaningful added lines in one run.
- also changed, not this task's: 38 files (not judged)

## Left over

Known errors of the audit script are listed in the report. No model has used the new form.
