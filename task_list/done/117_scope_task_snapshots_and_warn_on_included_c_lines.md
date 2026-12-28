---
id: "117"
title: Scope task snapshots and warn on included C++ lines
status: done
session: 01a2bdef-d874-7210-a1e1-65609398904d
files:
  - harness/checks/baseline.cjs
  - harness/checks/run.cjs
  - harness/task-system/lean.js
  - harness/task-system/file-size.js
  - harness/task-system/tests/test_lean_flow.js
  - harness-history.bundle
  - harness/task-system/task.js
created: 2026-12-28
---
# Scope task snapshots and warn on included C++ lines

## Goal

Keep task records scoped when Git metadata is read-only and report C++ size including project .inl files.

## Plan

1. Reproduce both failures with tests. 2. Fix snapshot storage and fallback. 3. Warn on combined size. 4. Test, commit and deploy.

## Files

- harness-history.bundle (+0 -0, 0 lines)
- harness/checks/baseline.cjs (+23 -6, 87 lines)
- harness/checks/run.cjs (+3 -1, 129 lines)
- harness/task-system/file-size.js (+39 -5, 153 lines)
- harness/task-system/lean.js (+5 -3, 437 lines)
- harness/task-system/task.js (+2 -3, 941 lines)
- harness/task-system/tests/test_lean_flow.js (+65 -1, 610 lines)

## Checked

- `node --test -> 3 regressions failed before the change and passed after it. node tools/deploy-harness.cjs -> 458 of 458 passed. WoodlandStrike.cpp and 12 includes measured 4004 lines in both the harness and ReadAllLines.`
- cost: 7 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::read-only Git metadata still permits an ignored snapshot, harness/task-system/tests/test_lean_flow.js::with no snapshot finish lists only claimed changes and counts the rest, harness/task-system/tests/test_lean_flow.js::combined C++ size warns on an .inl edit without blocking finish
- new duplicate blocks: 0
- complexity share (functions over 10): 0.56 (was 0.55)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 101 words
- over 800 lines, not grown: harness/task-system/task.js (941, was 942)
- repo structure, begin → now: code files 428; lines 57,717 → 57,835; median length 89; 90th percentile length 271; over 400 lines 25; over 800 lines 4; deepest folder level 7; lines in repeated 6-line blocks 3,846; internal imports 544 → 545; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (55 code files); most imported harness/task-system/lean-board.js (by 25 files)

## Left over

None.
