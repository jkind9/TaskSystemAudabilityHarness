---
id: "114"
title: Fix task checks and deploy dev
status: done
session: 01a2bc21-1134-7100-915c-365f9b5893c7
files:
  - harness/task-system/file-size.js
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/scripts/hooks/task-gate.js
  - harness/task-system/tests/test_finish_inputs.js
  - harness/task-system/tests/test_own_files.js
  - harness/tools/dispatch.cjs
  - harness/tools/agents.cjs
  - tools/deploy-harness.cjs
  - tools/deploy-harness-selftest.cjs
  - docs/field-report-2026-12-28.md
  - harness-history.bundle
  - harness/task-system/tests/test_lean_flow.js
  - harness/tools/render.cjs
  - harness/task-system/tests/test_machine_paths.js
  - harness/task-system/tests/test_stop_once.js
  - .github/workflows/harness.yml
  - harness/task-system/tests/test_lean_hooks.js
  - harness/task-system/session-snapshot.js
  - harness/scripts/hooks/docs-snapshot.js
  - harness/task-system/tests/test_lean_nospawn.js
  - harness/task-system/tests/test_patch_rebuild.js
  - harness/task-system/tests/test_instruction_load.js
  - harness/task-system/tests/scenarios/run.cjs
  - harness/task-system/tests/scenarios/golden/S6_stop_reminder.txt
  - harness/task-system/queue.js
  - harness/task-system/command.js
  - harness/task-system/tests/scenarios/golden/*.txt
  - harness/tools/validate.cjs
  - harness/scripts/hooks/tests/test_hyperparam_gate.js
created: 2026-12-28
---
# Fix task checks and deploy dev

## Goal

Fix the reported task and CI faults and install the tested dev tree.

## Plan

1. Reproduce each fault and test each fix. 2. Review, scan and push dev. 3. Rehearse and deploy from the local merge branch. 4. Check the installed files and publish the scanned bundle.

## Files

- harness-history.bundle (+0 -0, 0 lines)

## Checked

- `node tools/deploy-harness.cjs --check and live deploy -> 454 passed each. Compared all 843 tracked files with dev, identical. git bundle verify -> complete. git diff 291c484..17fc82a -> 29 paths. The old installation saved no start snapshot. Windows and Linux passed on GitHub.`
- cost: 178 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 234 words
- repo structure, last commit → now: code files 428; lines 57,698; median length 89; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 7; lines in repeated 6-line blocks 3,846; internal imports 543; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (55 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

GitHub had no macOS runner available. Verify the Mac job on a later run.
