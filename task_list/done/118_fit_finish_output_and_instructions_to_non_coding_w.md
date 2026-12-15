---
id: "118"
title: Fit finish output and instructions to non-coding work
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/task-system/lean.js
  - harness/checks/run.cjs
  - harness/core/AGENTS.md
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/tests/test_lean_checks.js
  - harness/generated/CLAUDE.md
  - harness/generated/INSTRUCTIONS.md
  - harness/README.md
  - harness/task-system/tests/test_variant_savings.js
created: 2026-12-15
---
# Fit finish output and instructions to non-coding work

## Goal

Drop code-only finish lines when no code file changed and tell sessions how to record checks for documents, research and setup

## Plan

1. Add codeChanged to checks, skip code lines in checkedLines. 2. Edit core/AGENTS.md (evidence checks, glob paths, session-end wording). 3. Test, render, validate, full suite.

## Files

- harness/checks/run.cjs (+1 -0, 119 lines)
- harness/core/AGENTS.md (+4 -2, 70 lines)
- harness/task-system/lean.js (+8 -3, 436 lines)
- harness/task-system/tests/test_lean_flow.js (+14 -1, 578 lines)
- harness/task-system/tests/test_variant_savings.js (+2 -1, 193 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 455 tests, 453 pass, 0 fail, 2 skip`
- cost: 9 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::finish: a change with no code file replaces the code-only lines with one skip line
- new duplicate blocks: 0
- complexity share (functions over 10): 0.43 (was 0.42)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 258 words
- repo structure, begin → now: code files 527; lines 69,947 → 69,967; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868; internal imports 890; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (57 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
