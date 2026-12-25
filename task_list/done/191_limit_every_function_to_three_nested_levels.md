---
id: "191"
title: Limit every function to three nested levels
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-flatten
files:
  - docs/harness-investigation/build/build-flatten.md
  - private/redesign-build/harness/task-system/**
  - private/redesign-build/harness/scripts/**
  - private/redesign-build/harness/checks/**
  - private/redesign-build/harness/tools/**
created: 2026-12-25
---
# Limit every function to three nested levels

## Goal

Limit every function to three nested levels

Adopt if: The gate counts no function nested over three levels in task-system, checks and hooks, and the harness tests pass.

## Plan

1. Use node --expose-internals tools/redesign/gate/depth.cjs on each production folder. Check Python with depth.py. 2. Try early returns first. One file per commit. 3. Separate record storage (board.js) from assignment (claim.js).

## Files

- docs/harness-investigation/build/build-flatten.md (+554 -0, 554 lines)

## Checked

- `node tools/redesign/run-harness-tests.cjs private/redesign-build -> 361 of 363 passed, two history skips. Verified 159 logs and 22 parent pairs.`
- verdict: adopted (adopt if: The gate counts no function nested over three levels in task-system, checks and hooks, and the harness tests pass.); result docs/harness-investigation/build/build-flatten.md sha256 a8a2fa97fcec; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-flatten.md with the work: an item that needs this result starts once it is committed
- cost: 55 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 1182 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

One oversized file remains. One planner edit was reverted. A malformed move header may stall the patch reader. Step 6 still needs the result hold.
