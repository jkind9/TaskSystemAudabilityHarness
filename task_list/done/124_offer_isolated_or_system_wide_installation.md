---
id: "124"
title: Offer isolated or system-wide installation
status: done
session: 01a26cb7-254c-7bf2-9d44-a554bd89422a
files:
  - harness/tools/install.cjs
  - harness/tools/coding-profile.cjs
  - harness/tools/detach-coding-profile.cjs
  - harness/task-system/tests/test_coding_profile.js
  - harness/task-system/tests/test_install_profile.js
  - README.md
  - harness/tools/render.cjs
  - harness/task-system/tests/test_instruction_load.js
created: 2026-12-13
---
# Offer isolated or system-wide installation

## Goal

Let users select an isolated coding installation or the existing system-wide setup

## Plan

1. Adapt the existing isolated profile to the latest harness. 2. Add installer selection and tests. 3. Validate and install the isolated profile.

## Files

- README.md (+2 -0, 558 lines)
- harness/task-system/tests/test_coding_profile.js (+92 -0, 92 lines)
- harness/task-system/tests/test_install_profile.js (+13 -0, 180 lines)
- harness/task-system/tests/test_instruction_load.js (+2 -1, 61 lines)
- harness/tools/coding-profile.cjs (+183 -0, 183 lines)
- harness/tools/detach-coding-profile.cjs (+114 -0, 114 lines)
- harness/tools/install.cjs (+11 -2, 177 lines)
- harness/tools/render.cjs (+1 -1, 104 lines)

## Checked

- `node --test harness/task-system/tests/test_coding_profile.js harness/task-system/tests/test_instruction_load.js harness/task-system/tests/test_install_profile.js -> 15 passed`
- cost: 4 min from begin to finish; Claude tokens: none found (Codex sessions are not read)
- tests the diff adds: harness/task-system/tests/test_coding_profile.js::coding profiles use separate homes and keep the ordinary home intact, harness/task-system/tests/test_coding_profile.js::hook trust adds new entries and replaces a changed hook hash, harness/task-system/tests/test_install_profile.js::isolated install leaves the ordinary assistant homes intact
- new duplicate blocks: 0
- complexity share (functions over 10): 0.39 (was 0.44)
- dead code on added lines: not checked (knip not installed)
- prose patterns: 0 in 140 words
- repo structure, begin → now: code files 481 → 484; lines 63,587 → 63,999; median length 92; 90th percentile length 255; over 400 lines 26; over 800 lines 4; deepest folder level 6; lines in repeated 6-line blocks 3,856; internal imports 696 → 699; import cycles 5; largest harness/skills/continuous-learning-v2/scripts/instinct-cli.py (1,426 lines); fullest folder harness/task-system/tests (56 code files); most imported harness/task-system/lean-board.js (by 29 files)

## Left over

Installer migration, full validation and installation remain incomplete.
