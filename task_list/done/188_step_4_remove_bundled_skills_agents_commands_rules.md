---
id: "188"
title: Step 4: remove bundled skills, agents, commands, rules and styles
status: done
session: 01a2a92b-341d-7a80-a925-eee8d35020a9
item: build-cut-catalogue
files:
  - docs/harness-investigation/build/build-cut-catalogue.md
  - private/redesign-build/harness/skills/**
  - private/redesign-build/harness/agents/**
  - private/redesign-build/harness/commands/**
  - private/redesign-build/harness/rules/**
  - private/redesign-build/harness/output-styles/**
  - private/redesign-build/harness/tools/render.cjs
  - private/redesign-build/harness/tools/install.cjs
  - private/redesign-build/harness/tools/uninstall.cjs
  - private/redesign-build/harness/tools/validate.cjs
  - private/redesign-build/harness/tools/agents.cjs
  - private/redesign-build/harness/task-system/tests/test_install_profile.js
  - private/redesign-build/harness/task-system/tests/test_install_version.js
  - private/redesign-build/harness/task-system/tests/test_uninstall.js
  - private/redesign-build/harness/task-system/tests/test_review_regressions.js
  - private/redesign-build/harness/README.md
  - private/redesign-build/harness/core/skills.json
  - private/redesign-build/harness/tools/install-version.cjs
  - private/redesign-build/harness/task-system/tests/test_instruction_load.js
created: 2026-12-25
---
# Step 4: remove bundled skills, agents, commands, rules and styles

## Goal

Step 4: remove bundled skills, agents, commands, rules and styles

Adopt if: The gate says PASS and the harness tests pass. Upgrade and removal keep personal settings in both assistants.

## Plan

1. One commit per kind. 2. Test upgrade from dev and removal in a scratch home after each. 3. Retire night-shift.

## Files

- docs/harness-investigation/build/build-cut-catalogue.md (+112 -0, 112 lines)

## Checked

- `node tools/redesign/gate/gate.cjs and run-harness-tests.cjs -> 5/5 PASS and 452/454 each. Removal restored 7/7 files in all 15 standard runs.`
- verdict: adopted (adopt if: The gate says PASS and the harness tests pass. Upgrade and removal keep personal settings in both assistants.); result docs/harness-investigation/build/build-cut-catalogue.md sha256 2f29c29b995f; row in task_list/results.jsonl. Commit docs/harness-investigation/build/build-cut-catalogue.md with the work: an item that needs this result starts once it is committed
- cost: 30 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: none
- new duplicate blocks: 0
- complexity share (functions over 10): n/a (no functions) (was n/a (no functions))
- dead code on added lines: 0
- prose patterns: 2 in 572 words: same-opening "each", same-opening "the"
- repo structure, begin → now: code files 357; lines 62,674; median length 114; 90th percentile length 431; over 400 lines 41; over 800 lines 7; deepest folder level 9; lines in repeated 6-line blocks 9,271; internal imports 378; import cycles 1; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (55 code files); most imported harness/task-system/tests/queue-fixture.js (by 27 files)

## Left over

Two history skips. A later choice identical to an old default may be indistinguishable from it. No live changes.
