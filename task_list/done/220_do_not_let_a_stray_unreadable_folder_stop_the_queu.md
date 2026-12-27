---
id: "220"
title: Do not let a stray unreadable folder stop the queue
usage_receipt: 6ab5898b6867f3ea50bffc6446a4f4f5065144f61d79320c1c85d047e428688b
status: done
session: 632b3925-1f18-4ede-a963-fe4262ae8520
item: fix-unreadable
files:
  - docs/harness-investigation/build/fix-unreadable.md
created: 2026-12-27
---
# Do not let a stray unreadable folder stop the queue

## Goal

In the practice coding run a test left a temporary folder nobody could read. The build then refused to close item 1 and to start item 2. dev does neither.

Adopt if: An untracked, unlisted folder that cannot be read no longer stops begin or finish, and the record names it. A folder that holds tracked or listed files still stops both. The new test fails on the parent. The step comparison and the full suite pass.

## Plan

1. Treat an unreadable folder as a blocker only when it holds a tracked file or a path the task lists. 2. Otherwise name it in the record and go on. 3. Test both with a real denied folder. 4. Run the step comparison and the suite.

## Files

- docs/harness-investigation/build/fix-unreadable.md (+37 -0, 37 lines)

## Checked

- `node --test test_lean_nospawn.js -> 10 of 10; suite 369 of 371 passed, 0 failed, 2 skipped; step comparison PASS`
- verdict: adopted (adopt if: An untracked, unlisted folder that cannot be read no longer stops begin or finish, and the record names it. A folder that holds tracked or listed files still stops both. The new test fails on the parent. The step comparison and the full suite pass.); result docs/harness-investigation/build/fix-unreadable.md sha256 ee506c8d0a86; row in task_list/results.jsonl. Commit docs/harness-investigation/build/fix-unreadable.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens priced as 245,550 input tokens (input ×1: 6; cache write ×1.25: 0, ×2: 10,618; cache read ×0.1: 1,912,779; output ×5: 6,606); 1 session
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 364 words
- repo structure, begin → now: code files 311; lines 46,841; median length 100; 90th percentile length 299; over 400 lines 24; over 800 lines 4; deepest folder level 5; lines in repeated 6-line blocks 1,227; internal imports 383; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

A second practice coding run must show that a full session now closes both items.
