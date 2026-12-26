---
id: "201"
title: Check both skipped version tests on a copy with the real tags
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: check-tagged
files:
  - docs/harness-investigation/build/check-tagged.md
  - private/redesign-logs/check-tagged/**
created: 2026-12-26
---
# Check both skipped version tests on a copy with the real tags

## Goal

Check both skipped version tests on a copy with the real tags

Adopt if: The harness tree matches the retained private build. Both original version tests run and pass with zero skips.

## Plan

1. Clone the local history bundle in a scratch area. 2. Use the exact retained harness tree with original v1 and v2 tags. 3. Repeat version transitions three times and check for leakage.

## Files

- docs/harness-investigation/build/check-tagged.md (+111 -0, 111 lines)

## Checked

- `node --test task-system/tests/test_install_version.js in tagged clones -> 2 of 2 passed with no skips three times each on Node 22 and 24.`
- verdict: adopted (adopt if: The harness tree matches the retained private build. Both original version tests run and pass with zero skips.); result docs/harness-investigation/build/check-tagged.md sha256 77f312a8de5c; row in task_list/results.jsonl. Commit docs/harness-investigation/build/check-tagged.md with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 375 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Keep deployment on hold. The version test does not promise restoration of every personal rule link.
