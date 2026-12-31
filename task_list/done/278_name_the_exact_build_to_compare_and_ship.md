---
id: "278"
title: Name the exact build to compare and ship
usage_receipt: 1dc7fa591330fef211687ee03edc3df95fd1c477039c448580cc61dd4a63a099
status: done
session: 458865af-8c39-43a9-8888-fd00ede82cb0
item: core-freeze
files:
  - docs/harness-investigation/build/core-freeze.md
created: 2026-12-31
---
# Name the exact build to compare and ship

## Goal

Which commit are we deciding on?

Adopt if: Every check passes on one named commit. Any missing dev fix is named with a reason.

## Plan

1. Choose one candidate commit after the repairs. 2. Run the suite, gate.cjs c423e6b <commit> --final and the installation check on it. Run the tool tests. 3. Check that dev 90e0bd3 holds no fix the build lacks. 4. Record the commit and hashes. Any later harness change needs a new freeze.

## Files

- docs/harness-investigation/build/core-freeze.md (+137 -0, 137 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs <clean clone of e20cb62> -> 543 passed, 0 failed, 3 skipped; node tools/redesign/gate/gate.cjs c423e6b e20cb62 --final -> PASS at 3530 of 3571 tokens; install, validate and uninstall in a scratch home -> passed`
- verdict: adopted (adopt if: Every check passes on one named commit. Any missing dev fix is named with a reason.); result docs/harness-investigation/build/core-freeze.md sha256 5f0f947ac292; row in task_list/results.jsonl. Commit docs/harness-investigation/build/core-freeze.md with the work: an item that needs this result starts once it is committed
- cost: 18 min from begin to finish; Claude tokens priced as 2,085,945 input tokens (input ×1: 92; cache write ×1.25: 351,275, ×2: 0; cache read ×0.1: 11,446,045; output ×5: 100,431); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 817 words: bold-labels "3 items"
- repo structure, begin → now: code files 429 → 431; lines 50,417 → 50,625; median length 88; 90th percentile length 237 → 238; over 400 lines 18; over 800 lines 1; deepest folder level 7; lines in repeated 6-line blocks 1,008; internal imports 721 → 729; import cycles 1; largest harness/scripts/lib/install-lifecycle.js (1,209 lines); fullest folder harness/task-system/tests (61 code files); most imported harness/task-system/tests/queue-fixture.js (by 42 files)
- also changed, not this task's: 23 files (not judged)

## Left over

The owner may want the reminder about uncommitted work and the exception for deliberate copies. Either one needs a new freeze. Run freeze.cjs write just before the paid run. The report and board files are not committed.
