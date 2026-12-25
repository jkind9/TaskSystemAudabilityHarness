---
id: "186"
title: Step 4: fold the queue guide into help
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-cut-guide
files:
  - docs/harness-investigation/build/build-cut-guide.md
  - private/redesign-build/harness/task-system/queue.js
  - private/redesign-build/harness/task-system/tests/test_rules_kept.js
  - private/redesign-build/harness/task-system/tests/test_install_profile.js
  - private/redesign-build/harness/task-system/tests/queue-fixture.js
  - private/redesign-build/harness/core/AGENTS.md
  - private/redesign-build/harness/core/skills.json
  - private/redesign-build/harness/README.md
  - private/redesign-build/harness/skills/experiment-queue/SKILL.md
  - private/redesign-build/harness/skills/experiment-queue/more.md
  - private/redesign-build/harness/tools/install.cjs
  - private/redesign-build/harness/tools/uninstall.cjs
  - private/redesign-build/harness/tools/validate.cjs
  - private/redesign-build/harness/task-system/tests/test_uninstall.js
  - private/redesign-build/harness/task-system/tests/test_install_version.js
  - private/redesign-build/harness/task-system/tests/test_lean_flow.js
created: 2026-12-25
---
# Step 4: fold the queue guide into help

## Goal

Step 4: fold the queue guide into help

Adopt if: The gate says PASS and the harness tests pass. Text to read falls by at least 500 tokens.

## Plan

1. Move what a worker needs into queue --help. 2. Remove the experiment-queue skill and references to it. 3. Shorten the messages the gate scenario shows most.

## Files

- docs/harness-investigation/build/build-cut-guide.md (+111 -0, 111 lines)

## Checked

- `node tools/redesign/gate/gate.cjs and run-harness-tests.cjs -> PASS, 4263 to 3432, 452/454 passed with two skips. Direct 5/5.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. Text to read falls by at least 500 tokens.); result docs/harness-investigation/build/build-cut-guide.md sha256 ca51c05dbb4e; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-cut-guide.md with the work: an item that needs this result starts once it is committed
- cost: 25 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 1 in 683 words: same-opening "the"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Two history tests need the tagged checkout. Reader comprehension remains unmeasured. The settings fix covers dev links with a matching task folder.
