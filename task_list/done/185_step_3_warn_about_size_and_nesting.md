---
id: "185"
title: Step 3: warn about size and nesting
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-warnings
files:
  - docs/harness-investigation/build/build-warnings.md
  - private/redesign-build/harness/task-system/lean.js
  - private/redesign-build/harness/checks/run.cjs
  - private/redesign-build/harness/task-system/file-size.js
  - private/redesign-build/harness/task-system/task.js
  - private/redesign-build/harness/core/AGENTS.md
  - private/redesign-build/harness/scripts/hooks/file-size-gate.js
  - private/redesign-build/harness/task-system/tests/test_size_gate_scope.js
  - private/redesign-build/harness/task-system/tests/test_lean_flow.js
  - private/redesign-build/harness/checks/complexity.cjs
  - private/redesign-build/harness/checks/complexity.py
  - private/redesign-build/harness/task-system/tests/test_lean_checks.js
  - private/redesign-build/harness/task-system/tests/test_lean_nospawn.js
  - private/redesign-build/harness/task-system/tests/test_finish_inputs.js
  - private/redesign-build/harness/checks/script-depth.cjs
created: 2026-12-25
---
# Step 3: warn about size and nesting

## Goal

Step 3: warn about size and nesting

Adopt if: The gate says PASS and the harness tests pass. A file over 800 lines and a function nested four deep each give one warning. Four early returns give none.

## Plan

1. Turn the 800-line block into a warning. 2. Replace the complexity percentage with a warning above three nested decisions or loops. 3. Leave the copied-code block as it is: the owner has not decided that.

## Files

- docs/harness-investigation/build/build-warnings.md (+67 -0, 67 lines)

## Checked

- `node tools/redesign/gate/gate.cjs and run-harness-tests.cjs -> both PASS, 448/450 then 450/452, zero failed. Size 10/10 and nesting 11/11 three times.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. A file over 800 lines and a function nested four deep each give one warning. Four early returns give none.); result docs/harness-investigation/build/build-warnings.md sha256 e11f8add063e; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-warnings.md with the work: an item that needs this result starts once it is committed
- cost: 18 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 0 in 457 words
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Two history skips per suite. Python fallback estimates depth. Unsupported syntax can leave gaps. The replay and report holds remain.
