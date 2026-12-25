---
id: "190"
title: Step 4: retire the eight old commands
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-cut-commands
files:
  - docs/harness-investigation/build/build-cut-commands.md
  - private/redesign-build/harness/task-system/**
  - private/redesign-build/harness/scripts/hooks/**
  - private/redesign-build/harness/instructions/CLAUDE.md
  - private/redesign-build/harness/README.md
  - private/redesign-build/harness/optional/validate.cjs
  - private/redesign-build/harness/scripts/lib/session-handoff.js
  - private/redesign-build/harness/scripts/lib/resolve-formatter.js
  - private/redesign-build/harness/scripts/lib/plain-language.js
  - private/redesign-build/harness/instructions/AGENTS.md
  - private/redesign-build/harness/scripts/task-plan-lint.js
created: 2026-12-25
---
# Step 4: retire the eight old commands

## Goal

Step 4: retire the eight old commands

Adopt if: The gate says PASS and the harness tests pass. No remaining file calls a removed command.

## Plan

1. First move the tests for scope, staging, failed commits, bad flags, missing Git and personal settings to the commands that stay. 2. Remove new, start, move, ready, verify, audit, renumber and lint, and unused hooks.

## Files

- docs/harness-investigation/build/build-cut-commands.md (+365 -0, 365 lines)

## Checked

- `node tools/redesign/gate/gate.cjs and run-harness-tests.cjs -> 11/11 comparisons passed. Final suite 361/363 with 2 history skips. Verified 170 logs and 11 parent pairs.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. No remaining file calls a removed command.); result docs/harness-investigation/build/build-cut-commands.md sha256 7c4ef5391de8; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-cut-commands.md with the work: an item that needs this result starts once it is committed
- cost: 29 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 958 words: same-opening "the"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Kept close for legacy boards. Found no callers of retired commands in 192 harness files outside history. External callers remain unknown. No live change.
