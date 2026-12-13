---
id: "03"
title: Preserve checks and waits
status: done
session: 01a27174-790a-7123-9d0b-62652fc94ee5
item: n04-arguments
files:
  - harness/task-system/lean.js
  - harness/task-system/tests/test_lean_flow.js
  - harness/task-system/queue.js
created: 2026-12-13
---
# Preserve checks and waits

## Goal

Test repeated arguments, nested quotes, commas and test flags. Preserve multiple checks and prerequisites or reject atomically.

Adopt if: No lost field, premature release or partial write.

## Plan

1. Use ../../docs/harness-investigation/next-stage.md, item n04-arguments. Allow 30 minutes. 2. Work offline here only and add the discriminating control. 3. Check with node --test harness/task-system/tests/test_lean_flow.js plus the new regression. Record outcome and limits.

## Files

- harness/task-system/lean.js (+6 -1, 400 lines)
- harness/task-system/tests/test_lean_flow.js (+38 -0, 565 lines)

## Checked

- `node --test --test-timeout=120000 harness/task-system/tests/test_lean_flow.js -> exit 0`
- verdict: adopted (adopt if: No lost field, premature release or partial write.); result docs/tasks/checks/03.json sha256 979bebd2d6d1; row in docs/tasks/results.jsonl. Commit docs/tasks/checks/03.json with the work: an item that needs this result starts once it is committed
- cost: 3 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_lean_flow.js::repeated options preserve checks in order and reject conflicting goals before begin, harness/task-system/tests/test_lean_flow.js::repeated options require both results and leave all child flags intact
- new duplicate blocks: 0
- complexity share (functions over 10): 0.42 (was 0.32)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 116 words
- repo structure, begin → now: code files 403; lines 55,668 → 55,711; median length 92; 90th percentile length 279; over 400 lines 24; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,757; internal imports 512; import cycles 3; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/scripts/hooks (54 code files); most imported follow-up/study-002/tools/lib.cjs (by 22 files)

## Left over

First suite passed 36 of 37. Set GIT_CEILING_DIRECTORIES to the scratch root to isolate the non-repository fixture.
