---
id: "197"
title: Document and test the saved list loader
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: test-list-loader
files:
  - docs/harness-investigation/build/test-list-loader.md
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/task-system/tests/test_queue_routing.js
created: 2026-12-26
---
# Document and test the saved list loader

## Goal

Document and test the saved list loader

Adopt if: Help gives a working command. The built-in suite covers a retry and a conflicting ID. The full flow and interruption checks pass three times.

## Plan

1. Exercise the public command in scratch projects. 2. Add the help line and a regression test. 3. Check the suite, parent, ordering and retained actions.

## Files

- docs/harness-investigation/build/test-list-loader.md (+140 -0, 140 lines)

## Checked

- `node tools/redesign/7-flows/check.cjs private/redesign-build -> 4 of 4 passed three times. Three interrupted retries passed. Both comparisons passed.`
- verdict: adopted (adopt if: Help gives a working command. The built-in suite covers a retry and a conflicting ID. The full flow and interruption checks pass three times.); result docs/harness-investigation/build/test-list-loader.md sha256 0ebf30691e58; row in task_list/results.jsonl. Commit docs/harness-investigation/build/test-list-loader.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 328 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Use fresh IDs for a new run. The loader does not select agreed actions.
