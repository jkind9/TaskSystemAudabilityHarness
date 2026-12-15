---
id: "123"
title: Name the real task.js path in hook refusals
status: done
session: f9180f48-aa7e-4cf9-96aa-2d53c5b87b21
files:
  - harness/task-system/task-command.js
  - harness/scripts/hooks/task-gate.js
  - harness/scripts/hooks/lean-stop-gate.js
  - harness/task-system/lean.js
  - harness/task-system/tests/test_stop_once.js
  - harness/task-system/tests/test_lean_hooks.js
created: 2026-12-12
---
# Name the real task.js path in hook refusals

## Goal

Refusals tell the agent a task.js path that exists under any config home, not $HOME/.claude/task-system

## Plan

1. task-command.js builds the node command from its own folder. 2. Use it in the task gate, stop gate and finish message. 3. Assert the stop-gate message names an existing task.js. 4. Full suite.

## Files

- harness/scripts/hooks/lean-stop-gate.js (+3 -2, 40 lines)
- harness/scripts/hooks/task-gate.js (+4 -3, 211 lines)
- harness/task-system/lean.js (+2 -1, 363 lines)
- harness/task-system/task-command.js (+6 -0, 6 lines)
- harness/task-system/tests/test_lean_hooks.js (+4 -3, 186 lines)
- harness/task-system/tests/test_stop_once.js (+1 -0, 79 lines)

## Checked

- `full suite with ECC_TASK_FLOW unset -> 353 pass, 0 fail, 2 skipped; test_stop_once asserts the refusal's task.js exists; node tools/validate.cjs -> pass, 21 checks`
- cost: 5 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): 0.3 (was 0.3)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 124 words
- repo structure, begin → now: code files 358 → 359; lines 53,556 → 53,567; median length 96; 90th percentile length 313; over 400 lines 28; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 7,533 → 7,526; internal imports 362 → 365; import cycles 2; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (53 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

queue.js board text still names $HOME/.claude/task-system, kept because it can land in committed board files.
