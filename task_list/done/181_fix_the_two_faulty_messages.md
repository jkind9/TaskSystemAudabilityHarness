---
id: "181"
title: Fix the two faulty messages
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-messages
files:
  - docs/harness-investigation/build/build-messages.md
  - private/redesign-build/harness/task-system/queue-claim.js
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/task-system/tests/test_fewer_steps.js
created: 2026-12-24
---
# Fix the two faulty messages

## Goal

Fix the two faulty messages

Adopt if: The gate says PASS and the harness tests pass. Both message behaviours now hold.

## Plan

1. An unregistered session claiming an item gets one plain sentence instead of a stack trace. The error starts in requireRunner in queue-claim.js. 2. Replace the "owner?s" typo in queue.js. 3. Add one test for the claim.

## Files

- docs/harness-investigation/build/build-messages.md (+51 -0, 51 lines)

## Checked

- `node tools/redesign/gate/gate.cjs 1c82b25 1020adf --repo private/redesign-build -> PASS, 12 of 13 behaviours. node tools/redesign/run-harness-tests.cjs private/redesign-build -> 447 of 449 passed, 0 failures.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. Both message behaviours now hold.); result docs/harness-investigation/build/build-messages.md sha256 228b9b64c041; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-messages.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 323 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Unclear results can still release dependent work. Recovered the missing claim snapshot as documented in the report.
