---
id: "119"
title: Renumber duplicated record ids after the branch merge
status: done
session: e423930a-a9a2-4f8f-abee-ba283db561cd
files:
  - harness/task-system/lean.js
  - harness/task-system/task.js
  - harness/task-system/renumber.js
  - harness/task-system/tests/test_lean_renumber.js
  - FINDINGS.md
  - task_list/done/**
created: 2026-12-15
---
# Renumber duplicated record ids after the branch merge

## Goal

Let the lean flow renumber done records and give the owner's seven clashing records unused ids

## Plan

1. add renumber.js and route it from task.js 2. test it 3. renumber seven records 4. run suite, note in FINDINGS.md

## Files

- FINDINGS.md (+1 -0, 1068 lines)
- harness/task-system/lean.js (+2 -1, 437 lines)
- harness/task-system/renumber.js (+31 -0, 31 lines)
- harness/task-system/task.js (+2 -2, 942 lines)
- harness/task-system/tests/test_lean_renumber.js (+49 -0, 49 lines)

## Checked

- `env -u ECC_TASK_FLOW node --test task-system/tests/*.js scripts/hooks/tests/*.js -> 458 tests, 456 pass, 0 fail, 2 skip; node tools/validate.cjs -> pass`
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_renumber.js::renumber moves one of two duplicated done records by path and rewrites its id, harness/task-system/tests/test_lean_renumber.js::renumber onto a taken id is refused and names the holder, harness/task-system/tests/test_lean_renumber.js::renumber by an id shared by two records asks for a path
- new duplicate blocks: 1
- test-only duplicate blocks: 1 (harness/task-system/tests/test_lean_renumber.js:5-10 matches harness/task-system/tests/test_close_checkpoint.js:3-8)
- complexity share (functions over 10): 0.55 (was 0.55)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 133 words
- over 800 lines, not grown: harness/task-system/task.js (942, was 942)
- repo structure, begin → now: code files 527 → 529; lines 69,967 → 70,048; median length 94; 90th percentile length 263; over 400 lines 27; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,868 → 3,875; internal imports 890 → 893; import cycles 7; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (58 code files); most imported follow-up/unification/drivers/materials.cjs (by 45 files)

## Left over

none
