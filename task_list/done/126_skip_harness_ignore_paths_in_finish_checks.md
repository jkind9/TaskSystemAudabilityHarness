---
id: "126"
title: Skip .harness-ignore paths in finish checks
status: done
session: 8556cf1f-1f7b-42be-8bd7-b9fa09d64ccc
files:
  - harness/checks/archive.cjs
  - harness/checks/run.cjs
  - harness/checks/gitread.cjs
  - harness/task-system/tests/test_lean_flow.js
  - README.md
  - harness/README.md
  - harness/core/AGENTS.md
created: 2026-12-14
---
# Skip .harness-ignore paths in finish checks

## Goal

Paths in .harness-ignore are listed in Files but not judged by finish checks (port of source commit bef83e3)

## Plan

1. add archive.cjs 2. run.cjs skips archived paths 3. export rulesFrom/ignored 4. tests 5. docs

## Files

- README.md (+1 -1, 558 lines)
- harness/README.md (+3 -1, 644 lines)
- harness/checks/archive.cjs (+20 -0, 20 lines)
- harness/checks/gitread.cjs (+1 -1, 216 lines)
- harness/checks/run.cjs (+11 -7, 118 lines)
- harness/core/AGENTS.md (+1 -1, 68 lines)
- harness/task-system/tests/test_lean_flow.js (+38 -0, 565 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 448 pass, 1 fail (test_harness_invariants.js, also failing before), 2 skipped; before 445 pass` (no check named; accepted after one refusal)
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::finish: duplicates inside paths listed in .harness-ignore are listed in Files but not refused, harness/task-system/tests/test_lean_flow.js::finish: a duplicate outside the ignored paths is still refused, harness/task-system/tests/test_lean_flow.js::finish: without a .harness-ignore file the same copies are refused
- new duplicate blocks: 0
- complexity share (functions over 10): 0.34 (was 0.34)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 266 words
- repo structure, begin → now: code files 499 → 500; lines 69,590 → 69,652; median length 92; 90th percentile length 269 → 263; over 400 lines 29; over 800 lines 7; deepest folder level 6; lines in repeated 6-line blocks 8,704; internal imports 699 → 701; import cycles 5; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (56 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

none
