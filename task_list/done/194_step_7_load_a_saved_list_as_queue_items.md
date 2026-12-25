---
id: "194"
title: Step 7: load a saved list as queue items
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-lists
files:
  - docs/harness-investigation/build/build-lists.md
  - private/redesign-build/harness/task-system/add-flow.js
created: 2026-12-25
---
# Step 7: load a saved list as queue items

## Goal

Step 7: load a saved list as queue items

Adopt if: The gate says PASS and the harness tests pass. An interrupted load resumes by ID with no duplicates. If review two fails, review three still runs, the gap is shown and each agreed action is added once.

## Plan

1. Apply 7-add-flow.patch. 2. Add the restart support it lacks. 3. Run node tools/redesign/7-flows/check.cjs private/redesign-build three times.

## Files

- docs/harness-investigation/build/build-lists.md (+161 -0, 161 lines)

## Checked

- `node tools/redesign/7-flows/check.cjs private/redesign-build -> 4 of 4 passed three times. Forced exits and failed reviews passed three times each. Suite passed 361 of 363 with two history skips.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. An interrupted load resumes by ID with no duplicates. If review two fails, review three still runs, the gap is shown and each agreed action is added once.); result docs/harness-investigation/build/build-lists.md sha256 34933cc72109; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-lists.md with the work: an item that needs this result starts once it is committed
- cost: 6 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 441 words: same-opening "the"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

The loader leaves earlier additions in place. The script chooses agreed actions. One flagged phrase exceeds dev. Replay and reader evidence remain on hold.
