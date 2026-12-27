---
id: "208"
title: Let a queue item name the check that decides its verdict
usage_receipt: a60a9d381b29bd49882ff4a428bdf667a6081e76690eb3712dbed2540bb0376d
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-verdict
files:
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/task-system/lean.js
  - private/redesign-build/harness/task-system/job-brief.js
  - private/redesign-build/harness/task-system/tests/test_queue_claims.js
  - tools/redesign/8-conductor/gate-check.cjs
  - docs/harness-investigation/build/fix-verdict.md
created: 2026-12-27
---
# Let a queue item name the check that decides its verdict

## Goal

Stop a worker's word, or an empty script, from releasing dependent work.

Adopt if: On the new build gate-check.cjs shows no miss in three identical rounds when the item names its check. An item without a named check behaves as before. The step comparison passes, the full suite passes, and the text to read stays within 60% of dev's.

## Plan

1. In private/redesign-build let queue add take --check with a command and store it on the item. 2. For such an item finish accepts adopted only from --run with exactly that command. Show the command in the item brief. 3. Add one test. 4. Give VERIFY and A a named check in tools/redesign/8-conductor/gate-check.cjs and rerun it. 5. Run the step comparison and the suite. Commit one change on redesign.

## Files

- docs/harness-investigation/build/fix-verdict.md (+56 -0, 56 lines)
- tools/redesign/8-conductor/gate-check.cjs (+13 -9, 153 lines)

## Checked

- `node tools/redesign/8-conductor/gate-check.cjs 8f8514c -> no miss on the private build in three identical rounds; suite 365 of 367 passed, 0 failed, 2 skipped; step comparison PASS`
- verdict: adopted (adopt if: On the new build gate-check.cjs shows no miss in three identical rounds when the item names its check. An item without a named check behaves as before. The step comparison passes, the full suite passes, and the text to read stays within 60% of dev's.); result docs/harness-investigation/build/fix-verdict.md sha256 f60b7d06cd38; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-verdict.md with the work: an item that needs this result starts once it is committed
- cost: 8 min from begin to finish; Claude tokens priced as 543,071 input tokens (input ×1: 20; cache write ×1.25: 0, ×2: 60,660; cache read ×0.1: 2,480,109; output ×5: 34,744); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0 (was 0)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 2 in 472 words: same-opening "the", one-line-closer "Logs are in  ."
- repo structure, begin → now: code files 293 → 301; lines 45,359 → 45,929; median length 103 → 100; 90th percentile length 313 → 309; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,214; internal imports 361 → 364; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Nothing forces an item to name a check, and a worker who edits the check script is caught only by an audit of its hash.
