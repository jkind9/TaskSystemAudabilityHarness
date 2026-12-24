---
id: "180"
title: Make the working copy
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-setup
files:
  - docs/harness-investigation/build/build-setup.md
created: 2026-12-24
---
# Make the working copy

## Goal

Make the working copy

Adopt if: Both versions resolve to the pinned commits. The harness suite passes and the known baseline gaps are accounted for.

## Plan

1. Follow Working copy in PROJECT_PLAN.md. Apply no patches yet. 2. Check the tools and suite. Compare dev with the unchanged start using --final. 3. Record the expected STOP and all counts. Resolve unexplained differences before editing.

## Files

- docs/harness-investigation/build/build-setup.md (+53 -0, 53 lines)

## Checked

- `node tools/redesign/gate/gate.cjs c423e6b 1c82b25 --repo private/redesign-build --final -> expected STOP, 12 of 13 versus 10 of 13. node tools/redesign/run-harness-tests.cjs private/redesign-build -> 447 of 449 passed, 0 failures.`
- verdict: adopted (adopt if: Both versions resolve to the pinned commits. The harness suite passes and the known baseline gaps are accounted for.); result docs/harness-investigation/build/build-setup.md sha256 b0144546c634; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-setup.md with the work: an item that needs this result starts once it is committed
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 276 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Two version tests skipped. They need the standalone v1 and v2 history.
